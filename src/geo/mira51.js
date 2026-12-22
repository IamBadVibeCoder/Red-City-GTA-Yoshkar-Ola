import {indexNumberedHomes} from './medvedevo-homes41.js'
import {frontage,movePoint} from './branches.js'

export const miraHomes=[
  [30776,'улица Мира, 48',9,2,[[13,2.34,7417]]],
  [388,'улица Мира, 52',9,2,[[9,1.82,3457]]],
  [2608,'улица Мира, 54',2,2,[[1,10.34,5094]]],
  [29937,'улица Мира, 70Б',10,2,[[5,2.93,null],[5,22.10,7172]]],
  [474,'улица Мира, 97',2,1,[[0,7.88,null],[0,24.78,null]]],
  [444,'улица Добролюбова, 85',2,2,[[3,8.17,null],[3,26.10,null]]],
  [562,'улица Земнухова, 23',2,1,[[0,8.70,null],[0,25.85,null]]],
  [2434,'улица Олега Кошевого, 34',2,1,[[0,12.73,null]]],
  [6370,'бульвар Ураева, 5',11,0,[
    [50,7.86,2845],[46,8.09,2844],[35,15.41,2843],
    [33,8.17,2842],[29,9.04,2841],[25,9.47,2840]
  ]],
  [445,'улица Карла Либкнехта, 78',2,1,[[2,27.81,null],[2,11.42,null]]],
  [11015,'улица Добролюбова, 83',9,2,[[3,1.67,null]]]
]

export function mira51(w){
  if(!w.sites.towers50||w.sites.mira51)return
  const corner=w.buildings[6370],store=w.doors[2268],b=store?.b
  if(corner?.boulevard!==5||b?.id!==29937||b.volumes?.length!==2||
    store.x!==2863.495||store.z!==-420.242||store.tenants.length!==1||
    store.tenants[0].name!=='Йола-маркет'||!b.volumes[1].doors.includes(store))return
  const p=frontage(w,b,9,11.93)
  if(!p)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:miraHomes},'mira51')
  if(corner.suburbHome!=='mira51')return

  // Keep the supermarket in the low addition. The street frontage and
  // the two residential entrances in the courtyard have separate roofs.
  const {x,z,nx,nz}=p
  movePoint(w.layers.doors,store,{x,z,nx,nz,estimated:true})
  const tenant=store.tenants[0]
  movePoint(w.layers.pois,tenant,{x:x-2.85*nx,z:z-2.85*nz,name:'Звениговский',addr:b.addr,branchHours:'08:00-20:00',
    building:b.id,estimated:true,savedTill:[tenant.x,tenant.z,tenant.name].join('|')})
  const [low,high]=b.volumes
  high.doors.splice(high.doors.indexOf(store),1)
  low.doors.push(store)
  const one=b.doors.find(d=>d.porch?.stairNo===1)
  high.doors.push(one)
  high.porches.push(one.porch)
  for(const [id]of miraHomes){
    const house=w.buildings[id]
    house.structure??='brick'
    for(const wing of house.volumes||[])if(wing.levels>1)wing.suburbHome='mira51'
  }
  // Old collision bars covered the full flight. Keep them during the
  // original street layout and remove them when installing real steps.
  const bins=new Set()
  for(const d of corner.doors)if(d.porch){
    d.porch.uraeva48=true
    d.porch.suburb='mira51'
    const origin=d.previousPorch
    for(const dx of [-11,11])for(const dz of [-11,11])
      bins.add(w.layers.fixed.at(origin.x+dx,origin.z+dz))
  }
  for(const bin of bins)for(let k=bin.length-1;k>=0;k--)if(bin[k].uraeva5)bin.splice(k,1)
  // The fifth stair joins the boulevard sidewalk beside a mature tree.
  const west=w.doors[2841],{porch:t}=west
  const at=(u,v)=>({x:t.x+t.nz*u+t.nx*v,z:t.z-t.nx*u+t.nz*v})
  west.measuredWalk={depth:.956,road:w.segments[48869],path:[at(0,.956),at(0,2.52),at(1.11,5.25),at(1.11,9.52)]}
  w.sites.mira51={first,count:w.doors.length-first}
}
