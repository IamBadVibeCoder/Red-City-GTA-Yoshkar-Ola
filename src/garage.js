import {portalWalk,visible} from './geo/route.js'
import {along,dist} from './geo/index.js'
import {canFit,collision} from './life/traffic.js'
import {clamp,insideCar,vehicleWidth,vehicleLength} from './life/math.js'
import {trainImpact} from './life/trains.js'
import {heavyFor,heavySpecs} from './vehicles/heavy-spec.js'
import {commuters,imports,carName} from './vehicles/chassis.js'
import {specFor} from './vehicles/handling.js'

const base={
  cab:[0,0x72232c],sedan:[0,0x434b54],hatch:[1,0x325d7d],van:[2,0xd1cdc3],
  retro:[0,0x8b9b82],pickup:[2,0x737d87],cross:[1,0x4c5546]
}
// Prices reflect mission rewards. The starting cab remains available in
// every save and requesting a different vehicle stores the previous one.
export const catalogue=[
  ['cab',0,'Такси'],['sedan',3700,'Седан'],['hatch',4600,'Хэтчбек'],['retro',5600,'Классика'],
  ['city',6600,'Малолитражка'],['wagon',7700,'Универсал'],['liftback',8250,'Лифтбек'],
  ['cross',9100,'Внедорожник'],['executive',10200,'Седан'],['touring',12300,'Кроссовер'],
  ['importSedan',11800,'Седан'],['importExtra',15600,'Универсал'],['importSuv',18400,'Кроссовер'],
  ['sport',24300,'Спорткупе'],['importLux',39800,'Бизнес-класс'],
  ['van',6800,'Фургон'],['pickup',8100,'Пикап'],['bread',9900,'Развозной'],['lorry',13300,'Бортовой'],['tipper',21400,'Самосвал']
].map(([key,price,type])=>{
  const style=commuters[key]||imports[key]||heavySpecs[key]
  const [variant,color]=base[key]||[style.variant??2,style.colors?.[key==='sport'?2:0]||style.color]
  const model=style||['retro','cross','pickup'].includes(key)?key:undefined
  const shape={variant,color,model,cab:key==='cab'}
  return {key,price,type,shape,name:carName(shape),spec:specFor(shape),palette:style?.colors||[color]}
})
export const vehicleEntry=key=>catalogue.find(c=>c.key===key)
export const vehicleKey=c=>c.cab?'cab':c.model||['sedan','hatch','van'][c.variant]
export function quote(game,entry){
  if(!entry)return null
  const active=game.currentCar===entry.key
  const saved=active?game.car:game.garage[entry.key]
  const owned=!!saved||entry.key==='cab'
  return {saved,active,owned,price:game.free||owned?0:entry.price}
}

function vacant(g,q,width,length){
  const {world:w,life,fixtures}=g
  if(!canFit(w,q,q,q.yaw)||trainImpact(life,q))return false
  if(life.cars.some(c=>(q.hired||c!==g.car)&&(collision(q,q,q.yaw,c)||insideCar(q,c,length*.5+1.1))))return false
  if(life.people.some(n=>insideCar(n,q,1.3))||life.scooters.some(n=>insideCar(n,q,.94)))return false
  if(w.onTurnPad?.(q.x,q.z,1.6))return false
  for(const key of ['stops','crossings','lights']){
    if(w.near(q.x,q.z,14,key).some(a=>dist(a,q)<(key==='stops'?11:7)+length*.5))return false
  }
  const u=Math.sin(q.yaw),v=-Math.cos(q.yaw),r=width*.53
  for(let i=-2;i<=2;i++){
    const t=i*(length*.5-r*.75)*.5
    const x=q.x+u*t,z=q.z+v*t
    if(fixtures.at(x,z,r)||w.rail?.(x,z,r))return false
  }
  // At least one front door can be reached from outside.
  for(const s of [-1,1]){
    const x=q.x-s*v*(r+.618),z=q.z+s*u*(r+.618)
    if(!w.blocked(x,z,.49)&&!fixtures.at(x,z,.49)&&!life.cars.some(c=>c!==g.car&&insideCar({x,z},c,.5)))return true
  }
  return false
}

export function delivery(g,car){
  const p=g.player,w=g.world
  const closest=atKerb(g,car,p)
  if(!closest||dist(p,closest)>141||visible(w,p,closest,.46))return closest
  const walk=portalWalk(w,p,closest)
  if(!walk)return closest
  const better=atKerb(g,car,walk[2])
  if(!better||dist(better,p)>240||!visible(w,walk[2],better,.46))return closest
  return dist(walk[2],better)<dist(walk[2],closest)?better:closest
}

function atKerb(g,car,p){
  const {world}=g
  const width=vehicleWidth(car),length=vehicleLength(car),truck=heavyFor(car)
  const radius=length*.5+.52
  const roads=[]
  for(const s of world.near(p.x,p.z,285,'segments')){
    if(!s.r.drive||s.r.bridge||s.r.passage||s.len<radius*2||s.r.width<(truck?6.31:3.58))continue
    if(truck&&(s.r.type==='service'||s.r.type==='track'))continue
    const t=clamp(s.dx*(p.x-s.a.x)+s.dz*(p.z-s.a.z),radius,s.len-radius)
    const d=dist(p,along(s,t))
    if(d>285)continue
    const penalty=(s.r.width<5.4?13:0)+(s.r.type==='trunk'?80:0)+(truck&&!s.freight?12:0)
    roads.push({s,t,d:d+penalty})
  }
  roads.sort((a,b)=>a.d-b.d)
  let result,score=Infinity,far=false
  for(const row of roads){
    if(row.d>score+7)break
    const {s,t}=row
    const min=s.a.links.length>2?radius+5:radius,max=s.len-(s.b.links.length>2?radius+5:radius)
    if(min>max)continue
    const base=along(s,t),side=(p.z-base.z)*s.dx-(p.x-base.x)*s.dz>0?1:-1
    const curb=s.r.width*.5-width*.5-.24
    for(const dir of s.r.oneway?[1]:[side,-side]){
      for(const delta of [0,8,-8,15,-15,23,-23,34,-34]){
        const at=clamp(t+delta,min,max)
        if(delta&&at===t)continue
        const point=along(s,at,curb*dir)
        const d=dist(p,point)
        if(d>285||d<5+length*.43)continue
        const cost=d+row.d*.4+(dir===side?0:4)
        if(cost>=score)continue
        const q={...car,...point,yaw:Math.atan2(s.dx*dir,-s.dz*dir)}
        if(dist(g.player,q)>108){g.fixtures.refresh(q);far=true}
        else if(far){g.fixtures.refresh(g.player);far=false}
        if(!vacant(g,q,width,length))continue
        result={...point,yaw:q.yaw}
        score=cost
      }
    }
  }
  if(far)g.fixtures.refresh(g.player)
  return result
}
