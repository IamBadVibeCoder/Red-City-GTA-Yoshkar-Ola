import {busModel} from '../life/transit-doors.js'

// The final speed in each row is the design speed of the highest gear in
// km/h. Shifts down wait until the car is well below the previous upshift.
function profile(cylinders,idle,shift,bands,tone,roughness){
  return {cylinders,idle,shift,bands,tone,roughness}
}
const four=profile(4,855,4560,[26,47,73,99,167],1,.08)
const van=profile(4,782,3690,[21,39,62,88,133],.86,.19)
const profiles={
  cab:profile(4,878,4380,[24,43,69,101,156],.94,.13),
  hatch:profile(4,905,4830,[27,47,75,108,159],1.12,.071),
  patrol:profile(4,883,5210,[31,54,84,119,178],1.24,.088),
  patrolVan:profile(4,792,4150,[24,43,66,95,137],.95,.166),
  retro:profile(4,921,4490,[23,47,77,142],.81,.283),
  cross:profile(4,932,4620,[22,40,67,93,144],.96,.21),
  pickup:profile(4,802,3780,[19,36,61,89,131],.83,.195),
  liftback:profile(4,867,5090,[29,54,81,118,180],1.13,.098),
  wagon:profile(4,804,4320,[25,45,71,103,158],.97,.116),
  executive:profile(4,749,4310,[31,57,91,127,185],.76,.131),
  city:profile(3,948,5120,[26,44,66,94,142],1.16,.135),
  touring:profile(4,797,4630,[27,47,78,112,171],.93,.077),
  sport:profile(4,1006,6720,[38,70,111,148,174,207],1.48,.068),
  importSedan:profile(4,779,4650,[28,49,82,117,148,181],1.02,.054),
  importLux:profile(8,683,4290,[33,56,86,118,156,194,238],.68,.041),
  importSuv:profile(4,757,4340,[24,44,71,101,135,182],.96,.071),
  importExtra:profile(6,736,4890,[29,53,85,118,151,192],.884,.056),
  bread:profile(4,731,3480,[18,33,57,80,124],.81,.229),
  lorry:profile(6,673,2790,[14,25,42,61,83,112],.82,.21),
  tipper:profile(8,615,2410,[12,21,34,49,64,78,99],.79,.27),
  nefaz:profile(6,623,2240,[15,29,45,62,83],.88,.18),
  vega:profile(4,702,2670,[16,31,49,68,88],.86,.143),
  vector:profile(4,742,2880,[17,35,52,71,92],.93,.166),
  lineCab:profile(4,765,3330,[19,36,55,78,101],.94,.17),
  midCab:profile(4,727,2980,[16,30,46,66,92],.88,.17),
  stepCab:profile(4,751,3150,[18,33,51,74,96],.89,.16),
  classic:profile(2,1180,5540,[23,43,68,103],1.46,.232),
  road:profile(4,1410,8860,[32,54,79,103,124,145],1.395,.102),
  enduro:profile(1,1510,7940,[23,45,68,91,116],1.34,.166),
  trolley:profile(0,0,3230,[88],.92,0),
  go:profile(0,0,840,[24],.63,0),
  bicycle:profile(0,0,0,[30],0,0)
}
export function engineProfile(car){
  if(car.kind==='bicycle')return profiles.bicycle
  if(car.kind==='scooter')return profiles.go
  if(car.transit||car.variant===4)return profiles[busModel(car)||'trolley']
  if(car.cab)return profiles.cab
  if(car.police)return car.variant===2?profiles.patrolVan:profiles.patrol
  return profiles[car.model]??(car.variant===2?van:car.variant===1?profiles.hatch:four)
}

// A stateless read also works for the first frame after a save or a change
// of camera. The latest gear only affects the small band between shifts.
export function revs(car,previous=0,speed=car.speed||0) {
  const engine=engineProfile(car),{bands,idle,shift,cylinders}=engine
  const kmh=Math.abs(speed)*3.6
  let gear=speed<-.4?-1:kmh<1.6?0:1
  if(gear>0){
    while(gear<bands.length&&kmh>=bands[gear-1])gear++
    if(previous===gear+1&&previous<=bands.length&&kmh>bands[gear-1]*.865)gear=previous
  }
  const fraction=kmh/(gear<0?37:bands[Math.max(0,gear-1)])
  const rpm=car.hp<=0?0:idle+(shift-idle)*Math.min(1.13,fraction)
  return {gear,rpm,engine,hz:cylinders?rpm*cylinders/120:rpm*.19}
}
