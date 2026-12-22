import {Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import models from '../public/actors-v6.json' with {type:'json'}
import {barStep,takeBar,doPull,leaveBar,matPoint} from '../src/pull-up.js'
import assert from 'node:assert/strict'
const cast=new Cast(models)
const pt=new Vector3()
let handError=0,maxChange=0,samples=0,poses=0,bottom=1,chin=0,closest=1
for(const yaw of [-.217,0,.92,-1.69,2.4]){
  const bar={x:5180.744,z:-2283.781,yaw,height:2.251,ground:0}
  const p={...matPoint(bar),hp:100,role:'Даня',speed:0}
  const g={player:p,life:{},enemies:[],save(){},hint(){},sound:{fx(){}}}
  const actor=cast.create(p),{bones}=actor.userData
  const left=new Vector3()
  takeBar(g,bar)
  for(let i=0;i<420;i++){
    const a=p.pullUp
    if(!a)break
    if(a.phase==='hang'&&a.count===2)leaveBar(g)
    else if(a.phase==='hang'&&a.seconds>.248)doPull(a)
    barStep(g,1/60)
    if(!p.pullUp)break
    cast.pose(actor,p,i/60,1/60)
    actor.updateMatrixWorld(true)
    const b=actor.userData.rig
    b.skeleton.update()
    poses++
    if(a.phase==='walk')continue
    for(const sign of [-1,1]){
      const wrist=bones[sign===1?'handR':'handL']
      const palm=wrist.localToWorld(pt.set(0,-.071,-.011))
      if(sign===-1){
        if(left.y&&left.distanceTo(palm)>maxChange){maxChange=left.distanceTo(palm);if(process.env.DETAIL)console.log("change",i,a.phase,a.h,maxChange)}
        left.copy(palm)
      }
      if(a.hand===1){
        const x=bar.x+sign*.281*Math.cos(bar.yaw)
        const z=bar.z+sign*.281*Math.sin(bar.yaw)
        const distance=Math.hypot(palm.x-x,palm.y-bar.height,palm.z-z)
        if(distance>handError){handError=distance;if(process.env.DETAIL)console.log("distance",i,a.phase,sign,a.h,handError)}
        samples++
      }
    }
    if(yaw!==0)continue
    // Use the deformed vertices of shoes and face. Hair does not define
    // a chin; the lowest facial surface has a jaw or head parent.
    let low=Infinity,face=Infinity
    const {position,skinIndex}=b.geometry.attributes
    for(let j=0;j<position.count;j++){
      const part=b.skeleton.bones[skinIndex.getX(j)]?.name
      if(!['footL','footR','head','jaw'].includes(part))continue
      b.getVertexPosition(j,pt).applyMatrix4(b.matrixWorld)
      if(!Number.isFinite(pt.y))throw Error('Invalid pose')
      if(part.startsWith('foot'))low=Math.min(low,pt.y)
      else{
        closest=Math.min(closest,Math.hypot(pt.y-bar.height,pt.z-bar.z))
        face=Math.min(face,pt.y)
      }
    }
    bottom=Math.min(bottom,low)
    if(a.weight>.999)chin=Math.max(chin,face-bar.height)
    if(process.env.DETAIL&&i%3===0)console.log(i,a.phase,...[a.weight,low,face-bar.height].map(n=>n.toFixed(3)))
  }
  cast.dispose(actor)
}
console.log(JSON.stringify({samples,poses,handError,bottom,closest,chin,maxChange}))
assert.ok(samples>800&&handError<.003)
assert.ok(bottom>-.018&&closest>.025&&chin>.02)
assert.ok(maxChange<.147)
