import {Euler,Quaternion,Vector3} from 'three'
import {clamp} from './mesh.js'

const point=new Vector3(),palm=new Vector3(),shoulder=new Vector3()
const turn=new Quaternion(),flat=new Quaternion(),angles=new Euler()
const base={},origin=new Vector3()
const sides=[-1,1]
const limbs=['torso','head',...['L','R'].flatMap(s=>['arm','fore','hand','thigh','shin','foot'].map(k=>k+s))]
for(const name of limbs)base[name]=new Quaternion()
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,t){
  const u=clamp((t-a)/(b-a),0,1)
  return u*u*(3-2*u)
}
const pulse=(a,b,c,d,t)=>ease(a,b,t)*(1-ease(c,d,t))

// Limit the knee to a hinge, even when the lower leg folds back
// against the thigh. This distributes twist across the hip and ankle
// instead of spinning the shin as it approaches full flexion.
const axis=new Vector3(),shin=new Vector3(),hinge=new Vector3(),spin=new Quaternion()
function kneeHinge(thigh,knee,boot){
  axis.copy(knee.position).normalize()
  shin.copy(boot.position).applyQuaternion(knee.quaternion).normalize()
  hinge.crossVectors(shin,axis).normalize()
  spin.setFromAxisAngle(axis,Math.atan2(axis.z*hinge.y-axis.y*hinge.z,hinge.x))
  thigh.quaternion.multiply(spin)
  spin.invert()
  shin.applyQuaternion(spin)
  spin.multiply(knee.quaternion).multiply(boot.quaternion)
  knee.rotation.set(Math.atan2(-shin.z,-shin.y)-Math.atan2(-boot.position.z,-boot.position.y),0,0)
  boot.quaternion.copy(knee.quaternion).invert().multiply(spin)
}

// The plane of the ledge is fixed in world space. Keep the centre of
// the palm just inside the lip as the shoulders move past the hand.
function brace(b,s,side,solve,h,z,grip,vault,t){
  const arm=b['arm'+side]
  shoulder.copy(arm.position).applyQuaternion(b.torso.quaternion).add(b.torso.position)
  const open=vault?pulse(.1,.38,.68,.95,t):pulse(.49,.74,.81,1,t)
  const swing=pulse(0,.085,.12,.27,t)
  point.set(s*(.139+.246*open),-.48+(.34-.06*s)*open,
    -.098+.264*swing-(.081-.178*s)*open).add(shoulder)
  turn.setFromEuler(angles.set(.26+.291*open,s*.09,s*.35,'YXZ'))
  if(grip>0){
    // Reach over the rim before pressing down. Roll the palms flat and
    // keep the elbow clear of both the wall and the ascending knee.
    palm.set(s*(vault?.305:.338),Math.min(h+.042,shoulder.y+.283),z+.036)
    point.lerp(palm,grip)
    const arc=Math.sin(grip*Math.PI)
    point.y+=.17*arc+.045*pulse(.174,.208,.228,.255,t)
    point.x+=s*.073*arc
    point.z-=.276*arc
    if(t<.4)point.z=Math.max(point.z,z+.036+.225*ease(.17,.064,point.y-h)*(1-ease(.814,.998,grip)))
    turn.slerp(flat.setFromEuler(angles.set(1.48,s*.07,s*1.41,'ZXY')),grip)
  }
  solve(b.torso,arm,b['fore'+side],b['hand'+side],point,turn,s*.78,-.46,.92)
}

