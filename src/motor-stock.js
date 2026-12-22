import {catalogue,vehicleEntry,vehicleKey} from './garage.js'
import {motorGoods,inventoryFor,isService,motorTitle} from './motor-goods.js'
import {level,tank,fuelType} from './vehicles/fuel.js'
import {repairCar} from './vehicles/damage.js'
import {vehicleLength,vehicleWidth,gap,clear} from './life/math.js'
import {mudLevel} from './vehicles/wash.js'

export {motorTitle}
const permanent=new Set(['beacon','tag','jet','helmet'])
const fuels=new Set(['diesel','regular','premium'])
const tyreKinds=new Set(['city','rain','trail'])
const kinds={regular:'АИ-92',premium:'АИ-95',diesel:'ДТ'}
const count=bits=>(bits>>>0).toString(2).split('1').length-1
const audioBit=e=>e==='stereo'?1:e==='bass'?2:0
const locates=e=>e==='tag'||e==='beacon'
const heavy=new Set(['lorry','tipper','bread','van','pickup'])
const domestic=new Set(['cab','sedan','hatch','retro','city','wagon','liftback','cross','executive','touring'])
const sideIndex=d=>(d.x>0?1:0)+(d.z>0?2:0)
const isBumper=(c,d)=>Math.abs(d.z)>vehicleLength(c)*.5-.44
const isDoor=(c,d)=>!isBumper(c,d)&&Math.abs(d.x)>vehicleWidth(c)*.39
const small=d=>!d.bullet&&d.amount<.55
const near=(p,c)=>Math.hypot(p.x-c.x,p.z-c.z)<=vehicleLength(c)*.5+1.85
const oneBit=mask=>mask&-mask

// Saved goods use the same readable keys as the rest of the backpack. Only
// fitted goods carry a model suffix, so changing cars cannot convert a part.
export const motorKey=(item,model)=>item.fit?item.title+' · '+vehicleEntry(model)?.name:item.title
let names
function lookup(key){
  if(!names){
    names=new Map()
    for(const item of Object.values(motorGoods)){
      if(isService(item))continue
      if(!item.fit)names.set(item.title,{item})
      else for(const {key:model} of catalogue)names.set(motorKey(item,model),{item,model})
    }
  }
  return names.get(key)
}
export function motorRange(g){
  const n=g.tenant?.name||'',profile=g.room?.profile
  if(profile?.mode==='dealer'&&profile.models)return profile.models.map(vehicleEntry).filter(Boolean)
  if(/трактор|truck/iu.test(n))return catalogue.filter(v=>heavy.has(v.key))
  if(/лада деталь|^лада$/iu.test(n))return catalogue.filter(v=>domestic.has(v.key))
  if(/автокорея/iu.test(n))return catalogue.filter(v=>v.key==='importSedan'||v.key==='importSuv')
  return catalogue
}
function atCounter(g){
  const r=g.room,p=g.player
  return !!(r?.counter&&motorTitle(g.tenant)&&!r.alarm&&!r.suite&&!g.cinema&&!g.raid&&!g.dialogue&&
    p.hp>0&&!p.car&&!p.scooter&&!p.boat&&!p.passenger&&!p.swimming&&!p.ragdoll&&
    !(p.ground>.5)&&gap(r.counter,p)<=1.86)
}
function stopped(c){
  return Math.abs(c.speed||0)<.42&&Math.abs(c.slide||0)<.22&&!c.heroAtDoor
}
function canWork(g,c,item){
  if(!c||!g.door||gap(c,g.lobby?.door||g.door)>145)return 'Оставьте машину у входа'
  if(!stopped(c))return 'Машина в движении'
  if(item.id==='full')return notNeeded(c,item)
  if(!c.hp||c.fire)return 'Нужен ремонт под ключ'
  return notNeeded(c,item)
}
function notNeeded(c,item){
  const e=item.effect
  if(tyreKinds.has(e))return (c.tyres||'city')===e&&!c.punctures?'Уже стоят такие же шины':''
  if(fuels.has(e)){
    if(fuelType(c)!==e)return 'Нужен '+kinds[fuelType(c)]
    if(c.tankDamage)return 'Сначала почините бак'
    return tank(c)-level(c)<4.999?'В баке нет места для пяти литров':''
  }
  if(audioBit(e))return (c.audioKit&audioBit(e))?'Оборудование уже установлено':''
  switch(e){
    case 'full':return c.hp>=100&&!c.tankDamage&&!c.lightsOut&&!c.glassOut&&!c.punctures&&!c.dents?.length?'Машина исправна':''
    case 'tank':return c.tankDamage?'':'Бак цел'
    case 'hp':return c.hp>=100?'Прочность уже полная':''
    case 'allTyres':case 'patch':return c.punctures?'':'Нет проколов'
    case 'front':return c.glassOut&16?'':'Лобовое стекло цело'
    case 'rear':return c.glassOut&32?'':'Заднее стекло цело'
    case 'side':return c.glassOut&15?'':'Боковые стёкла целы'
    case 'windows':return c.glassOut?'':'Стёкла целы'
    case 'head':return c.lightsOut&3?'':'Фары исправны'
    case 'tail':return c.lightsOut&12?'':'Задние фонари исправны'
    case 'lights':case 'lamp':return c.lightsOut?'':'Свет исправен'
    case 'door':return c.glassOut&15||c.dents?.some(d=>isDoor(c,d))?'':'Двери целы'
    case 'bumper':return c.dents?.some(d=>isBumper(c,d))?'':'Бамперы целы'
    case 'panels':return c.dents?.length?'':'Нет вмятин'
    case 'polish':if(c.dents?.some(small))return ''
      break
  }
  if(['jet','clean','polish'].includes(e)&&mudLevel(c)<.015)return 'Машина чистая'
  return ''
}

