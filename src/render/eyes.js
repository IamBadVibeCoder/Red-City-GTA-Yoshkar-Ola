import {BufferAttribute,BufferGeometry} from 'three'
import {surfaceY} from '../geo/water.js'
import {clamp} from './mesh.js'

// Only the colour pass is cropped. A full silhouette stays in the shadow
// pass. Keep the skinned mesh and actual hand attachments for all poses.
const cache=new WeakMap()
const throughScope=new WeakMap()
function body(g,bones,scoped){
  const views=scoped?throughScope:cache
  if(views.has(g))return views.get(g)
  const {skinIndex,position}=g.attributes
  const keep=new Uint8Array(scoped?0:position.count)
  for(let i=0;i<keep.length;i++){
    const name=bones[skinIndex.getX(i)]?.name
    keep[i]=name==='torso'?position.getY(i)<1.399:/^(thigh|shin|foot|arm|fore|hand)/.test(name||'')
  }
  const main=g.index.array,depth=g.userData.depthRange,full=depth?.full||main.length
  const index=new main.constructor(scoped?depth?.count||0:main.length)
  let count=0
  for(let i=0;!scoped&&i<full;i+=3){
    if(!(keep[main[i]]&&keep[main[i+1]]&&keep[main[i+2]]))continue
    index[count++]=main[i];index[count++]=main[i+1];index[count++]=main[i+2]
  }
  const headless=new BufferGeometry()
  // Only indices are unique to this view.
  for(const [key,a] of Object.entries(g.attributes))headless.setAttribute(key,a)
  if(depth){
    index.set(main.subarray(depth.from,depth.from+depth.count),count)
    headless.userData.depthRange={full:count,from:count,count:depth.count}
  }
  headless.setIndex(new BufferAttribute(index.subarray(0,count+(depth?.count||0)),1))
  headless.setDrawRange(0,count)
  headless.boundingBox=g.boundingBox
  headless.boundingSphere=g.boundingSphere
  views.set(g,headless)
  g.addEventListener('dispose',()=>{
    views.delete(g)
    headless.attributes={}
    headless.dispose()
  })
  return headless
}
export function localBody(data,active,scoped=false){
  const rig=data.rig
  if(!active||!rig?.skeleton||!rig.geometry.index)return
  rig.geometry=body(rig.geometry,rig.skeleton.bones,scoped)
  if(scoped&&data.item)data.item.visible=false
  if(data.helmet)data.helmet.visible=false
}

export function eyeLens(graphics,g,cam,wide){
  const p=g.player,r=g.room,s=p.scooter
  const yaw=g.cameraYaw,pitch=clamp(g.pitch,-1.26,1.368)
  const u=Math.sin(yaw),v=-Math.cos(yaw)
  const h=p.ground||0
  const t=g.t||0
  const speed=Math.abs(p.speed||0)
  const swing=g.aiming||s||p.swimming||p.y>.02?0:Math.min(1,speed*.3)
  // The lens is computed before this frame's pose. Extrapolate by the
  // simulated time only so a slow frame doesn't put the bob a step behind.
  const gait=graphics.playerModels?.get(p)?.userData
  const phase=(gait?.phase||0)+(gait?.motionRate||0)*clamp(t-(gait?.poseTime??t),0,.135)
  const sway=(g.aiming?.063:0)+.011*Math.sin(phase*Math.PI*2)*swing
  const bob=.017*Math.cos(phase*Math.PI*4)*swing+.0024*Math.sin(t*2.9)
  const duck=(p.crouch||0)*.449+(p.dodge||0)*.34
  let eye=s?(s.kind==='bicycle'?1.543:s.kind==='motorcycle'?1.427:1.76):g.aiming?1.651:1.627
  let x=p.x,z=p.z,y=h+eye-duck+(p.y||0)+bob
  if(p.swimming)y=surfaceY+Math.max(.253,1.62-p.swimDepth)+.013*Math.sin(t*4)
  else{
    const front=g.weapon?(g.aiming?-.062:.039):.126
    const sx=x+u*front-v*sway,sz=z+v*front+u*sway
    if(!r?.blocked?.(sx,sz,.114,h)&&!s&&!p.terrace){x=sx;z=sz}
    if(r?.headroom)y=Math.min(y,r.headroom(x,z,h)-.134)
  }
  cam.position.set(x,y,z)
  cam.rotation.set(-pitch,-yaw,0,'YXZ')
  const aimed=g.weapon===8?19:53.6
  cam.fov=(g.aiming?aimed:s?71+Math.min(8,speed*.39):68+Math.min(3.2,speed*.51))/Math.pow(wide,.27)
  graphics.camDist=0
  graphics.eyes=true
  graphics.lastCamPlayer=null
}
