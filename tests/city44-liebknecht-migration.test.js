import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
import {Run} from '../src/run.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {warmRooms} from '../src/venue-loader.js'
import data from '../public/data/world.json' with {type:'json'}

const old=new World(data,{frontier:null}),w=new World(data)
const game=(world,mobile)=>new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
function inside(world,id,mobile){
  const g=game(world,mobile)
  g.load(true,{})
  const d=world.doors[id]
  const {x,z}=d
  Object.assign(g.player,{x,z,speed:0,ground:world.floor(x,z)})
  assert.equal(g.interaction?.[2]?.id,id)
  g.money=73051
  g.action()
  assert.equal(g.door?.id,id)
  assert.ok(g.room?.home)
  g.save()
  const data=JSON.parse(JSON.stringify(g.runs))
  assert.equal(data.explore.interior.id,id)
  g.leave()
  return data
}

test('69А. Из прежних трёх комнат загружается тот же дом, текущие посадки 71 остаются у своего здания',async()=>{
  await warmRooms()
  assert.equal(old.buildings[467].porches.length,3)
  assert.equal(old.buildings[468].porches.length,4)
  assert.equal(w.buildings[467].porches.length,1)
  assert.equal(w.buildings[468].porches.length,6)
  const places=directory(w)
  for(const id of [3620,3621,3622,3623,3624,3625,3626]){
    const mobile=id%2===0
    const saved=inside(old,id,mobile),from=saved.explore
    const target=id<=3622?3621:id
    const d=w.doors[target]
    assert.equal(d.b.id,old.doors[id].b.id)
    const result=updatedEntrance(w,from)
    assert.equal(result.interior.id,target)
    assert.equal(result.money,73051)
    for(const delta of [{interior:null},{transit:{}},{driving:{}},{rail:{}},
      {interior:{...from.interior,type:'shop'}},{location:{x:1,z:1}},
      {interior:{...from.interior,x:from.interior.x+.06}}]){
      const skip={...from,...delta}
      assert.equal(updatedEntrance(w,skip),skip)
    }
    const g=game(w,mobile)
    g.load(true,saved)
    assert.equal(g.door?.id,target)
    assert.equal(g.money,73051)
    assert.ok(g.room?.home)
    g.save()
    assert.equal(g.runs.explore.interior.id,target)
    g.leave()
    assert.ok(dist(g.player,d)<4)
    const current=inside(w,id,!mobile)
    const same=updatedEntrance(w,current.explore)
    assert.equal(same,current.explore)
    const resumed=game(w,!mobile)
    resumed.load(true,current)
    assert.equal(resumed.door?.id,id)
    assert.equal(resumed.door?.b.id,id===3621?467:468)
    assert.ok(places.some(p=>p.door===w.doors[id]))
    resumed.leave()
  }
})