export function inspectMotor(c,appraisal=false){
  const list=['Прочность '+Math.ceil(c.hp)+'%']
  if(c.punctures)list.push('проколов '+count(c.punctures))
  if(c.glassOut)list.push('разбитых стёкол '+count(c.glassOut))
  if(c.lightsOut)list.push('фонарей без света '+count(c.lightsOut))
  if(c.dents?.length)list.push('вмятин '+c.dents.length)
  if(c.tankDamage)list.push('течёт бак')
  if(appraisal){
    const value=(vehicleEntry(vehicleKey(c))?.price||3000)*(.15+.0085*c.hp)
    list.push('оценка '+Math.round(value)+' ₽')
  }
  return list.join(' · ')
}

// Change only the physical part paid for. Existing collision masks and
// panel dents also drive the visual model in the next frame.
function fitPart(c,item){
  const e=item.effect
  if(e==='check'||e==='appraisal')return inspectMotor(c,e==='appraisal')
  if(e==='full'){repairCar(c);return 'Машина отремонтирована'}
  if(tyreKinds.has(e)){c.tyres=e;c.punctures=0}
  if(fuels.has(e))c.litres=Math.min(tank(c),level(c)+5)
  if(audioBit(e))c.audioKit=(c.audioKit||0)|audioBit(e)
  switch(e){
    case 'hp':
      c.hp=Math.min(100,c.hp+item.amount);c.smoke=c.hp<33
      return 'Прочность машины '+Math.ceil(c.hp)+'%'
    case 'tank':c.tankDamage=0;c.leakWarned=false;break
    case 'patch':c.punctures&=c.punctures-1;break
    case 'allTyres':c.punctures=0;break
    case 'front':c.glassOut&=~16;break
    case 'rear':c.glassOut&=~32;break
    case 'side':c.glassOut&=~oneBit(c.glassOut&15);break
    case 'windows':c.glassOut=0;break
    case 'lamp':c.lightsOut&=c.lightsOut-1;break
    case 'lights':c.lightsOut=0;break
    case 'head':c.lightsOut&=~oneBit(c.lightsOut&3);break
    case 'tail':c.lightsOut&=~oneBit(c.lightsOut&12);break
    case 'panels':c.dents=[];break
    case 'door':{
      const dent=c.dents?.find(d=>isDoor(c,d))
      const bit=dent?1<<sideIndex(dent):oneBit(c.glassOut&15)
      c.glassOut&=~bit
      if(c.dents)c.dents=c.dents.filter(d=>!isDoor(c,d)||(1<<sideIndex(d))!==bit)
      break
    }
    case 'bumper':{
      const end=Math.sign(c.dents.find(d=>isBumper(c,d)).z)
      c.dents=c.dents.filter(d=>!isBumper(c,d)||Math.sign(d.z)!==end)
      break
    }
    case 'polish':c.dents=c.dents?.filter(d=>!small(d))||[];c.mud=0;break
    case 'clean':c.mud=Math.max(0,mudLevel(c)-item.amount);break
    case 'jet':c.mud=0;break
  }
  c.damageRevision=(c.damageRevision||0)+1
  if(e==='clean'||e==='jet')return 'Загрязнение '+Math.round(mudLevel(c)*100)+'%'
  if(audioBit(e))return 'Звук обновлён · Включите радио в машине'
  return item.title+' · Готово'
}
function rate(item,model,c){
  if(item.id==='vulc')return item.price*Math.max(1,count(c?.punctures))
  if(!item.fit)return item.price
  const factor=heavy.has(model)?1.3:model?.startsWith('import')||model==='sport'?1.16:1
  return Math.round(item.price*factor/5)*5
}
export function motorStock(g,model=g.currentCar){
  const c=g.car,fit=motorRange(g).some(v=>v.key===model)
  const list=[]
  for(const item of inventoryFor(g.tenant)){
    if(item.fit&&!fit||fuels.has(item.effect)&&!g.settings?.fuel)continue
    const service=isService(item),key=service?null:motorKey(item,model)
    const price=rate(item,model,c),owned=key?g.inventory[key]||0:0
    const action=service&&price?'Заказать':service?'Проверить':'Купить'
    let reason=''
    if(service){
      reason=canWork(g,c,item)
      if(!reason&&/truck/iu.test(g.tenant.name)&&!heavy.has(vehicleKey(c)))reason='Только грузовые машины'
    }else if(owned&&permanent.has(item.effect))reason='Уже есть в вещах'
    if(!reason&&g.money<price)reason='Не хватает '+(price-g.money)+' ₽'
    list.push({...item,key,price,owned,service,reason,action})
  }
  return list
}

