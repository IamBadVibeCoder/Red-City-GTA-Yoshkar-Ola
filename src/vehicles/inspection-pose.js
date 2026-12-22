import * as T from 'three'
import {Batch} from '../render/mesh.js'
import {solveLimb} from '../render/people.js'
import {seatPose} from './passengers.js'
import {clamp} from '../life/math.js'

const V=T.Vector3,Q=T.Quaternion
const forward=new V(),right=new V(),across=new V(),palm=new V(),wrist=new V(),shoulder=new V(),axis=new V()
const target=new V(),held=new V(),pivot=new V(),home=new V(),down=new V(0,-1,0)
const handPose=new Q(),inverse=new Q(),armRest=new Q(),foreRest=new Q(),handRest=new Q()
const smooth=(a,b,t)=>{
  const u=clamp((t-a)/(b-a),0,1)
  return u*u*(3-2*u)
}
const interval=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))

// Fictional two-panel wallet and a small laminated permit. No real
// identifiers, insignia, or font/texture downloads are needed.
function object(book){
  const b=new Batch(),width=book?.16:.108,height=book?.111:.071
  const portrait=book?.041:.019
  b.box(book?0x681923:0xc9a069,0,0,0,width,height,.006)
  for(const s of [-1,1]){
    b.box(0xede1bf,0,0,s*.0033,width-.012,height-.011,.001)
    if(book)b.box(0x591e28,0,0,s*.0041,.007,height,.002)
    b.box(0x65818c,-s*portrait,.006,s*.0042,.032,.046,.001)
    b.box(0xdbbf9b,-s*portrait,.014,s*.005,.015,.021,.001)
    b.box(0x313d44,-s*portrait,-.009,s*.005,.027,.014,.001)
    const line=book?.042:.022
    for(let i=0;i<5;i++){
      const n=i%3
      b.box(i===0?0x77232a:0x57534c,s*(line-.002*n),.021-i*.009,s*.0045,
        (book?.048:.031)-.004*n,.003,.001)
    }
    if(book)b.box(0xbd8238,s*.036,-.033,s*.0045,.043,.01,.002)
  }
  const mesh=new T.Mesh(b.geometry(),new T.MeshStandardMaterial({roughness:.71,vertexColors:true}))
  mesh.visible=false
  return mesh
}

// A single pair of props follows the current visit. They outlive the
// street model when a vehicle switches between cabin and chase views.
function papers(graphics){
  const wallet=object(true),card=object(false)
  graphics.scene.add(wallet,card)
  return {wallet,card,giver:new V(),receiver:new V(),touch:new V()}
}

function reach(group,side,to,k,out,raise=false){
  const {rig,bones:b}=group.userData
  const arm=b['arm'+side],fore=b['fore'+side],hand=b['hand'+side],sign=side==='L'?-1:1
  const grip=palm.set(-sign*.016,-.079,-.008)
  hand.localToWorld(home.copy(grip))
  if(k<=0)return out.copy(home)
  arm.getWorldPosition(shoulder)
  wrist.copy(home).lerp(to,k)
  if(raise){
    const lift=Math.sin(Math.PI*k)
    wrist.y+=.154*lift
    wrist.addScaledVector(forward,-.085*lift)
  }
  axis.subVectors(wrist,shoulder).normalize()
  handPose.setFromUnitVectors(down,axis)
  rig.worldToLocal(wrist)
  rig.getWorldQuaternion(inverse).invert()
  handPose.premultiply(inverse)
  wrist.sub(axis.copy(grip).applyQuaternion(handPose))
  armRest.copy(arm.quaternion)
  foreRest.copy(fore.quaternion)
  handRest.copy(hand.quaternion)
  // Lift the outer elbow over the sill and fold it towards the
  // seatback. A downward bend works on foot, but would cross the door.
  if(raise)solveLimb(b.torso,arm,fore,hand,wrist,handPose,.348,-.042,.824)
  else solveLimb(b.torso,arm,fore,hand,wrist,handPose,sign*.59,-.84,.16)
  // Endpoints follow a smooth arch. Only blend with the free gait near
  // the wheel, otherwise interpolation would pull the wrist off the card.
  const blend=1-smooth(0,raise?.139:.29,k)
  if(blend){
    arm.quaternion.slerp(armRest,blend)
    fore.quaternion.slerp(foreRest,blend)
    hand.quaternion.slerp(handRest,blend)
  }
  return hand.localToWorld(out.copy(grip))
}

function showWallet(state,n,actor,q,time){
  const k=interval(time-q.offered,.18,.61,2.52,3.04)
  if(!(k>0))return
  const s=Math.sin(n.yaw),c=Math.cos(n.yaw)
  const targetY=(n.ground||0)+1.338-(n.atWindow||0)*.144
  held.set(n.x+.393*s-.216*c,targetY,n.z-.393*c-.216*s)
  reach(actor,'L',held,k,state.receiver)
  if(k<.11)return
  const w=state.wallet
  w.visible=true
  w.position.copy(state.receiver)
  w.position.y+=.044*k
  w.rotation.set(-.107,-n.yaw,.071,'YXZ')
  w.scale.setScalar(smooth(.11,.38,k))
}

