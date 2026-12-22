import {shadePassenger} from '../render/window-light.js'
import {showCard,stowCard} from './rail-ticket.js'

export function stowConductor(state){
  if(!state.conductor)return
  stowCard(state.conductor)
  state.cast.dispose(state.conductor.rig)
  state.conductor=null
}

const ramp=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function visitPassenger(state,context,r){
  if(!context.near||r?.mode!=='passenger'||!r.visit){
    stowConductor(state)
    return
  }
  const {cast,quality,at,time,dt}=context
  if(!state.conductor){
    const n={variant:9,transportDriver:true,hp:100,seatLOD:quality?0:1,speed:0}
    const rig=cast.create(n)
    rig.userData.rig.castShadow=false
    state.conductor={n,rig}
    state.room.add(rig)
  }
  const {n,rig}=state.conductor
  const side=r.side,back=at>0,turn=ramp((r.visit-.42)*2.1)
  // Pass between the two blocks of seats. Approach a rear window from
  // behind the rider. At the front seats use the vestibule instead.
  const facing=back!==r.retiring?0:Math.PI*side
  const seatAngle=Math.atan2(side>0?.96:-1.32,-1.56)
  const sway=Math.sin(time*1.94)*Math.min(.025,context.train.speed*.0014)
  n.x=.218+sway
  n.z=at-1.56+(back?1.95:-1.41)*(1-ramp(r.visit*1.12))
  n.ground=1.332
  n.yaw=facing+(seatAngle-facing)*turn
  const glance=(r.card||0)*(.5+.5*Math.cos(time*2.83))
  n.headPitch=-turn*(.18+.107*glance+(r.listening?.07*Math.cos(time*7):0))
  n.glance=-side*.047*turn+.084*glance
  n.speaking=r.speaking
  n.speechClip=r.speechClip
  n.speed=1.56*(1-ramp((r.visit-.63)*2.84))
  n.leanTo=.065*side*turn
  n.seatLOD=quality?0:1
  cast.pose(rig,n,time,dt)
  showCard(state.conductor,r,time)
  shadePassenger(rig,0,true,true)
}
