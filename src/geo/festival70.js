import {movePoint} from './branches.js'
import {retirePorch} from './retire-porch69.js'
import {installRetail} from './retail47.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'

function schoolYard(w){
  const b=w.buildings[11951],d=w.doors[1417]
  if(!b||d?.b!==b||b.addr!=='Фестивальная улица, 75'||d.tenants[0]?.type!=='music_school')return
  const f=edge(b.p,0),u=(d.x-f.x)*f.nz-(d.z-f.z)*f.nx
  const yard=b.arts70={u,rails:[],seats:[],pots:[],door:d}
  const obstacle=(l,t,r,h,pad,top)=>{
    const a=f.point(l,t),b=f.point(r,h),len=Math.hypot(b.x-a.x,b.z-a.z)
    const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.layers.fixed.insert({s,r:pad,top,arts70:true},a.x,a.z,b.x,b.z,5.08)
  }
  const planter=(x,z,r=.318,h=.572)=>{
    const a=f.point(x,z)
    w.layers.fixed.insert({...a,r,top:h,arts70:true},a.x,a.z,a.x,a.z,5.08)
    yard.pots.push({x,z,r,h})
  }
  const fence=(a,z,c,t)=>{
    yard.rails.push([a,z,c,t])
    obstacle(a,z,c,t,.049,1.734)
  }
  const pave=(l,t,r,h,material='stone')=>courtApron(w,{
    p:[[l,t],[r,t],[r,h],[l,h]].flatMap(([x,y])=>{
      const a=f.point(x,y)
      return [a.x,a.z]
    }),material,access:false})
  // Two real gates open to the public forecourt. The through footway
  // on the west stays out of the fenced area and the shelter footprint.
  fence(.24,.112,.24,2.218)
  fence(.24,6.11,.24,12.624)
  fence(.24,12.624,6.531,12.624)
  fence(11.247,12.624,19.714,12.624)
  fence(19.714,12.624,19.714,.137)
  pave(.078,.02,11.947,6.643)
  pave(-1.781,2.313,.083,6.132)
  pave(.458,6.631,16.734,12.433)
  pave(6.736,12.416,11.061,15.819)
  // Seating is integral to the concrete end pieces of the pergola.
  for(const [x,z,covered]of [[4.925,10.971,true],[2.001,10.971,false]]){
    const seat={x,z,covered}
    yard.seats.push(seat)
    obstacle(x-.868,z,x+.868,z,.311,covered?1.121:.536)
    if(covered)for(const a of [-1,1])obstacle(x+a*1.042,z-.144,x+a*1.042,z+.272,.102,2.763)
  }
  planter(3.437,10.528,.239,.629)
  planter(6.087,2.097,.41,.682)
  planter(12.534,3.664,.444,.611)
  planter(13.917,3.664,.444,.611)
  planter(15.27,3.664,.444,.611)
  d.tenants[0].branchHours='Mo-Sa 08:00-20:00'
  return d
}
export const festivalResidences=[
  [1009,75,[[7,13.12],[7,26.92],[8,12.87],[8,29.43],[8,43.22],[8,54.8]]],
  // Two numbered yard porches and the separate west-facing main
  // doorway are visible. Leave the latter's OSM key and position intact.
  [1001,73,[[1,19.51],[1,52.14]]],
  // The sixth survey point lies beyond the west end of the shorter
  // OSM outline. Keep its threshold and both jambs on the north wall.
  [975,'77А',[[2,4.59,4371],[2,21.16],[2,36.64,4372],[2,51.56],[2,64.8,4373],[2,75.61]]],
  [1018,77,[[3,18.01,4449],[3,45.61,4451],[3,74.89,4452]]],
]
function residences(w,site,first){
  for(const [id,no,entries]of festivalResidences){
    if((id===1009)!==first)continue
    const b=w.buildings[id]
    if(b?.addr!=='Фестивальная улица, '+no||
      entries.some(([, ,key])=>key!=null&&w.doors[key]?.b!==b))continue
    for(const [j,[i,u,key,count=3]]of entries.entries()){
      placeNumberedPorch(w,b,i,u,j+1,key,count,'festival70')
      site.stairs.push(key??w.doors.length-1)
    }
    b.porches.sort((a,b)=>(a.stairNo??99)-(b.stairNo??99))
    if(id===1018&&w.doors[4450]?.b===b)retirePorch(w,w.doors[4450],w.doors[4451])
    b.festivalHomes70=no
  }
}

// The red-brick café and the glazed stair for the classes are separate
// street entrances. The café retains its original door, POI and till.
const weekdays='Mo-Fr 09:00-18:00'
const venues=[
  [10625,'Фестивальная улица, 68',[
    [1367,'festival',5,3.462,[['Фестиваль',weekdays]]],
    [0,'faeton',5,9.64,[
      ['Фаэтон','Mo-Fr 09:00-20:00','driving_school'],
      ['Адвокатский кабинет Леммет','09:00-18:00','lawyer'],
      ['Tutti','Mo-Fr 14:00-20:00; Sa 09:00-17:00','music_school'],
      ['Смарт клуб','Mo-Fr 08:00-20:00; Sa 08:00-16:00','childcare'],
      ['Я Знаю','Mo-Fr 09:00-20:00','childcare'],
      ['Happy Smile','Mo-Sa 09:00-19:00','language_school'],
      ['Школа боевых искусств','Mo-Fr 09:00-21:00; Sa-Su 09:00-16:00','sports_centre'],
      ['Айсберг-промхолод',weekdays,'office']
    ]]
  ]],
  [19326,'Фестивальная улица, 72Б',[
    [1752,'tyres',1,7.47,[['Колёса Даром','09:00-19:00']]]
  ]],
  [7957,'улица Йывана Кырли, 21А',[
    [0,'zdravaki',7,2.91,[['Здраваки','Mo-Fr 07:30-20:00; Sa-Su 08:00-12:00','clinic']]]
  ]]
]
export function festival70(w,contains){
  if(!w.sites.festival69||w.sites.festival70)return []
  const out=[]
  const site=w.sites.festival70={first:w.doors.length,doors:[],earlier:[],stairs:[]}
  site.school=schoolYard(w)
  if(site.school)site.doors.push(site.school)
  residences(w,site,true)
  for(const [id,address,units]of venues){
    const b=w.buildings[id]
    if(b?.addr!==address)continue
    installRetail(w,b,units,contains,out,'festival70',{1752:[-3380.334,-1007.247]},[])
    if(!b.festival70)continue
    if(id===19326){
      // The former shop pin was on the roadway in front of the bays.
      // Keep that key for the till and display the pin inside the shop.
      const d=w.doors[1752],t=d.tenants[0]
      t.savedTill??=[t.x,t.z,t.name].join('|')
      movePoint(w.layers.pois,t,edge(b.p,1).point(7.47,-2.62))
    }
    if(id===10625){
      b.levels=3
      b.h=10.423
    }
  }
  residences(w,site,false)
  return out
}
export function festivalSteps70(w,steps){
  const site=w.sites.festival70
  if(!site)return
  const d=site.school
  if(d)steps(d,1.376,2.628,1.663,.592,4,d)
  for(const d of site.doors){
    const key=d.festival70?.key
    if(key==='tyres')steps(d,1.036,1.96,1.364,.422,3,d)
    if(key==='festival')steps(d,1.05,2.49,1.526,.741,5,d)
    if(key==='faeton')steps(d,1.12,2.76,1.218,.865,6,d)
    if(key==='zdravaki')steps(d,1.239,2.171,1.663,.449,3,d)
  }
}