// Choose a point within the actual opening. A tall cab, an approach
// on the far side or a crowded kerb uses the terminal alone.
function handoff(state,car,group,n,p){
  const to=state.touch
  if(!car){
    const d=Math.hypot(p.x-n.x,p.z-n.z)
    if(d>1.35||d<.57||Math.abs((p.ground||0)-(n.ground||0))>.26)return false
    forward.set(n.x-p.x,0,n.z-p.z).multiplyScalar(1/d)
    right.set(-forward.z,0,forward.x)
    across.copy(forward)
    to.set((p.x+n.x)*.5,((p.ground||0)+(n.ground||0))*.5+1.201,(p.z+n.z)*.5)
      .addScaledVector(right,.147)
    return true
  }
  if(car.inspectorSide!==-1||!group)return false
  const data=group.userData.vehicle
  const pane=data.detailed.userData.windows.find(p=>p.bit===0)
  if(!pane)return false
  const [a,b,c,d]=pane.corners,low=Math.max(a[1],b[1]),high=Math.min(c[1],d[1])
  const z=seatPose(data,car,0).z-.163
  const edge=Math.min(a[0],b[0])
  const highCab=low>1.5
  to.set(edge-(highCab?.231:.128),Math.min(low+(highCab?.182:.207),high-.126),z)
  data.body.localToWorld(to)
  forward.set(Math.sin(car.yaw),0,-Math.cos(car.yaw))
  across.set(forward.z,0,-forward.x)
  const height=to.y-(n.ground||0)
  return highCab?height<1.835&&Math.hypot(n.x-to.x,n.z-to.z,height-1.42)<.676:
    Math.hypot(n.x-to.x,n.z-to.z)<.757&&height<1.86
}

export function inspectionPose(graphics,game){
  const q=game.life.inspection,n=q?.officer,p=game.player
  let state=graphics.papers
  if(state)state.wallet.visible=state.card.visible=false
  if(!n||game.room||q.phase!=='offer'&&q.phase!=='check'||p.ride||p.ragdoll||n.ragdoll)return
  const actor=graphics.playerModels.get(n)
  if(!actor?.visible)return
  state??=graphics.papers=papers(graphics)
  if(q.phase==='offer'){
    showWallet(state,n,actor,q,game.life.time)
    return
  }
  const car=p.car,group=car&&graphics.cars.get(car),data=group?.userData.vehicle
  const hands=data?.cabin?.hands
  const hero=car?data?.crew?.[0]?.actor:graphics.playerModels.get(p)
  if(!hands&&!hero?.visible||!handoff(state,car,group,n,p))return
  const t=2.4-q.left
  const approach=interval(t,.139,.582,.731,1.139)
  const leave=interval(t,1.307,1.793,1.949,2.378)
  const moving=approach+leave
  const take=interval(t,.111,.578,1.97,2.365)
  const read=interval(t,.711,1.102,1.37,1.776)
  const contact=interval(t,.581,.707,1.814,1.942)
  if(!take&&!moving)return
  if(car&&!(car.glassOut&1)&&(!data.pane||data.pane.key!==0||moving>.63&&data.pane.amount<.69))return
  target.copy(state.touch).addScaledVector(across,-.046)
  if(hands)hands.present(target,moving,state.giver)
  else reach(hero,car?'L':'R',target,moving,state.giver,!!car)
  pivot.copy(state.touch).addScaledVector(across,.046)
  const distance=car?.variant===2?.265:.382
  held.set(n.x+Math.sin(n.yaw)*distance-Math.cos(n.yaw)*.123,
    (n.ground||0)+1.297,n.z-Math.cos(n.yaw)*distance-Math.sin(n.yaw)*.123)
  pivot.lerp(held,read)
  reach(actor,'L',pivot,take,state.receiver)
  const card=state.card
  card.visible=t>.244&&t<2.264
  card.position.copy(state.giver).addScaledVector(across,.043)
  target.copy(state.receiver).addScaledVector(across,-.043)
  card.position.lerp(target,contact)
  card.position.y+=car?.012:.019
  card.rotation.set(-Math.PI*.5+.363+.289*read,-Math.atan2(across.x,-across.z)+Math.PI*.5,0,'YXZ')
  // Angle the outer edge gently upwards so the face of the permit
  // is legible from the seat while both thumbs stay on opposite edges.
  if(car)card.rotateY(-.389*(1-read))
  card.scale.setScalar(interval(t,.244,.359,2.159,2.264))
}
