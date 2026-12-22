import assert from 'node:assert/strict'
import test from 'node:test'
import {w,fixtures,stream} from '../tools/city41/access-core.mjs'
import {Life,localModel} from '../src/life/index.js'
import {Parking,slotKey} from '../src/life/bays.js'
import {lotClear,parkingPath,samplePath,aisleAt,laneAt} from '../src/life/parking-path.js'
import {collision} from '../src/life/road-space.js'
import {angle,gap,point} from '../src/life/math.js'

const bays=[...w.parking.slice(9003,9013),...w.parking.slice(9212,9223),...w.parking.slice(9232,9243)]
test('Параллельная стоянка · габариты, дуги, направление потока и свободный выезд рядом с фургонами',()=>{
  const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  for(const p of bays){
    stream(p)
    const label='место '+w.parking.indexOf(p)
    const hit=aisleAt(w,p)
    assert.ok(p.parallel&&hit,label)
    const ways=[1,-1].map(dir=>parkingPath(p,hit,dir)).filter(Boolean)
    assert.equal(ways.length,1,label)
    const {path,length,s,end,dir}=ways[0],lane=laneAt(s,end,dir)
    assert.ok(gap(lane,path.at(-1))<.001&&gap(path[0],p)<.001)
    assert.ok(end>=1.8&&end<s.len-1.8&&Math.abs(angle(lane.yaw-p.yaw))<.006)
    const near=w.near(p.x,p.z,21,'parking').filter(c=>c!==p).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
    const target=path.at(-1)
    assert.ok(!lotClear(life,{variant:0},target,near,[{...target,hp:100}]))
    for(const variant of [0,1,2]){
      const car={...p,variant,parked:true,uncrewed:true,speed:0}
      for(let j=0;j<=120;j++){
        const q=samplePath(path,length*j/120)
        assert.ok(lotClear(life,car,q,near),label+' · '+variant+' · '+j)
      }
    }
  }
})

test('Полевая, Павленко и Подольских Курсантов · NPC сдают назад в карман и возвращаются в поток',()=>{
  for(const [id,sign,arrivalOffset,departureOffset] of [[9003,1,0,2],[9212,-1,3,0],[9219,1,4,0],[9232,1,3,0],[9237,1,2,0]]){
    const hit=aisleAt(w,w.parking[id]),origin=point(hit.s,hit.s.len*.42,9.3*sign)
    for(const arrival of [true,false]){
      const k=arrival?arrivalOffset:departureOffset
      const p={x:origin.x+k*1.63,z:origin.z+k*1.67,speed:0,yaw:0}
      fixtures.refresh(p)
      const life=new Life(w,{quality:0,fixture:(...p)=>fixtures.at(...p)})
      const parking=new Parking()
      const tick=()=>{parking.update(life,p,localModel);life.update(1/30,p)}
      tick()
      const job=life.lotJobs[0]
      assert.ok(job?.space.parallel,String(id))
      assert.equal(job.arrival,arrival)
      const steps=new Set(),turns=new Set()
      life.lotNext=Infinity
      for(let i=0;i<30*30&&life.lotJobs.length;i++){
        const car=job.car,prev={x:car.x,z:car.z}
        steps.add(job.phase)
        turns.add(car.turn)
        if(job.phase==='reverse')assert.ok(car.speed<=0)
        assert.ok(!life.cars.some(c=>c!==car&&collision(car,car,car.yaw,c)))
        tick()
        assert.ok(gap(prev,car)<.22)
      }
      assert.equal(life.lotJobs.length,0)
      for(const phase of arrival?['approach','reverse','shift','stop','leave']:['walk','start','out'])assert.ok(steps.has(phase))
      assert.ok(turns.has(1)&&turns.has(-1))
      assert.equal(parking.items.has(slotKey(job.space)),arrival)
      assert.ok(arrival?gap(job.space,job.car)<.005:job.car.route&&!job.car.uncrewed)
      assert.equal(parking.absent.size,0)
    }
  }
})
