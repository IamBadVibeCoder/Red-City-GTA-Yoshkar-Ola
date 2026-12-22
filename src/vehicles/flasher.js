// The dashboard and all light clusters on one car share the same relay.
// Switching on starts a bright half-cycle even between two frames.
const relays=new WeakMap()

export const bothIndicators=car=>car.hazard>0||car.flashUntil>0||car.thankFor>0&&!car.turn&&!car.driven

export function indicatorOn(car,time){
  // A locator uses simulation time, even while a parked car is culled.
  // Never reuse the traffic hazard timer which is tied to driving input.
  if(car.flashUntil&&time>=car.flashUntil)car.flashUntil=0
  if(!car.flashUntil&&car.thankFor>0&&!car.turn&&!car.driven&&!(car.hazard>0)&&car.hp>0){
    // A thank-you is two complete flashes, independent of render rate
    // and phase of the indicator that was on during the merge.
    relays.delete(car)
    return car.thankFor>1.015||car.thankFor<=.678&&car.thankFor>.328
  }
  const mode=car.hazard>0||car.flashUntil>0?2:Math.sign(car.turn||0)
  if(!mode||car.hp<=0){
    relays.delete(car)
    return false
  }
  let relay=relays.get(car)
  if(!relay||relay.mode!==mode||time<relay.start){
    const sample=car.priority??(car.at==null?.5:Math.abs(car.at*.186)%1)
    relay={mode,start:time,frequency:2.31+.28*sample}
    relays.set(car,relay)
  }
  return Math.floor((time-relay.start)*relay.frequency)%2===0
}
