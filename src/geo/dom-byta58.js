import {localFrame,awning,clearanceTools} from './civic-square.js'

// Eastbound platform. Both halves share the same blue roof. The paved
// strip extends behind the kiosk, along the footway at segment 51193.
export function domByta58(w){
  const stop=w.stops[20]
  if(!w.sites.stopPosts57||w.sites.domByta58||stop?.name!=='Дом Быта'||
    Math.hypot(stop.x-227.6,stop.z+764.7)>.12)return
  const road=localFrame(229.185,-768.906,.3604053)
  const p=road.at(-.474,7.912)
  const frame=w.sites.domByta58=localFrame(p.x,p.z,road.angle+Math.PI)
  const {at}=frame,{barrier,reserve}=clearanceTools(w)
  barrier(at(-3.432,-.804),at(3.432,-.804),.061,2.4)
  for(const u of [-3.432,.291,3.432])barrier(at(u,-.804),at(u,.804),.061,2.4)
  // Close the stall, including its volume for camera and raised landings.
  barrier(at(.291,.804),at(3.432,.804),.061,2.4)
  awning(w,frame,.291,3.432,-.804,.804,0,2.4)
  barrier(at(-2.847,-.489),at(-.312,-.489),.232,.482)
  awning(w,frame,-3.636,3.636,-1.03,1.173,2.4,2.854)
  reserve(at(-3.611,0),at(3.611,0),2.252)
  w.sites.stopPosts57.set(stop,{sign:road.at(-2.238,5.872),bin:road.at(-4.155,6.287)})
}
