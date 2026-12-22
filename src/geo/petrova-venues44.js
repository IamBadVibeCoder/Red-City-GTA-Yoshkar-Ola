import {frontage,listedBranches,movePoint} from './branches.js'
import {edge} from './blocks.js'

const branches=[
  // One marker per street entrance. Shared vestibules keep independent hours.
  [22,26,2.24,['cat','Хмельной Кот','alcohol','12:00-22:00']],
  [22,26,7.44,['april','Апрель','pharmacy','08:00-20:00'],['smoke','Time Smoke','tobacco','10:00-21:00']],
  [22,26,11.947,['vita','Вита','optician','Mo-Fr 10:00-20:00; Sa-Su 10:00-19:00']],
  [22,26,18.066,['fruit','Овощи и фрукты','greengrocer','Mo-Sa 08:00-20:00; Su 08:00-19:30'],['bird','Птица','butcher','Mo-Sa 08:00-20:00; Su 08:00-19:30']],
  [22,26,29.4,['bristol','Бристоль','alcohol','08:00-22:00']],
  [22,26,34.209,['florist','Botanic bar','florist','08:00-21:00'],['photo','ЙоФото','photo','Mo-Fr 09:30-19:00; Sa-Su 10:00-17:00']],
  [22,1,2.335,['needed','Нужный','variety_store','09:00-19:00'],['wb','Wildberries','outpost','10:00-21:00']],
  [22,3,6.01,['cherry','Вишенка','hairdresser','Mo-Fr 08:00-19:00; Sa-Su 09:00-18:00']],
  [22,5,3.9,['sew','Швейная мастерская','tailor','Mo-Fr 10:00-18:00']],
  [22,5,24.96,['cool','ЭльКонд','electronics','Mo-Fr 09:00-18:00']],
  [23,18,18.087,['bass','Bass43','hifi','Mo-Fr 10:00-20:00; Sa-Su 10:00-18:00']],
  [23,36,8.22,['studio','Studio OK','language_school','Mo-Fr 09:00-20:00; Sa 08:30-15:00']]
]
const history=[
  [7451,[2074.2,-488.701,'Экспресс Ломбард','pawnbroker']],
  [286,[1972.57,-460.951,'Мир книги','books']]
]
export {history as earlierPetrovaShops}

