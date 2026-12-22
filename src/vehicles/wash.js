import {vehicleLength,vehicleWidth,clamp} from '../life/math.js'
import {heavyFor} from './heavy-spec.js'

// Surface accumulation belongs to a physical vehicle. Traffic that has
// never been driven by the player uses a shared, lightly weathered finish.
export const startingMud=.29
export const washLength=8.4
const stations=new WeakMap()
const bottle='Автошампунь'
export const mudLevel=c=>Number.isFinite(c.mud)?clamp(c.mud,0,1):startingMud
export function roadSpray(c,dt,rain,wet){
  const metres=Math.abs(c.speed)*dt
  if(metres<.0005||!Number.isFinite(metres))return
  const water=clamp(Math.max(rain||0,wet||0),0,1)
  const coat=metres*(c.rough?.00047+.00118*water:.000027+.000099*water)
  const old=mudLevel(c)
  c.mud=Math.min(1,old+coat*(1-.69*old))
}
export function transmission(c){
  // Damage to a lamp remains separate from the dirt on the lens.
  return 1-.28*mudLevel(c)**1.56
}
function nearWash(g,c){
  const world=g.world
  let bays=stations.get(world)
  if(!bays){
    bays=(world.sites?.carWashes||world.doors||[]).flatMap(d=>d.carWashes||(d.carWash?[d.carWash]:[]))
    stations.set(world,bays)
  }
  let best,range=Infinity
  for(const b of bays){
    const dx=c.x-b.x,dz=c.z-b.z
    if(Math.abs(dx)>9||Math.abs(dz)>9)continue
    const d=dx*dx+dz*dz
    if(d>=range)continue
    const co=Math.cos(b.yaw),si=Math.sin(b.yaw)
    const x=dx*co+dz*si,z=dz*co-dx*si
    if(Math.abs(x)>b.width*.5||Math.abs(z)>b.length*.5+1.6)continue
    best=b;range=d
  }
  return best
}
export function alignment(c,b){
  const dx=c.x-b.x,dz=c.z-b.z,co=Math.cos(b.yaw),si=Math.sin(b.yaw)
  const length=vehicleLength(c),width=vehicleWidth(c)
  const u=c.yaw-b.yaw,a=Math.abs(Math.sin(u)),k=Math.abs(Math.cos(u))
  const halfWidth=.5*(width*k+length*a),halfLength=.5*(length*k+width*a)
  const cross=dx*co+dz*si,along=dz*co-dx*si
  if(c.transit||heavyFor(c)||width>b.width-.74||length>b.length-.86)return 'Нужна легковая машина'
  if(Math.abs(along)>Math.min(b.radius||1.75,(b.length*.5-halfLength-.631))){
    const ahead=along*Math.cos(u)-cross*Math.sin(u)>0
    return (ahead?'Вперёд':'Назад')+' на '+Math.ceil(Math.abs(along))+' м'
  }
  if(Math.abs(cross)+halfWidth>b.width*.5-.794||a>.32)return 'Выровняйте машину'
  if(Math.abs(c.speed)>.18||Math.abs(c.slide||0)>.12)return 'Остановитесь'
  return ''
}

const interrupted=g=>g.life.wanted||g.life.yielding||g.life.inspection||g.chase?.active||g.dialogue||g.enemies?.length
const eligible=c=>c&&c.hp>0&&!c.fire&&!c.heroAtDoor&&!c.waitForFares&&!c.pendingSeats
export function washPrompt(g){
  const c=g.player.car
  if(g.wash){
    const t=g.wash.time
    return [(t<.62?'Подготовка':t<3.51?'Наносим пену':t<4.2?'Щётки':t<7.32?'Ополаскиваем':'Сушка')+' · Отмена','wash-stop']
  }
  if(!eligible(c)||interrupted(g)||Math.abs(c.speed)>4.4)return null
  const b=nearWash(g,c)
  if(!b)return null
  const align=alignment(c,b)
  if(align)return ['Мойка · '+align,'wash-guide',align]
  if(mudLevel(c)<.015)return ['Машина чистая','wash-guide','После поездки по грунтовке пригодится мойка']
  const shampoo=g.inventory?.[bottle]>0
  return [shampoo?'Мойка со своим средством · 130 ₽':'Вымыть машину · 290 ₽','wash-start',b]
}
export function startWash(g){
  const item=washPrompt(g)
  if(item?.[1]!=='wash-start')return
  const c=g.player.car,shampoo=g.inventory?.[bottle]>0
  const price=shampoo?130:290
  if(g.money<price)return g.hint('Не хватает '+(price-g.money)+' ₽')
  c.speed=c.slide=c.yawRate=g.player.speed=0
  g.wash={car:c,bay:item[2],shampoo,price,time:0,x:c.x,z:c.z,yaw:c.yaw,coat:mudLevel(c)}
  g.sound.fx('click')
}
export function cancelWash(g){
  if(!g.wash)return
  g.wash=null
  g.hint('Мойка прервана, деньги остались у вас')
}
export function washStep(g,dt,keys){
  const w=g.wash
  if(!w)return
  const c=g.player.car
  if(c!==w.car||!eligible(c)||g.player.ride?.hero||interrupted(g)||Math.abs(keys.gas||0)>.22||
    Math.hypot(w.x-c.x,w.z-c.z)>.17||Math.abs(w.yaw-c.yaw)>.09||Math.abs(c.speed)>.4||
    g.money<w.price||(w.shampoo&&!(g.inventory?.[bottle]>0)))return cancelWash(g)
  w.time+=dt
  if(w.time+1e-6<washLength)return
  g.wash=null
  g.money-=w.price
  if(w.shampoo){
    if(g.inventory[bottle]<=1)delete g.inventory[bottle]
    else g.inventory[bottle]--
  }
  c.mud=0
  g.sound.fx('cash')
  g.hint('Кузов и фары чистые · −'+w.price+' ₽')
  g.save()
}

// Front of the car is negative Z. The foam pass runs nose to tail.
// Rinsing follows the carriage back towards the front bumper.
export function passTime(w){
  const n=vehicleLength(w.car)*.5+.55,t=w.time
  const forward=clamp((t-.52)/3.07,0,1),back=clamp((t-4.06)/3.24,0,1)
  const foam=n*(2*forward-1),rinse=n*(1-2*back)
  return {z:t<4.06?foam:rinse,foam,rinse,wet:clamp(t/.65,0,1)*(1-.745*clamp((t-7.37)/1.03,0,1))}
}
