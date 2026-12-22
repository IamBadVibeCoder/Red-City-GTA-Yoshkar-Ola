import {BufferGeometry,Color,DoubleSide,Euler,Float32BufferAttribute,Mesh,
  MeshBasicMaterial,Quaternion,Vector3} from 'three'
import {solveLimb} from '../render/people.js'

// The two levels of detail share the wrist axes. Model the ticket around
// the gap between the opposed thumb and index finger.
// The front is the +X side. Positive local Y points along the upper edge.
function ticket(){
  const paper=0xf0dfb8,navy=0x203646,ink=0x9f3f32,teal=0x366766
  const p=[],tints=[],index=[],color=new Color()
  function vertex(x,y,d){
    p.push(d*.001,(x-170)*.001,(y-67)*.001)
    tints.push(color.r,color.g,color.b)
  }
  function block(c,x,y,w,h,d){
    const i=p.length/3
    color.setHex(c)
    vertex(x,y,d);vertex(x+w,y,d);vertex(x+w,y+h,d);vertex(x,y+h,d)
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  function seal(c,x,y){
    color.setHex(c)
    const i=p.length/3
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4,b=i+k*2,e=i+(k+1)%8*2
      for(const r of [12,16])vertex(x+r*Math.cos(a),y+r*Math.sin(a),1.2)
      index.push(b,b+1,e,e,b+1,e+1)
    }
    block(c,x-7,y-2,14,4,1.3)
  }
  block(paper,0,0,184,86,0)
  block(ink,0,0,184,6,.45)
  block(navy,0,81,184,5,.45)
  block(navy,10,14,75,7,.6)
  block(teal,10,26,51,3,.6)
  block(teal,10,39,75,24,.6)
  for(let i=0;i<5;i++)block(paper,15+i*14,44,9,10,1.1)
  block(ink,9,62,77,5,1.1)
  block(navy,6,70,83,3,1.1)
  block(teal,98,19,64,5,.6)
  seal(ink,114,49);seal(teal,150,49)
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(p,3))
  geometry.setAttribute('color',new Float32BufferAttribute(tints,3))
  geometry.setIndex(index)
  const slip=new Mesh(geometry,new MeshBasicMaterial({side:DoubleSide,vertexColors:true}))
  slip.name='Билет у окна'
  return slip
}

const arm=new Quaternion(),fore=new Quaternion(),palm=new Quaternion()
const grip=new Quaternion(),wrist=new Vector3(),angles=new Euler()

export function showCard(actor,r,time){
  if(!r.card){
    if(actor.ticket)actor.ticket.visible=false
    return
  }
  const b=actor.rig.userData.bones,s=r.side
  const upper=s>0?b.armR:b.armL,lower=s>0?b.foreR:b.foreL,hand=s>0?b.handR:b.handL
  if(!actor.ticket){
    actor.ticket=ticket()
  }
  // Hold with the inside hand, keeping the elbow away from the seat backs.
  // At lower detail each pair of fingers shares a polygonal shell. Register
  // the edge on both contact surfaces even after a quality change.
  const slip=actor.ticket,full=actor.rig.userData.lod===0
  if(slip.parent!==hand)hand.add(slip)
  slip.scale.x=s
  slip.position.set(full?-.02225*s:s>0?-.0246:.0263,full?-.097:-.093,-.046)
  slip.rotation.z=s*(full?.088:s>0?.170:.177)
  slip.visible=true
  const f=r.card*r.card*(3-2*r.card)
  const breath=Math.sin(time*2.39),beat=Math.cos(time*3.746)
  const level=b.torso.position.y+upper.position.y
  arm.copy(upper.quaternion)
  fore.copy(lower.quaternion)
  palm.copy(hand.quaternion)
  // Rotate the forearm inwards to show the printed face to the passenger.
  wrist.set(s*(.322+.012*beat),level-.045+.009*breath,-.318-.036*beat)
  grip.setFromEuler(angles.set(1.71+.09*beat,s*(1.235+.139*breath),s*.067*beat,'YXZ'))
  solveLimb(b.torso,upper,lower,hand,wrist,grip,s*.056,-1,.072)
  if(f<1){
    upper.quaternion.slerp(arm,1-f)
    lower.quaternion.slerp(fore,1-f)
    hand.quaternion.slerp(palm,1-f)
  }
}

export function stowCard(actor){
  const slip=actor.ticket
  if(!slip)return
  slip.removeFromParent()
  slip.geometry.dispose()
  slip.material.dispose()
  actor.ticket=null
}
