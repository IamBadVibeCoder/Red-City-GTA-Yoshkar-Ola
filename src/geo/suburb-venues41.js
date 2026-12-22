import {frontage,listedBranches,movePoint} from './branches.js'

// Anchor addresses on building + edge/u, independent of the order in which
// extra doors are added. A single number denotes an original game entrance.
// The two separate low wings have no number in the street mesh.
const units=[
  ['bulko','Булко','bakery','08:00-20:00',23209,'улица Победы, 11',0,74.9],
  ['ozon11','Ozon','outpost','09:00-20:00',23209,'улица Победы, 11',1935],
  ['plies','Кулинария','cafe','08:00-20:00',20425,'улица Шумелёва, 29',4,24.9],
  ['wb','Wildberries','outpost','Tu-Fr 09:00-13:00,14:00-21:00',20425,'улица Шумелёва, 29',4,30.3],
  ['ozon','Ozon','outpost','09:00-21:00',20425,'улица Шумелёва, 29',1596],
  ['magnet','Магнит','supermarket','07:30-22:00',20425,'улица Шумелёва, 29',6,19.5],
  ['birdZ','Чижик','supermarket','09:00-21:00',30494,'улица Черепанова, 8В',3,25.5],
  ['lunch','Доброланч','cafe','07:30-21:00',19251,'улица Черепанова, 8Б',5,28.7],
  ['club','Знаменский дом культуры','community_centre','Tu-Sa 10:00-18:00',5913,'улица Победы, 5',920],
  ['kuyar','Кулинария','cafe','10:00-21:00',13251,'Центральная улица, 34А',1,22.3],
  ['avocado','Авокадо','convenience','07:00-19:00',13707,'Садовая улица, 18А',3,8.7],
  ['five','Пятёрочка','supermarket','08:00-22:00',13246,'Центральная улица, 34',1580],
  ['buns','Настоящая пекарня','bakery','08:00-20:00',11638,'Молодёжная улица, 3',1,2.4],
  ['birdS','Чижик','supermarket','09:00-21:00',4372,'Молодёжная улица, 16',14,12.9]
]
export const suburbHours=units.map(([,name,,hours,id])=>[id+','+name,hours])
suburbHours.push(['4372,Плёс','08:00-20:00'],['4372,Fix Price','09:00-21:00'])

// Separate two shops once placed behind a shared rear door. Keep both
// original POI objects and tills, and append just the northern doorway.
export function splitSemyonovkaShops(world,contains){
  const d=world.doors[7528],b=d?.b
  if(b?.id!==4372||d.tenants.length!==2)return
  const [cosmetics,discount]=d.tenants
  if(cosmetics.source!=='ples12'||discount.source!=='fixprice')return
  const north=frontage(world,b,12,4.95),south=frontage(world,b,14,7.45)
  if(!north||!south)return
  const spot=p=>({x:p.x-2.83*p.nx,z:p.z-2.83*p.nz})
  const a=spot(north),c=spot(south)
  if(!contains(a.x,a.z,b)||!contains(c.x,c.z,b))return
  const {x,z,nx,nz}=south
  movePoint(world.layers.doors,d,{x,z,nx,nz})
  north.tenants.push(d.tenants.shift())
  b.doors.push(north)
  world.doors.push(north)
  world.layers.doors.insert(north,north.x,north.z)
  world.coverage.entrances++
  world.coverage.shared--
  for(const [door,t,p,unit] of [[north,cosmetics,a,'ples'],[d,discount,c,'fix']]){
    t.savedTill=[t.x,t.z,t.name].join('|')
    movePoint(world.layers.pois,t,p)
    t.villageUnit=unit
    door.suburb41=t
    world.sites.suburbEntries.push(door)
  }
}

// The pickup points formerly faced apartment courtyards. Retain all
// existing door and delivery IDs, including the second counter on Pobedy.
function movePickup(world,contains,id,previous,target,side,u,addr){
  const b=world.buildings[target],d=world.doors[id]
  if(!b||d?.b.id!==previous||d.tenants[0]?.name!=='Ozon')return
  const p=frontage(world,b,side,u)
  if(!p)return
  const {x,z,nx,nz}=p,spots=d.tenants.map((t,i)=>({
    x:x-(2.83+i*.467)*nx,z:z-(2.83+i*.467)*nz,building:b.id,addr,estimated:true
  }))
  if(!spots.every(o=>contains(o.x,o.z,b)))return
  if(d.b!==b){
    d.b.doors.splice(d.b.doors.indexOf(d),1)
    b.doors.push(d)
  }
  movePoint(world.layers.doors,d,{x,z,nx,nz,b,estimated:true})
  d.tenants.forEach((t,i)=>{
    t.savedTill=[t.x,t.z,t.tillName??t.name].join('|')
    movePoint(world.layers.pois,t,spots[i])
  })
}

export function suburbVenues(world,contains){
  const added=[],entries=world.sites.suburbEntries=[]
  movePickup(world,contains,1596,13268,20425,4,36.98,'улица Шумелёва, 29')
  movePickup(world,contains,1935,23209,23209,0,56.9,'улица Победы, 11')
  for(const [unit,name,type,,id,addr,i,u] of units){
    const b=world.buildings[id]
    if(!b||b.addr&&b.addr!==addr)continue
    let d,t
    if(u==null){
      d=world.doors[i]
      if(d?.b!==b)continue
      t=d.tenants.find(v=>v.name===name&&v.type===type)
      if(!t)continue
    }else{
      const [found]=listedBranches(world,contains,[[name,type,'suburb41',[[id,b.addr,i,u]]]])
      if(!found)continue
      added.push(t=found)
      d=world.doors.at(-1)
      if(!b.addr)b.otherAddress=t.addr=addr
    }
    t.villageUnit=unit
    if(unit==='avocado')Object.assign(b,{roofShape:'hipped',roof:'#594a41'})
    if(unit==='magnet'||unit==='birdS'||unit==='lunch'||unit==='club')b.roofShape='flat'
    d.suburb41=t
    entries.push(d)
  }
  return added
}
