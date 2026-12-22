import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,laneAt,stream} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
const {Life}=await import('../src/life/index.js')
const {canFit,makeCar}=await import('../src/life/traffic.js')
const {point}=await import('../src/life/math.js')
const {roadPose}=await import('../src/vehicles/deck.js')
const s=w.segments[45425],a=w.segments[45426],b=w.segments[45424]

test('Соловьёва, 50 · три модели с поворота проходят угол дома 8806 без касания',()=>{
  assert.equal(s.b,a.a)
  assert.equal(s.a,b.b)
  assert.deepEqual([b.a.x,b.a.z,s.a.x,s.a.z,s.b.x,s.b.z,a.b.x,a.b.z],
    [-1483.6,736.7,-1482.3,730.1,-1466.1,714.4,-1473.8,701.6])
  stream(s.a)
  for(const fps of [30,60])for(const seed of [93,421,31,11])for(const variant of [0,1,2]){
    const sim=new Life(w,{fixture:(...p)=>fixtures.at(...p)})
    sim.time=7
    sim.refreshAt=Infinity
    sim.quality=1
    const player=sim.player={...point(s,s.len/2),hidden:true,speed:0,yaw:0,ground:0}
    let k=seed
    sim.random=()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296)
    const car=makeCar(sim,a,a.len-3,-1,variant)
    roadPose(w,car)
    sim.cars=[car]
    let passed=false
    const key=[fps,seed,variant]
    for(let i=0;i<fps*20;i++){
      sim.update(1/fps,player)
      assert.ok(car.hp===100&&canFit(w,car,car,car.yaw),key)
      if((car.x-s.a.x)*s.dx+(car.z-s.a.z)*s.dz<.75){passed=true;break}
    }
    assert.ok(passed,'Машина остановилась у '+[car.x,car.z]+' в опыте '+key)
  }
})

test('Оба направления между домами 46 и 50 · свободны въезды и выезды, в том числе с колонной',()=>{
  stream(s.a)
  for(const lane of [s,b])for(const dir of [1,-1]){
    const other=lane===s?(dir>0?a:b):(dir>0?s:w.segments[45423])
    const n=dir>0?lane.b:lane.a
    for(const [from,d,to]of [[lane,dir,other],[other,-dir,lane]]){
      const offset=laneAt({world:w},from,d)
      if([45424,45425].includes(from.id)){
        const count=Math.ceil(from.len/.04)
        for(let i=0;i<=count;i++){
          const p=point(from,from.len*i/count,offset)
          assert.ok(!w.blocked(p.x,p.z,1.0945,0,true),[from.id,d,i])
        }
      }
      for(const [model,convoy]of [['sedan',false],['van',false],['van',true]]){
        const row=[from.id,d,to.id,n.x,n.z,'turn',model]
        const r=replay(row,model,convoy,false,false,18)
        assert.ok(r.ok&&r.initialFit&&r.stall<4.2,JSON.stringify(r))
      }
    }
  }
})
