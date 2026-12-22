import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {Fixtures} from '../src/destruction.js'
import {Life} from '../src/life/index.js'
import {cityDate,weekday,weekend,shortDate} from '../src/calendar.js'
import {cityHours,beginWalk,directionBias,initialBusLoad} from '../src/life/commute.js'
import {walkable} from '../src/life/people.js'
import {driveable} from '../src/life/traffic.js'
import {rideable} from '../src/life/scooter-map.js'
import {fillSeats} from '../src/life/cabin-safety.js'
const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const dt=1/30

test('Отсчёт от пятницы по UTC, смена выходных и месяца без зависимости от устройства',()=>{
  assert.equal(cityDate(0).toISOString(),'2026-10-02T00:00:00.000Z')
  for(let i=0;i<500;i++){
    assert.equal(cityDate(i).getUTCDay(),weekday(i))
    assert.equal(weekend(i),[0,6].includes(cityDate(i).getUTCDay()))
  }
  assert.equal(shortDate(0),'Пт, 2 окт')
  assert.equal(shortDate(30),'Вс, 1 ноя')
  assert.equal(shortDate(91),'Пт, 1 янв')
  assert.equal(shortDate(undefined),shortDate(0))
})

test('У города два разных утренних пика, без скачков в полночь и без превышения бюджетов',()=>{
  for(let day=0;day<7;day++){
    let last=cityHours(day,0)
    for(let i=1;i<=1440;i++){
      const now=cityHours(i===1440?day+1:day,i%1440)
      for(const field of ['foot','cars','riders']){
        assert.ok(now[field]>.15&&now[field]<=1)
        assert.ok(Math.abs(last[field]-now[field])<.009)
      }
      last=now
    }
  }
  assert.ok(cityHours(0,476).foot>cityHours(1,476).foot*1.72)
  assert.ok(cityHours(0,695).foot<cityHours(1,695).foot)
  assert.ok(cityHours(1,762).sharing>cityHours(0,762).sharing)
  assert.ok(cityHours(1,610).active.market>cityHours(0,610).active.market)
  assert.ok(cityHours(0,1282).active.show<0)
})

const position={x:-652.787,z:-968.876}
function at(place,day,minutes,quality=1){
  const p={...world.safe(place.x,place.z,.45),yaw:.713,speed:0,hp:100}
  const fixtures=new Fixtures(world)
  fixtures.refresh(p)
  const life=new Life(world,{quality,fixture:(x,z,r)=>fixtures.at(x,z,r)})
  Object.assign(life,{day,minutes})
  life.update(dt,p)
  return {p,life}
}
test('Поток к МарГУ утром, с занятий вечером, в субботу и ночью занятий нет',()=>{
  for(const [day,time,sign] of [[0,481,1],[0,978,-1],[1,481,0],[0,226,0]]){
    const {life}=at(position,day,time)
    const students=life.people.filter(n=>n.commute?.kind==='university')
    if(!sign){assert.equal(students.length,0);continue}
    assert.ok(students.length>=3,students.length)
    for(const n of students){
      assert.equal(n.commute.toward,sign>0)
      const g=n.commute.place
      assert.ok(g.tenants.some(t=>t.type==='university'))
      assert.ok(((g.x-n.x)*Math.sin(n.yaw)-(g.z-n.z)*Math.cos(n.yaw))*sign>0)
    }
  }
})

test('Городские лимиты в трёх профилях. Смена часа не убирает человека на виду',()=>{
  for(const q of [0,1,2]){
    const {life,p}=at(position,0,490,q)
    const now=life.people.length
    const cap=[17,26,34][q]
    assert.ok(now<=cap&&now>cap*.79)
    const keep=life.people.filter(n=>!n.scooter&&!n.ride&&
      (n.x-p.x)*Math.sin(p.yaw)-(n.z-p.z)*Math.cos(p.yaw)>8&&
      Math.hypot(n.x-p.x,n.z-p.z)<79)
    assert.ok(keep.length>0)
    life.minutes=214
    life.refreshAt=0
    life.update(dt,p)
    for(const n of keep)assert.ok(life.people.includes(n))
    const {life:late}=at(position,0,214,q)
    assert.ok(late.people.length<now*.47)
    assert.ok(late.cars.filter(c=>c.route&&!c.police).length<life.cars.filter(c=>c.route&&!c.police).length)
  }
})

