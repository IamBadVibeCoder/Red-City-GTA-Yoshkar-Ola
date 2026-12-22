import {frontage,listedBranches,movePoint} from './branches.js'
import {edge} from './blocks.js'
import {lay} from './walk.js'

const weekdays='Mo-Fr 09:00-18:00',day='08:00-20:00',long='09:00-21:00'
const evening='Mo-Th,Su 11:00-22:00; Fr-Sa 11:00-23:00'
// Each row denotes one distinct physical entrance. Names without a type
// belong to the same existing building and retain their original till.
const groups=[
  [29737,'улица Машиностроителей, 61',[
    // The historic trading hall remains a mission landmark. The plate
    // above the actual front doors now advertises the secondhand shop.
    [2094,'arcade',48,25.43,[
      ['Арбат','07:30-21:00'],['СССР','11:00-20:00'],['Единица']]],
    [0,'light',48,4.91,[['Свет','Mo-Fr 09:00-18:30; Sa-Su 09:00-14:00']]],
    [0,'rifor',48,14.39,[['Ломбард Рифор','09:00-20:00'],['Гастроном','24/7','convenience'],
      ['Бьюти Дэй','Mo-Sa 12:00-20:00','beauty']]],
    [0,'ples',48,40.44,[['Плёс',day]]],
    [0,'plus',48,46.13,[['АптекаПлюс',day],['Киви Фото','Mo-Fr 09:30-13:00,13:30-18:00','photo']]],
    [0,'ekona',48,53.01,[['Экона','Mo-Fr 08:00-21:00; Sa-Su 09:00-21:00']]],
    [0,'parcel',48,58.52,[['Ozon',long]]],
    [0,'coffee',49,2.38,[['Доброланч','07:30-21:00']]],
    [0,'cobalt',3,2.08,[['Кобальт','Mo-Fr 08:00-17:00','office']]],
    [0,'mechta',5,16.91,[['Mechta Beauty','Mo-Fr 09:00-21:00; Sa-Su 10:00-18:00','beauty']]],
    [0,'mint',5,24.84,[['Мята','Mo-Fr 10:00-19:00; Sa-Su 10:00-15:00']]],
    [0,'esthetic',7,23.69,[['Эстетик',day]]],
    [0,'baby',13,7.88,[['Бэби-клуб','Mo-Fr 09:00-20:00; Sa 09:00-15:00']]],
    [0,'diva',44,22.94,[['Дива','Mo-Fr 08:00-19:00; Sa-Su 08:00-18:00','hairdresser']]],
    [0,'wild',46,8.29,[['Wildberries','08:00-22:00','outpost']]]
  ]],
  [29657,'улица Свердлова, 49',[
    [2061,'yola',6,41.59,[['Йола-маркет','Mo-Sa 08:00-13:30,14:00-20:00; Su 08:00-13:30,14:00-19:30']]],
    [2062,'zven',6,52.7,[['Звениговский',day]]],
    [0,'red',6,30.23,[['Красное&белое','09:00-22:05']]],
    [0,'april',6,4.24,[['Апрель',day,'pharmacy']]],
    [0,'meat',6,12.12,[['Мясо','Tu-Sa 10:00-20:00; Su 10:00-16:00','butcher']]]
  ]],
  [29658,'улица Свердлова, 49',[
    [2063,'laiver',6,30.61,[['Лайвер','Mo-Th,Su 10:00-23:00; Fr-Sa 10:00-01:00']]]
  ]],
  [659,'улица Палантая, 77',[
    [323,'print',9,6.51,[['Бархатный сезон'],['Место печати','Mo-Fr 09:00-12:00,13:00-17:00','copyshop'],
      ['Офис-М',weekdays,'office'],['Гарантия','08:00-18:00','lawyer']]],
    [324,'wb',9,31.43,[['Wildberries']]],
    [0,'butcher',9,15.23,[['Звениговский',day,'butcher']]]
  ]],
  [29801,'бульвар Чавайна, 31',[
    [2143,'simple',10,4.24,[['Простая еда',day]]],
    [7654,'cafe',10,31.06,[['Shavi',evening],['Вася из Гуанчжоу',evening],
      ['Мука и Фартук','Mo-Th,Su 08:00-22:00; Fr-Sa 08:00-23:00','cafe'],
      ['Dito Italiano',evening,'restaurant']]]
  ]]
]
const renamed=[
  [2094,'Бережная','АптекаПлюс','pharmacy'],
  [2094,'Технокомплекс','СССР','computer','books'],
  [323,'Магазин Горящих Путёвок','Бархатный сезон','travel_agency']
]
const earlier={
  2094:[-1322.681,-458.665],323:[-224.492,521.493],324:[-211.313,526.407],
  2061:[-1818.673,-800.035],2062:[-1829.033,-799.378],2063:[-1748.692,-804.434]
}

