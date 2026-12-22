import {bridgeMap} from './bridge-map.js'

// Keep a short footbridge visible on both sides of the player arrow.
// Ease back to the full street radius over the approach, including a
// fast exit on two wheels. Long spans already have enough screen space.
function walkSpan(world,player){
  if(!world||player.passenger||player.boat||player.swimming)return 360
  for(const {point:p,length} of bridgeMap(world).entries){
    if(Math.abs(p.x-player.x)>110||Math.abs(p.z-player.z)>110)continue
    const r=Math.max(0,Math.hypot(p.x-player.x,p.z-player.z)-27)
    if(r<73)return Math.min(360,Math.max(138,length*1.56)+r*3.1+Math.max(0,Math.abs(player.speed||0)-9)*8)
  }
  return 360
}

// The pin disappears when the car gets within 1.64 m of the nozzle.
// Keep the bay visible while braking, reversing and pulling out.
export function radarView(previous,state,size) {
  const {player,pin}=state
  const {car,x,z}=player
  const t=state.t||0
  const jump=!previous||t<previous.t||t>previous.t+8||
    Math.hypot(previous.x-x,previous.z-z)>32
  let lane=car&&pin?.service?pin:null
  if(!lane&&!jump&&!pin&&car&&previous.lane){
    const last=previous.lane
    if(previous.distance<8||previous.arrived)lane=last
  }
  const distance=lane?Math.hypot(lane.x-x,lane.z-z):Infinity
  const arrived=!!lane&&!pin&&distance<32
  if(!arrived&&!pin)lane=null
  const speed=Math.abs(car?.speed||0)
  let span=state.practice?55:player.rail?380+Math.min(460,player.rail.train.speed*16):car?600:walkSpan(state.world,player)
  if(lane){
    const near=34+Math.max(0,distance-6)*3.42
    span=Math.min(span,near+Math.max(0,speed-3)*20)
  }
  if(!jump&&span!==previous.span){
    const f=1-Math.exp(-7*Math.max(.015,t-previous.t))
    const next=Math.exp(Math.log(previous.span)*(1-f)+Math.log(span)*f)
    if(Math.abs(span-next)>.05)span=next
  }
  return {x,z,t,span,w:size,h:size,k:size/span,lane,arrived,distance,yaw:state.cameraYaw??player.yaw??0}
}

// Keep the raster until its resolution becomes poor or the visible
// circle reaches a tile border. The diagonal is clipped by the mask.
export function radarCovered(tile,v){
  if(!tile||v.k>tile.k*1.29||v.k<tile.k*.8)return false
  const margin=tile.w/2-(v.w/2+1)*tile.k/v.k
  return Math.max(Math.abs(tile.x-v.x),Math.abs(tile.z-v.z))*tile.k<margin
}
