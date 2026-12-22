import {pathToFileURL} from 'node:url'
import {Vector3,Matrix4} from 'three'
import {Cast} from '../src/render/people.js'
import models from '../public/actors-v6.json' with {type:'json'}

// Validate actual deformed vertices near the photographed handsets, not
// nominal wrist coordinates. All reported separations are metres.
const cast=new Cast(models)
const pt=new Vector3(),transform=new Matrix4()
const names=['handL','handR']
const groups=new WeakMap()
function sets(rig){
  const g=rig.geometry
  const known=groups.get(g)
  if(known)return known
  const parts=[[],[],[]]
  const {position,skinWeight,skinIndex}=g.attributes
  for(let i=0;i<position.count;i++){
    let weight=0,bone
    for(let k=0;k<4;k++){
      const n=skinWeight.getComponent(i,k)
      if(n>weight){weight=n;bone=rig.skeleton.bones[skinIndex.getComponent(i,k)]}
    }
    const j=names.indexOf(bone.name)
    if(j>-1)parts[j].push(i)
    else if(!bone.name.startsWith('arm')&&!bone.name.startsWith('fore')&&
       position.getY(i)>.793&&position.getY(i)<1.334)parts[2].push(i)
  }
  groups.set(g,parts)
  return parts
}

export function photoFit(variant,lod=0,sample=4){
  const n={x:0,z:0,yaw:.91,variant,gesture:'idle',seatLOD:lod,reading:true,cameraLift:1,speed:0,hp:100,
    chat:{photo:{},index:1}}
  const actor=cast.create(n),d=actor.userData
  const {rig,bones}=d
  let left=0,right=0,steps=0,clear=9,tri=0
  for(let i=0;i<sample;i++){
    n.yaw+=.077
    cast.pose(actor,n,3.8+.11*i,1/30)
    actor.updateMatrixWorld(true)
    rig.skeleton.update()
    const {item}=d,g=rig.geometry
    transform.copy(item.matrixWorld).invert().multiply(rig.matrixWorld)
    const hands=sets(rig)
    if(!item?.geometry||item.parent!==bones.handR)throw Error('Missing handset')
    if(!item.geometry.boundingBox)item.geometry.computeBoundingBox()
    tri=item.geometry.index.count/3
    for(let j=0;j<2;j++){
      let nearest=9
      for(const v of hands[j]){
        pt.fromBufferAttribute(g.attributes.position,v)
        rig.applyBoneTransform(v,pt).applyMatrix4(transform)
        nearest=Math.min(nearest,item.geometry.boundingBox.distanceToPoint(pt))
        // Back lenses: X 4…28, Y 37…67, plane Z −10 mm.
        clear=Math.min(clear,Math.hypot(Math.max(0,Math.abs(pt.x-.016)-.012),
          Math.max(0,Math.abs(pt.y-.052)-.015),Math.max(0,pt.z+.010)))
        steps++
      }
      if(j===0)left=Math.max(left,nearest)
      else right=Math.max(right,nearest)
    }
  }
  n.chat=null
  n.reading=false
  n.cameraLift=0
  cast.pose(actor,n,6,1/30)
  const removed=d.item?.parent==null
  cast.dispose(actor)
  return {variant,lod,steps,left,right,clear,tri,removed}
}

export function posingFit(variant,lod=0,side=1){
  const n={x:0,z:0,yaw:0,variant,gesture:'idle',seatLOD:lod,snapshot:1,speed:0,hp:100,
    chat:{photo:{},index:side===1?1:2}}
  const actor=cast.create(n),d=actor.userData,{rig,bones}=d
  cast.pose(actor,n,4,1/30)
  actor.updateMatrixWorld(true)
  rig.skeleton.update()
  const g=rig.geometry,list=sets(rig)
  const skin=i=>{
    pt.fromBufferAttribute(g.attributes.position,i)
    return rig.applyBoneTransform(i,pt).applyMatrix4(rig.matrixWorld)
  }
  const body=[]
  for(const i of list[2]){
    skin(i)
    if(pt.x*side>.055&&pt.z<0)body.push(pt.clone())
  }
  let nearest=9
  for(const i of list[side>0?1:0]){
    skin(i)
    for(const v of body)nearest=Math.min(nearest,v.distanceToSquared(pt))
  }
  const hand=bones[names[side>0?1:0]]
  pt.setFromMatrixPosition(hand.matrixWorld)
  const height=pt.y,depth=pt.z
  cast.dispose(actor)
  return {variant,lod,side,nearest:Math.sqrt(nearest),height,depth}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=[]
  for(let i=0;i<32;i++)for(let lod=0;lod<3;lod++){
    if(i%2===0)data.push(photoFit(i,lod,12))
    else for(const sign of [-1,1])data.push(posingFit(i,lod,sign))
  }
  for(const d of data)console.log(JSON.stringify(d))
}
