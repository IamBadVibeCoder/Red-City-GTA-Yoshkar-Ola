import {deckLocal} from './deck.js'
import {localConductors,contactHeight,poleReach,shoeHeight} from './wires.js'

const {sin,cos,hypot,sqrt,abs,min,max}=Math
const cache=new WeakMap()
export const manualTrolley=c=>!!(c?.seized&&c.transit&&!c.bus&&c.variant===4)

// Intersect a rigid pole with a real cable, including raised bridge spans.
// Only the trailing shoe can collect current. The vehicle itself remains
// free to steer, reverse and roll away from the contact network.
function aboveRoof(c,wires,u,v){
  for(const {a,b} of wires){
    const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz
    if(l<.0001||dx*u-dz*v<.56*sqrt(l))continue
    const t=max(0,min(1,((c.x-a.x)*dx+(c.z-a.z)*dz)/l))
    if((a.x+dx*t-c.x)**2+(a.z+dz*t-c.z)**2<2.6**2)return true
  }
  return false
}
function contacts(c,wires,side,u,v,bend){
  const pivot=deckLocal({x:side*.264,y:3.22,z:-.58},c)
  const px=c.x+pivot.x*v-pivot.z*u,pz=c.z+pivot.x*u+pivot.z*v
  const y=contactHeight-shoeHeight-(c.ground||0)-.015
  const hits=[]
  for(const {a,b} of wires){
    const dx=b.x-a.x,dz=b.z-a.z,dy=(b.h||0)-(a.h||0)
    const length=hypot(dx,dz)
    if(length<.0001)continue
    const alignment=(dx*u-dz*v)/length
    if(alignment<(bend?-.31:.12))continue
    const ax=a.x-px,az=a.z-pz,ay=y+(a.h||0)-pivot.y
    const dot=dx*ax+dz*az+dy*ay,l2=length*length+dy*dy
    const disc=dot*dot-l2*(ax*ax+az*az+ay*ay-poleReach*poleReach)
    if(disc<0)continue
    // Tiny gaps between nominally identical junction endpoints are
    // omitted by the renderer. Clamp the shoe to the drawn endpoint.
    for(let root=0;root<=(bend&&alignment<.7?1:0);root++){
      const raw=(-dot+(root?1:-1)*sqrt(disc))/l2
      if(raw*length<-.025||(raw-1)*length>.025)continue
      const t=max(0,min(1,raw))
      const x=ax+t*dx,z=az+t*dz,h=ay+t*dy
      const back=z*v-x*u,right=x*v+z*u
      if(h<.84||h>3.64)continue
      if(bend?back<.36:back<2.77||abs(right)>4.85)continue
      const rise=(a.h||0)+dy*t
      const tip=deckLocal({x:right+pivot.x,y:y+rise,z:back+pivot.z},c,true)
      const dir=deckLocal({x:(dx*v+dz*u)/length,y:dy/length,z:-alignment},c,true)
      Object.assign(tip,{u:dir.x,v:dir.z,w:dir.y,wireX:px+x,wireZ:pz+z,rise,
        score:right*right*.08+1-alignment})
      hits.push(tip)
    }
  }
  return hits
}

function pair(c,tracks,previous,bend=false){
  const u=sin(c.yaw),v=cos(c.yaw)
  const left=contacts(c,tracks[0],-1,u,v,bend)
  const right=left.length?contacts(c,tracks[1],1,u,v,bend):[]
  let best=null,low=Infinity
  for(const a of left)for(const b of right){
    // At a bend one shoe may be on the next span already. Check the
    // gauge and orientation rather than requiring identical span IDs.
    const dx=b.x-a.x,dz=b.z-a.z,gap=hypot(dx,dz)
    if(dx<.13||gap<.27||gap>1.31||abs(a.rise-b.rise)>.26||a.u*b.u+a.v*b.v<-.05)continue
    const jump=previous?max(...[a,b].map((q,i)=>hypot(q.wireX-previous.tips[i].wireX,
      q.wireZ-previous.tips[i].wireZ))):0
    const score=a.score+b.score+abs(gap-.676)+min(6,jump)*.82
    if(score<low){best={tips:[a,b],jump};low=score}
  }
  // A larger swing is only possible while turning directly under both wires.
  if(!best&&!bend&&aboveRoof(c,tracks[0],u,v)&&aboveRoof(c,tracks[1],u,v))
    return pair(c,tracks,previous,true)
  return best
}

// The dispatch route is cleared during takeover and never saved. Derive
// both poles from vehicle pose and local geometry after every reload.
export function updateTrolley(world,c,dt=0){
  if(!manualTrolley(c))return
  let state=cache.get(c)
  if(!state||state.world!==world||hypot(c.x-state.cx,c.z-state.cz)>8){
    state={cx:c.x,cz:c.z,world,tracks:localConductors(world,c.x,c.z)}
    cache.set(c,state)
  }
  if(state.x!==c.x||state.z!==c.z||state.yaw!==c.yaw||state.h!==c.ground||
     state.grade!==c.grade||state.cross!==c.crossfall||state.fire!==!!c.fire||state.dead!==(c.hp<=0)){
    Object.assign(state,{x:c.x,z:c.z,yaw:c.yaw,h:c.ground,grade:c.grade,cross:c.crossfall,
      fire:!!c.fire,dead:c.hp<=0})
    const previous=c.wireContact
    const next=c.hp<=0||c.fire?null:pair(c,state.tracks,previous)
    if(!next||previous===undefined)c.wireRaise=0
    else if(!previous||next.jump>1.6)c.wireRaise=.85
    c.wireContact=next
  }
  if(c.wireRaise>0)c.wireRaise=max(0,c.wireRaise-dt)
  return !!c.wireContact&&!c.wireRaise
}
