import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {addressDoors,houseGates,spreadPins,clusterView} from '../src/geo/choose-entry.js'
import {targetFor} from '../src/geo/places.js'
import {archways} from '../src/geo/arches.js'
import {trackWood} from '../src/geo/wood.js'
import {Run} from '../src/run.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const wings=world.buildings.filter(b=>b.addr==='бульвар Ураева, 4')
const start={x:2435,z:-481}
const fixtures=()=>new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})

test('All wings have the same set of door labels, including long asymmetric buildings',()=>{
  const keys=new Map()
  let verified=0
  for(const b of world.buildings){
    const rows=addressDoors(world,b)
    if(!rows.length)continue
    const list=rows.map(e=>e.door.id).join(',')
    for(const e of rows){
      const id=e.b.id
      if(keys.has(id))assert.equal(list,keys.get(id),b.addr)
      else keys.set(id,list)
      if(e.type==='residential'&&e.door.porch?.ref){
        assert.equal(e.label,'Подъезд № '+e.door.porch.ref)
        verified++
      }
    }
  }
  assert.ok(keys.size>1700)
  assert.ok(verified>80)
})
test('Mobile controls keep the map for Ураева, 4 legible at 568 × 320',()=>{
  assert.equal(wings.length,3)
  for(const b of wings){
    const doors=addressDoors(world,b)
    assert.equal(doors.length,33)
    assert.equal(doors.filter(q=>q.door.id===9251&&q.door.tenants.some(t=>t.name==='Медведевское')).length,1)
    assert.equal(doors.filter(q=>q.type==='residential').length,27)
    assert.equal(doors.filter(q=>q.door.porch?.estimated).length,27)
    assert.equal(new Set(doors.map(q=>q.tag)).size,33)
    for(const group of [doors,houseGates(b)]){
      const pins=spreadPins(group,clusterView(group,352,320))
      assert.equal(pins.length,group.length)
      for(const pin of pins){
        assert.ok(pins.every(q=>q===pin||Math.hypot(pin.x-q.x,pin.y-q.y)>32))
        assert.ok(pin.x<240||Math.abs(pin.y-166)>68)
      }
    }
  }
})
test('All routes from the opening courtyard reach the correct side of the Uraeva block',()=>{
  trackWood(world,{x:2622,z:-625})
  for(const row of addressDoors(world,wings[0])){
    const end=targetFor(world,row,start),route=world.path(start,end)
    assert.ok(route.length>1)
    assert.ok(dist(route.at(-1),end)<.1)
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i],steps=Math.ceil(dist(a,b)*4)
      for(let j=0;j<=steps;j++){
        const s=j/Math.max(1,steps)
        if(world.blocked(a.x+(b.x-a.x)*s,a.z+(b.z-a.z)*s,.33))assert.fail(row.label+' '+row.tag+' '+i)
      }
    }
  }
})
test('Selecting each residential door, opening the stairwell and returning to the street',()=>{
  const g=fixtures()
  g.load(true,null)
  for(const row of addressDoors(world,wings[0])){
    if(row.type!=='residential')continue
    const q=targetFor(world,row,g.player)
    assert.equal(g.travel(q),true)
    g.step(1/30,{})
    assert.equal(g.interaction?.[2]?.id,row.door.id)
    g.action()
    assert.ok(g.room?.home)
    assert.equal(g.door.id,row.door.id)
    g.leave()
    assert.equal(g.room,null)
    assert.ok(dist(g.player,row.door)<3.5)
  }
})
test('All map gate selections orient the car towards the yard and leave room for a straight drive',()=>{
  const g=fixtures()
  const gates=houseGates(wings[0])
  assert.equal(gates.length,3)
  for(const row of gates){
    g.load(true,{explore:{driving:true}})
    const q=targetFor(world,row,g.player)
    const a=archways[q.gate]
    assert.equal(g.travel(q),true)
    const c=g.player.car,hp=c.hp
    const depth=()=>(c.x-a.a.x)*a.nx+(c.z-a.a.z)*a.nz
    assert.ok(depth()>6)
    for(let i=0;i<210&&depth()>-a.length-3;i++)g.step(1/30,{gas:1})
    assert.ok(depth()<-a.length-2,row.label)
    assert.equal(c.hp,hp)
  }
})
