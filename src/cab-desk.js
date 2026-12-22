import {delivery} from './garage.js'
import {heavyFor} from './vehicles/heavy-spec.js'
import points from './cab-stops.json' with {type:'json'}
import {customers} from './story/cab-stories.js'
import {dist} from './geo/index.js'
import {random} from './render/mesh.js'

const ranks=points.map((stop,index)=>({...stop,index}))
const natural=n=>Number.isSafeInteger(n)&&n>=0?n:0
const fare=(meters,peak)=>Math.round((88+meters*.107)*(peak?1.12:1)/5)*5
const anchor=q=>({index:q.index,x:q.x,z:q.z})
const decode=q=>{
  const byIndex=ranks[q?.index]
  return byIndex&&dist(byIndex,q)<.2?byIndex:ranks.find(a=>a.x===q?.x&&a.z===q?.z)
}
const routeLength=path=>{
  let d=0
  for(let i=1;i<path.length;i++)d+=dist(path[i],path[i-1])
  return Math.round(d)
}

function job(from,to,client,meters,peak){
  if(!from||!to||from===to||!client||!natural(meters)||meters>60000)return null
  const pay=fare(meters,peak)
  const goals=[
    {...from,kind:'stop',id:client.id,radius:8,passengers:1,label:'Заберите пассажира · '+from.name},
    {...to,kind:'stop',id:'drop-'+client.id,radius:9,passengers:0,label:'Высадите у ориентира «'+to.name+'»'}
  ]
  return {client,title:'Такси · '+client.name,goals,pay,meters,peak:!!peak,
    ticket:{from:anchor(from),to:anchor(to),id:client.id,meters,peak:!!peak}}
}

export function readBookings(g,data){
  const r=data.cabStats
  const rides=natural(r?.rides)
  g.cabStats={rides,turn:natural(r?.turn),points:Math.min(rides*5,natural(r?.points)),
    income:natural(r?.income),tips:natural(r?.tips),recent:Array.isArray(r?.recent)?r.recent.slice(0,7):[],
    log:Array.isArray(r?.log)?r.log.slice(0,4):[]}
  const {step,ticket:t}=data.side||{}
  g.cabJob=g.free&&t&&(step===0||step===1)?
    job(decode(t.from),decode(t.to),customers.find(c=>c.id===t.id),t.meters,t.peak):null
  if(g.cabJob)g.side={ticket:g.cabJob.ticket,step,stress:Math.min(200,natural(data.side.stress)),
    rough:Math.min(10,Number(data.side.rough)||0)}
}

// The next jobs use real, directed road distances. Keeping the number of
// routes bounded prevents a menu open from exploring all 523 x 522 pairs.
export function needsPickup(g){
  return !g.player?.car&&(!g.car||dist(g.location,g.car)>52||g.car.fire||g.car.hp<11||heavyFor(g.car))
}
function startOfDrive(g){
  if(g.player?.car||!g.player||!g.car||g.room)return g.location
  if(!needsPickup(g))return g.car
  return delivery(g,heavyFor(g.car)?{variant:0}:g.car)||g.location
}
export function offers(g){
  const r=g.cabStats
  const p=startOfDrive(g),w=g.world
  const rand=random((r.turn+1)*3317+Math.floor(p.x/420)*47+Math.floor(p.z/420)*913)
  const list=ranks.map(a=>({a,d:dist(a,p)})).sort((a,b)=>a.d-b.d)
  const people=customers.filter(c=>!r.recent.includes(c.id)).map(c=>({...c,draw:rand()})).sort((a,b)=>a.draw-b.draw)
  const starts=list.slice(0,9).map(({a,d})=>({a,path:w.path(p,a),d}))
    .map(q=>({...q,length:routeLength(q.path)})).filter(q=>q.length||q.d<8).sort((a,b)=>a.length-b.length)
  // At isolated village stands multiple people can request a ride.
  // Never send an empty car across a river just to vary the pickup pin.
  const nearest=starts[0]
  const maxApproach=Math.max(1750,(nearest?.length||0)+450)
  const destinations=new Set(),result=[]
  const late=g.minutes<360||g.minutes>1320,peak=g.rain>.48||late
  for(const [low,high] of [[420,1090],[1020,1830],[1720,2950]]){
    const count=Math.min(starts.filter(q=>q.length<=maxApproach).length,result.length?3:2)
    const choiceIndex=Math.floor(rand()*count)
    const first=count?starts.splice(choiceIndex,1)[0]:nearest
    if(!first)break
    const a=first.a
    const target=low+(.25+.55*rand())*(high-low)
    const ends=ranks.filter(b=>b!==a&&a.name!==b.name&&!destinations.has(b.name)&&dist(a,b)>272)
      .map(b=>({b,score:Math.abs(dist(a,b)*1.25-target)+rand()*target*.45})).sort((a,b)=>a.score-b.score)
    let choice=null
    for(const {b} of ends.slice(0,7)){
      const path=w.path(a,b),meters=routeLength(path)
      if(!meters)continue
      const loss=Math.abs(meters-target)
      if(!choice||loss<choice.loss)choice={b,path,loss,meters}
      if(meters>=low&&meters<=high)break
    }
    if(!choice)continue
    destinations.add(choice.b.name)
    const client=people.find(c=>!result.some(t=>t.client.name===c.name))
    const {b,meters,path}=choice
    result.push({...job(a,b,client,meters,peak),approach:first.length,pickup:first.path,path})
  }
  return result.sort((a,b)=>a.meters-b.meters)
}

