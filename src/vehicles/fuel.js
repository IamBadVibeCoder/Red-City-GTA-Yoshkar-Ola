import {quarter} from './attendants.js'
import {clamp,vehicleWidth} from '../life/math.js'
import {heavyFor} from './heavy-spec.js'

// This is a game economy. A fuel stop is optional and an empty tank can
// never prevent the driver from reaching the next station or completing
// a chase. Prices, capacities and consumption are fictional.
const stations=new WeakMap()
const compact=['city','hatch','sport','liftback']
const large=['importSuv','importLux','executive','cross','touring']
const price={regular:58,premium:63,diesel:68}
export function tank(c){
  if(heavyFor(c))return c.model==='bread'?75:120
  if(c.variant===2)return 65
  if(large.includes(c.model))return 62
  if(compact.includes(c.model)||c.variant===1)return 40
  return 48
}
export function level(c){
  const cap=tank(c)
  if(Number.isFinite(c.litres))return clamp(c.litres,0,cap)
  const fraction=c.owned?.49:.21+.047*((c.color>>>0)%11)
  return Math.round(cap*fraction)
}
export function fuelType(c){
  if(c.variant===2&&c.model!=='pickup')return 'diesel'
  if(c.model?.startsWith('import')||c.model==='sport')return 'premium'
  return 'regular'
}
export function refuel(c,amount=Infinity){
  const n=Math.max(0,Math.min(amount,tank(c)-level(c)))
  return {amount:n,price:Math.ceil(n*price[fuelType(c)])}
}
export function tyreGrip(c,rain){
  if(c.tyres==='rain')return c.rough?.922:.978+.166*rain
  if(c.tyres==='trail')return c.rough?1.18:.974-.041*rain
  return 1
}
export const leakRate=c=>.126*clamp(c.tankDamage||0,0,1)
export function travel(g,c,dt){
  const distance=dt*Math.abs(c.speed)
  if(!Number.isFinite(distance))return
  c.metres=(c.metres||0)+distance
  if(!g.settings?.fuel||!c.hp||c.fire||c.transit||g.wash||g.filling)return
  const litres=level(c),cap=tank(c)
  const factor=cap>90?2.73:cap>=65?1.45:cap>=60?1.17:cap<=40?.86:1
  const load=clamp(c.engineLoad||0,0,1)
  const per100=factor*(5.68+load*5.22+(c.rough?3.77:0)+.0055*c.speed**2)
  const leak=leakRate(c)
  c.litres=Math.max(0,litres-distance*per100/100000-dt*(.000187*factor+leak))
  if(litres>0&&c.litres===0)g.hint('Бак пуст · На резерве можно добраться до АЗС',4000)
  else if(leak&&litres>0&&!c.leakWarned){
    c.leakWarned=true
    g.hint('Утечка топлива · Бак можно починить на АЗС',4000)
  }
  else if(litres>cap*.12&&c.litres<=cap*.12)g.hint('Мало топлива · Пора на АЗС',4000)
}
export function reservePower(g,c){
  return !!(!(c.transit&&!c.bus)&&g.settings?.fuel&&c.litres===0&&g.free&&!g.side&&!g.life.wanted&&!g.chase?.active&&!g.enemies?.length)
}
export function pumpAt(g){
  const c=g.player.car
  if(!c||!c.hp||c.fire||g.wash||g.dialogue||g.chase?.active||g.enemies?.length||c.waitForFares||
    g.life.wanted||g.life.inspection||g.life.yielding||g.player.ride?.hero||Math.abs(c.speed)>3.6)return
  const shots=g.life.shots
  if(shots?.until>g.life.time&&(shots.x-c.x)**2+(shots.z-c.z)**2<27**2)return
  let pumps=stations.get(g.world)
  if(!pumps){
    pumps=[]
    for(const door of g.world.doors||[]){
      const points=door.fuelPumps||(door.fuelPump?[door.fuelPump]:[])
      for(const point of points)pumps.push({point,door})
    }
    stations.set(g.world,pumps)
  }
  let best,nearest=Infinity
  for(const entry of pumps){
    const p=entry.point,dx=c.x-p.x,dz=c.z-p.z
    if(Math.abs(dx)>9||Math.abs(dz)>9)continue
    const a=dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw)
    const b=dz*Math.cos(p.yaw)-dx*Math.sin(p.yaw)
    if(Math.abs(a)>p.width*.48||Math.abs(b)>p.length*.47)continue
    const d=a*a+b*b
    if(d<nearest){best=entry;nearest=d}
  }
  return best
}
export function pumpPrompt(g){
  if(g.filling){
    const f=g.filling
    const litres=f.job.amount*f.time/f.duration
    return ['Заправка '+litres.toFixed(1).replace('.',',')+' л · Отмена','pump-stop']
  }
  const station=pumpAt(g)
  if(!station)return null
  const reason=positionHint(g.player.car,station.point)
  return reason?[reason,'pump-slow',reason]:[g.player.car.transit&&!g.player.car.bus?'АЗС · Шины':'АЗС · Топливо и шины','pump',station]
}
export const treads=[
  ['city','Городские',290,'Для сухого асфальта и обычных поездок'],
  ['rain','Дождевые',540,'Лучше в дождь, хуже на грунте'],
  ['trail','Внедорожные',640,'Лучше на грунте, хуже на асфальте'],
]
export function quoteService(g,key){
  const c=g.player.car
  if(!c||c.transit&&!c.bus&&['tank','fill','five'].includes(key))return
  if(key==='tank'){
    if(leakRate(c))return {price:260,kind:'tank',label:'Починить бак'}
    return
  }
  if(key==='patch'){
    const count=((c.punctures||0)>>>0).toString(2).split('1').length-1
    if(count)return {price:count*130,kind:'patch',label:'Заменить повреждённые шины · '+count}
    return
  }
  if(key==='fill'||key==='five'){
    if(!g.settings?.fuel||leakRate(c))return
    const job=refuel(c,key==='fill'?Infinity:5)
    if(job.amount<.001||(key==='five'&&job.amount<5))return
    return {...job,kind:'refuel',label:key==='fill'?'Полный бак':'Пять литров'}
  }
  const offer=treads.find(([name])=>name===key)
  if(!offer||(c.tyres||'city')===key)return
  return {price:offer[2],kind:'tyres',key,label:'Поставить '+offer[1].toLowerCase()+' шины'}
}
export function buyService(g,station,key){
  const c=g.player.car
  if(!c||Math.abs(c.speed)>.35||pumpAt(g)?.point!==station?.point||!station?.point)return false
  const job=quoteService(g,key)
  if(!job||g.money<job.price)return false
  if(job.kind==='refuel')c.litres=Math.min(tank(c),level(c)+job.amount)
  else if(job.kind==='tank'){
    c.tankDamage=0
    c.leakWarned=false
  }
  else{
    if(job.kind==='tyres')c.tyres=job.key
    c.punctures=0
  }
  g.money-=job.price
  g.sound.fx('cash')
  g.save()
  return true
}

