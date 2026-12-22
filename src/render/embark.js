import * as T from 'three'
import {stage} from '../geo/landing-stage.js'
import {transferPose} from '../embark.js'
import {mooring} from '../boating.js'
import {surfaceY} from '../geo/water.js'
import {solveLimb} from './people.js'

const {min,max,sin,cos}=Math
const mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>t*t*(3-2*t)
// Contacts in the same local space as the crank, rails and backrests.
// time, hip xyz, torso pitch and twist, left/right heel & wrist.
const frames=[
  [0,[-.81,1.352,2.068],-.055,0,[-.918,.507,2.05],[-.702,.507,2.061],[-1.077,1.286,2.014],[-.536,1.29,1.939]],
  [.14,[-.843,1.247,1.85],-.308,-.034,[-.918,.507,2.05],[-.613,.708,1.672],[-1.093,1.297,1.711],[-.551,1.202,1.247]],
  [.26,[-.99,1.125,1.518],-.547,.067,[-.918,.524,2.045],[-.599,.511,1.256],[-1.285,1.149,1.481],[-.553,.991,.926]],
  [.38,[-1.056,.983,1.269],-.87,.064,[-1.082,.697,1.568],[-.599,.511,1.256],[-1.253,.984,.975],[-.553,.991,.926]],
  [.5,[-1.012,.895,.925],-.977,-.015,[-.803,.633,.882],[-.599,.511,1.256],[-1.146,.833,.695],[-.64,.976,.925]],
  [.61,[-.869,.809,.691],-.955,-.273,[-.783,.511,.767],[-.429,.865,.661],[-.853,.788,.345],[-.305,.966,.697]],
  [.719,[-.713,.762,.566],-.738,-.434,[-.783,.511,.767],[-.391,.688,-.011],[-.69,.591,.306],[-.041,.889,.239]],
  [.821,[-.525,.735,.48],-.696,-.228,[-.738,.763,.312],[-.227,.609,-.023],[-.69,.591,.306],[.024,.922,.237]],
  [.936,[-.34,.666,.476],-.332,-.098,[-.45,.388,-.053],[-.227,.609,-.023],[-.696,.593,.306],[.024,.922,.237]],
  [1,[-.335,.642,.488],-.053,0,[-.443,.349,-.023],[-.227,.609,-.023],[-.696,.593,.306],[.024,.922,.237]]
]
const q=new T.Quaternion(),v=new T.Vector3(),axis=new T.Vector3(1,0,0)
const local=(x,z)=>({x:mooring.x-stage.c*x+stage.s*z,z:mooring.z-stage.s*x-stage.c*z})
export function walkToBerth(n){
  const k=transferPose(n.boat)
  if(k.step>0)return n
  return {...n,...local(k.x,k.z),yaw:k.yaw,speed:k.speed,ground:stage.floating}
}
export function stepOver(rig,ship,b){
  const d=rig.userData,j=d.bones,root=j.torso,k=transferPose(b)
  const t=k.step
  if(!t){
    rig.rotation.set(0,-k.yaw,0)
    if(d.vest)d.vest.visible=false
    return
  }
  rig.position.copy(ship.position)
  rig.quaternion.copy(ship.quaternion)
  d.vest.visible=t>.469
  let i=1
  while(frames[i][0]<t)i++
  const a=frames[i-1],z=frames[i],f=(t-a[0])/(z[0]-a[0])
  const h=f*.43+smooth(f)*.57
  function at(i,out){
    const l=a[i],r=z[i]
    out.set(mix(l[0],r[0],h),mix(l[1],r[1],h),mix(l[2],r[2],h))
  }
  at(1,root.position)
  root.rotation.set(mix(a[2],z[2],h),mix(a[3],z[3],h),.095*sin(t*3.141)*cos(t*6.28),'YXZ')
  j.head.rotation.set(-root.rotation.x*.39+.06,-.261*sin(t*3.14),.027)
  for(const sign of [-1,1]){
    const side=sign===1?'R':'L'
    at(sign===1?5:4,v)
    q.setFromAxisAngle(axis,.04+.18*sin(6.28*t)*sign)
    solveLimb(root,j['thigh'+side],j['shin'+side],j['foot'+side],v,q,sign*.314,.863,-.94)
    at(sign===1?7:6,v)
    q.setFromAxisAngle(axis,sign===1?.117:.034)
    solveLimb(root,j['arm'+side],j['fore'+side],j['hand'+side],v,q,sign*.768,-.41,.84)
  }
}
export function pierLens(g,cam,wide){
  const b=g.player.boat,o=transferPose(b),t=o.blend
  const shoulder=-.567*(1-t)
  const a=local(o.x*(1-t),o.z*(1-t))
  const y=b.yaw+Math.atan2(sin(o.camera),cos(o.camera))*(1-t)+.253*sin(t*3.14)
  const pitch=mix(min(.6,max(-.09,o.pitch)),.212,t)+.25*sin(t*3.14)
  const d=mix(4.31,5.56,t)
  const x=a.x+cos(y)*shoulder,z=a.z+sin(y)*shoulder
  const height=mix(stage.floating+1.559,surfaceY+.946,t)
  cam.position.set(x-sin(y)*d,height+pitch*d,z+cos(y)*d)
  cam.lookAt(x+sin(y)*.88*t,height-.0557*t,z-cos(y)*.88*t)
  cam.fov=mix(44.2,51,t)/Math.pow(wide,.34)
  return d
}
