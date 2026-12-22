// Distances in metres from the body centre, positive towards the front.
// Returning a repeated second position for the two-door buses lets the
// platform use the same boarding and exit logic as on the trolleybus.
const trolley=Object.freeze([4.65,0,-4.59])
const coach=Object.freeze([4.65,0,0])
const midibus=Object.freeze([3.36,-1.01,-1.01])
const compact=Object.freeze([.93,-2.95,-2.95])
// A single opening serves both directions. Repeated positions represent
// one queue and one exit, even with a wide double sliding leaf.
const next=Object.freeze([.948,.948,.948]),city=Object.freeze([.443,.443,.443])
export const shuttleBody=key=>key==='lineCab'||key==='stepCab'||key==='midCab'
export function busModel(car) {
  if(!car?.bus)return ''
  // Existing private minibus saves have shortBus=true, keep their exact footprint.
  if(car.shortBus===false&&car.routeNumber==='1К')return 'vector'
  if(car.shortBus===false&&(car.routeNumber==='21К'||car.routeNumber==='22К'))return 'midCab'
  if(car.routeNumber?.endsWith?.('К'))return car.routeNumber==='22К'?'stepCab':'lineCab'
  if(!car.shortBus)return 'nefaz'
  return /^(2[- ]?[АA]|(?:[367]|10)[- ]?[ПP])$/i.test(car.routeNumber)?'vector':'vega'
}
export const transitName=c=>!c.bus?'Троллейбус':c.routeNumber?.endsWith?.('К')?'Маршрутка':'Автобус'
const doorAt={nefaz:coach,vega:midibus,vector:compact,lineCab:next,stepCab:city,midCab:Object.freeze([.596,.596,.596])}
const dimensions={nefaz:[12.25,2.55],vega:[9.07,2.5],vector:[7.645,2.445],lineCab:[6.088,2.2],stepCab:[6.62,2.2],midCab:[8.11,2.41]}
export const transitDoors=car=>doorAt[busModel(car)]||trolley
export const transitLength=car=>car?.bus?dimensions[busModel(car)][0]:12
export const transitWidth=car=>car?.bus?dimensions[busModel(car)][1]:2.55
export function transitPilot(c){
  if(shuttleBody(busModel(c)))return {
    x:-.57,y:1.107,z:-transitLength(c)*.5+1.347,legroom:.42,scale:.98,floor:.78
  }
  return {
    x:c.bus?-.594:-.566,y:c.bus?1.161:1.19,z:c.bus?-transitLength(c)*.5+.896:-5.132,
    legroom:c.bus?.409:.391,scale:.98,floor:c.bus?.673:.775,
  }
}
