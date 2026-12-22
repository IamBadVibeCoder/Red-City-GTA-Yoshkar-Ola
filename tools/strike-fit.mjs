import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {reachFor} from '../src/fighting.js'
import {Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import models from '../public/actors-v6.json' with {type:'json'}
const details=process.argv.includes('--detail')
const cast=new Cast(models)
const castIndex=Array.from({length:12},(_,i)=>i+1)
const actors=[{role:'Даня'},...castIndex.map(index=>({variant:(index-1)*2}))]
const point=new Vector3()
function person(model,yaw,action,duration=.29,r=.43){
  const data={...model,x:0,z:0,speed:0,yaw,hp:100,seatLOD:0}
  const group=cast.create(data)
  group.userData.seed=.519
  group.userData.phase=.2
  cast.pose(group,data,.93,1/60)
  if(action){
    for(let i=0;i<6;i++)cast.pose(group,{...data,...action,punch:action.strike?duration*(1-r*(i+1)/6):0},1+i/60,1/60)
  }
  group.updateMatrixWorld(true)
  return group
}
function positions(group,parts,range=()=>true){
  const rig=group.userData.rig,ids=rig.geometry.attributes.skinIndex
  const bones=rig.skeleton.bones.map(b=>parts.test(b.name))
  const points=[]
  for(let i=0;i<ids.count;i++){
    if(!bones[ids.getX(i)])continue
    rig.getVertexPosition(i,point).applyMatrix4(rig.matrixWorld)
    if(range(point))points.push(point.clone())
  }
  return points
}
const all=[]
// Rasterize skinned target triangles in the plane perpendicular to the
// strike. Thin fingers can fit entirely between two vertices of a coat.
function depthField(group){
  const {rig}=group.userData
  const W=384,H=400,res=300
  const depth=new Float32Array(W*H).fill(-10)
  const idx=rig.geometry.index.array,points=[]
  for(let i=0;i<rig.geometry.attributes.position.count;i++){
    const p=rig.getVertexPosition(i,new Vector3()).applyMatrix4(rig.matrixWorld)
    points.push({x:p.x*res+W/2,y:(p.y-.65)*res,z:p.z})
  }
  for(let i=0;i<idx.length;i+=3){
    const a=points[idx[i]],b=points[idx[i+1]],c=points[idx[i+2]]
    const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),x1=Math.min(W-1,Math.ceil(Math.max(a.x,b.x,c.x)))
    const y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),y1=Math.min(H-1,Math.ceil(Math.max(a.y,b.y,c.y)))
    const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y
    const area=bx*cy-cx*by
    if(Math.abs(area)<1e-5)continue
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const u=((x-a.x)*cy-(y-a.y)*cx)/area,v=((y-a.y)*bx-(x-a.x)*by)/area
      if(u<0||v<0||u+v>1)continue
      depth[y*W+x]=Math.max(depth[y*W+x],a.z+(b.z-a.z)*u+(c.z-a.z)*v)
    }
  }
  return p=>{
    const col=Math.round(p.x*res+W/2),row=Math.round((p.y-.65)*res)
    return row>=0&&row<H&&col>=0&&col<W?depth[row*W+col]:-10
  }
}
for(const guard of [false,true])for(const [id,index] of [...castIndex.map(i=>[0,i]),...castIndex.map(i=>[i,0])]){
  const kind=actors[id]
  const other=person(actors[index],Math.PI,guard?{blocking:true}:null)
  const target=depthField(other)
  for(const [strike,duration] of Object.entries({jab:.29,cross:.34,hook:.41,kick:.51})){
    const group=person(kind,0,{strike},duration)
    const limb=strike==='kick'?'footR':strike==='cross'?'handR':'handL'
    const sample=positions(group,new RegExp('^'+limb+'$'))
    let at=0,x=0,y=0
    for(const a of sample){
      const reach=target(a)-a.z
      if(reach>at){at=reach;x=a.x;y=a.y}
    }
    const result={id,index,strike,guard,reach:+at.toFixed(3),x:+x.toFixed(3),y:+y.toFixed(3),
      front:+Math.max(...sample.map(a=>-a.z)).toFixed(3)}
    all.push(result)
    if(details)console.log(result.id,index,result.guard,result.strike,result.front,result.reach,result.x,result.y)
    group.userData.rig.skeleton.dispose()
  }
  other.userData.rig.skeleton.dispose()
}
const table={open:{},guarded:{}}
for(const guard of [false,true])for(const strike of ['jab','cross','hook','kick']){
  const rows=all.filter(a=>a.strike===strike&&a.guard===guard)
  const row=rows.map(q=>q.reach)
  table[guard?'guarded':'open'][strike]=row
  console.log(guard,strike,row.join(' '))
}

if(process.argv.includes('--write')){
  assert.ok(all.every(a=>a.reach>.6&&a.reach<1.6))
  writeFileSync(new URL('../src/strike-reach.json',import.meta.url),JSON.stringify(table)+'\n')
  process.exit(0)
}
let maxError=0
for(const {id,index,strike,guard,reach} of all){
  const predicted=reachFor({...actors[id],hostile:id!==0,strike},{...actors[index],blocking:guard})
  const error=Math.abs(reach-predicted)
  maxError=Math.max(error,maxError)
  assert.ok(error<.04,JSON.stringify({id,index,strike,guard,reach,predicted,error}))
}
console.log(all.length+' contacts, maximum deviation '+Math.round(maxError*1000)+' mm')
