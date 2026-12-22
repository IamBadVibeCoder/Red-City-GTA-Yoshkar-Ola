// Bake extra boundaries in private low-rise districts. Roads, stops, parking,
// cellars, sidewalks, every gate and the entire approach to a door win.
import {readFileSync,writeFileSync} from 'node:fs'
import {World} from '../../src/geo/index.js'
import {approachPath} from '../../src/geo/walk.js'
import {styleFor} from '../../src/render/district.js'
import {caches} from '../../src/activities.js'
import data from '../../public/data/world.json' with {type:'json'}
const input=JSON.parse(readFileSync(process.argv[2]))
const w=new World(data,{yards:false})
const Grid=w.layers.fixed.constructor
const clearance=new Grid(),homes=new Grid(),occupied=new Grid(),gates=new Grid()
const runs=[],parts=[0,0,0,0],origins=new Set()
const near=(a,b,r)=>(a.x-b.x)**2+(a.z-b.z)**2<r*r
const add=(layer,x,z,r)=>layer.insert({x,z,r},x,z,x,z,r)
const contains=(layer,x,z)=>layer.at(x,z).some(q=>(q.x-x)**2+(q.z-z)**2<q.r*q.r)
for(const [x,z] of input.gates)add(gates,x,z,3.8)
for(const p of caches(w,[]))add(clearance,p.x,p.z,5)
for(const p of w.sites.plotFence)add(occupied,p.x,p.z,2.77)
// A gap in a frontage also needs depth. Preserve the walk from the
// house to its existing gate, then from the gate to the nearest road.
function passage(a,b){
  const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.7))
  for(let i=0;i<=n;i++)add(clearance,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,2.15)
}
for(const {plot:p} of w.buildings)if(p){
  const gate={x:p.x-p.offset*Math.sin(p.angle),z:p.z+p.offset*Math.cos(p.angle)}
  passage(p,gate)
  const street=w.nearest(gate.x,gate.z,44)
  if(street)passage(gate,street)
}
for(const p of w.stops)add(clearance,p.x,p.z,6)
for(const d of w.doors){
  add(clearance,d.x,d.z,6)
  const q=approachPath(w,d)
  if(!q)continue
  let a=d.porch||d
  for(const b of q.path){
    const steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/1.4)
    for(let i=1;i<=steps;i++)add(clearance,a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps,2.89)
    a=b
  }
}
function allowed(x,z){
  if(contains(gates,x,z)||contains(clearance,x,z)||contains(occupied,x,z))return false
  if(w.blocked(x,z,1.78)||w.wet(x,z,3.4)||w.onTurnPad(x,z,3)||w.parkingLane(x,z,3))return false
  for(const s of w.layers.segments.around(x,z,14)){
    const u=x-s.a.x,v=z-s.a.z
    const t=Math.max(0,Math.min(s.len,s.dx*u+s.dz*v))
    if((u-t*s.dx)**2+(v-t*s.dz)**2<(s.r.width*.5+(s.r.drive?3.05:2.52))**2)return false
  }
  return true
}
const houses=[]
for(const b of w.buildings){
  if(b.h>7.72||b.doors.length||b.porches.length||b.parts?.length||b.holes)continue
  if(!/^(yes|detached|house|residential|terrace|bungalow)$/.test(b.type))continue
  if(Math.min(b.right-b.left,b.bottom-b.top)<4.4||Math.max(b.right-b.left,b.bottom-b.top)>26.2)continue
  // A small group of homes behind the street can be missing house
  // numbers. Give them gardens only in an established residential cluster.
  if(!b.plot&&!b.addr&&(!styleFor(b).home||!w.near(b.x,b.z,55,'buildings').some(o=>o.plot&&near(o,b,55))))continue
  houses.push(b)
  homes.insert(b,b.x,b.z,b.x,b.z,31)
}
// Georeferenced barriers come first. Leave a full vehicle opening around
// every OSM gate even if it is only a single node on a continuous line.
function line(owner,type,x,z,dx,dz,count,choose){
  const mm=n=>Math.round(n*1000)
  const px=mm(dx),pz=mm(dz)
  let buffer=[]
  function flush(){
    if(buffer.length<(type?2:1)){buffer=[];return}
    for(let i=0;i<buffer.length;i+=12){
      const [u,v]=buffer[i]
      runs.push(Math.round(u*100),Math.round(v*100),px,pz,Math.min(12,buffer.length-i)*4+type,owner)
    }
    parts[type]+=buffer.length
    for(const [a,b] of buffer)add(occupied,a,b,2.71)
    buffer=[]
  }
  for(let i=0;i<count;i++){
    const u=x+px*.001*i,v=z+pz*.001*i
    if(allowed(u,v)&&choose(u,v))buffer.push([u,v])
    else flush()
  }
  flush()
}
for(const [id,,coords] of input.lines){
  for(let i=1;i<coords.length;i++){
    const [x,z]=coords[i-1],[u,v]=coords[i]
    const len=Math.hypot(u-x,v-z)
    if(len<2)continue
    const n=Math.ceil(len/2.444),dx=(u-x)/n,dz=(v-z)/n
    const before=runs.length
    line(id,0,x+dx/2,z+dz/2,dx,dz,n,(x,z)=>homes.at(x,z).some(b=>near(b,{x,z},19)))
    if(before<runs.length)origins.add(id)
  }
}
// For plots without mapped boundaries add short returns and a rear run.
// This is an impression of a garden, not a reconstruction of property lines.
for(const b of houses){
  const p=b.p,t=w.nearest(b.x,b.z,42)
  if(!t)continue
  let cos,sin
  if(b.plot){cos=Math.cos(b.plot.angle);sin=Math.sin(b.plot.angle)}
  else{
    let best=-1
    for(let i=0;i<p.length;i+=2){
      const dx=p[(i+2)%p.length]-p[i],dz=p[(i+3)%p.length]-p[i+1],len=Math.hypot(dx,dz)
      if(len<4.2)continue
      const facing=((t.z-b.z)*dx-(t.x-b.x)*dz)/len
      const score=facing+.2*len
      if(score>best){best=score;cos=dx/len;sin=dz/len}
    }
    if(!Number.isFinite(cos))continue
  }
  let left=Infinity,right=-Infinity,rear=Infinity,front=-Infinity
  for(let i=0;i<p.length;i+=2){
    const u=(p[i]-b.x)*cos+(p[i+1]-b.z)*sin
    const v=(p[i+1]-b.z)*cos-(p[i]-b.x)*sin
    left=Math.min(left,u);right=Math.max(right,u)
    rear=Math.min(rear,v);front=Math.max(front,v)
  }
  const X=(u,v)=>b.x+cos*u-sin*v,Z=(u,v)=>b.z+sin*u+cos*v
  const clear=(x,z)=>!homes.at(x,z).some(o=>o!==b&&near(o,{x,z},Math.hypot(x-b.x,z-b.z)-.54))
  const back=rear-6.1-(b.id%6)*1.32
  const count=Math.max(3,Math.min(8,Math.floor((right-left+4.42)/2.31)))
  const u=(right+left-(count-1)*2.31)/2
  line(b.id,1,X(u,back),Z(u,back),2.31*cos,2.31*sin,count,clear)
  const depth=front+1.6-back
  for(const dir of [-1,1]){
    const across=dir<0?left-3.1:right+3.1
    const v=front-.14
    line(b.id,dir<0?2:3,X(across,v),Z(across,v),sin*2.33,-cos*2.33,Math.min(12,Math.floor(depth/2.33)),clear)
  }
}
console.log({lots:houses.length,records:runs.length/6,mappedWays:origins.size,panels:parts})
// Each tile stores the first panel's centre to a centimetre and a delta
// to a millimetre. At runtime a single lookup expands only the local tile.
const groups=new Map()
for(let i=0;i<runs.length;i+=6){
  const [x,z,dx,dz,key,owner]=runs.slice(i,i+6)
  const a=Math.floor(x/12800),b=Math.floor(z/12800),cell=a*65536+b
  if(!groups.has(cell))groups.set(cell,[])
  const bytes=Buffer.alloc(10)
  bytes.writeUInt16LE(x-a*12800)
  bytes.writeUInt16LE(z-b*12800,2)
  bytes.writeInt16LE(dx,4)
  bytes.writeInt16LE(dz,6)
  bytes.writeUInt8(key,8)
  bytes.writeUInt8(owner%120,9)
  groups.get(cell).push(bytes)
}
const tiles=Object.fromEntries([...groups.entries()].map(([key,list])=>[key,Buffer.concat(list).toString('base64')]))
const out=JSON.stringify({source:w.sourceSha256,tiles})
writeFileSync(process.argv[3]||'src/geo/yard-lines.json',out+'\n')
console.log('bytes',out.length)
