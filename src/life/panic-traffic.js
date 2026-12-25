import {clear,clamp,distance2,reserved} from './math.js'

// Apply only to ambient drivers. A car can change roles between a gunshot
// and the next driving decision, e.g. when the hero pulls its driver out.
function civilian(life,c){
  return c.route&&c.hp>38&&!c.fire&&!c.panicStop&&!c.parked&&!c.uncrewed&&
    !reserved(c)&&!c.borrowed&&!c.transit&&!c.bike&&!c.police&&!c.siren&&
    !c.hired&&!c.emergency&&!c.chase&&!c.production&&!c.scripted&&!c.mission&&
    c.slot==null&&!c.driverTrip&&!c.parkingMove&&!c.pullOff&&!c.manoeuvre&&!c.weave&&!c.evacuate&&
    c!==life.player?.car&&c!==life.player?.passenger&&c!==life.roadDriver?.c
}

export function panicTraffic(life,at){
  if(life.filming||!Number.isFinite(at?.x)||!Number.isFinite(at.z))return
  const now=life.time
  for(const c of life.cars){
    const d2=distance2(c,at)
    if(d2>34**2||c.startled?.rest>now||!civilian(life,c)||!clear(life.world,c,at))continue
    // Keep each driver's existing temperament. A burst cannot keep resetting
    // the reaction time, and shots never consume the traffic RNG stream.
    const nerve=clamp(.8*(c.priority??.5)+.2*((c.style??.97)-.84)/.27,0,1)
    const ahead=(at.x-c.x)*Math.sin(c.yaw)-(at.z-c.z)*Math.cos(c.yaw)
    const near=d2<17**2
    const flee=(ahead<0||near)&&nerve>.29&&!c.route.freight
    const until=now+(flee?2.7+nerve*1.9:.57+(1-nerve)*.93)
    // A few moving drivers glance towards a nearby gunshot. They may notice
    // someone stepping into the lane late, but never steer towards them.
    const distracted=flee&&near&&nerve>.63&&c.speed>4.5
    c.startled={flee,until,rest:until+2.3,look:distracted?now+.41+nerve*.35:now}
    c.nextLook=0
    if(distracted&&life.player&&distance2(c,life.player)<18**2&&!(life.panicHorn>now)){
      life.panicHorn=now+3.1
      life.hooks?.roadHorn?.()
    }
  }
}

export function drivingReaction(life,c){
  const reaction=c.startled
  if(!reaction)return null
  if(!civilian(life,c)||reaction.rest<=life.time){c.startled=null;return null}
  return reaction.until>life.time?reaction:null
}
