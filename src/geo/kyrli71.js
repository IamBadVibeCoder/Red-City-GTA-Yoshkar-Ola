import {placeNumberedPorch} from './medvedevo-homes41.js'
import {installRetail} from './retail47.js'
// The first two entrances lead into the same building. Historic direct
// shop doors retain their ids until the secondary passages are surveyed.
function furniture(w,contains,out){
  const b=w.buildings[10782],left=w.doors[1371],right=w.doors[1373]
  if(b?.addr!=='улица Йывана Кырли, 25'||left?.b!==b||right?.b!==b)return
  const hours='10:00-20:00'
  const frontage=[
    ['Ангстрем',hours],['Шатура',hours,'furniture'],['Мебель Черноземья',hours,'furniture'],
    ['МебельЕР',hours,'furniture'],['Askona',hours,'bed'],['Фаворит',hours,'furniture'],
    ['Адриатика',hours,'furniture'],['Премьера',hours,'furniture'],['Мебельстан',hours,'furniture']
  ]
  const east=[
    ['Зодчий',hours],['Планета Мебели',hours],['Ульяна',hours,'furniture'],
    ['Мир фурнитуры',hours,'furniture'],['Хит',hours,'furniture'],
    ['Selena',hours,'furniture'],['Диван Диваныч',hours,'furniture'],
    ['Прованс',hours,'curtain'],['Divan Boss',hours,'furniture'],['E1',hours,'furniture'],
    ['Двери Тут Дешевле',hours,'doors'],['NeoKuhni',hours,'furniture']
  ]
  const former={1371:[-3485.953,-833.814],1373:[-3463.365,-879.26]}
  installRetail(w,b,[[1371,'front',0,30.98,frontage],[1373,'east',2,28.99,east]],contains,out,'kyrli71',former,[])
  if(!b.kyrli71)return
  b.h=12.826
  const hall=right.tenants.find(t=>t.type==='department_store')
  left.retailEntry={door:right,tenant:hall,p:left}
  left.otherBuildingExit=right
  right.otherBuildingExit=left
  left.exitLabel='На улицу Йывана Кырли'
  right.exitLabel='К Евроспару'
  for(const id of [1370,1372,1374,1375])w.sites.kyrli71.doors.push(w.doors[id])
}

function galleries(w){
  const small=w.buildings[23532],large=w.buildings[10782]
  if(small?.addr==='улица Йывана Кырли, 21Б'&&w.doors[1946]?.b===small){
    small.kyrliHall='festival71'
    for(const t of w.doors[1946].tenants)t.level??=1
  }
  if(large?.addr==='улица Йывана Кырли, 25'&&w.doors[1373]?.b===large){
    large.kyrliHall='furniture71'
    const floors={'Синема Эл':3,'Зодчий':3,'Ангстрем':1,'Ormatek':1,'Дятьково':2,'ТриЯ':1,
      'Шатура':1,'Мебель Черноземья':1,'МебельЕР':2,'Askona':2,'Фаворит':2,
      'Адриатика':2,'Премьера':2,'Мебельстан':2,'Ульяна':3,'Мир фурнитуры':3,
      'Хит':3,'Selena':3,'Диван Диваныч':3,'Прованс':3,'Divan Boss':2,'E1':2,'Двери Тут Дешевле':3,'NeoKuhni':2}
    for(const d of large.doors)for(const t of d.tenants){
      t.level=floors[t.name]||t.level||1
      if(t.name==='ТриЯ')t.branchHours='10:00-19:45'
      if(t.name==='Ormatek'||t.name==='Дятьково')t.branchHours='10:00-20:00'
      if(t.type==='cinema')t.branchHours='10:00-02:00'
    }
  }
}