export function cabCar(g){
  const c=g.player.car
  return !!c&&c===g.car&&!c.police&&!c.transit&&!c.fire&&c.hp>10&&
    !heavyFor(c)
}
export function collect(g,booking){
  if(g.hire||g.cabJob||!g.free||g.life.inspection||g.side||g.room||g.player.boat||g.player.passenger||g.player.wheelPass||
    g.player.terrace||g.enemies.length||g.life.wanted||g.life.pending||!booking?.ticket)return false
  const walking=!g.player.car
  if(walking&&needsPickup(g)&&!g.callCar(heavyFor(g.car)||g.car.hp<=10?'cab':g.currentCar))return false
  g.setSide(null,booking)
  if(walking){
    g.pin={x:g.car.x,z:g.car.z,label:'Сядьте за руль',vehicle:true}
    g.plan()
  }
  g.save()
  return true
}
function resetTrip(g,reason){
  g.lostFare=null
  g.setSide(null)
  g.save()
  g.hint(reason+' · Заказ отменён',3600)
}
export function cabGrade(g){
  const s=g.side
  const cost=s.stress+s.rough*2
  return cost<3?5:cost<9?4:cost<18?3:cost<30?2:1
}
export function bookingStep(g,dt){
  const j=g.cabJob,c=g.player.car
  if(!j)return
  const s=g.side,l=g.life
  if(l.customerLost||g.lostFare)return resetTrip(g,l.customerLost||g.lostFare)
  if(l.wanted)return resetTrip(g,'Клиент заметил полицию')
  if(s.step&&(!g.fareCar||g.fareCar.hp<=0||g.fareCar.fire))return resetTrip(g,'Машина повреждена')
  if(s.step&&dist(g.location,g.fareCar)>80)return resetTrip(g,'Пассажир устал ждать')
  if(!c||!cabCar(g)||s.step&&c!==g.fareCar||c.pendingSeats||c.waitingPassengers||g.player.ride?.hero){
    j.still=0
    return
  }
  if(s.step){
    const was=cabGrade(g)
    // Gentle braking, city turns and a short excursion over 90 km/h
    // are free. The bonus, never the agreed fare, is at risk.
    const delta=Math.max(0,(j.hp??c.hp)-c.hp)
    if(delta>0)s.stress+=Math.ceil(delta)
    const v=Math.abs(c.speed)
    if(v>25||Math.abs(c.slide||0)>4.4||Math.abs(c.yawRate||0)*v>11.8)s.rough=Math.min(10,s.rough+dt)
    if(was===5&&cabGrade(g)<5)g.hint(delta?'После удара пассажир притих':'Пассажир просит ехать спокойнее',2300)
    j.hp=c.hp
  }
  const d=dist(g.player,j.goals[s.step])
  j.still=d<=j.goals[s.step].radius&&Math.abs(c.speed)<.61?(j.still||0)+dt:0
  if(j.still>.38)g.advance()
}

export function startMeter(g){
  const j=g.cabJob,car=g.player.car
  if(!cabCar(g)||g.side?.step!==0||!j)return false
  const fares=[j.client.variant]
  if(!g.life.taxiStop(car,1,fares)){
    if(g.life.customerLost)resetTrip(g,g.life.customerLost)
    else if(!j.warn||g.t>j.warn){j.warn=g.t+3.1;g.hint('Подъедьте ближе. Оставьте место у правой двери.')}
    return false
  }
  g.fares=fares
  g.fareCar=car
  g.passengers=1
  g.side.step=1
  g.life.customerAt?.(null)
  j.hp=car.hp
  j.still=0
  g.hint(j.client.name+' · '+j.goals[1].name,2600)
  return true
}
export function payMeter(g){
  const j=g.cabJob,r=g.cabStats
  const grade=cabGrade(g)
  const tip=Math.round(j.pay*(grade===5?.18:grade===4?.07:0)/5)*5
  const received=j.pay+tip
  r.rides++
  r.points+=grade
  r.income+=received
  r.tips+=tip
  r.log.unshift({who:j.client.name,to:j.goals[1].name,paid:received,grade,tip})
  r.log.length=Math.min(4,r.log.length)
  g.money+=received
  g.setSide(null)
  g.sound.fx('cash')
  g.hint(grade+' из 5 · +'+j.pay+' ₽'+(tip?' и '+tip+' ₽ чаевых':''),4200)
}
