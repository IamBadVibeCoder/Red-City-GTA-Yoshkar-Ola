// Offline only. Fit small groups of roadside furniture around historic bus
// alignments, while retaining save IDs, kerb side and pedestrian access.
import {readFileSync} from 'node:fs'
import {w,fixtures,stream,along,dist,site,round,store} from './access-core.mjs'
const {cases,service,measure,sweep}=await import('./access-transit.mjs')
const {publicLines,wireAnchor}=await import('../../src/life/transit.js')
const {streetlightStations,streetlightOffset}=await import('../../src/geo/standard.js')
const {specs}=await import('../../src/destruction.js')
const hits=new Set(cases.map(p=>p[2]))
for(const file of process.argv.slice(2)){
  for(const row of JSON.parse(readFileSync(file)))for(const hit of row.hits)hits.add(hit.id)
}
function identify(o){
  for(const s of w.near(o.x,o.z,25,'segments')){
    if(!s.r.drive)continue
    for(const at of streetlightStations(s)){
      const off=streetlightOffset(s,at)
      if(dist(along(s,at,off),o)<.02)return {s,at,off}
    }
    if(s.id%4===0)for(let i=0;i<4;i++){
      const at=6+i*2.52,off=s.r.width*.5+.55
      if(dist(along(s,at,off),o)<.02)return {s,at,off}
    }
  }
  const n=w.nearest(o.x,o.z,20)
  return {s:n.s,at:n.t,off:(o.z-n.z)*n.s.dx-(o.x-n.x)*n.s.dz}
}
function furniture(o,row){
  if(o.kind!=='fence')return [o]
  const {s,off}=row
  return Array.from({length:4},(_,i)=>along(s,6+i*2.52,off)).map(p=>fixtures.at(p.x,p.z,.12)).filter(q=>q?.kind==='fence')
}
function posesAt(p){
  const pos=[]
  for(const [i,l] of publicLines.entries()){
    const windows=[]
    for(const s of l.sections){
      const t=Math.max(0,Math.min(s.len,(p.x-s.x)*s.u+(p.z-s.z)*s.v))
      if(Math.hypot(s.x+t*s.u-p.x,s.z+t*s.v-p.z)>28)continue
      const at=s.start+t,prev=windows.at(-1)
      if(prev&&prev.end+42>at)prev.end=at
      else windows.push({start:at,end:at})
    }
    const {w:W,h:H}=measure(service(i))
    const add=(x,z,u,v)=>{if(Math.hypot(x-p.x,z-p.z)<23)pos.push({x,z,u,v,W,H})}
    for(const {start,end} of windows){
      for(let d=start-21;d<=end+21;d+=.14){
        const q=wireAnchor(w,l,d)
        add(q.x,q.z,Math.sin(q.yaw),Math.cos(q.yaw))
      }
      if(start>60&&end<l.length-60){
        for(const [hz,speed,t] of [[15,8,15],[30,11,45],[60,5,27]]){
          const poses=[]
          sweep(w,[i,l.ref,'',start-11,end+11],{poses,hz,speed,t})
          for(const q of poses)add(q.x,q.z,q.u,q.v)
        }
      }
    }
  }
  return pos
}
function legal(o,x,z,group){
  const half=specs[o.kind][0]*.5
  for(const t of half>1?[-half,-.6,0,.6,half]:[0]){
    const a=x+t*o.cos,b=z+t*o.sin
    if(w.blocked(a,b,.36)||w.onTurnPad?.(a,b,.36))return false
    const f=fixtures.at(a,b,.52)
    if(f&&!group.has(f))return false
    for(const s of w.layers.segments.at(a,b)){
      const u=a-s.a.x,v=b-s.a.z
      const at=Math.max(0,Math.min(s.len,u*s.dx+v*s.dz))
      const d=Math.hypot(u-at*s.dx,v-at*s.dz)
      if(d<(s.r.drive?s.r.width*.5+.31:.63))return false
    }
    if(w.rail(a,b,.52))return false
  }
  return true
}
// Positive when either separating axis leaves a measurable gap.
function gap(o,x,z,pos){
  let best=Infinity
  const C=o.cos,S=o.sin,a=specs[o.kind][0]*.5,b=specs[o.kind][1]*.5
  for(const q of pos){
    const dx=x-q.x,dz=z-q.z
    if(Math.abs(dx)>10||Math.abs(dz)>10)continue
    const D=Math.abs(C*q.v+S*q.u),E=Math.abs(S*q.v-C*q.u)
    const lateral=Math.abs(dx*q.v+dz*q.u)-q.W-a*D-b*E
    if(lateral>=best)continue
    const fore=Math.abs(dx*q.u-dz*q.v)-q.H-a*E-b*D
    if(fore>=best)continue
    best=Math.min(best,Math.max(lateral,fore,
      Math.abs(dx*C+dz*S)-a-q.W*D-q.H*E,Math.abs(dz*C-dx*S)-b-q.W*E-q.H*D))
    if(best<.08)return best
  }
  return best
}
const data=[]
for(const id of hits){
  if(id.startsWith('barrier_'))continue
  const [kind,a,b]=id.split('_'),p={x:a/10,z:b/10}
  stream(p)
  const o=fixtures.objects.get(id)
  if(!o){console.log('missing',id);continue}
  const row=identify(o),{s,at,off}=row
  const group=new Set(furniture(o,row)),pos=posesAt(o)
  const moves=[]
  for(let i=-48;i<=48;i++)for(let j=-38;j<=38;j++){
    const u=i*.1,v=j*.1*Math.sign(off)
    if(kind==='fence'&&(v<-.05||Math.abs(v)>.8))continue
    if((kind==='standard'||kind==='lamp')&&(u+at<3||u+at>s.len-3))continue
    const cost=Math.hypot(u,v*(kind==='fence'?2:1.04))
    moves.push({u,v,cost,dx:s.dx*u-s.dz*v,dz:s.dz*u+s.dx*v})
  }
  moves.sort((a,b)=>a.cost-b.cost)
  const best=[]
  for(const move of moves){
    let d=Infinity
    for(const q of group){
      const x=q.x+move.dx,z=q.z+move.dz
      if(!legal(q,x,z,group)){d=-1;break}
      d=Math.min(d,gap(q,x,z,pos))
      if(d<.08)break
    }
    if(d<.08)continue
    if(!best.length||best.at(-1).d<d-.05)best.push({u:round(move.u),v:round(move.v),d:round(d),dx:round(move.dx),dz:round(move.dz)})
    if(d>=.23)break
  }
  console.log(id,s.id,s.r.name||'',pos.length,'variants',best.map(m=>[m.u,m.v,m.d].join('/')).join(' '))
  data.push({id,s:s.id,at,off,x:o.x,z:o.z,best,group:[...group].map(q=>q.id),chain:s.poleChain})
  store('transit-fit',data)
}