// Mantle. Extend out of the initial squat, support the body with both
// hands and bring the right foot onto the lip before lifting the left.
function mantle(b,solve,t,h,z,end){
  const load=pulse(0,.084,.093,.24,t)
  const reach=pulse(.066,.285,.476,.72,t)
  const fold=pulse(.235,.592,.638,.958,t)
  const press=pulse(.36,.525,.57,.721,t)
  const high=ease(.9,1.42,h)
  const lean=.25*load+(.17+.429*ease(1.47,.72,h))*reach+.57*fold-.104*high*reach
  const hips=1.008-.136*load-.052*reach-.19*fold-.129*ease(1.1,.64,h)*reach
    -.113*pulse(.535,.663,.691,.78,t)
  const back=Math.max(.083*load+.056*fold,(z+.45+.082*press)*reach,
    (z+.37)*(1-ease(.19,.34,t)))
  b.torso.position.set(-.054*press,hips,back)
  b.torso.rotation.set(-lean,-.081*fold,.091*press,'YXZ')
  b.head.rotation.set(.595*lean+.215*high*reach-.161*press,.081*fold,-.051*press,'YXZ')
  for(const s of sides){
    const lead=s>0,side=lead?'R':'L'
    const grip=pulse(.085,lead?.262:.291,lead?.494:.543,lead?.675:.722,t)
    brace(b,s,side,solve,h,z,grip,false,t)
    const lift=lead?pulse(.123,.36,.484,.644,t):pulse(.144,.31,.581,.785,t)
    const knee=lead?pulse(.236,.476,.566,.776,t):pulse(.4,.621,.663,.837,t)
    const clear=lead?pulse(.466,.591,.615,.698,t):pulse(.519,.696,.718,.802,t)
    const plant=lead?ease(.528,.688,t):ease(.641,.843,t)
    const toe=-.451*lift-.067*knee+.134*clear
    const front=mix(z-(lead?.232:.12),end,ease(lead?.764:.724,1,t))
    const bootZ=mix(back+(lead?-.019:.275)*lift+.073*knee,front,plant)
    const bootY=mix(.106+(lead?.193:.09)*lift+(lead?.094:.056)*knee,Math.max(0,h)+.106,plant)
    point.set(s*(.119+(lead?.17:.04)*knee+.062*lift),bootY+(lead?.159:.109)*clear,bootZ)
    turn.setFromEuler(angles.set(toe,-s*(.077+.254*knee),s*.03*knee,'YXZ'))
    solve(b.torso,b['thigh'+side],b['shin'+side],b['foot'+side],point,turn,
      s*(.135+(lead?.912:.145)*knee),.211*knee,-1)
    kneeHinge(b['thigh'+side],b['shin'+side],b['foot'+side])
  }
}

// Speed vault. Place the left palm on the rail, roll the shoulders and
// pass both heels to the right. The leading leg opens first for landing.
function vault(b,solve,t,h,z){
  const load=pulse(0,.083,.101,.194,t)
  const land=pulse(.782,.917,.927,1,t)
  const push=pulse(.073,.22,.599,.823,t)
  const roll=pulse(.192,.47,.519,.821,t)
  const back=Math.max(0,z+.461)*(1-ease(.157,.367,t))
  const lean=.315*load+.27*land+.66*push-.216*roll
  b.torso.position.set(.182*roll,1.005-.147*load-.146*land-.21*push-.356*roll,
    .048*(load+land)+.141*roll+back)
  b.torso.rotation.set(-lean,-.172*roll,.15*push+.85*roll,'YXZ')
  b.head.rotation.set(.67*lean,.192*roll,-.56*roll,'YXZ')
  for(const s of sides){
    const lead=s>0,side=lead?'R':'L'
    const grip=lead?0:pulse(.053,.21,.492,.663,t)
    brace(b,s,side,solve,h,z,grip,true,t)
    const kick=lead?pulse(.128,.442,.492,.771,t):pulse(.183,.511,.543,.827,t)
    const tuck=lead?pulse(.082,.286,.587,.82,t):pulse(.146,.331,.673,.903,t)
    const stretch=pulse(.585,.771,.835,.946,t)
    const x=s*.112+(lead?.729:.599)*kick-(lead?0:.115*stretch)
    const y=.106+(lead?.305:.177)*tuck-.084*roll
    const depth=back+(lead?.111:.318)*tuck-(lead?.097:.082)*kick-(lead?.155:.114)*stretch
    const clear=ease(-.493,-.151,depth-z)*ease(.495,.236,depth-z)
    point.set(x,Math.max(y,clear*(h+.222)),depth)
    turn.setFromEuler(angles.set(-.47*tuck+.23*roll,-.114*s+.154*kick,.374*kick,'YXZ'))
    solve(b.torso,b['thigh'+side],b['shin'+side],b['foot'+side],point,turn,
      .166*s+(lead?.33:.59)*tuck,(lead?.552:-.025)*tuck,-1)
    kneeHinge(b['thigh'+side],b['shin'+side],b['foot'+side])
  }
}