// Reprice from the live counter. Never trust a cached price, a supplied
// article object, or a button retained from a previous visit.
export function buyMotor(g,tenant,id,model=g.currentCar){
  const fail=message=>({ok:false,message})
  if(g.tenant!==tenant||!atCounter(g))return fail('Подойдите к кассе')
  const item=motorStock(g,model).find(a=>a.id===id)
  if(!item)return fail('Товар недоступен')
  if(item.reason)return fail(item.reason)
  let message
  if(item.service)message=fitPart(g.car,item)
  else{
    g.inventory[item.key]=item.owned+1
    message=item.title+' · В вещах ×'+(item.owned+1)
  }
  g.money-=item.price
  if(item.price){
    g.roomLine?.(g.room.react?.('buy'))
    g.sound?.fx?.('cash')
    g.save?.()
    message+=' · −'+item.price+' ₽'
  }
  return {ok:true,message}
}

function notReady(g,c,item,model){
  const p=g.player,e=item.effect
  if(!c||!p||g.room||g.cinema||g.raid||g.dialogue||g.wash||g.filling||p.ragdoll||p.hp<=0||
    p.ride?.hero||p.passenger||p.scooter||p.boat||p.swimming||p.wheelPass||p.pullUp||g.photo)
    return 'Используйте на улице у машины'
  if(locates(e)){
    if(p.car)return 'Сначала выйдите из машины'
    if(g.life?.journey)return 'Сначала завершите поездку'
    return ''
  }
  if(c.bus||c.transit||c.variant===4||c.bike)return 'Для обычных машин'
  if(model&&model!==vehicleKey(c))return 'Эта деталь для '+vehicleEntry(model).name
  if(!p.car&&(!near(p,c)||Math.abs((p.ground||0)-(c.ground||0))>1.3||
    g.world?.blocked&&!clear(g.world,p,c,.14)))return 'Подойдите к личной машине'
  if(!stopped(c))return 'Остановите машину'
  if(!c.hp||c.fire)return 'Нужен ремонт в мастерской'
  if(g.life?.wanted||g.life?.inspection||g.chase?.active||g.enemies?.length)return 'Используйте после погони или боя'
  if(fuels.has(e)&&!g.settings?.fuel)return 'Расход топлива выключен'
  if(audioBit(e)&&c!==g.car)return 'Устанавливается в личную машину'
  return notNeeded(c,item)
}
export function useMotor(g,key,apply=false){
  const pair=lookup(key)
  if(!pair)return null
  const {item,model}=pair,e=item.effect
  if(e==='wash')return {label:'На мойке',enabled:false,message:item.note}
  if(e==='helmet'){
    const p=g.player,label=p.helmetPaint===item.amount?'Базовый шлем':'Выбрать шлем'
    if(!(g.inventory?.[key]>0))return {label,enabled:false,message:'Нет в вещах'}
    if(g.photo||g.dialogue||g.raid||g.cinema||p.ride?.hero||p.ragdoll||p.hp<=0||
      p.scooter&&Math.abs(p.scooter.speed)>.35)return {label,enabled:false,message:'Сначала остановитесь'}
    if(!apply)return {label,enabled:true,message:item.note}
    p.helmetPaint=p.helmetPaint===item.amount?0:item.amount
    g.sound?.fx?.('click')
    g.save?.()
    return {label,enabled:true,message:p.helmetPaint?item.title+' · Для мотоцикла':'Базовый шлем'}
  }
  const locate=locates(e),c=locate?g.car:g.player?.car||g.car
  const label=locate?'Найти машину':audioBit(e)||item.fit?'Установить':fuels.has(e)?'Долить 5 л':'Применить'
  const reason=g.inventory?.[key]>0?notReady(g,c,item,model):'Нет в вещах'
  if(reason)return {label,enabled:false,message:reason}
  if(!apply)return {label,enabled:true,message:item.note}
  let message
  if(locate){
    const label=vehicleEntry(vehicleKey(c))?.name||'Личная машина'
    g.pin={x:c.x,z:c.z,label,vehicle:true}
    if(e==='beacon'&&c.hp>0)c.flashUntil=g.t+5
    g.plan?.()
    message=label+' · '+Math.round(gap(c,g.player))+' м'
  }else message=fitPart(c,item)
  if(!permanent.has(e)&&!--g.inventory[key])delete g.inventory[key]
  g.sound?.fx?.('click')
  g.save?.()
  return {label,enabled:true,message}
}
