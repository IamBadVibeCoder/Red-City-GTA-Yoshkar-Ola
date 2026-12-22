import {transitDoors} from './transit-doors.js'

// Stay independent of render distance. A bus whose model was unloaded
// and built again still knows where its passengers are in the exchange.
const fleet=new WeakMap(),arrivals=new WeakMap()
const clamp=t=>Math.max(0,Math.min(1,t))
const dialogueOrder=[2,4,0,5,3]

export function riderEntry(bus,rider,point,time){
  const z=(point.z-bus.z)*Math.cos(bus.yaw)-(point.x-bus.x)*Math.sin(bus.yaw)
  arrivals.set(rider,{at:time,z})
}
export const riderArrival=rider=>arrivals.get(rider)
export const ridersState=bus=>fleet.get(bus)

function conversation(life,bus,player,state){
  const riders=bus.riders,inside=player.passenger===bus
  if(!inside||!bus.hp||bus.fire||life.wanted||life.hooks.busy?.()){
    state.chat=null
    state.next=0
    return
  }
  const time=life.time,chat=state.chat
  if(chat){
    if(time-chat.at>6.48||!riders.includes(chat.man)||!riders.includes(chat.woman)){
      state.chat=null
      return
    }
    if(!chat.replied&&time-chat.at>2.66){
      const speaker={voiceCar:bus,x:bus.x,z:bus.z,gender:'f',variant:chat.woman.variant}
      chat.replied=life.voice(speaker,'commute',chat.index)
      chat.speechClip=speaker.speechClip
      if(!chat.replied)state.chat=null
    }
    return
  }
  if(!state.next)state.next=time+6.6
  if(state.next>time||riders.length<2||bus.doorsOpen||bus.speed<1.6)return
  state.next=time+3.75
  let man,woman
  for(const p of riders){
    if(arrivals.has(p)&&time-arrivals.get(p).at<5.7||p===state.leaving||p.hp<=0)continue
    if(p.variant%2)woman??=p
    else man??=p
  }
  if(!man||!woman)return
  const market=/рынок/i.test(bus.next?.name||'')&&state.market!==bus.next
  const index=market?1:dialogueOrder[state.order%dialogueOrder.length]
  const speaker={voiceCar:bus,x:bus.x,z:bus.z,gender:'m',variant:man.variant}
  if(!life.voice(speaker,'commute',index))return
  if(market)state.market=bus.next
  state.chat={at:time,man,woman,index,replied:false,speechClip:speaker.speechClip}
  state.order++
  state.next=time+36+(state.order*7)%17
}

// A rider gets up before their stop. Move into the aisle as the vehicle
// slows down, then wait inside the vestibule until the door actually opens.
export function stepRiders(life,bus,player){
  if(!bus.riders)return
  let state=fleet.get(bus)
  if(!state)fleet.set(bus,state={order:Math.abs(0|bus.at)%dialogueOrder.length,next:0})
  state.time=life.time
  if(bus.line?.length&&bus.next&&bus.hp>0){
    if(bus.doorsOpen){
      // A reopened save may already be stopped at the kerb, without
      // the approach frames that placed this rider in the aisle.
      if(!Number.isFinite(bus.exchangeAt)||life.wanted)state.leaving=null
      else if(bus.lastPlatform&&(!state.leaving||!bus.riders.includes(state.leaving))){
        state.leaving=bus.riders.find(p=>p.stops<=1&&p.hp>0)
        state.door=-transitDoors(bus)[2]
        state.exit=.82
      }
      if(state.leaving){
        state.exit=Math.max(state.exit,.82+.18*clamp(1-(bus.exchangeAt-life.time)/.76))
      }
    }else{
      const length=bus.line.length,distance=(bus.next.at-bus.at+length)%length
      if(distance<32){
        state.leaving=bus.riders.find(p=>p.stops<=1&&p.hp>0)
        state.door=-transitDoors(bus)[2]
        state.exit=.82*(1-Math.sqrt(distance/32))
      }else state.leaving=null
    }
  }
  conversation(life,bus,player,state)
}
