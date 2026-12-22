import {pathToFileURL} from 'node:url'
import {Vector3,Matrix4} from 'three'
import {Cast} from '../src/render/people.js'
import models from '../public/actors-v6.json' with {type:'json'}

const cast=new Cast(models)
const pt=new Vector3(),palm=new Vector3(),prev=new Vector3()
const transform=new Matrix4()
const sets=new WeakMap()
function selected(rig){
  const g=rig.geometry
  let set=sets.get(g)
  if(set)return set
  const body=[],hand=[]
  const {position,skinIndex,skinWeight}=g.attributes
  for(let i=0;i<position.count;i++){
    let weight=0,name
    for(let j=0;j<4;j++)if(skinWeight.getComponent(i,j)>weight){
      name=rig.skeleton.bones[skinIndex.getComponent(i,j)].name
      weight=skinWeight.getComponent(i,j)
    }
    if(name==='handL')hand.push(i)
    else if(name!=='armL'&&name!=='foreL'&&position.getX(i)<.044&&
      position.getY(i)<1.17&&position.getY(i)>.28)body.push(i)
  }
  set={body,hand}
  sets.set(g,set)
  return set
}

export function shopperFit(variant,kind=2,lod=0,steps=24){
  const n={variant,seatLOD:lod,shopping:kind,x:364.24,z:-117.42,hp:100,yaw:.52,speed:0}
  const group=cast.create(n),dt=1/30
  const data=group.userData
  data.phase=0
  data.seed=(variant%5)*.732
  const {rig,bones}=data
  let floor=99,space=99,around=0,skinned=0,contact=0,control=0,delta=0,frame=0,error=''
  for(const [gesture,speed] of [['call',0],['walk',1.38],['wave',1.2],['flee',3.76]]){
    n.speed=speed;n.gesture=gesture
    for(let i=0;i<steps;i++){
      if(i===steps>>1)n.yaw+=.056
      n.x+=speed*dt*Math.sin(n.yaw)
      n.z-=speed*dt*Math.cos(n.yaw)
      cast.pose(group,n,frame*dt,dt)
      group.updateMatrixWorld(true)
      rig.skeleton.update()
      const bag=data.market
      if(!bag?.visible||bag.parent!==bones.handL)error='no left hand contact'
      transform.copy(bag.matrixWorld).invert().multiply(rig.matrixWorld)
      const list=selected(rig),pos=rig.geometry.attributes.position
      for(const i of list.body){
        pt.fromBufferAttribute(pos,i)
        rig.applyBoneTransform(i,pt).applyMatrix4(transform)
        const gap=Math.max(Math.abs(pt.x)-(kind===1?.039:.084),-.489-pt.y,
          Math.abs(pt.z)-.159,pt.y+.177)
        space=Math.min(space,gap)
        skinned++
      }
      let m=99
      for(const i of list.hand){
        pt.fromBufferAttribute(pos,i)
        rig.applyBoneTransform(i,pt).applyMatrix4(transform)
        m=Math.min(m,pt.length())
      }
      contact=Math.max(contact,m)
      const verts=bag.geometry.attributes.position
      for(let j=0;j<verts.count;j++){
        pt.fromBufferAttribute(verts,j).applyMatrix4(bag.matrixWorld)
        floor=Math.min(floor,pt.y)
        around=Math.max(around,Math.hypot(n.x-pt.x,n.z-pt.z))
      }
      palm.setFromMatrixPosition(bag.matrixWorld)
      if(frame)delta=Math.max(delta,palm.distanceTo(prev))
      prev.copy(palm)
      control=Math.max(control,bag.geometry.index.count/3)
      frame++
    }
  }
  for(const update of [{ride:{progress:.92}},{ride:null,board:{enter:{x:n.x,z:n.z}}},{board:null,seated:.45},
    {seated:0,gesture:'down'},{hp:0}]){
    Object.assign(n,update)
    cast.pose(group,n,frame++*dt,dt)
    if(data.market.visible)error='poking through seat, door or ground'
  }
  cast.dispose(group)
  return {variant,skin:data.skin,kind,lod,floor,space,contact,around,delta,skinned,triangles:control,error}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const stride=+(process.argv[2]||1)
  for(let i=0;i<32;i+=stride)for(let k=1;k<=3;k++)for(let lod=0;lod<3;lod++)
    console.log(JSON.stringify(shopperFit(i,k,lod)))
}
