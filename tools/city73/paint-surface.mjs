import {median} from '../../src/render/road-forks73.js'
import {World}from '../../src/geo/index.js'
import {RoadInk} from '../../src/render/road-ink73.js'
import {Batch} from '../../src/render/mesh.js'
import {terraceBatch} from '../../src/render/ground-grid.js'
import {roadChunks,stripChunk}from '../../src/render/road-tiles.js'
import {paintLanes,paintTwoWay} from '../../src/vehicles/lane-lines.js'
import {edges} from '../../src/render/streets.js'
import {elevation,gradient,terrainNode}from '../../src/geo/elevation.js'
import {DataUtils} from 'three'
import data from '../../public/data/world.json' with {type:'json'}
const w=new World(data)
const {toHalfFloat,fromHalfFloat}=DataUtils
const vals=new Map()
function tex(x,z){
 const id=x*6000+z
 if(!vals.has(id))vals.set(id,fromHalfFloat(toHalfFloat(terrainNode(x+704,z+576)-96))+96)
 return vals.get(id)
}
function raw(x,z){
 x/=32;z/=32
 const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b
 return (tex(a,b)*(1-u)+tex(a+1,b)*u)*(1-v)+(tex(a,b+1)*(1-u)+tex(a+1,b+1)*u)*v
}
function heightFn(x,z){
 const y=elevation(x,z),g=gradient(x,z)
 return (a,b)=>{
 const dx=a-x,dz=b-z
 const k=Math.max(0,Math.min(1,(Math.hypot(dx,dz)-13)/39))
 return k*k*(3-2*k)*(raw(a,b)-y-g.x*dx-g.z*dz)
 }
}
function flat(batch,h){
 const result=[],{pos:p,idx:i}=batch
 function at(j){
   if(!batch.anchored?.(j/3))return h(p[j],p[j+2])
   const k=j/3*4,A=batch.baseA,B=batch.baseB,a=h(A[k],A[k+1])
   return a+(h(A[k+2],A[k+3])-a)*B[k+2]+(h(B[k],B[k+1])-a)*B[k+3]
 }
 for(let k=0;k<i.length;k+=3){
  const [a,b,c]=i.slice(k,k+3).map(v=>3*v),x=p[a],z=p[a+2],x1=p[b]-x,x2=p[c]-x,z1=p[b+2]-z,z2=p[c+2]-z
  const area=x1*z2-x2*z1
  if(Math.abs(area)<1e-10)continue
  const y=p[a+1]+at(a),y1=p[b+1]+at(b)-y,y2=p[c+1]+at(c)-y
  result.push([x,z,y,z2/area,-x2/area,-z1/area,x1/area,y1,y2])
 }
 return (x,z)=>{
  for(let i=0;i<result.length;i++){
    const [a,b,c,d,e,f,g,j,k]=result[i]
    const u=d*(x-a)+e*(z-b),v=f*(x-a)+g*(z-b)
    if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001)return c+u*j+v*k
  }
  return NaN
 }
}
const results=[]
let all=0,bad=0,probes=0,faults=0,nan=0
for(const link of w.segments){
 if(!link.r.drive||!link.r.name||link.r.width<6||link.r.type==='service'||link.r.bridge||link.len<12)continue
 for(const s of roadChunks(link)){
 const {a,b,r,len,dx,dz}=s,width=r.width,pad=Math.min(width*.24,1.35)
 const road=new Batch(),lines=new RoadInk(),items=[]
 const strip=lines.strip.bind(lines)
 lines.strip=(c,x,z,X,Z,sw,y,r,pad,d)=>{
  if(c!==0xece7da&&c!==0xbdb9a6)return
  strip(c,x,z,X,Z,sw,y,r,pad,d)
  const l=Math.hypot(X-x,Z-z)
  const vx=(X-x)/l,vz=(Z-z)/l
  for(let u=Math.min(.19,l*.5);u<l;u+=.671)items.push([x+u*vx-vz*d,z+u*vz+vx*d,c===0xece7da])
 }
 const group={use:()=>lines,world:w}
 if(s.source)stripChunk(road,s,0xffffff,width,.013,4.7,pad,0)
 else road.strip(0xffffff,a.x,a.z,b.x,b.z,width,.013,4.7,pad)
 lines.over(road,0)
 edges(group,s,false,.013)
 if(r.oneway)paintLanes(group,s,.013)
 else paintTwoWay(group,s,.013)
 median(group,s,.013)
 if(!items.length)continue
 terraceBatch(road,'tar');terraceBatch(lines,'stripes')
 let count=0,centre=0,low=1,worst,cm=1
 for(const pos of [-16,len*.35,len*.67,len+14]){
  const h=heightFn(a.x+dx*pos,a.z+dz*pos),tar=flat(road,h),paint=flat(lines,h)
  for(const [x,z,mid] of items){
   const delta=paint(x,z)-tar(x,z)
   if(!Number.isFinite(delta)){
     if(nan<5)console.log('missing',s.id,s.offset,s.len,x,z,paint(x,z),tar(x,z),mid)
     nan++;continue
   }
   probes++
   if(delta<0){faults++;count++;if(mid)centre++}
   if(mid&&cm>delta){cm=delta;worst=[pos,x,z].map(q=>+q.toFixed(2))}
   low=Math.min(low,delta)
  }
 }
 all++
 if(count){bad++;results.push({id:s.id,street:r.name,low:+low.toFixed(4),cm:+cm.toFixed(4),centre,count,worst})}
 }
}
console.log({all,bad,probes,faults,nan})
console.table(results.sort((a,b)=>a.cm-b.cm).slice(0,12))
console.table(results.filter(o=>/Сталинградской|Павленко|Лебедева|Интернационалистов/.test(o.street)).slice(0,7))
