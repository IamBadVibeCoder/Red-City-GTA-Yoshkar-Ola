import {Euler,Vector3,Quaternion} from 'three'
import {solveLimb} from './people.js'

const target=new Vector3(),palm=new Vector3(),q=new Quaternion(),euler=new Euler()
const local=new Vector3(),seatOffset=new Vector3(),axis=new Vector3(0,1,0)
const wavePalm=new Quaternion()
const tangent=new Quaternion().setFromEuler(new Euler(Math.PI*.5,0,0))
const tilted=new Quaternion().setFromEuler(new Euler(Math.PI*.5+.72,0,0))

// Rotate the shoulders a little with the gaze. Re-solving both arms
// and legs afterwards preserves the steering and floor contact points.
export function reactSeated(actor,n,dt){
  const d=actor.userData,b=d.bones
  if(!b)return
  const driver=!!n.motorist
  const gain=1-Math.exp(-Math.min(.172,dt)*13.2)
  const turn=d.shoulder=(d.shoulder||0)*(1-gain)+(n.leanTo||0)*gain
  const recoil=d.tense=(d.tense||0)*(1-gain)+(n.tension||0)*gain
  b.torso.rotation.y-=turn*(driver?.193:.257)
  b.head.rotation.y+=turn*(driver?.136:.177)
  b.torso.rotation.x-=recoil*(driver?.083:.131)
  b.head.rotation.x+=recoil*.089
  if(recoil>.008&&!driver){
    b.foreL.rotation.x+=recoil*.448
    b.foreR.rotation.x+=recoil*.612
  }
}

export function restHands(actor,lift=0){
  const {bones:b,skin}=actor.userData
  if(!b)return
  // Follow the re-solved knee rather than the original walking pose.
  for(const sign of [-1,1]){
    const side=sign<0?'L':'R'
    const thigh=b['thigh'+side],shin=b['shin'+side]
    target.copy(shin.position).applyQuaternion(thigh.quaternion).add(thigh.position)
      .applyQuaternion(b.torso.quaternion).add(b.torso.position)
    const gesture=sign>0?lift:0
    // Let the palm touch the thigh just behind the kneecap. The speaker
    // lifts their right hand, then settles it back on the same spot.
    target.x-=sign*.017
    target.y+=(skin==='knitter'||skin==='editor'?.079:.088)+gesture*.19
    target.z+=.094-gesture*.043
    q.setFromEuler(euler.set(1.451+gesture*.68,sign*.202,sign*(1.17-gesture*.73),'ZXY'))
    solveLimb(b.torso,b['arm'+side],b['fore'+side],b['hand'+side],target,q,sign*.51,-.82,.38)
  }
}

// The seat position is the hip joint, 8 cm above the upholstery.
// Cast.pose has already animated idle breathing and head movement.
// Coordinates of all contact points are relative to the parent chassis.
export function placeSeated(actor,seat){
  const {rig,bones:b}=actor.userData
  const {x,y,z,scale=1,yaw=0,wheel,floor}=seat
  actor.rotation.set(0,yaw,0)
  actor.scale.setScalar(scale)
  if(!b){actor.position.set(x,y,z);return}
  seatOffset.copy(b.torso.position).multiply(rig.scale).multiplyScalar(scale).applyAxisAngle(axis,yaw)
  actor.position.set(x,y+.08*scale,z).sub(seatOffset)
  if(!wheel&&floor==null)return
  const inverse=local.copy(rig.scale).multiplyScalar(scale)
  for(const name of ['L','R']){
    const sign=name==='L'?-1:1
    if(floor!=null){
      const hip=b['thigh'+name]
      const ankle=(floor-actor.position.y)/inverse.y+.106
      const forward=seat.legroom??(wheel?.51:.393)
      const offset=seat.pedals||0
      target.set(hip.position.x+sign*.055+offset/inverse.x,ankle,-(forward+sign*(wheel?.032:.019))/inverse.z)
      q.setFromEuler(euler.set(0,-sign*.105,0))
      solveLimb(b.torso,hip,b['shin'+name],b['foot'+name],target,q,sign*.096+offset,0,-1)
    }
    if(!wheel)continue
    // A small correction toward the front of the seat limits the reach
    // needed for shorter arms. The wrists follow the steering rim.
    const [cx,cy,cz,r,tilt=0,turn=0]=wheel
    const a=(sign===1?.286:Math.PI-.286)+turn
    const u=r*Math.cos(a),v=r*Math.sin(a)
    target.set(cx+u,cy+Math.cos(tilt)*v,cz+Math.sin(tilt)*v)
    const wave=sign>0?seat.waveThrough||0:0
    if(wave){
      // A single short sweep over the rim. Keep the elbow below the
      // window and interpolate back to the actual wheel position.
      const sweep=seat.sweep||0
      target.x+=(cx+.199+sweep-target.x)*wave
      target.y+=(cy+.223+.071*sweep-target.y)*wave
      target.z+=(cz+.042-target.z)*wave
    }
    target.sub(actor.position).applyAxisAngle(axis,-yaw).divide(inverse)
    // The opening inside the four fingers follows the rim's tangent. The
    // opposed thumbs are on the upper edge, palms towards the wheel centre.
    const transit=actor.userData.skin==='pilot'||actor.userData.skin==='pilotF'
    if(actor.userData.grip==='wheel'||actor.userData.grip==='rail'||actor.userData.grip==='wave')
      q.setFromEuler(euler.set(tilt,0,sign*.286+turn,'XYZ')).multiply(transit?tilted:tangent)
    else q.setFromEuler(euler.set(1.34+.24*tilt,sign*.13,sign*1.264+turn,'ZXY'))
    if(wave){
      wavePalm.setFromEuler(euler.set(2.764,-.933,.133-2.67*(seat.sweep||0),'ZYX'))
      q.slerp(wavePalm,wave)
    }
    palm.set(0,-.071,-.011).applyQuaternion(q)
    target.sub(palm)
    solveLimb(b.torso,b['arm'+name],b['fore'+name],b['hand'+name],target,q,
      sign*(sign<0&&seat.leftElbow!=null?seat.leftElbow:transit?.81:.68),transit?-1:-.81,transit?.48:.207)
  }
}
