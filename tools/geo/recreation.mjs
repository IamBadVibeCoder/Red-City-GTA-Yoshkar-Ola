import {readFileSync,writeFileSync} from 'node:fs'
import {World,contains,dist} from '../../src/geo/index.js'
import {roofFrame} from '../../src/render/district-roofs.js'
import {random} from '../../src/render/mesh.js'
import data from '../../public/data/world.json' with {type:'json'}
const input=JSON.parse(readFileSync(0,'utf-8'))
if(input.source!==data.sourceSha256)throw Error('Use the PBF corresponding to the game map.')
const w=new World(data,{recreation:false})
const rows=[],footprints=[]
function put(a,kind,x,z,ang,width,depth,ref=0,style=0){
  rows.push([kind,+x.toFixed(2),+z.toFixed(2),+ang.toFixed(5),+width.toFixed(2),+depth.toFixed(2),a?.id??-1,ref,style])
}
const inArea=(x,z,a)=>a.left<=x&&x<=a.right&&a.top<=z&&z<=a.bottom&&contains(x,z,a)
const point=(p,angle,l,d)=>({x:p.x+l*Math.cos(angle)-d*Math.sin(angle),z:p.z+l*Math.sin(angle)+d*Math.cos(angle)})
const near=(x,z,r,key)=>w.near(x,z,r,key).some(p=>(x-p.x)**2+(z-p.z)**2<=r*r)
const blocked=(x,z,r)=>{
  if(Math.abs(x-2579.37)<23+r&&Math.abs(z+488.8)<17+r)return true
  if(Math.abs(x-27.4)<19+r&&Math.abs(z+187.75)<20+r)return true
  if(w.blocked(x,z,r+.27)||w.rail(x,z,r+.74)||w.parkingLane(x,z,r+.4))return true
  if(near(x,z,r+3.45,'doors')||near(x,z,r+1.23,'benches')||near(x,z,r+.22,'trees'))return true
  for(const s of w.near(x,z,r+3,'segments')){
    const u=x-s.a.x,v=z-s.a.z,t=Math.min(s.len,Math.max(0,u*s.dx+v*s.dz))
    const gap=s.r.width*.5+(s.r.drive?1.38:.41)+r
    if((u-s.dx*t)**2+(v-s.dz*t)**2<gap*gap)return true
  }
  return false
}
const counts={}
const centres=new Map()
function frame(a){
  const f=roofFrame(a)
  const [x,,z]=f.point((f.x0+f.x1)*.5,0,(f.z0+f.z1)*.5)
  return {x,z,angle:Math.atan2(f.v,f.u)+(f.span>f.width?Math.PI/2:0),
    length:Math.max(f.width,f.span),depth:Math.min(f.width,f.span),area:f.area}
}
// Use measured limits and shrink marked surfaces until all corners and all
// physical posts are within the original ring and off the public paths.
for(const a of w.areas.filter(s=>s.type==='pitch')){
  const f=frame(a),L=f.length,D=f.depth
  if(L<8.2||D<5.2||L>165||D>109||f.area/(D*L)<.61||L/D>4.18)continue
  let kind=a.id===1915?'petrov':/tennis/.test(a.sport)?'tennis':
    /volleyball/.test(a.sport)&&!a.sport.includes(';')?'volley':
    /basketball/.test(a.sport)&&!a.sport.includes(';')?'basket':
    /ice|hockey/.test(a.sport)?'rink':a.sport==='skateboard'?'skate':
    /soccer/.test(a.sport)?'football':a.sport==='multi'?'multi':
    !a.sport&&L>39&&D>=21&&L/D>1.3&&L/D<2.71?'field':
    !a.sport&&L>15&&D>8&&L/D<2.8?'court':null
  if(!kind)continue
  let placed=false
  const size=kind==='petrov'?[39,17.26]:kind==='football'||kind==='field'?[105,68]:
    kind==='multi'||kind==='rink'?[56,28]:kind==='tennis'?[23.77,10.97]:
    kind==='volley'?[18,9]:[28,15]
  for(const scale of [1,.934,.83,.76]){
    if(placed)break
    const width=Math.min(size[0],(L-3.68)*scale),depth=Math.min(size[1],(D-2.67)*scale)
    if(width<8.84||depth<4.96)continue
    for(const [u,d] of [[0,0],[-.094,0],[.094,0],[0,.087],[0,-.087]]){
      const o=point(f,f.angle,u*L,d*D),X=width*.5,Z=depth*.5
      const probes=[[0,0],[0,Z],[0,-Z]]
      for(const sign of [-1,1]){
        for(const z of [-Z,-Z*.59,0,Z*.59,Z])probes.push([sign*X,z])
        for(const z of [-Z*.27,0,Z*.27])probes.push([sign*(X+1.18),z])
      }
      if(probes.some(([x,z])=>{
        const q=point(o,f.angle,x,z)
        return !inArea(q.x,q.z,a)||blocked(q.x,q.z,.49)
      }))continue
      if(footprints.some(p=>dist(p,o)<Math.min(width,depth)*.24+p.r))continue
      put(a,kind,o.x,o.z,f.angle,width,depth,0,a.id%4)
      counts[kind]=(counts[kind]||0)+1
      footprints.push({...o,r:Math.min(X,Z)})
      placed=true
      break
    }
  }
}

