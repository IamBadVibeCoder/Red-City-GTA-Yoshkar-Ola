import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {bridgeAt,bridgeMap,drawBridges} from '../src/geo/bridge-map.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {radarView} from '../src/geo/radar.js'
import {Life} from '../src/life/index.js'
import {blankScooter} from '../src/life/scooter-motion.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),entries=directory(w),spans=bridgeMap(w)
test('Five named footbridges are searchable and their mapped decks are selectable',()=>{
  const names=['Театральный','Гоголевский','Воскресенский','Парковый','Понтонный']
  assert.deepEqual(spans.entries.map(r=>r.label).sort(),names.map(n=>n+' мост').sort())
  for(const name of names){
    const row=search(entries,name+' пешеходный мост',{x:0,z:0})[0]
    assert.equal(row.type,'bridge')
    assert.equal(search(entries,name+' мост',row.point).filter(x=>x.label===row.label).length,1)
    const p=targetFor(w,row,row.point)
    assert.ok(dist(p,row.point)<.1)
    assert.equal(bridgeAt(w,p,.311)?.label,row.label)
    assert.equal(bridgeAt(w,p,5)?.label,row.label)
    assert.ok(!w.blocked(p.x,p.z,.48))
  }
})

test('All mapped pedestrian bridge spans are inked at street zoom, major spans also at city scale and on the rotating map',()=>{
  const all=w.roads.filter(r=>!r.drive&&r.bridge&&!r.inferredBridge)
  assert.ok(all.length>=67)
  const painted=new Set()
  const ctx={beginPath(){},moveTo(x,z){painted.add(x+' '+z)},lineTo(){},stroke(){}}
  for(const r of all){
    painted.clear()
    const [x,z]=r.p
    drawBridges(ctx,w,{x,z,k:7,w:300,h:190},false)
    assert.ok(painted.has(x+' '+z),r.p.toString())
  }
  for(const row of spans.entries)for(const k of [.046,.089,.2,.39,.45,.9,1.8,4,7]){
    const {x,z}=row.point
    for(const radar of [true,false]){
      painted.clear()
      drawBridges(ctx,w,{x,z,k,w:300,h:190},radar)
      assert.ok(painted.size>0)
    }
    const v=radarView(null,{player:{x,z},world:w},104)
    assert.ok(v.span>row.length*1.25&&row.length*v.k>=27,row.label)
  }
})

test('На пяти пешеходных мостах мотор прокатного самоката разгоняет игрока до 32 км/ч',()=>{
  for(const row of spans.entries){
    const life=new Life(w,{})
    const p=life.player={...row.point,ground:w.floor(row.point.x,row.point.z,0),yaw:row.yaw,hp:100}
    const s=blankScooter(p,'probe')
    life.scooters=[s]
    assert.ok(life.takeScooter(p,s),row.label)
    s.rental=true
    for(let i=0;i<100;i++)life.rideScooter(p,{gas:1},1/30)
    assert.equal(p.speed*3.6,32,row.label)
  }
})

test('Manual riding, stopping, parking and remounting are possible on the five walkways',()=>{
  for(const row of spans.entries)for(const model of ['city','go','enduro']){
    const life=new Life(w)
    const p=life.player={...row.point,ground:w.floor(row.point.x,row.point.z,0),yaw:row.yaw,hp:100}
    const s=blankScooter(p,'probe',model)
    life.scooters=[s]
    assert.ok(life.takeScooter(p,s),row.label)
    for(let i=0;i<30;i++)life.rideScooter(p,{gas:1},1/30)
    assert.ok(!s.walking&&s.mount===1&&s.speed>1.3,row.label)
    for(let i=0;i<45;i++)life.rideScooter(p,{handbrake:true},1/30)
    assert.ok(life.leaveScooter(p),model+' '+row.label)
    assert.ok(Math.abs(s.ground-p.ground)<.12)
    life.time+=.6
    assert.ok(life.takeScooter(p,s))
    assert.ok(!s.walking&&s.mount===1)
  }
})