function positionHint(c,p){
  if(Math.abs(c.speed)>.35||Math.abs(c.slide||0)>.19)return 'Остановитесь у колонки'
  const {x,z}=p.nozzle
  const dx=x-c.x,dz=z-c.z
  const side=Math.abs(dx*Math.cos(c.yaw)+dz*Math.sin(c.yaw))
  if(side<vehicleWidth(c)*.5+.32||Math.abs(Math.sin(c.yaw-p.yaw))>.49)return 'Встаньте вдоль колонки'
  const along=dz*Math.cos(c.yaw)-dx*Math.sin(c.yaw)-quarter(c)
  if(Math.hypot(along,side-vehicleWidth(c)*.5)>4.35)return 'Подъедьте ближе к колонке'
}
export function attachPump(g,station,key){
  const c=g.player.car
  const job=quoteService(g,key)
  if(!c||!job||job.kind!=='refuel'||g.filling||positionHint(c,station.point)||
    pumpAt(g)?.point!==station.point||g.money<job.price)return false
  c.speed=c.slide=c.yawRate=g.player.speed=0
  g.filling={station,key,job,car:c,time:0,duration:Math.min(6.4,2.1+job.amount*.143),
    x:c.x,z:c.z,yaw:c.yaw,start:level(c)}
  return true
}
export function detachPump(g){
  if(!g.filling)return
  g.filling=null
  g.hint('Заправка отменена · Без списания')
}
export function fillingStep(g,dt,keys){
  const w=g.filling
  if(!w)return
  const c=g.player.car
  if(c===w.car&&leakRate(c)){
    g.filling=null
    c.leakWarned=true
    g.hint('Бак повреждён · Заправка отменена без списания',4200)
    return
  }
  if(!g.settings.fuel||!c||c!==w.car||pumpAt(g)?.point!==w.station.point||Math.abs(keys.gas||0)>.22||
    Math.hypot(w.x-c.x,w.z-c.z)>.17||Math.abs(w.yaw-c.yaw)>.087||Math.abs(c.speed)>.35||
    g.money<w.job.price||level(c)!==w.start)return detachPump(g)
  w.time+=dt
  if(w.time<w.duration)return
  if(!buyService(g,w.station,w.key))return detachPump(g)
  g.filling=null
  g.hint('Заправлено '+w.job.amount.toLocaleString('ru',{maximumFractionDigits:1})+' л · −'+w.job.price+' ₽')
}
