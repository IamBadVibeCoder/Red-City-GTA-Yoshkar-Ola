import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,along,inside} from '../src/geo/index.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {track,trackGates,trackFence} from '../src/geo/training.js'
import data from '../public/data/world.json' with {type:'json'}
import border from '../src/geo/border-data.json' with {type:'json'}
import download from '../public/data/border-data.json' with {type:'json'}
const w=new World(data)

test('Контур захватывает развороты и концы дорог, не включает углы за ними',()=>{
  assert.equal(w.sourceSha256,border.source)
  assert.deepEqual(download,border)
  assert.equal(border.roads.length,22)
  assert.equal(border.areas.length,7)
  const p=w.bounds
  let sum=0
  for(let i=0;i<p.length;i+=2){
    const j=(i+2)%p.length
    sum+=p[i]*p[j+1]-p[j]*p[i+1]
  }
  assert.ok(Math.abs(Math.abs(sum)/2e6-w.areaKm2)<1e-7)
  assert.equal(w.areaKm2,1063.54447)
  const exits=w.sites.exits
  assert.equal(exits.length,159)
  for(const a of exits){
    assert.ok(inside(a.x,a.z,w.bounds))
    assert.ok(a.s.exit&&a.s.exit===a.sign)
    assert.ok((a.sign>0?a.s.b:a.s.a).exit)
    assert.ok(!w.blocked(a.x,a.z,2.4,0,true),a.s.id+'')
    assert.deepEqual(w.safe(a.x,a.z,2.4),{x:a.x,z:a.z})
  }
  assert.ok(inside(7231,12078,w.bounds))
  for(const [x,z] of [[-14000,-11636],[23909,-11020],[4000,11968],[11301,12078],[18371,-16208]]){
    assert.ok(!inside(x,z,w.bounds))
    assert.ok(w.blocked(x,z,.17))
    const a=w.safe(x,z,1.8)
    assert.ok(inside(a.x,a.z,w.bounds))
    assert.ok(!w.blocked(a.x,a.z,1.8))
  }
})

test('Нет невозвратных участков в главной компоненте. Четыре отрезка допускают сдачу назад',()=>{
  const start=w.nearest(2435,-481).s.a
  const road=w.segments.filter(s=>s.r.drive&&w.network.component[s.a.id]===w.network.main)
  assert.ok(road.length>=65449)
  assert.deepEqual(road.filter(s=>s.r.retreat).map(s=>s.id),[6327,6328,21993,78111])
  for(const i of [32958,32972,45086]){
    const s=w.segments[i]
    assert.ok(s.r.trail&&!s.r.drive)
  }
  function visit(reverse,allowBacking){
    const seen=new Set([start])
    for(const n of seen)for(const s of n.links){
      if(!s.r.drive)continue
      if(s.r.oneway&&!(allowBacking&&s.r.retreat)&&n===(reverse?s.a:s.b))continue
      seen.add(n===s.a?s.b:s.a)
    }
    return road.filter(s=>!seen.has(s.a)||!seen.has(s.b)).map(s=>s.id)
  }
  for(const back of [false,true])assert.deepEqual(visit(back,true),[])
  assert.deepEqual(visit(true,false),[6327,6328,21993,78111])
  assert.equal(w.segments[6328].barrier,w.sites.kokshayGate)
  assert.equal(w.segments[78111].barrier,w.sites.kokshayGate)
  assert.equal(w.segments[93299].r.osm,114969816)
  assert.equal(w.segments[93308].r.osm,184342439)
})

test('34 физических маршрута через два разворота и служебные съезды',()=>{
  for(const [i,t,j,d] of [[93274,40,93276,180],[15656,8,93277,40],[15655,2,15127,15],
    [93276,110,15656,24],[93278,11,15127,181],[26193,30,68163,17],[93281,110,93284,50],
    [93283,310,26194,108],[26194,60,68163,16],[93331,1,93282,67],[93320,4,93321,290],
    [6327,4,6327,1],[78111,73,78111,8],[21993,16,21992,4],[21992,5,21993,14],
    [93300,12,15127,58],[68163,4,68164,8]]){
    const a=along(w.segments[i],t),b={...along(w.segments[j],d),radius:3}
    const trip={a,b,path:w.path(a,b)}
    assert.ok(trip.path.length>=2)
    for(const [variant,rain] of [[0,0],[2,1]]){
      const ride=testDrive(w,trip,{variant,rain,fixtures:true})
      assert.ok(ride.ok&&ride.peak===0,[i,j,variant,ride.reason,ride.peak].join(' '))
    }
  }
})

test('Автодром на Ленинском, 11Г. Стены и въезды привязаны к геометрии, служебные проезды свободны',()=>{
  const d=w.doors[2253]
  assert.equal(d.b.addr,'Ленинский проспект, 11Г')
  assert.equal(d.tenants[0].name,'Джек12')
  for(const i of [21993,17272])assert.ok(w.segments[i].training)
  for(const [u,v,a,b] of trackFence){
    const p=track.at((u+a)*.5,(v+b)*.5)
    assert.ok(w.blocked(p.x,p.z,.06))
    assert.ok(w.solid(p.x,1.74,p.z))
    assert.ok(!w.solid(p.x,2.63,p.z))
  }
  for(const gate of trackGates)for(let y=-6;y<=7;y+=.125){
    const p=track.at(gate,y)
    assert.ok(!w.blocked(p.x,p.z,1.21,0,true),gate+' '+y)
  }
})

import {driveTrack} from '../tools/geo/training-drive.mjs'

test('Джек12. Штатные органы управления позволяют пройти четыре упражнения и поставить машину в бокс',()=>{
  for(const [variant,rain,hz] of [[0,0,60],[1,1,30],[2,1,30]]){
    const t=driveTrack(w,{variant,rain,hz})
    assert.equal(t.collision,0)
    assert.equal(t.stuck||t.rough,false)
    assert.deepEqual(t.contacts,[])
    assert.ok(t.gapToCone>.35)
    assert.equal(t.nearest.length,14)
    assert.ok(t.nearest.every(p=>p.d<.31))
    assert.equal(t.ends.length,6)
    assert.ok(t.ends.every(p=>Math.abs(p.speed)<.002))
    const [start,park,,,turn,garage]=t.ends
    assert.ok(start.u<park.u&&Math.abs(park.u-72)<1.5&&Math.abs(park.d-15.42)<.2)
    assert.ok(turn.d<garage.d&&Math.abs(garage.u-43)<.2&&Math.abs(garage.d-25.89)<.27)
  }
})