export function installRetail(w,b,rows,contains,out,tag,earlier,renamed,newDoor=frontage){
  const record=w.sites[tag]
  const shared=w.coverage?.shared, before=b.doors.filter(d=>d.tenants.length>1).length
  const old=new Map(),references=[],newDoors=[]
  for(const d of b.doors){
    for(const t of d.tenants){
      if(!earlier[d.id])continue
      const [, ,name,,type]=renamed.find(([id,prev,,kind])=>id===d.id&&t.name===prev&&kind===t.type)||[]
      const prior={id:d.id,name:t.name,type:t.type,x:d.x,z:d.z}
      old.set(name||t.name,{d,t,prior,type:type||t.type})
    }
  }
  for(const [id,key,i,u,units] of rows){
    const fixed=id&&w.doors[id]
    if(id&&(fixed?.b!==b||fixed.porch||fixed.extra))return
    const front=edge(b.p,i)
    const door=fixed||newDoor(w,b,i,u)
    if(!door)return
    if(earlier[id]&&Math.hypot(door.x-earlier[id][0],door.z-earlier[id][1])>.004)return
    const p={...front.point(u),nx:front.nx,nz:front.nz,estimated:true}
    const moved=fixed&&Math.hypot(door.x-p.x,door.z-p.z)>2
    if(moved&&!lay(w,{...door,...p}))return
    for(const [name,,kind] of units)if(!kind&&!old.has(name)&&!door.tenants.some(t=>t.name===name))return
    if(!id)newDoors.push(door)
    references.push({key,i,u,door,moved,p,units})
  }
  for(const d of newDoors){
    d.id=w.doors.length
    w.doors.push(d)
    w.layers.doors.insert(d,d.x,d.z)
    b.doors.push(d)
    if(w.coverage)w.coverage.entrances++
  }
  b[tag]=true
  for(const {key,i,u,door:d,moved,p,units} of references){
    if(moved)movePoint(w.layers.doors,d,p)
    d[tag]={key,i,u}
    record.doors.push(d)
    for(const [name,hours,kind] of units){
      const o=old.get(name)
      let t=o?.t||d.tenants.find(t=>t.name===name)
      if(!t){
        ;[t]=listedBranches(w,contains,[[name,kind,tag,[[b.id,b.addr,d.id]]]])
        if(!t)continue
        out.push(t)
      }
      if(o){
        if(t.name!==name||t.type!==o.type){
          t.savedTill=[t.x,t.z,t.name].join('|')
          t.name=name
          t.type=o.type
        }
        if(o.d!==d){
          o.d.tenants.splice(o.d.tenants.indexOf(t),1)
          d.tenants.push(t)
        }
        if(o.d!==d||moved||o.prior.name!==name||o.prior.type!==t.type)
          record.earlier.push({old:o.prior,d,t})
      }
      if(b.id===29801&&kind)t.addr=b.otherAddress
      t[tag]=key
      if(hours)t.branchHours=hours
    }
  }
  if(w.coverage){
    // listedBranches already counted new shared counters. Splitting a
    // previous entrance also changes that total without adding a POI.
    w.coverage.shared=shared+b.doors.filter(d=>d.tenants.length>1).length-before
  }
}
export function streetRetail47(w,contains){
  const out=[]
  if(!w.sites.addresses47)return out
  w.sites.retail47={first:w.doors.length,doors:[],earlier:[]}
  for(const [id,addr,rows] of groups){
    const b=w.buildings[id]
    if(b?.addr===addr)installRetail(w,b,rows,contains,out,'retail47',earlier,renamed)
  }
  return out
}

// Flights run perpendicular to the actual fronts. Their start, tread count,
// rail extent and landing are shared with the rendering code.
const flights={
  light:[7,1.31],rifor:[6,1.493],ples:[4,1.46],plus:[4,1.36],ekona:[4,1.371],
  parcel:[2,1.153],coffee:[3,1.31],cobalt:[7,1.294],mechta:[7,1.185],mint:[8,1.304],
  esthetic:[10,1.31],baby:[9,1.371],diva:[3,1.123],wild:[5,1.123],
  yola:[4,1.012],zven:[3,1.294],red:[3,1.369],april:[2,1.25],meat:[3,1.31],
  wb:[3,1.141],butcher:[2,1.11],print:[1,1.186]
}
export function retailStairs47(w,steps){
  for(const d of w.sites.retail47?.doors||[]){
    const q=flights[d.retail47.key]
    if(!q)continue
    const [n,h]=q,start=n>=7?1.31:n>=3?1.051:.73
    steps(d,start,start+.288*n,h,.151*n,n,d,n>=3)
  }
}