export function kyrli71(w,contains){
  if(!w.sites.festival70||w.sites.kyrli71)return []
  const site=w.sites.kyrli71={first:w.doors.length,doors:[],earlier:[],stairs:[]}
  const out=[]
  const home=w.buildings[29711]
  if(home?.addr==='улица Йывана Кырли, 21'&&home.sixthHome==='step'){
    for(const [key,i,u,no]of [[7618,18,1.743,1],[6987,19,7.23,2],[7619,23,8.32,3]]){
      const d=w.doors[key]
      if(d?.b!==home||!d.porch?.estimated)continue
      placeNumberedPorch(w,home,i,u,no,key,0,'kyrli71')
      site.stairs.push(key)
    }
    home.porches.sort((a,b)=>a.stairNo-b.stairNo)
  }
  const energy=w.buildings[7956]
  if(energy?.addr==='улица Йывана Кырли, 21В'){
    const rows=[[0,'energy',0,7.708,[['ТНС энерго Марий Эл','Mo-Fr 08:00-12:00,13:00-17:00','office']]]]
    installRetail(w,energy,rows,contains,out,'kyrli71',{},[])
    if(energy.kyrli71)energy.h=10.042
  }
  const festival=w.buildings[23532]
  if(festival?.sixth==='festival'){
    const rows=[
      [1946,'fest',0,5.412,[
        ['Фестивальный','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00'],
        ['Юничел','Mo-Fr 10:00-19:00; Sa-Su 10:00-18:00'],
        ['1000 мелочей','Mo-Fr 09:00-19:00; Sa-Su 09:00-17:00'],
        ['Этажи','Mo-Fr 08:00-20:00; Sa 09:00-18:00'],
        ['Новинка','Mo-Fr 10:00-19:00; Sa-Su 10:00-18:00'],
        ['Baby-boom',null,'clothes']]],
      [0,'lotos',11,4.632,[['Лотос','Mo-Fr 09:00-20:00; Sa 09:00-18:00','beauty'],
        ['СГ-Консалт','Mo-Fr 09:00-18:00','office']]],
      [0,'kitchen',1,2.214,[['Мебельер','Mo-Fr 09:00-19:00','furniture']]],
      [0,'party',1,7.728,[['Праздничные штучки','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00','gift']]]
    ]
    installRetail(w,festival,rows.slice(0,1),contains,out,'kyrli71',{1946:[-3316.25,-830.427]},[])
    installRetail(w,festival,rows.slice(1),contains,out,'kyrli71',{},[])
    for(const d of festival.doors)for(const t of d.tenants){
      if(t.name==='СГ-Консалт')t.level=2
      if(t.name==='Мебельер'||t.name==='Лотос')t.level=-1
    }
  }
  const spar=w.buildings[10532]
  if(spar?.addr==='улица Йывана Кырли, 23'&&w.doors[1332]?.b===spar&&w.doors[1333]?.b===spar){
    spar.kyrli71=true
    const supermarket=w.doors[1332],gym=w.doors[1333]
    supermarket.kyrli71={key:'spar',i:0,u:16.3}
    gym.kyrli71={key:'gym',i:4,u:5.09}
    site.doors.push(supermarket,gym)
    supermarket.tenants[0].branchHours='24/7'
    Object.assign(gym.tenants[0],{level:2,branchHours:'Mo-Fr 06:30-23:10; Sa-Su 07:00-22:10'})
  }
  const sports=w.buildings[23154]
  if(sports?.addr==='улица Йывана Кырли, 42А'){
    installRetail(w,sports,[
      [1915,'astron',2,64.628,[['Астрон','Mo-Fr 06:30-23:10; Sa-Su 07:00-22:10']]],
      [0,'simple',3,29.83,[['Простая еда','08:00-21:30','bakery']]]
    ],contains,out,'kyrli71',{1915:[-3403.285,-728.236]},[])
    if(sports.kyrli71)sports.h=8.324
  }
  furniture(w,contains,out)
  galleries(w)
  return out
}

export function kyrliSteps71(w,steps){
  for(const d of w.sites.kyrli71?.doors||[]){
    if(d.kyrli71?.key==='front')steps(d,1.173,2.411,3.876,.562,4,d,false)
    if(d.kyrli71?.key==='east')steps(d,1.14,2.087,2.276,.415,3,d,false)
    if(d.kyrli71?.key==='simple')steps(d,1.131,2.336,1.322,.624,4,d)
    if(d.kyrli71?.key==='spar')steps(d,1.368,2.52,4.163,.561,4,d,false)
    if(d.kyrli71?.key==='fest')steps(d,1.228,2.573,2.071,.685,5,d)
    if(d.kyrli71?.key==='party')steps(d,1.019,2.321,1.265,.638,5,d)
    if(d.kyrli71?.key==='energy')steps(d,1.601,2.703,1.978,.563,4,d)
  }
}

// A directory save has two independent keys. Some of the original units
// still use their street position, even though their shared lobby moved.
export function formerKyrliHall(w,data){
  const q=w.sites?.kyrli71,s=data.interior,lobby=s?.lobby
  if(!q||lobby?.type!=='department_store'||![1946,1373].includes(lobby.id))return
  const valid=(o,p)=>o.id===p.id&&o.name===p.name&&o.type===p.type&&Math.hypot(o.x-p.x,o.z-p.z)<.004
  const hall=q.earlier.find(({old})=>valid(old,lobby))
  if(!hall||!(Math.hypot(lobby.x-data.location.x,lobby.z-data.location.z)<12))return
  const {d,t}=hall,unit=q.earlier.find(({old})=>valid(old,s))
  const door=unit?.d||w.doors[s.id]
  if(door?.b!==d.b||!door.tenants.some(v=>v!==t&&v.name===s.name&&v.type===s.type))return
  if(!unit&&!(Math.hypot(door.x-s.x,door.z-s.z)<.004))return
  const yaw=Math.atan2(-d.nx,d.nz)
  return {...data,view:yaw,location:{x:d.x+d.nx*1.12,z:d.z+d.nz*1.12,yaw},
    interior:{...s,id:door.id,x:door.x,z:door.z,
      lobby:{...lobby,x:d.x,z:d.z,id:d.id,name:t.name,relocated:true}}}
}
