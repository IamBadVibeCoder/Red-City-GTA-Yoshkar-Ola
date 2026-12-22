import {frontage,listedBranches} from './branches.js'

// Coordinates in the last columns are the projections onto the local building
// mesh, or the pre-existing public entrance for tenants with a shared lobby.
// The first column identifies a photo set, independent of world door order.
const name='М.Косметик',old='Магнит Косметик',showroom='Мебельград в Нагорном'
const addresses=[
  [1,26935,'бульвар Ураева, 2',0,11.1],
  [2,3252,'Красноармейская улица, 97А',779],
  [3,30264,'Ленинский проспект, 47',2416],
  [4,29880,'Первомайская улица, 77',4,94],
  [5,997,'улица Йывана Кырли, 17',2,26.2],
  [6,13990,'улица Лебедева, 55',6,19.1],
  [7,10567,'улица Прохорова, 14Б',1345],
  [8,23575,'улица Эшкинина, 6',1957],
  [9,5912,'Советская улица, 10',919],
  [10,8871,'Советская улица, 177А',1223],
  [11,29579,'Западная улица, 30',2047]
]
const previous=new Map([[1957,'cosmetics'],[919,'chemist'],[1223,'cosmetics']])
export const cosmeticRenames=[...previous].map(([id,type])=>[id,[old,name,type]])
export const cosmeticHours=[
  ...addresses.map(([k,b])=>[b+','+name,k===11?'10:00-21:00':k>=7&&k<=9?'08:30-20:00':'09:00-20:30']),
  ['672,'+showroom,'Mo-Fr 09:00-18:00; Sa-Su 09:00-17:00']
]

// The old end door and the entrance on the long side serve the same shop.
// Keep the original marker, inventory and till, including indoor snapshots.
function secondEntry(world,main,t){
  if(main.b.doors.some(d=>d.alternate===main.id))return
  const d=frontage(world,main.b,2,33.3)
  if(!d)return
  main.exitLabel='К торцу здания'
  d.exitLabel='К главному входу'
  d.alternate=main.id
  d.tenants.push(t)
  main.b.doors.push(d)
  world.doors.push(d)
  world.layers.doors.insert(d,d.x,d.z)
  world.coverage.entrances++
}

export function cosmeticShops(world,contains){
  const added=[]
  for(const [k,id,addr,i,u] of addresses){
    const b=world.buildings[id]
    // At four addresses the commercial wing has no separate street number.
    if(!b||b.addr&&b.addr!==addr)continue
    let t
    if(previous.has(i)){
      const d=world.doors[i]
      if(d?.b!==b)continue
      t=d.tenants.find(t=>t.name===old&&t.type===previous.get(i))
      if(!t)continue
      Object.assign(t,{name,tillName:old,building:id})
      if(k===8)secondEntry(world,d,t)
    }else{
      const found=listedBranches(world,contains,[[name,'cosmetics','cosmetic41',[[id,b.addr,i,u]]]])
      if(!found.length)continue
      added.push(t=found[0])
    }
    if(!b.addr)b.otherAddress=addr
    t.addr=addr
    t.beautyBranch=k
    if(k===6||k===7||k===10)t.level=2
  }
  const furniture=listedBranches(world,contains,[
    [showroom,'furniture','mebelgrad41',[[672,'улица Лебедева, 47',3,34.2]]]
  ])
  const entries=world.sites.shopEntries41=[]
  for(const [,id] of [...addresses,[12,672]])for(const d of world.buildings[id]?.doors||[]){
    const t=d.tenants.find(t=>t.beautyBranch||t.source==='mebelgrad41')
    if(!t)continue
    d.shop41=t
    entries.push(d)
  }
  return added.concat(furniture)
}
