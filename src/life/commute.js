import {weekend} from '../calendar.js'
import {abs,clamp,distance2} from './math.js'

// Planning points are minutes on a local day beginning at 04:00. A
// Friday evening can continue after midnight without a Saturday jump.
// Each row holds shares of the existing pedestrian, road and rider caps,
// then a percentage of eligible cars carrying at least one passenger.
const work=[
 [240,.253,.489,.17,12],[344,.401,.593,.33,15],[418,.812,.938,.75,24],
 [473,1,1,1,31],[558,.934,.967,.92,25],[661,.779,.828,.819,21],
 [777,.91,.916,.862,24],[888,.864,.912,.923,23],[980,1,1,1,24],
 [1099,1,1,1,29],[1168,.88,.94,.948,32],[1255,.682,.812,.764,29],
 [1345,.472,.74,.564,22],[1458,.328,.553,.286,17],[1680,.253,.489,.17,12]
]
const rest=[
 [240,.253,.489,.17,12],[367,.318,.519,.24,16],[481,.473,.656,.54,22],
 [563,.71,.789,.739,29],[710,.942,.92,.966,36],[868,1,.938,1,41],
 [1047,.981,.913,1,39],[1145,.948,.93,.983,38],[1282,.801,.804,.82,35],
 [1394,.508,.729,.57,26],[1495,.389,.623,.382,22],[1680,.253,.489,.17,12]
]

export function cityHours(day,minutes){
  const minute=(minutes%1440+1440)%1440
  const t=minute<240?minute+1440:minute
  const off=weekend(minute<240?Math.max(0,day-1):day)
  const rows=off?rest:work
  let i=1
  while(rows[i][0]<t)i++
  const a=rows[i-1],b=rows[i],u=(t-a[0])/(b[0]-a[0])
  const mix=j=>a[j]+(b[j]-a[j])*u
  const peak=(center,width)=>Math.max(0,1-Math.abs(t-center)/width)
  const morning=off?0:peak(479,93),evening=off?0:peak(1069,123)
  const rush=Math.max(morning,evening)
  // Signed goals. People tend to approach the same workplace at the
  // start of a shift and disperse from it on the way home.
  const lesson=off?0:peak(473,68)*1.23-peak(849,171)
  const campus=off?0:peak(516,101)*1.29-peak(951,155)
  const active={
    school:lesson,university:campus,
    office:morning+peak(545,78)*.483-evening,
    stop:.12+.212*peak(771,355)+.629*rush+.147*peak(652,223),
    market:(off?1.31:1.04)*peak(613,209)-.783*peak(939,153),
    shop:.26*peak(756,485)+.64*(off?peak(729,273):peak(1090,145))-.522*peak(1224,92),
    lunch:.212*peak(700,312)+.593*peak(753,57)+.47*peak(1113,108)-.476*peak(1327,135),
    show:.924*peak(1102,112)-.876*peak(1284,99),
    park:(off?.934:.53)*peak(off?864:1094,off?301:145)-.287*peak(1237,63)
  }
  return {off,minute,rush,active,foot:mix(1),cars:mix(2),riders:mix(3),sharing:Math.round(mix(4))}
}

// The passengers already on board joined at preceding stops. Leave at
// least three places for an upcoming queue, even during the morning run.
export function initialBusLoad(cycle,seed,quality){
  const usual=2+seed%3
  if(!cycle)return usual
  if(cycle.foot<.39)return seed%2
  if(cycle.foot<.64)return 1+seed%2
  const peak=cycle.rush>.53?2:cycle.off&&cycle.foot>.9?1:0
  return Math.min(4+quality,usual+peak)
}

const places={
  school:'school',kindergarten:'school',university:'university',college:'university',
  company:'office',office:'office',government:'office',bank:'office',clinic:'office',
  marketplace:'market',convenience:'shop',supermarket:'shop',bakery:'shop',mall:'shop',
  department_store:'shop',outpost:'shop',cafe:'lunch',fast_food:'lunch',restaurant:'lunch',
  theatre:'show',cinema:'show',community_centre:'show'
}
const weight=t=>t==='marketplace'?1.45:t==='mall'||t==='supermarket'||t==='theatre'?1.26:t==='outpost'?.63:1
export const shoppingDoor=d=>d?.tenants?.some(t=>places[t.type]==='shop'||places[t.type]==='market')

