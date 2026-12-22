import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,laneAt,driveable,stream} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
import lanes from '../src/geo/access41-lanes.json' with {type:'json'}
const {Life}=await import('../src/life/index.js')
const {makeCar,canFit,collision}=await import('../src/life/traffic.js')
const {point,vehicleWidth,vehicleLength}=await import('../src/life/math.js')
const {roadPose}=await import('../src/vehicles/deck.js')

// Directed segments, unmodified surface and both original junctions. The
// geometry check also catches a future survey moving a node on this map.
const roads=[
  [30887,-4498.4,387.4,-4453.7,383.9,1.125,1.125],
  [42040,2879.4,-655.9,2844.7,-688.7,1.125,1.125],
  [32412,2684.4,278.5,2715.5,249.1,1.01,1.125],
  [32576,2715.5,249.1,2737,256.7,.90,1.125],
]
const hook={fixture:(...p)=>fixtures.at(...p)}
const along=(s,p)=>(p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz

test('Дворы у Мира, Павлика Морозова и Земнухова · две полосы свободны для фургонов до обоих узлов',()=>{
  assert.equal(w.sourceSha256,lanes.source)
  const van={variant:2},front=vehicleLength(van)/2-.83
  const body=vehicleWidth(van)*.51+.10
  for(const [id,x,z,X,Z,right,left] of roads){
    const s=w.segments[id]
    assert.deepEqual([s.a.x,s.a.z,s.b.x,s.b.z,s.r.width,s.r.type,!!s.r.oneway],[x,z,X,Z,4.5,'service',false])
    assert.ok(right+left>=vehicleWidth(van)+.07)
    stream(s.a)
    for(const dir of [1,-1]){
      const offset=dir>0?right:-left
      assert.equal(laneAt({world:w},s,dir),offset)
      const n=Math.ceil(s.len/.05)
      for(let i=0;i<=n;i++){
        const t=i*s.len/n,q=point(s,t,offset)
        stream(q)
        for(const m of [t-front,t,t+front]){
          const p=point(s,m,offset)
          assert.ok(!w.blocked(p.x,p.z,body,0,true)&&!fixtures.at(p.x,p.z,body),[id,dir,t,m])
        }
      }
    }
  }
})

// Life.update retains the normal braking and branch logic. Prescribe only
// the two initial vehicles. A first pass requires rear bumper clearance.
function meet(s,fps,variants,reverse,seed){
  const sim=new Life(w,hook),at=s.len/2,player={...point(s,at),hidden:true,speed:0,yaw:0,ground:0}
  stream(player)
  sim.player=player
  sim.time=7
  sim.refreshAt=Infinity
  sim.quality=1
  let k=seed
  sim.random=()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296)
  const pair=[1,-1].map((dir,j)=>{
    const t=at-dir*(s.len>30?10.4:7.1)
    const car=makeCar(sim,s,t,dir,variants[j])
    Object.assign(car,point(s,t,laneAt(sim,s,dir)))
    roadPose(w,car)
    return car
  })
  const [a,b]=pair
  sim.cars=reverse?[b,a]:[a,b]
  const key=[s.id,fps,variants,reverse,seed]
  for(let i=0;i<fps*6;i++){
    sim.update(1/fps,player)
    assert.ok(!collision(a,a,a.yaw,b),key)
    for(const c of pair){
      assert.ok(c.hp===100&&c.route&&c.speed>=0&&canFit(w,c,c,c.yaw),key)
    }
    if(along(s,a)-along(s,b)>6.251)return
  }
  assert.fail('Встреча не завершена за шесть секунд у '+key)
}

test('Встречный разъезд · бывшая взаимная блокировка и порядок обработки машин при 30 и 60 кадрах в секунду',()=>{
  for(const [id] of roads)for(const variants of [[0,0],[0,2],[2,0],[2,2]]){
    for(const fps of [30,60])for(const reverse of [false,true])for(const seed of [93,421])
      meet(w.segments[id],fps,variants,reverse,seed)
  }
})

test('Узлы четырёх дворовых отрезков · все разрешённые въезды и выезды с фургоном и следующими за ним машинами',()=>{
  const junctions=new Set()
  for(const [id] of roads){
    const s=w.segments[id]
    for(const dir of [1,-1]){
      const n=dir>0?s.b:s.a
      for(const b of n.links){
        if(b===s||!driveable(b))continue
        for(const entering of [false,true]){
          const other=(b.a===n?1:-1)*(entering?-1:1)
          if(other<0&&b.r.oneway)continue
          const d=entering?-dir:dir
          if((s.dx*b.dx+s.dz*b.dz)*d*other<-.82)continue
          const route=entering?[b.id,other,s.id]:[s.id,d,b.id]
          const key=route.join('/')
          if(junctions.has(key))continue
          junctions.add(key)
          for(const [model,convoy] of [['sedan',false],['van',false],['van',true]]){
            const r=replay([...route,n.x,n.z,'turn',model],model,convoy,false,false,18)
            assert.ok(r.ok&&r.initialFit&&r.stall<4.2,JSON.stringify(r))
          }
        }
      }
    }
  }
  assert.equal(junctions.size,28)
})

test('Земнухова · поздний старт с ряда гаражей, затем поворот и три варианта продолжения',()=>{
  const lane=w.segments[32576],side=w.segments[32402]
  assert.equal(side.a,lane.b)
  assert.deepEqual([side.b.x,side.b.z],[2766.2,174.8])
  for(const id of [32412,2326,32575])for(const [model,convoy] of [['sedan',false],['van',false],['van',true]]){
    // At 24 m the start is 1.20 m before the first turn. This also
    // exercises the old failure hidden by starting on the straight.
    const r=replay([lane.id,-1,id,lane.a.x,lane.a.z,'turn',model],model,convoy,false,false,24)
    assert.equal(r.path[0],-side.id)
    assert.ok(r.ok&&r.initialFit&&r.stall<4.2,JSON.stringify(r))
  }
})
