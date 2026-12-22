import {hillHomes} from './hill-homes52.js'
import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

const street='улица Лебедева, '
const houses=[[10471,'37Б',7],[10475,'37А',7],[370,37,5],[371,35,4],[680,33,4],[681,31,4]]
export const lebedevaHomes=[[10475,street+'37А',7,3,[[15,3.15,null]]]]

export function lebedeva52(w,box){
  if(!w.sites.bitvy51||w.sites.lebedeva52)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:lebedevaHomes},'lebedeva52')
  const painted=[]
  for(const [id,address,levels]of houses){
    const b=w.buildings[id]
    if(b?.addr!==street+address||b.levels!==levels||b.volumes)continue
    b.lebedeva52=true
    painted.push(id)
  }
  // The roadside building by the bus shelter is single storey, not
  // a generic apartment house. No public shop was verified here.
  const dispatcher=w.buildings[6420]
  if(dispatcher?.addr===street+'34'&&!dispatcher.doors.length&&!dispatcher.year){
    Object.assign(dispatcher,{levels:1,h:3.942,material:'siding',roof:'#777570',
      roofShape:'hipped',color:'#dfcfac',lebedeva52:true})
    const facade=edge(dispatcher.p,5)
    const p=[[.18,.01],[31.78,.01],[31.78,7.93],[.18,7.57]].flatMap(([x,y])=>{
      const a=facade.point(x,y)
      return [a.x,a.z]
    })
    courtApron(w,{p,access:false,kerbs:[1,3]})
    painted.push(dispatcher.id)
  }
  const corner=w.buildings[6553]
  if(corner?.addr==='улица Энгельса, 45'&&corner.year===1957&&corner.structure==='wood'){
    // Both old portals remain on the surveyed footprint.
    Object.assign(corner,{roof:'#969186',color:'#a87952',roofShape:'gabled',lebedeva52:true})
    painted.push(corner.id)
  }
  w.sites.lebedeva52={first,painted,cottages:hillHomes(w)}
}
