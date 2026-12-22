// A seated passenger responds to a specific boarding call. The aisle is
// traversed in the same local metres as a walking player. The passenger
// yields if the player or anyone else is crossing and waits for a gap.
const distance=(n,x,z)=>Math.hypot(n.x-x,n.z-z)
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a))
const ease=t=>t*t*(3-2*t)
export function connection(actor,rail){
  const {x,z}=actor,stand=rail?1.088:.988
  const path=rail?
    [[2.136,stand],[2.058,4.983],[.603,6.358],[.496,7.996]]:
    [[1.008,stand],[.868,5.336],[.484,6.033],[.434,7.094]]
  const state={actor,phase:'seated',trip:null}
  const elbow=rail?1.21:.917
  let elapsed=0,index=0
  state.call=trip=>{
    if(state.phase!=='seated'||!trip.boarding)return
    state.trip={...trip}
    state.phase='notice'
    actor.trip=state
    actor.phone=false
  }
  state.update=(dt,room,p)=>{
    if(!state.trip||actor.offstage)return
    if(room.alarm){
      actor.speed=0
      return
    }
    const blocked=(u,v)=>{
      const close=n=>distance(n,u,v)<.75&&distance(n,u,v)<distance(n,actor.x,actor.z)
      return close(p)||room.visitors.some(close)
    }
    if(state.phase==='notice'){
      elapsed+=dt
      actor.glance=-Math.min(.59,elapsed*.846)
      actor.headPitch=.102
      if(elapsed>elbow&&!blocked(x,stand)){
        elapsed=0
        state.phase='rise'
        actor.bench={amount:1}
      }
    }else if(state.phase==='rise'){
      if(blocked(x,stand))return
      elapsed+=dt
      const t=actor.bench.amount=Math.max(0,1-elapsed/.82)
      actor.z=stand+(z-stand)*ease(t)
      actor.glance=-.227
      actor.headPitch=.073*t
      if(!t){
        state.phase='walk'
        actor.bench=null
        actor.seated=0
        actor.program=false
      }
    }else if(state.phase==='walk'){
      const [u,v]=path[index]
      const a=turn(Math.atan2(u-actor.x,actor.z-v)-actor.yaw)
      actor.yaw+=Math.max(-3.79*dt,Math.min(3.79*dt,a))
      actor.glance=a*.16
      const gap=distance(actor,u,v)
      actor.speed=0
      if(gap<.012){
        if(++index===path.length){
          actor.offstage=true
          state.phase='gone'
        }
      }else if(Math.abs(a)<.461){
        const step=Math.min(gap,dt*1.41,.089)
        const nx=actor.x+(u-actor.x)*step/gap,nz=actor.z+(v-actor.z)*step/gap
        if(blocked(nx,nz)||room.blocked(nx,nz,index===path.length-1?.166:.325))return
        actor.x=nx;actor.z=nz
        actor.speed=step/Math.max(.0001,dt)
      }
    }
  }
  return state
}