function neighbourhood(world,p){
  const result={x:p.x,z:p.z,points:[]}
  const list=result.points
  for(const d of world.near(p.x,p.z,197,'doors')){
    if(d.alternate!=null||distance2(p,d)>197**2)continue
    // A public market often shares an entrance with a dozen stalls.
    // Keep the main use of the building even if a café comes first.
    let point
    for(const t of d.tenants||[]){
      const kind=places[t.type]
      if(!kind||point&&point.weight>=weight(t.type))continue
      point={place:d,kind,weight:weight(t.type)}
    }
    if(point)list.push(point)
  }
  for(const stop of world.near(p.x,p.z,191,'stops')){
    if(distance2(p,stop)<191**2)list.push({place:stop,kind:'stop',weight:1})
  }
  for(const area of world.near(p.x,p.z,164,'areas')){
    if(area.type!=='park'&&area.type!=='square')continue
    const aim={x:clamp(area.x,p.x-157,p.x+157),z:clamp(area.z,p.z-157,p.z+157)}
    list.push({place:aim,kind:'park',weight:1})
  }
  return result
}

export function crowdCycle(life,p){
  if(!Number.isSafeInteger(life.day)||!Number.isFinite(life.minutes)||!life.world.doors||
     life.wanted||life.pursuit||life.journey||life.hooks.busy?.())return null
  const hour=cityHours(life.day,life.minutes)
  let cell=life.district
  if(!cell||distance2(p,cell)>44**2)cell=life.district=neighbourhood(life.world,p)
  const focus={}
  let local=0,spread=0
  for(const q of cell.points){
    const d2=distance2(p,q.place)
    if(d2>153**2||focus[q.kind]?.d2<d2)continue
    const amount=hour.active[q.kind]*q.weight
    if(abs(amount)<.239)continue
    focus[q.kind]={...q,d2,amount}
    const near=clamp(1.34-Math.sqrt(d2)/107,0,1)
    if(q.kind==='market'||q.kind==='park'||q.kind==='show'||q.kind==='shop')
      spread=Math.max(spread,near*abs(amount))
    else if(q.kind!=='stop')local=Math.max(local,near*abs(amount))
  }
  // With the hardware cap fixed, draw more of the walkers to markets
  // and squares at leisure time, to campus and offices on working days.
  hour.goals=Object.values(focus)
  hour.foot=clamp(hour.foot+Math.min(.162,.168*spread+.13*local),.21,1)
  hour.stop=hour.rush>.51?1:hour.foot<.44?-1:0
  hour.park=clamp(hour.active.park,.0,1)
  return hour
}

// Keep all walkers on the same road graph. A destination biases the
// heading and route choices; it is never used as a straight-line path.
export function beginWalk(life,n){
  const hour=life.crowd
  if(!hour||!n.walk||n.ground||n.jog||n.routine%100>74)return
  const s=n.walk.segment,h=n.routine
  if(s.r.river||s.r.spanApproach||s.r.landingStage||s.r.type==='steps')return
  let best=.179,goal,direction
  for(let i=0;i<hour.goals.length;i++){
    const a=hour.goals[i]
    const x=a.place.x-n.x,z=a.place.z-n.z,d=x*x+z*z
    if(d<5.4**2||d>126**2)continue
    const toward=x*s.dx+z*s.dz
    if(toward*toward<d*.125)continue
    const score=abs(a.amount)*(.68+((h>>>(i*5%23))&31)*.023)/(1+d/7035)
    if(score>best){
      best=score
      goal=a
      direction=toward*a.amount<0?-1:1
    }
  }
  if(!goal)return
  n.walk.dir=direction
  n.yaw=Math.atan2(direction*s.dx,-direction*s.dz)
  n.commute={kind:goal.kind,place:goal.place,toward:goal.amount>0,until:life.time+51+(h>>>13)%47}
  if(n.variant<28){
    const hurry=goal.kind==='stop'||goal.kind==='office'||goal.kind==='university'||goal.kind==='school'
    n.pace*=hurry?1.062+.089*hour.rush:goal.kind==='park'?.925:1
    if(hurry)n.nextChat=life.time+11.4
  }
  if(!n.commute.toward&&shoppingDoor(goal.place)&&h%4===0&&
      life.people.filter(p=>p.shopping).length<(life.quality===2?3:2))n.shopping=1+(h>>>13)%3
}

export function directionBias(n,life,node,s,dir){
  const plan=n.commute
  if(!plan)return 1
  if(plan.until<life.time||n.errand||n.friend||n.board||n.ride||n.alarm>life.time){
    n.commute=null
    return 1
  }
  const dx=plan.place.x-node.x,dz=plan.place.z-node.z
  const d=Math.hypot(dx,dz)
  if(d<4.2||d>136)return 1
  const toward=(dx*s.dx+dz*s.dz)*dir/d
  return 1+(plan.toward?.778:-.674)*toward
}
