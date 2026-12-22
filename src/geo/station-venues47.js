import {awning,entranceFrame,clearanceTools} from './civic-square.js'
import {edge} from './blocks.js'
import {listedBranches,movePoint} from './branches.js'

export const previousStationShop=[2027,[2397.482,974.594,'Мюллер Холл','bar']]

const offices=[
  ['Центр железнодорожных перевозок','company',19427,2,5.84,'Mo-Fr 08:00-17:00'],
  ['Грузовой терминал РЖД','logistics',600,1,22.64,'08:00-20:00']
]
const stores=[
  ['Мисс Флорист','florist','09:00-20:00'],
  ['Здравсити','pharmacy','08:00-20:00'],
  ['Еду в тур','travel_agency','Mo-Fr 10:00-19:00'],
  ['ХозмагиЯ','hardware','09:00-19:00'],
  ['Бест шаурма & кофе','fast_food','08:45-20:45'],
  ['Бристоль','alcohol','08:00-20:45'],
  ['М. Стиль','clothes','09:00-19:00'],
  ['Сфера красоты','beauty','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00']
]
export function stationVenues(w,contains){
  if(!w.sites.frontier42||w.sites.coach?.id!==29651)return []
  const first=w.doors.length,sites=[]
  for(const [name,type,id,i,u,hours] of offices){
    const b=w.buildings[id]
    const [t]=listedBranches(w,contains,[[name,type,'station47',[[id,b.addr,i,u]]]])
    if(!t)continue
    t.branchHours=hours
    b.stationNeighbour=true
    sites.push(t)
  }
  w.sites.stationEntries={first,count:w.doors.length-first}
  const annex=w.buildings[3132]
  if(annex.addr==='улица Яналова, 1')annex.stationNeighbour=true
  const mall=w.buildings[28932],d=w.doors[2027]
  if(d?.b!==mall||d.tenants[0]?.name!=='Мюллер Холл')return sites
  const e=edge(mall.p,2),{nx,nz}=e
  movePoint(w.layers.doors,d,{...e.point(20.64),nx,nz})
  mall.stationNeighbour=true
  mall.h=10.12
  const {post}=clearanceTools(w)
  for(const id of [2026,2027]){
    const f=entranceFrame(w.doors[id])
    for(const k of [-1,1])post(f.at(k*2.881,4.271),.34,4.23)
    awning(w,f,-3.315,3.315,.138,4.668,3.928,4.61)
  }
  for(const [name,type,hours] of stores){
    const [t]=listedBranches(w,contains,[[name,type,'station47',[[mall.id,mall.addr,2026]]]])
    if(t){t.branchHours=hours;sites.push(t)}
  }
  return sites
}
