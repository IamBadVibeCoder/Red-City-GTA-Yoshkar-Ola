import {edge} from './blocks.js'
import {listedBranches} from './branches.js'
import {clearanceTools} from './civic-square.js'
import {arcade} from './bruges-passages.js'

export const streetSides={13219:5,13884:2,20313:2,28859:2,28860:1,28861:1,13216:9}
const street='Воскресенский проспект, '
// Project the public entrance (56.63283252, 47.91061107) onto the west
// facade. Spar retains the chamfered corner entrance at the far end.
export const mostOffset=6.917
export function restobarIndex(w,contains){
  const entries=listedBranches(w,contains,[
    ['Мост','bar','restobarmost',[[13216,street+'17',streetSides[13216],mostOffset]]]
  ])
  for(const t of entries)t.level=2
  return entries
}
const addresses={13219:'7',13884:'9',20313:'9А',28859:'13',28860:'15',28861:'15',13216:'17'}
function lobby(w,id,x){
  const b=w.buildings[id]
  if(!b?.prospect||b.doors.length)return
  const side=edge(b.p,streetSides[id]),p=side.point(x,.978)
  const d={id:w.doors.length,...p,nx:side.nx,nz:side.nz,extra:true,theme:'office',label:'Офисный холл',estimated:true,b,tenants:[]}
  if(w.blocked(p.x,p.z,.47))return
  b.doors.push(d)
  w.doors.push(d)
  w.layers.doors.insert(d,p.x,p.z)
}
export function prospectIndex(w,contains){
  if(w.buildings[28860]?.spans?.[0]?.gateway!==arcade)return []
  const {reserve}=clearanceTools(w)
  for(const [key,i] of Object.entries(streetSides)){
    const b=w.buildings[key]
    if(b?.addr!==street+addresses[key])continue
    b.prospect=addresses[key]
    const edge0=edge(b.p,i)
    reserve(edge0.point(0,2.489),edge0.point(edge0.length,2.489),5.113)
  }
  const u=w.buildings[23713]
  if(u?.p[0]===1232.6&&u.type==='yes'&&u.h===3.7)u.prospect='yard'
  // Earlier directories still place the Export Development Agency at 9A.
  // The agency's own contact section now directs visitors to Eshkinina.
  const list=listedBranches(w,contains,[
    ['Акашево · коммерческая дирекция','office','akashevo-office',[[13884,street+'9',2,20.57]]],
    ['Акашево · дирекция по персоналу','office','akashevo-office',[[28857,street+'9В',7474]]],
    ['Агентство экспортного развития Республики Марий Эл','office','export12',[[13201,'улица Эшкинина, 10Б',7533]]]
  ])
  // No confirmed current tenant for these addresses. The player can enter
  // a generic lobby without attributing it to a real firm or a specific unit.
  lobby(w,13219,15.294)
  lobby(w,20313,14.499)
  for(const d of [arcade.back+3.243,arcade.front-3.243]){
    w.sites.civicLamps.push({...arcade.frame.at(0,d),y:arcade.sill+arcade.r-.112,shop:true})
  }
  const a=arcade.frame
  reserve(a.at(0,arcade.back-1),a.at(0,9.724),arcade.r*2+.52)
  return list
}
