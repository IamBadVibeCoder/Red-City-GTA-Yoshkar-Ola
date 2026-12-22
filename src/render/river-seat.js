import {Vector3,Quaternion} from 'three'
import {toStern,fromStern} from '../river-life.js'
import {tourPose} from '../life/river-trip.js'
import {swimmingPose} from './swimmer.js'
import {solveLimb} from './people.js'

const {sin,cos,min,max,atan2,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
const unit=t=>min(1,max(0,t))
const smooth=t=>unit(t)**2*(3-2*unit(t))
const spin=a=>atan2(sin(a),cos(a))

// Hull coordinates. The handrail is at ±.672, deck ±.55, stern
// platform .336 high, backrests end at z=.96, awning y=1.53.
// Each station contains time, pelvis, pitch, yaw, wrists L/R, ankles L/R.
// Mirror the approach for a swimmer using the port gunwale.
const climb=[
  [0,[1.234,-.395,.112],-.39,1.57,[.884,.402,.373],[.899,.389,-.053],[1.41,-1.054,.256],[1.483,-1.083,-.044]],
  [.14,[1.135,-.162,.124],-.509,1.57,[.699,.576,.353],[.698,.585,.19],[1.48,-.77,.315],[1.347,-.71,-.09]],
  [.29,[1.046,.107,.166],-.618,1.53,[.692,.573,.343],[.691,.584,.201],[1.218,-.393,.46],[.969,-.369,-.032]],
  [.43,[.999,.392,.218],-.81,1.36,[.691,.574,.327],[.69,.583,.199],[1.164,-.154,.361],[.914,.172,-.147]],
  [.56,[.953,.648,.302],-.944,1.115,[.687,.574,.356],[.687,.58,.196],[1.107,-.048,.292],[.641,.547,-.073]],
  [.67,[.81,.755,.376],-.904,.835,[.688,.576,.383],[.472,.682,.211],[.963,.155,.458],[.445,.516,-.023]],
  [.782,[.577,.708,.454],-.748,.496,[.63,.69,.36],[.269,.699,.056],[.783,.622,.258],[.265,.488,-.044]],
  [.893,[.383,.678,.48],-.398,.196,[.111,.732,.103],[.607,.652,.26],[.522,.554,.061],[.231,.376,-.068]],
  [1,[.335,.642,.488],-.07,0,[.18,.667,.084],[.672,.576,.317],[.227,.349,-.023],[.443,.609,-.023]]
]

// The first rider clears the port seat before the hero climbs in. Feet
// go around the moulded backrest. At the stern the rudder stays between
// the two boots and a flotation vest remains on the retreating tourist.
const retreat=[
  [0,[-.335,.642,.488],-.07,0,[-.672,.576,.317],[.008,.912,.232],[-.443,.349,-.023],[-.227,.609,-.023]],
  [.153,[-.518,.706,.461],-.428,-.228,[-.689,.61,.296],[-.267,.929,.232],[-.624,.622,.04],[-.226,.403,.012]],
  [.304,[-.756,.777,.497],-.68,-.743,[-.746,.924,.202],[-.735,.997,.847],[-.847,.453,.24],[-.573,.681,.476]],
  [.424,[-.947,.763,.623],-.383,-1.435,[-.738,.982,.124],[-.744,1.083,.894],[-.737,.482,.185],[-.782,.456,.891]],
  [.544,[-1.002,.756,.904],-.268,-2.047,[-.874,.93,.318],[-.748,1.083,.894],[-.874,.303,.557],[-.682,.492,1.187]],
  [.672,[-.927,.76,1.219],-.291,-2.644,[-1.232,.975,.957],[-.748,1.083,.894],[-1.085,.246,1.087],[-.638,.482,1.254]],
  [.796,[-.586,.736,1.355],-.424,-3.15,[-.291,.915,1.075],[-.74,.839,.824],[-.299,.447,1.27],[-.798,.371,1.554]],
  [.914,[-.204,.58,1.293],-.267,-3.245,[.172,.751,1.328],[-.539,.618,1.181],[.091,.139,1.764],[-.418,.207,1.727]],
  [1,[0,.507,1.268],-.111,-PI,[.427,.492,1.241],[-.427,.492,1.241],[.141,.135,1.834],[-.141,.135,1.834]]
]

// Clear the centre ridge with both shoes. The tiller is in front of
// the two hips, so passing behind it does not require standing up.
const swap=[
  [0,[.335,.642,.488],-.07,0,[.184,.667,.084],[.672,.576,.317],[.227,.349,-.023],[.443,.609,-.023]],
  [.172,[.307,.673,.488],-.281,.23,[.009,.913,.231],[.672,.576,.317],[.135,.478,.071],[.449,.53,-.043]],
  [.328,[.254,.724,.49],-.436,.238,[.009,.913,.231],[.668,.58,.317],[-.051,.66,.097],[.371,.528,-.073]],
  [.493,[.031,.754,.47],-.418,.145,[-.164,.827,.228],[.485,.726,.39],[-.29,.547,.009],[.219,.63,.039]],
  [.668,[-.164,.733,.49],-.34,.114,[-.487,.72,.306],[.036,.914,.217],[-.404,.463,-.049],[.022,.677,.113]],
  [.839,[-.313,.658,.49],-.236,.085,[-.664,.575,.318],[.012,.913,.228],[-.443,.35,-.056],[-.183,.544,-.012]],
  [1,[-.335,.642,.488],-.07,0,[-.672,.576,.317],[.008,.913,.231],[-.443,.349,-.023],[-.227,.609,-.023]]
]

const point=new Vector3(),base=new Vector3(),up=new Vector3(0,1,0),across=new Vector3(1,0,0)
const yawQ=new Quaternion(),tip=new Quaternion(),roll=new Quaternion()
const turns=[new Quaternion(),new Quaternion()]
// Interpolate the actual hand and foot positions, not individual
// elbow angles. A half-turn on the rail would otherwise flip an arm
// through the torso when blending between the stroke and the grip.
const distal=['handL','handR','footL','footR']
const reach=()=>({w:new Vector3(),pole:new Vector3(),q:new Quaternion()})
const previous=distal.map(reach),now=distal.map(reach)
function readPose(j,out){
  for(let i=0;i<4;i++){
    const last=j[distal[i]],middle=last.parent,upper=middle.parent
    const {w,pole,q}=out[i]
    q.copy(j.torso.quaternion).multiply(upper.quaternion)
    pole.copy(middle.position).applyQuaternion(q)
    q.multiply(middle.quaternion)
    w.copy(last.position).applyQuaternion(q).add(pole)
    pole.addScaledVector(w,-.5)
    w.add(point.copy(upper.position).applyQuaternion(j.torso.quaternion)).add(j.torso.position)
    q.multiply(last.quaternion)
  }
}
function start(bones){
  base.copy(bones.torso.position)
  turns[0].copy(bones.torso.quaternion)
  turns[1].copy(bones.head.quaternion)
  readPose(bones,previous)
}
function end(bones,t){
  if(t===1)return
  readPose(bones,now)
  bones.torso.position.lerp(base,1-t)
  bones.torso.quaternion.slerp(turns[0],1-t)
  bones.head.quaternion.slerp(turns[1],1-t)
  for(let i=0;i<4;i++){
    const last=bones[distal[i]],mid=last.parent,f=previous[i],k=now[i]
    const bend=k.pole.lerp(f.pole,1-t)
    solveLimb(bones.torso,mid.parent,mid,last,k.w.lerp(f.w,1-t),k.q.slerp(f.q,1-t),bend.x,bend.y,bend.z)
  }
}

function skeleton(data,keys,t,side,time){
  const scale=data.rig.scale,j=data.bones,root=j.torso
  let i=1
  while(i<keys.length-1&&t>keys[i][0])i++
  const a=keys[i-1],z=keys[i],u=unit((t-a[0])/(z[0]-a[0]))
  const f=mix(u,smooth(u),.485)
  function read(k,out){
    const l=a[k],r=z[k]
    out.set(side*mix(l[0],r[0],f),mix(l[1],r[1],f),mix(l[2],r[2],f)).divide(scale)
  }
  read(1,root.position)
  const rear=keys===retreat?smooth((t-.838)/.162):0
  root.position.y+=rear*.171*(scale.y-1)/scale.y
  const lean=mix(a[2],z[2],f)+.014*rear*cos(time*1.471)
  const yaw=mix(a[3],z[3],f)*side+.091*rear*cos(time*.712)
  root.rotation.set(lean,yaw,.047*side*sin(t*PI*2),'YXZ')
  j.head.rotation.set(-lean*.62-.029*rear,(-rear*(.89+.171*sin(time*.95))-.23*sin(t*PI))*side,.043*rear)
  yawQ.setFromAxisAngle(up,yaw)
  const c=cos(yaw),s=sin(yaw)
  for(const k of [-1,1]){
    const limb=k===1?'R':'L'
    read(k*side<0?6:7,point)
    tip.copy(yawQ).multiply(roll.setFromAxisAngle(across,.036+.153*sin(6.28*t)*k))
    solveLimb(root,j['thigh'+limb],j['shin'+limb],j['foot'+limb],point,tip,
      c*k*.222-s,.864,-c-s*k*.222)
    read(k*side<0?4:5,point)
    tip.copy(yawQ).multiply(roll.setFromAxisAngle(across,.063+.146*sin(3.14*t)))
    solveLimb(root,j['arm'+limb],j['fore'+limb],j['hand'+limb],point,tip,
      c*k*.78+s*.54,-.58,c*.54-s*k*.78)
  }
}

function scull(data,o,p,time){
  const j=data.bones,scale=data.rig.scale,yaw=atan2(-p.dx,-p.dz)
  const along=(p.leave?o.duration-o.age:o.age)/o.swim
  const heading=yaw+spin(o.side*PI*.5-yaw)*smooth((along-.695)/.305)
  // Rise to tread water beside the gunwale. A full forward stroke
  // would put the head inside the raised edge of the pontoon.
  const approach=smooth((1-along)*o.swim/.731)
  swimmingPose(j,{swimMix:1,speed:.186+approach*(p.leave?.16:.739),
    stroke:time*1.19,crawl:0},solveLimb)
  const root=j.torso
  root.position.set(p.x/scale.x,(root.position.y-1.35)/scale.y,(p.z+root.position.z)/scale.z)
  root.quaternion.premultiply(yawQ.setFromAxisAngle(up,heading))
}

export function riverSeat(rig,b,owner,hero,time){
  const data=rig.userData,j=data.bones,o=b.change
  if(owner){
    if(!b.returnSeat&&(!b.tour||b.guest))return
    const t=b.returnSeat?b.returnSeat/fromStern:o&&o.mode!=='leave'?unit(o.age/toStern):1
    if(t<.19)start(j)
    skeleton(data,retreat,t,1,time)
    if(t<.19)end(j,smooth(t/.19))
    return
  }
  if(!hero||!o)return
  const p=tourPose(b),t=p.step
  if(p.swap){
    const action=smooth((t-.215)/.785)
    start(j)
    skeleton(data,swap,action,1,time)
    end(j,smooth(action/.21)*smooth((1-action)/.21))
    return
  }
  if(t<.285){
    data.vest.visible=false
    scull(data,o,p,time)
    if(t<=0)return
  }
  start(j)
  skeleton(data,climb,t,o.side,time)
  end(j,smooth(t/.285)*smooth((1-t)/.208))
  data.vest.visible=t>.64
}
