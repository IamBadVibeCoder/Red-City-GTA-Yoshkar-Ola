import {installRetail} from './retail47.js'
import {listedBranches} from './branches.js'
import {edge} from './blocks.js'
import {lay} from './walk.js'

const leb='улица Лебедева, ',gsb='улица Героев Сталинградской Битвы, '
const ozon='09:00-21:00',market='Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00'
const earlier={145:[3049.993,1260.815],7505:[3056.737,1253.283],293:[3525.542,546.697]}

// Recessed main entry, glazed corner, west services, two separate
// courtyard doors. A street sign shared by several operators gets one
// physical passage, even where individual cards differ by a few cm.
const blocks=[
  [218,leb+'53',[
    [145,'furniture',3,20.49,[
      ['Ozon',ozon],['Большой Мебельный',market,'furniture'],['Экспресс','06:00-22:00','fast_food']]],
    [7505,'ples',3,31.18,[['Плёс','08:00-20:00']]],
    [0,'services',2,16.41,[
      ['Ремонт обуви','Mo-Fr 07:30-18:00; Sa 07:30-14:00','shoe_repair'],
      ['Барон','Mo-Fr 09:00-19:00; Sa-Su 09:00-17:00','hairdresser'],
      ['Прекрасная Елена','Mo-Fr 08:00-20:00; Sa 09:00-18:00; Su 10:00-16:00','beauty'],
      ['Dimex','Mo-Fr 09:00-18:00','office'],['Инь-Янь','08:00-20:00','beauty'],
      ['Студия депиляции и косметологии','08:00-21:00','beauty'],['Clipso','Mo-Fr 09:00-18:00','office']]],
    [0,'hardware',1,15.12,[['Хозтовары',market,'hardware']]],
    [0,'inn',1,21.82,[['Гостиничные номера в Нагорном','24/7','guest_house']]]
  ]],
  [3084,leb+'57Б',[
    [0,'nightshop',3,10.8,[['Продукты','24/7','convenience'],['Бар «Нагорный»','24/7','bar']]]
  ]],
  [565,gsb+'17',[
    [293,'ozon',2,10.27,[['Ozon',ozon]]],
    [0,'pies',2,18.5,[['33 Пирога','Mo-Fr 07:00-20:00; Sa-Su 08:00-19:00','bakery']]],
    [0,'grocer',2,32.33,[['Продукты','08:00-19:00','convenience'],
      ['Парикмахерская','Mo-Fr 10:00-19:00; Sa-Su 10:00-17:00','hairdresser']]]
  ]],
  [13872,gsb+'33Б',[
    [0,'pharmacy33',2,14.65,[['Максавит','08:00-21:00','pharmacy']]]
  ]]
]

// The short 2.62 m return of the recessed corner on 41В is a real,
// south-facing single leaf. Generic 3.70 m storefronts would be rejected
// here or shifted onto the side with three narrow windows.
function pharmacy(w,contains,out,doors){
  const b=w.buildings[30768],i=5,u=1.425
  if(!b||b.addr||b.p[0]!==3432.1||b.p.length!==12||b.doors.length)return
  const side=edge(b.p,i),p=side.point(u),{nx,nz}=side
  const d={id:w.doors.length,...p,nx,nz,b,tenants:[],estimated:true,nagorny50:{i,u,key:'pharmacy41'}}
  if(!contains(p.x-1.42*nx,p.z-1.42*nz,b)||!lay(w,d))return
  b.addr=gsb+'41В'
  b.nagorny50=true
  b.doors.push(d)
  w.doors.push(d)
  w.layers.doors.insert(d,p.x,p.z)
  w.coverage.entrances++
  const [t]=listedBranches(w,contains,[['Максавит','pharmacy','nagorny50',[[b.id,b.addr,d.id]]]])
  Object.assign(t,{nagorny50:'pharmacy41',branchHours:'08:00-21:00'})
  doors.push(d)
  out.push(t)
}
export function nagorny50(w,contains){
  if(!w.sites.shiryaykovo49||w.sites.nagorny50)return []
  const out=[]
  const record=w.sites.nagorny50={first:w.doors.length,doors:[],earlier:[]}
  for(const [id,address,rows] of blocks){
    const b=w.buildings[id]
    if(b?.addr!==address)continue
    installRetail(w,b,rows,contains,out,'nagorny50',earlier,[])
    if(!b.nagorny50)continue
    if(id===3084)Object.assign(b,{type:'retail',levels:1,h:3.26,roof:'#326961',roofShape:'hipped',roofHeight:1.291})
    if(id===218)for(const d of b.doors)for(const t of d.tenants){
      if(t.type==='furniture'||t.type==='guest_house'||t.name==='Студия депиляции и косметологии')t.level=2
    }
  }
  pharmacy(w,contains,out,record.doors)
  return out
}

const risers={furniture:[5,1.81],hardware:[4,.914],inn:[1,.735],ozon:[1,1.38],
  pies:[1,.844],nightshop:[1,.911],pharmacy33:[1,.818],pharmacy41:[1,.813]}
export function nagornySteps(w,steps){
  for(const d of w.sites.nagorny50?.doors||[]){
    const q=risers[d.nagorny50.key]
    if(!q)continue
    const [n,h]=q,start=n>1?1.12:.841
    steps(d,start,start+.291*n,h,.134*n,n,d,n===4)
  }
}
