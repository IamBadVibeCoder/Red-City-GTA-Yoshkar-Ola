import {pathToFileURL} from 'node:url'
import {Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import models from '../public/actors-v6.json' with {type:'json'}

// Quantify shoe slip during a stationary half-turn, including the last
// step after turning. Measure actor-space outsole vertices after skinning.
const cast=new Cast(models)
const pt=new Vector3()
const shoes=new WeakMap()
function soles(rig){
  const g=rig.geometry
  if(shoes.has(g))return shoes.get(g)
  const {skinIndex,skinWeight,position}=g.attributes
  const indices=[[],[]]
  for(let i=0;i<position.count;i++){
    if(position.getY(i)>.042)continue
    for(let k=0;k<4;k++){
      if(skinWeight.getComponent(i,k)<.58)continue
      const {name}=rig.skeleton.bones[skinIndex.getComponent(i,k)]
      if(name==='footR'||name==='footL')indices[Number(name==='footL')].push(i)
    }
  }
  shoes.set(g,indices)
  return indices
}
const round=x=>+x.toFixed(5)

export function pivotFit(variant,spin,dt=1/30,lod=0,enable=true){
  const n={x:0,z:0,yaw:3.09,variant,hp:100,speed:0,walk:enable?{}:null,gesture:'idle',seatLOD:lod}
  const actor=cast.create(n),data=actor.userData,{bones,rig}=data
  data.seed=(variant%5)*.81
  data.phase=0
  let low=1,high=-1,both=-1,rate=0,travel=0,slide=0,support=0,close=1
  const boots=[bones.footR,bones.footL]
  const prior=[new Vector3(),new Vector3()]
  const until=Math.PI/Math.abs(spin)
  const loops=Math.ceil((until+.56)/dt)
  let settled=0
  for(let i=0;i<=loops;i++){
    const t=i*dt
    n.yaw=Math.atan2(Math.sin(3.09+Math.min(until,t)*spin),Math.cos(3.09+Math.min(until,t)*spin))
    cast.pose(actor,n,t,dt)
    actor.updateMatrixWorld(true)
    rig.skeleton.update()
    const {position}=rig.geometry.attributes
    let floor=1,slow=Infinity
    for(const [side,list] of soles(rig).entries()){
      if(!list.length)throw Error('Missing sole')
      let y=1
      for(const j of list){
        pt.fromBufferAttribute(position,j)
        rig.applyBoneTransform(j,pt).applyMatrix4(rig.matrixWorld)
        if(pt.y<y)y=pt.y
      }
      const foot=pt.setFromMatrixPosition(boots[side].matrixWorld)
      if(i){
        const d=foot.distanceTo(prior[side])
        rate=Math.max(rate,d/dt)
        if(t<=until){
          travel+=d
          const move=Math.hypot(foot.x-prior[side].x,foot.z-prior[side].z)
          if(y<.011)slide+=move
          slow=Math.min(slow,move)
        }
      }
      prior[side].copy(foot)
      low=Math.min(low,y)
      high=Math.max(high,y)
      floor=Math.min(floor,y)
      if(i===loops)settled=Math.max(settled,y)
    }
    if(i&&t<=until)support+=slow
    close=Math.min(close,prior[0].distanceTo(prior[1]))
    both=Math.max(both,floor)
  }
  cast.dispose(actor)
  return {variant,spin,lod,low:round(low),high:round(high),both:round(both),rate:round(rate),travel:round(travel),
    slide:round(slide),support:round(support),close:round(close),settled:round(settled)}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const all=process.argv.includes('--full'),results=[]
  for(const spin of [2.69,-3.74,5.45,-5.45]){
    for(let variant=0;variant<32;variant+=all?1:7)results.push(pivotFit(variant,spin))
  }
  if(process.argv.includes('--detail'))for(const row of results)console.log(JSON.stringify(row))
  for(const key of ['low','high','both','rate','travel','slide','support','close','settled']){
    const xs=results.map(r=>r[key])
    console.log(key,Math.min(...xs),round(xs.reduce((a,b)=>a+b)/xs.length),Math.max(...xs))
  }
}
