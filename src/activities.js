import locations from './geo/stashes43.json' with {type:'json'}
import {dist} from './geo/index.js'
import {random} from './render/mesh.js'

// Save files, rig props and encounter loadouts all use these numeric slots.
// Slots 0–3 keep their original meaning in saves from the first release.
export const weapons=[
  {name:'Кулаки',kind:'melee',reach:2.33,delay:.39,damage:31,clip:0},
  {name:'Пистолет',kind:'gun',reach:74,delay:.32,damage:39,clip:12},
  {name:'Дробовик',kind:'gun',reach:39,delay:.73,damage:96,clip:6,reload:1.64,kick:.042},
  {name:'Карабин',kind:'gun',reach:118,delay:.132,damage:34,clip:24},
  {name:'Нож',kind:'melee',reach:1.21,delay:.43,damage:48,clip:0},
  {name:'Бита',kind:'melee',reach:1.62,delay:.68,damage:59,clip:0},
  {name:'Пистолет-пулемёт',short:'ПП',kind:'gun',reach:59,delay:.084,damage:21,clip:32,kick:.011,scatter:.026,reload:1.19},
  {name:'Автомат',kind:'gun',reach:133,delay:.109,damage:36,clip:30,kick:.023,scatter:.014,reload:1.47},
  {name:'Снайперская винтовка',short:'Винтовка',kind:'gun',reach:208,delay:1.12,damage:132,clip:5,kick:.058,scatter:.035,reload:1.98},
  {name:'Граната',kind:'throw',reach:26,delay:1.05,damage:114,clip:1,reload:.82}
].map(w=>({short:w.name,...w}))
export const isMelee=id=>weapons[id]?.kind==='melee'
export const isGun=id=>weapons[id]?.kind==='gun'
export const isThrowable=id=>weapons[id]?.kind==='throw'
export function restoreArms(g,data){
  g.owned=weapons.map((_,i)=>!i||!!data.owned?.[i])
  g.weapon=Number.isInteger(data.weapon)&&g.owned[data.weapon]?data.weapon:0
  const count=v=>Number.isSafeInteger(v)&&v>0?v:0
  g.clip=weapons.map((w,i)=>Math.min(w.clip,count(data.clip?.[i])))
  g.rounds=weapons.map((w,i)=>w.clip?count(data.rounds?.[i]):0)
}
export const cacheHints=['кобура','охотничий чехол','длинный футляр','пачка квитанций','футляр от оптики','карта памяти','аптечка',
  'ножны','спортивная сумка','короткий футляр','зелёный чехол','футляр с оптикой','металлическая коробка','ящик патронов']