test('Мягкий выбор ветки использует геометрию, не создаёт новый физический путь',()=>{
  const place={x:51,z:10,tenants:[]},segment={r:{type:'footway'},dx:1,dz:0}
  const life={time:1,crowd:{goals:[{kind:'school',amount:1.04,place}],rush:.97}}
  const p={x:0,z:0,walk:{segment,dir:-1},pace:1.24,variant:17,routine:9}
  beginWalk(life,p)
  assert.equal(p.walk.dir,1)
  assert.equal(p.x,0)
  assert.ok(p.pace>1.3)
  assert.ok(directionBias(p,life,p,segment,1)>1.5)
  assert.ok(directionBias(p,life,p,segment,-1)<.45)
  p.alarm=4
  assert.equal(directionBias(p,life,p,segment,1),1)
  assert.equal(p.commute,null)
})

test('У автомобилей свой пассажиропоток. Обычная улица, без мешающих экипажей на служебных проездах',()=>{
  const values=[]
  for(const day of [0,1]){
    let occupied=0
    const share=cityHours(day,826).sharing
    for(let i=0;i<2500;i++){
      const c={x:i,z:i*1.79,variant:0}
      fillSeats(c,{type:'residential'},share)
      if(c.passengers)occupied++
      const service={x:c.x,z:c.z,variant:1}
      fillSeats(service,{type:'service'},share)
      assert.ok(!service.passengers)
    }
    values.push(occupied)
    assert.ok(Math.abs(occupied/25-share)<3.2)
  }
  assert.ok(values[1]>values[0]*1.35)
})

test('У первого рейса и часа пик разные пассажиры. На следующей остановке всегда остаются места',()=>{
  for(const q of [0,1,2])for(let i=0;i<24;i++){
    const night=initialBusLoad(cityHours(0,193),i,q)
    const morning=initialBusLoad(cityHours(0,477),i,q)
    assert.ok(night<=1)
    assert.ok(morning>=4&&morning<=4+q&&9-morning>=3)
    assert.equal(initialBusLoad(null,i,q),2+i%3)
  }
})

test('Самокаты, машины и пешеходы не заходят на занятую тренировочную дорожку',()=>{
  const s={r:{drive:true,width:6.5,type:'residential'},len:43}
  assert.ok(driveable(s)&&walkable(s)&&rideable(s))
  s.training=true
  assert.ok(!driveable(s)&&!walkable(s)&&!rideable(s))
  s.training=false
  s.frontier=true
  assert.ok(driveable(s)&&!walkable(s))
  s.frontier=false
  s.r.retreat=true
  assert.ok(!driveable(s))
})

test('Суточная загрузка 13 линий меняет пассажиров, не сдвигая рейс',async()=>{
  const {dispatchTransit,publicLines}=await import('../src/life/transit.js')
  const {makeView}=await import('../src/life/streaming.js')
  const l=new Life(world,{quality:1})
  let visits=0
  for(const line of publicLines){
    l.serviceLines=[line]
    for(const stop of line.stops){
      let arrival
      for(const minute of [192,477]){
        l.cars.length=0
        l.time=1
        l.nextBus=0
        l.lastLine=null
        l.seed=0x121026
        l.midibus=false
        l.crowd=cityHours(0,minute)
        const p={x:stop.x,z:stop.z,yaw:0,speed:0}
        l.view=makeView(l,p,true)
        dispatchTransit(l,p)
        const b=l.cars[0]
        if(!b){assert.equal(arrival,undefined);continue}
        assert.equal(new Set(b.riders.map(q=>q.variant)).size,b.riders.length)
        if(minute===192){
          assert.ok(b.riders.length<=1)
          arrival=b.at
        }else{
          assert.ok(b.riders.length>=4&&b.riders.length<=5)
          assert.equal(b.at,arrival)
          visits++
        }
      }
    }
  }
  assert.equal(visits,publicLines.reduce((sum,line)=>sum+line.stops.length,0))
})