// A low bonnet or bench takes a high step. Counter-swing the arms
// and tuck the trailing foot until its toe is clear of the edge.
function stepUp(b,solve,t,h,z,end,vault){
  const load=pulse(0,.1,.132,.24,t)
  const land=pulse(.74,.884,.92,1,t)
  const air=pulse(.07,.31,.581,.85,t)
  const back=Math.max(0,z+.41)*(1-ease(.239,.47,t))
  const tilt=.32*air+.187*(load+land)
  b.torso.position.set(-.04*air,1.005-.141*load-.117*land-.073*air,back+.05*load)
  b.torso.rotation.set(-tilt,-.17*air,.034*air,'YXZ')
  b.head.rotation.set(.53*tilt,.154*air,0)
  for(const s of sides){
    const lead=s>0,side=lead?'R':'L'
    const lift=lead?pulse(.067,.37,.449,.732,t):pulse(.221,.455,.655,.87,t)
    const advance=lead?ease(.235,.563,t):ease(.481,.798,t)
    const planted=vault?(lead?-.13:.038)*air:mix(z-(lead?.186:.12),end,ease(.682,.98,t))
    const depth=mix(back+(lead?.036:.208)*lift,planted,advance)
    const clear=ease(.438,.219,depth-z)*(vault?ease(-.302,-.128,depth-z):1)
    const height=.108+(lead?.318:.187)*lift
    point.set(s*(.115+.07*lift),Math.max(height,(h+.117+.056*lift)*clear),depth)
    turn.setFromEuler(angles.set(-.247*lift,-.114*s,.03*s*lift,'YXZ'))
    solve(b.torso,b['thigh'+side],b['shin'+side],b['foot'+side],point,turn,
      s*(.173+.198*lift),.061*lift,-1)
    kneeHinge(b['thigh'+side],b['shin'+side],b['foot'+side])
    b['arm'+side].rotation.set(-.171-.42*load-s*.59*air,s*.11,s*(.092+.317*air))
    b['fore'+side].rotation.set(.414+(.485-.217*s)*air,-s*.13,0)
  }
}

export function climbPose(group,n,solve){
  const a=n.climb,t=a.phase
  const blend=ease(0,.108,t)*(1-ease(.947,1,t))
  if(!blend)return
  const {rig,bones:b}=group.userData
  if(blend<1){
    origin.copy(b.torso.position)
    for(const name of limbs)base[name].copy(b[name].quaternion)
  }
  const co=Math.cos(n.yaw),si=Math.sin(n.yaw)
  const z=((a.edgeZ-n.z)*co-(a.edgeX-n.x)*si)/rig.scale.z
  const h=(a.ledge-n.ground-.014)/rig.scale.y
  const end=((a.to.z-n.z)*co-(a.to.x-n.x)*si)/rig.scale.z
  if(a.ledge-a.from.ground<.86)stepUp(b,solve,t,h,z,end,a.kind==='vault')
  else if(a.kind==='vault')vault(b,solve,t,h,z)
  else mantle(b,solve,t,h,z,end)
  if(blend<1){
    b.torso.position.lerp(origin,1-blend)
    for(const name of limbs)b[name].quaternion.slerp(base[name],1-blend)
  }
}