// Append to the existing sequence so all previously found cache IDs and
// locations remain intact. Rarer finds have fewer copies across the city.
const extra=[7,8,13,9,12,10,7,13,8,11,12,13,9,8,13,7,10,12,13,9,8,7,13,12]
export function caches(world,found){
  // A save records only numeric collection IDs. Keep each reward tied
  // to the same place even when a new bench or bus stop is inserted.
  if(world.sourceSha256===locations.source&&locations.p.length===48+extra.length){
    return locations.p.map(([x,z],id)=>({
      id,x,z,ground:world.floor(x,z,0),taken:found.includes(id),type:id<48?id%7:extra[id-48]
    }))
  }
  const marks=[]
  const rng=random(2610)
  const candidates=[...world.benches,...world.stops,...world.pois.filter(q=>['monument','artwork','memorial'].includes(q.type))]
  for(let i=0;i<48+extra.length;i++){
    for(let n=0;n<40;n++){
      const anchor=candidates[Math.floor(rng()*candidates.length)]
      const q=world.safe(anchor.x+(rng()-.5)*18,anchor.z+(rng()-.5)*18,.7)
      const road=world.nearest(q.x,q.z,25)
      if(!road||road.d<road.s.r.width*.5+.67||marks.some(m=>dist(m,q)<195))continue
      const type=i<48?i%7:extra[i-48]
      marks.push({...q,ground:world.floor?.(q.x,q.z,0)||0,type,taken:found.includes(i),id:i})
      break
    }
  }
  return marks
}
export function stashReward(game,s){
  if(s.taken)return
  s.taken=true
  game.found.push(s.id)
  const bag=game.inventory
  if(s.type===13){
    // Even an unarmed finder keeps the spare ammunition until the first gun.
    const ids=weapons.flatMap((w,i)=>isGun(i)&&game.owned[i]?[i]:[])
    if(!ids.length)ids.push(1)
    for(const id of ids)game.rounds[id]+=weapons[id].clip
    game.hint(ids.length>1?'Тайник · по магазину для каждого ствола':'Тайник · '+weapons[ids[0]].short+' · +'+weapons[ids[0]].clip+' патр.')
  }else if(s.type>=7){
    const id=s.type-3
    if(isMelee(id)&&game.owned[id]){
      bag['Аптечка']=(bag['Аптечка']||0)+1
      game.hint('Уже есть · в тайнике нашлась аптечка')
    }else{
      game.equip(id)
      game.hint('Тайник · '+weapons[id].name+(isGun(id)?' и боезапас':id===9?' × 2':''))
    }
  }else if(s.type<3){
    game.equip(s.type+1)
    game.hint('Тайник · '+weapons[s.type+1].name+' и боезапас')
  }else if(s.type===3){
    game.money+=1800;game.hint('В пачке старых квитанций 1 800 ₽')
  }else{
    const item=['Объектив 85 мм','Карта памяти','Аптечка'][s.type-4]
    bag[item]=(bag[item]||0)+1
    game.hint('Найдено · '+item)
  }
  game.sound.fx('cash');game.save()
}
function road(w,x,z,name,kind='stop'){
  const n=w.nearest(x,z,850,s=>s.r.drive&&s.r.name&&s.r.type!=='track')||w.nearest(x,z,1500)
  return {x:n.x,z:n.z,label:name,kind,radius:kind==='drive'?31:18}
}
export function excursions(w){
  const place=(name,label,kind='stop')=>{
    const p=w.places.find(a=>a.name===name)
    return p?road(w,p.x,p.z,label,kind):null
  }
  const shoot=(x,z,y,label)=>({x,z,y,label,kind:'photo',radius:87,action:'Сделать снимок'})
  const stop=(x,z,label)=>road(w,x,z,label)
  const drive=(x,z,label)=>road(w,x,z,label,'drive')
  const jobs=[
    ['Нулевая пара',1250,'Студент проспал пересадку. На светофорах читайте ему лекцию о пунктуальности.',[
      stop(-620,1370,'Заберите студента у вокзала'),stop(-128,336,'Подвезите его к университету')
    ]],
    ['Кот в объективе',1500,'Редакции нужны две открытки. Фотографируйте с разных берегов.',[
      shoot(-85,306.5,1.3,'Снимите Йошкиного кота у МарГУ'),shoot(1122,-305,12,'Снимите театр кукол')
    ]],
    ['Букет в пути',2300,'Свадебный букет забыли на остановке. Если помнёте, скажем, что так задумано.',[
      stop(2307,968,'Подберите букет у автовокзала'),drive(3450,-720,'Следуйте к северному выезду'),
      place('Семёновка','Передайте цветы в Семёновке')
    ]],
    ['Золотой час',3500,'Едем за осенним светом для съёмки окраин. Ассистент ждёт в Медведеве.',[
      place('Медведево','Встретьтесь с ассистентом в Медведеве'),place('Руэм','Довезите группу до Руэма')
    ]],
    ['Под шум колёс',4200,'Радиоведущий собирает звуки железной дороги. После записи отвезите его домой.',[
      place('Куяр','Встретьте звукорежиссёра в Куяре'),place('Лесной','Остановитесь в Лесном')
    ]],
    ['В гости без навигатора',5400,'Везите диджея на юбилей. Он уже дважды свернул не туда.',[
      place('Краснооктябрьский','Заберите диджея в Краснооктябрьском'),place('Пекшиксола','Высадите диджея в Пекшиксоле')
    ]]
  ]
  return jobs.map(([title,pay,brief,goals],i)=>({title,pay,brief,goals:goals.filter(Boolean).map((a,j)=>({...a,id:'local-'+i+'-'+j}))})).filter(j=>j.goals.length>1)
}
