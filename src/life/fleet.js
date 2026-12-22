import {commuters,imports} from '../vehicles/chassis.js'
import {heavySpecs} from '../vehicles/heavy-spec.js'

const colours={
  retro:[0xaebed2,0xdfd7b8,0x936348,0xa9b8a2,0x527a9c,0xa04d3b],
  cross:[0xb7b8aa,0x4c5546,0x344c50,0x494649,0xd1cdc0,0x466343],
  pickup:[0x567d86,0x657659,0x738281,0xa39575,0x667757,0x7d8773],
}
const selection=[
  [[17,'retro'],[33,'liftback'],[43,'wagon'],[49,'executive'],[72,'importSedan'],[82,'importExtra'],[83,'importLux']],
  [[20,'cross'],[34,'city'],[52,'touring'],[57,'sport'],[86,'importSuv']],
  [[47,'pickup']],
]
// Model and colour are derived without consuming route or pedestrian RNG.
// One long executive saloon per 100 civilian sedans. This is a game
// distribution. All cars also fit the built-in 2.84 x 5.78 m bays.
export function localModel(c){
  if(c.police||c.cab||c.variant>2||c.model)return
  const hash=(Math.imul(Math.round(c.x*19),73856093)^Math.imul(Math.round(c.z*19),19349663))>>>0
  const options=selection[c.variant]
  if(!options)return
  const model=options.find(([end])=>hash%100<end)?.[1]
  if(!model)return
  c.model=model
  const spec=commuters[c.model]||imports[c.model]
  const palette=spec?.colors||colours[c.model]
  c.color=palette[(hash>>>9)%palette.length]
  if(c.route&&spec)c.style*=Math.min(1.09,.73+.048*spec.torque)
}

// Freight classification is computed from the OSM road graph offline.
// 1 is two axles only. 2 and 3 allow the tipper as well, with 3 used to
// concentrate service traffic by warehouses and industrial access roads.
export function assignFreight(c,seg,t,current,minutes){
  if(!seg.freight||!c.route||c.parked||c.police||c.cab||t<5||t>seg.len-5)return false
  const nearby=seg.freight===3,day=minutes>=345&&minutes<=1190
  const hash=(Math.imul(Math.round(c.x*11),82437523)^Math.imul(Math.round(c.z*16),11737363))>>>0
  const weight=(nearby?.267:.088)*(day?1:.4)*(current>=2?.43:1)
  if(hash%1000>=weight*1000||current>=(nearby?4:3))return false
  const pick=(hash>>>11)%100
  const model=seg.freight>1&&day&&pick<(nearby?37:16)?'tipper':pick>=63||!day?'bread':'lorry'
  const spec=heavySpecs[model]
  c.variant=2;c.model=model
  c.color=spec.color
  c.style*=model==='tipper'?.756:model==='lorry'?.826:.935
  c.route.freight=model==='tipper'?2:1
  c.speed*=c.route.freight===2?.79:.884
  return true
}

// Seat and pedestrian use the same appearance even after a change of LOD.
export const driverVariant = car => car.driverVariant ??
  Math.abs((car.color||0)+(car.variant||0)*31)%24
