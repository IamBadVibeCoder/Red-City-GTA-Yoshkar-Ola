import {edge} from './blocks.js'
import {listedBranches,movePoint} from './branches.js'

// The two automotive counters and Круиз share the end entrance.
// The former shop marker on the courtyard side stood in porch 2.
export function baumana(w,contains){
  const b=w.buildings[1020],radar=w.doors[529],shoe=w.doors[531],cafe=w.doors[528]
  if(!w.sites.north46||b?.addr!=='улица Баумана, 11'||radar?.b!==b||shoe?.b!==b||
    cafe?.b!==b||radar.tenants[0]?.name!=='Радар'||shoe.tenants[0]?.name!=='Лада Деталь')return
  const entries=w.sites.baumanaEntries=[]
  function move(d,i,u){
    const face=edge(b.p,i)
    movePoint(w.layers.doors,d,{...face.point(u),nx:face.nx,nz:face.nz,estimated:true})
  }
  move(radar,0,23.2)
  move(shoe,7,77.45)
  move(cafe,7,17.97)
  // Keep the original POIs and shop state for both parts sellers.
  const lada=shoe.tenants.pop()
  radar.tenants.push(lada)
  w.coverage.shared++
  const hours='Mo-Fr 08:00-19:00; Sa-Su 08:30-18:00'
  Object.assign(radar.tenants[0],{type:'car_parts',branchHours:hours})
  lada.branchHours='08:00-20:00'
  movePoint(w.layers.pois,lada,edge(b.p,0).point(19.86,-2.16))
  movePoint(w.layers.pois,cafe.tenants[0],edge(b.p,7).point(18.64,-2.13))
  const rows=[
    ['Круиз','car_parts',hours,529],
    ['Ремонт обуви','shoe_repair','Mo-Fr 08:00-13:00,13:30-18:00; Sa 09:00-13:00,13:30-15:00',531],
    ['Звениговский','butcher','08:00-20:00',7,25.86],
    ['Стоматология 12','dentist','Mo-Fr 09:00-19:00',7,30.34],
    ['Стоматология','dentist','Mo-Fr 09:00-19:00',7,59.04]
  ]
  for(const [j,[name,type,hours,i,u]] of rows.entries()){
    const [t]=listedBranches(w,contains,[[name,type,'baumana46',[[b.id,b.addr,i,u]]]])
    if(!t)continue
    t.branchHours=hours
    const d=u==null?w.doors[i]:w.doors.at(-1)
    d.baumana=['parts','shoe','zven','dent12','dent'][j]
    entries.push(d)
  }
}