const parts={slide:[5.43,1.744],swing:[3.762,2.01],nest:[2.69,2.01],climb:[3.647,1.83],
  sand:[2.827,2.38],jump:[2.739,2.739],tower:[1.88,1.88]}
const reserve=[]
function add(a,kind,p,angle,ref=0){
  const [width,depth]=parts[kind]
  const r=Math.max(width,depth)*.51
  if(blocked(p.x,p.z,r)||reserve.some(q=>dist(p,q)<r+q.r+.95))return false
  if(a){
    for(const x of [-width*.53,width*.53])for(const z of [-depth*.55,depth*.55]){
      const q=point(p,angle,x,z)
      if(!inArea(q.x,q.z,a))return false
    }
  }
  if(w.near(p.x,p.z,r,'areas').some(b=>/^(water|pitch|parking)$/.test(b.type)&&inArea(p.x,p.z,b)))return false
  put(a,kind,p.x,p.z,angle,width,depth,ref,((a?.id??ref)%5))
  reserve.push({...p,r})
  if(a){
    if(!centres.has(a.id))centres.set(a.id,[])
    centres.get(a.id).push(kind)
  }
  counts[kind]=(counts[kind]||0)+1
  return true
}
const areas=w.areas.filter(a=>a.type==='playground')
for(const [id,type,x,z] of input.nodes.sort((a,b)=>(a[1]==='playground')-(b[1]==='playground'))){
  const a=areas.find(a=>inArea(x,z,a))
  const road=w.nearest(x,z,38,()=>true)?.s
  const angle=a?frame(a).angle:road?Math.atan2(road.dz,road.dx):id%7*.351
  if(type==='playground'&&a)continue
  const kind=({swing:'swing',slide:'slide',basketswing:'nest',trampoline:'jump',playhouse:'tower'})[type]
  if(kind)add(a,kind,{x,z},angle,id)
  else if(!add(a,'slide',{x,z},angle,id)&&!add(a,'swing',{x,z},angle,id))
    add(a,'sand',{x,z},angle,id)
}
for(const a of areas){
  const f=frame(a),rng=random(a.id*671+9471)
  const order=[['slide','nest','climb','sand','tower','swing'],['swing','slide','tower','sand','climb'],
    ['climb','slide','nest','tower','sand'],['tower','sand','slide','swing','climb']][a.id%4]
  const n=Math.min(5,Math.max(1,Math.round(Math.sqrt(f.area)/9)))
  for(const kind of order){
    const active=centres.get(a.id)||[]
    if(active.length>=n)break
    if(active.includes(kind))continue
    for(let i=0;i<42;i++){
      const d=(rng()-.5)*.8*f.depth,u=(rng()-.5)*.82*f.length
      const pos=point(f,f.angle,u,d)
      if(!inArea(pos.x,pos.z,a))continue
      if(add(a,kind,pos,f.angle+(rng()<.5?0:Math.PI)))break
    }
  }
}
// This unusually broad courtyard has three vehicle entrances. Preserve the
// circulation lanes on the perimeter and connect the play islands on foot.
const mirny=w.areas[2473],court=frame(mirny)
for(const [kind,u,d] of [
  ['nest',-26,15],['slide',-15,17],['swing',24,-17],['climb',26,17],
  ['tower',-31,7],['climb',-27,-17],['sand',-19,-15],['swing',8,20]
])add(mirny,kind,point(court,court.angle,u,d),court.angle)
const tidy=n=>Math.round(n*100)/100
const flat=(p,q)=>[p.x,p.z,q.x,q.z].map(tidy)
const yards=[]
const planted=[],furniture=[]
for(const a of areas){
  const f=frame(a),items=rows.filter(t=>t[6]===a.id).map(t=>({x:t[1],z:t[2]}))
  if(f.area<730||items.length<2)continue
  const paths=[],trees=[],benches=[]
  const local=(u,d)=>point(f,f.angle,u,d)
  const path=(u,d,v,e)=>paths.push(flat(local(u,d),local(v,e)))
  const plant=(q)=>{
    if(blocked(q.x,q.z,1.08)||!inArea(q.x,q.z,a))return false
    if(planted.some(p=>dist(p,q)<6.31)||furniture.some(p=>dist(p,q)<2.57))return false
    if(reserve.some(p=>dist(q,p)<4.03+p.r))return false
    if(paths.some(([x,z,X,Z])=>{
      const dx=X-x,dz=Z-z
      const t=Math.max(0,Math.min(1,((q.x-x)*dx+(q.z-z)*dz)/(dx*dx+dz*dz)))
      return Math.hypot(q.x-x-dx*t,q.z-z-dz*t)<2.51
    }))return false
    trees.push(tidy(q.x),tidy(q.z))
    planted.push(q)
    return true
  }
  if(a.id===2473){
    for(const d of [-25.1,25.1])path(-35.31,d,35.31,d)
    for(const u of [-35.31,35.31])path(u,-25.1,u,25.1)
    for(const u of [-10.26,12.79])path(u,-34.9,u,33)
    path(-45.17,-10.04,44.41,-10.04)
    path(-40.25,4.81,39.47,4.81)
    for(const [u,d,x,z] of [[-31,7,-31,5],[-26,15,-15,17],[24,-17,24,-10],[26,17,13,17],
      [8,20,5,9],[18.8,1.5,24,-2.4],[6.7,-20.7,6.7,-25],[-15.9,-4.2,-10.26,-4.2],
      [-27,-17,-19,-15],[-19,-15,-19,-10],[24,-2.4,24,-10],[5,9,5,5],
      [-15,17,-10,17],[26,17,35,17]])path(u,d,x,z)
    for(const [u,d,side] of [[-27.5,3.38,1],[-20,6.14,-1],[6,3.36,1],[26,6.18,-1],
      [-24,-8.6,-1],[-15,-8.61,-1],[6,-8.63,-1],[28,-11.41,1]]){
      const q=local(u,d)
      if(blocked(q.x,q.z,.97))continue
      furniture.push(q)
      benches.push(tidy(q.x),tidy(q.z),+(f.angle+(side>0?0:Math.PI)).toFixed(4))
    }
    for(const k of [-1,1])for(const u of [-28,-20,-6,3,17,30])plant(local(u,k*21.35))
    for(const k of [-1,1])for(const d of [-13,-5,9,18])plant(local(k*31.65,d))
  }else{
    // A minimum spanning tree in the visibility graph of the play area.
    // Avoid shortcuts over concave edges and across islands in OSM polygons.
    const connected=[items.shift()]
    while(items.length){
      let best=Infinity,edge,index
      for(const q of connected)for(const [i,p] of items.entries()){
        const length=dist(p,q)
        if(length>=best||length<1)continue
        let valid=true
        for(let l=.69;l<length;l+=.84){
          const x=p.x+(q.x-p.x)*l/length,z=p.z+(q.z-p.z)*l/length
          if(!inArea(x,z,a)||w.blocked(x,z,.58)||w.parkingLane(x,z,.82)){valid=false;break}
        }
        if(!valid)continue
        best=length
        edge=flat(q,p)
        index=i
      }
      if(!edge){connected.push(items.shift());continue}
      paths.push(edge)
      connected.push(...items.splice(index,1))
    }
  }
  const rng=random(a.id*317+45),limit=Math.min(24,Math.ceil(f.area/266))
  for(let i=0;i<88&&trees.length/2<limit;i++){
    const q=local((rng()-.5)*(f.length-3.63),(rng()-.5)*(f.depth-3.63))
    if([-1,1].every(s=>inArea(q.x+s*1.72,q.z,a)&&inArea(q.x,q.z+s*1.72,a)))plant(q)
  }
  if(paths.length)yards.push([a.id,paths,trees,benches])
}
console.log('yards',yards.length,'trees',planted.length,'benches',furniture.length,'U4',rows.filter(r=>r[6]===2473).length)
console.log(counts,{records:rows.length,polygons:centres.size,mapped:rows.filter(r=>r[7]).length})
console.log('Petrov',rows.find(r=>r[0]==='petrov'))
writeFileSync('src/geo/recreation.json',JSON.stringify({source:data.sourceSha256,rows,yards})+'\n')
