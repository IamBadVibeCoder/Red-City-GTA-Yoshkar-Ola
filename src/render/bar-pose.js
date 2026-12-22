import {Euler,Vector3,Quaternion} from 'three'
import {clamp} from './mesh.js'

const point=new Vector3(),palm=new Vector3()
const angles=new Euler(),turn=new Quaternion()
const upper=new Quaternion(),lower=new Quaternion(),end=new Quaternion()
const smooth=v=>{const x=clamp(v,0,1);return x*x*(3-2*x)}

// Local +Z points toward the approach. At full extension the wrists are
// slightly in front of the shoulders. Pulling raises the chin past the bar
// before bringing the chest toward it. The torso stays behind the beam.
export function barPose(group,n,t,solve){
  const a=n.pullUp
  if(a.phase==='walk')return
  const {bones:b,leg,rig}=group.userData
  const contact=a.hand,lift=a.weight,dip=a.knees||0
  const tremor=(1-a.grip)*.006*contact*Math.sin(t*17)
  const lean=lift*.041
  group.position.y+=a.h
  rig.position.y=0
  b.torso.position.set(.007*contact*Math.sin(t*3.1),
    leg.root-.004-.098*dip+tremor,-lean+.039*dip+.024*Math.sin(t*2.7)*contact)
  b.torso.rotation.set(.053*contact-.225*dip+.052*Math.sin(Math.PI*lift),0,-tremor)
  b.head.rotation.set(.254*contact-.139*lift,.016*Math.sin(t),0)
  for(const sign of [-1,1]){
    const id=sign<0?'L':'R'
    const thigh=b['thigh'+id],shin=b['shin'+id],foot=b['foot'+id]
    const airborne=smooth(a.h/.162)
    // Tuck the heels behind the hips, keeping the knees on the near
    // side of the ladder. During landing both ankles stay on the ground.
    point.set(sign*(.112-.061*airborne),.106+.119*airborne+.042*lift,
      .063+.372*airborne+.066*lift)
    turn.setFromEuler(angles.set(-.37*airborne,sign*.057,sign*.041*airborne,'XYZ'))
    solve(b.torso,thigh,shin,foot,point,turn,sign*.137,0,-1)
    const arm=b['arm'+id],fore=b['fore'+id],hand=b['hand'+id]
    upper.copy(arm.quaternion);lower.copy(fore.quaternion);end.copy(hand.quaternion)
    turn.setFromEuler(angles.set(2.84-.38*lift,sign*.11,sign*-.09,'YXZ'))
    palm.set(0,-.071,-.011).applyQuaternion(turn)
    point.set(sign*.281,(a.bar.height-a.bar.ground-a.h-.014)/rig.scale.y,-.191).sub(palm)
    solve(b.torso,arm,fore,hand,point,turn,sign*.64,-.91,.158)
    if(contact<1){
      arm.quaternion.slerp(upper,1-contact)
      fore.quaternion.slerp(lower,1-contact)
      hand.quaternion.slerp(end,1-contact)
    }
  }
}