// The low brick wing and its two flights are visible on both tenants'
// photographs. Both public door markers lie 7.1–7.3 m ahead of side 29.
// Keep the original multi-storey footprint and meet its recessed bays.
function wing(w,house,box){
  const front=edge(house.p,29),a=front.point(-7.474,7.198),c=front.point(14.638,7.198)
  const p=[a.x,a.z,c.x,c.z]
  for(let i=36;i>=26;i--)p.push(house.p[2*i],house.p[2*i+1])
  const b={id:w.buildings.length,p,...box(p),addr:house.addr,estimated:true,h:4.639,
    type:'retail',levels:1,doors:[],porches:[],roofShape:'flat',petrovaWing:true}
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  return b
}
export function petrovaVenues(w,box,contains){
  const venues=[],group=w.sites.petrovaShops=[]
  const pawn=w.doors[7451],post=w.doors[286],block=pawn?.b,house=post?.b
  if(w.sites.frontier42?.firstDoor==null||block?.id!==13115||house?.id!==549||
    pawn.tenants[0]?.name!=='Экспресс Ломбард'||post.tenants[1]?.source!=='mknigi')return venues
  function mark(d,t,i,u,key,hours){
    t.petrovaUnit=key
    t.branchHours=hours
    if(d.petrovaShop)return
    d.b.petrovaGround=true
    d.petrovaShop={key,i,u}
    group.push(d)
  }
  function add(b,i,u,...list){
    let d
    for(const [key,name,type,hours] of list){
      const row=u==null||d?[b.id,b.addr,d?.id??i]:[b.id,b.addr,i,u]
      const [t]=listedBranches(w,contains,[[name,type,'petrova44',[row]]])
      if(!t)continue
      venues.push(t)
      d??=u==null?w.doors[i]:w.doors.at(-1)
      mark(d,t,i,u,key,hours)
    }
  }
  function relocate(t,d){
    const x=+(d.x-d.nx*2.35).toFixed(3),z=+(d.z-d.nz*2.35).toFixed(3)
    movePoint(w.layers.pois,t,{x,z,building:d.b.id,savedTill:[t.x,t.z,t.name].join('|')})
  }
  const pos=frontage(w,block,26,22.61)
  if(pos){
    movePoint(w.layers.doors,pawn,{x:pos.x,z:pos.z})
    relocate(pawn.tenants[0],pawn)
    mark(pawn,pawn.tenants[0],26,22.61,'pawn','08:00-20:00')
    add(block,pawn.id,null,['max','Максавит','pharmacy','08:00-21:00'])
  }
  for(const [number,i,u,...list] of branches)add(number===22?block:house,i,u,...list)
  mark(post,post.tenants[0],20,3.36,'post','Tu-Fr 10:00-13:00,14:00-18:00; Sa 10:00-14:00')
  const annex=wing(w,house,box)
  const books=frontage(w,annex,0,11.804)
  if(books){
    const [t]=post.tenants.splice(1,1)
    w.sites.petrovaBooks=books
    books.tenants.push(t)
    annex.doors.push(books)
    w.doors.push(books)
    w.layers.doors.insert(books,books.x,books.z)
    w.coverage.entrances++
    w.coverage.shared--
    relocate(t,books)
    mark(books,t,0,11.804,'books','Mo-Fr 10:00-19:00; Sa-Su 10:00-17:00')
  }
  add(annex,0,7.02,['vet','Биосфера','veterinary','09:00-17:00'])
  add(house,post.id,null,['wbPost','Wildberries','outpost','Tu-Fr 10:00-13:00,14:00-18:00; Sa 10:00-14:00'])
  return venues
}

export function petrovaSteps(w,steps){
  const doors=w.sites.petrovaShops
  if(!doors?.length)return
  const byKey={}
  for(const d of doors){
    const {key}=d.petrovaShop
    byKey[key]=d
    if(key==='cherry')steps(d,1.08,4.478,1.147,1.933,12,d)
    if(key==='post'||key==='bass')steps(d,1.201,3.805,1.32,1.39,9,d)
    if(key==='studio')steps(d,1.04,2.725,1.088,.84,6,d)
    if(key==='books'||key==='vet')steps(d,1.108,2.782,1.588,.928,6,d)
  }
  // This shopfront has two raised galleries. Each flight runs along
  // the wall. A common landing leads to both actual door positions.
  for(const [a,b,base,dir,run] of [['april','vita',4.538,1,8.687],['bristol','florist',35.98,-1,7.772]]){
    const first=byKey[a],second=byKey[b]
    if(!first||!second)continue
    const e=edge(first.b.p,26),p={...e.point(base,1.341),nx:e.nz*dir,nz:-e.nx*dir}
    const at=steps(p,run,run+3.475,1.324,1.987,12,p,false),s=p.stairs
    s.elevated=true
    s.dir=dir
    for(const d of [first,second]){
      d.stairs={...s,entryDepth:dir*(d.petrovaShop.u-base)}
      d.petrovaShop.gallery=s
    }
    function rail(a,b){
      const len=Math.hypot(b.x-a.x,b.z-a.z)
      const seg={a,b,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,len}
      w.layers.fixed.insert({s:seg,r:.044,thinRail:s},a.x,a.z,b.x,b.z,5.08)
    }
    const out=-dir*s.half
    rail(at(out,0),at(out,s.depth))
    rail(at(-out,0),at(out,0))
    rail(at(-out,s.start),at(-out,s.depth))
  }
}
