import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import survey from '../src/geo/semyonovka43.json' with {type:'json'}
import {World,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {directory,search} from '../src/geo/places.js'
import {Run} from '../src/run.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import {molodyozhnayaFronts} from '../src/render/semyonovka43.js'
import {warmRooms} from '../src/venue-loader.js'

const w=new World(data)
const entries=w.doors.filter(d=>d.b.suburbHome==='sem43'&&d.theme==='residential')
test('Семёновка · номера, двусторонние подъезды дома 19 и сохранения до переноса дверей',()=>{
  let next=survey.first,moved=0
  const places=directory(w),seen=new Set()
  for(const [id,address,levels,count,rows,first=1] of survey.profiles){
    const b=w.buildings[id]
    assert.equal(b.suburbHome,'sem43',address)
    assert.equal(b.addr,address)
    assert.equal(b.levels,levels)
    assert.deepEqual(b.p,data.buildings[id].p)
    for(const [j,[side,u,key,steps=count]] of rows.entries()){
      const number=id===30192?j%3+1:j+first
      const d=w.doors[key??next++]
      const label=address+' подъезд '+number+(id===30192?(j<3?' с улицы':' со двора'):'')
      assert.ok(d.b===b&&!seen.has(d),label)
      seen.add(d)
      assert.deepEqual([d.porch.i,d.porch.u,d.porch.stairNo],[side,u,number],label)
      assert.equal(search(places,label,d)[0]?.door?.id,d.id,label)
      const destination=approachPath(w,d)?.road
      assert.ok(destination&&!destination.indoor&&(destination.r.drive||destination.r.type==='footway'),label)
      if(steps)assert.equal(w.steps(d.x,d.z)?.count,steps,label)
      assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
      if(key!=null){
        const old=d.previousPorch
        const save={cash:5567,location:{...old},interior:{type:'residential',id:key,...old}}
        const restored=updatedEntrance(w,save)
        assert.equal(restored.cash,5567)
        assert.ok(dist(restored.interior,d)<2,label)
        if(dist(old,d)>=2)assert.ok(dist(restored.location,d)<1.17,label)
        const outside={...save,interior:null}
        assert.equal(updatedEntrance(w,outside),outside)
        moved++
      }
    }
  }
  assert.equal(w.buildings[30564].type,'apartments')
  assert.equal(w.buildings[30564].year,2026)
  assert.equal(seen.size,89)
  assert.equal(moved,54)
  assert.equal(next,7980)
  assert.deepEqual(new Set(entries),seen)
})
test('Липовая и Молодёжная · фасады крупным планом и с расстояния',()=>{
  assert.equal(Object.keys(molodyozhnayaFronts).length,24)
  for(const [id] of survey.profiles){
    const b=w.buildings[id],face=styleFor(b)
    assert.equal(face.med,molodyozhnayaFronts[id])
    assert.equal(face.housing,true,b.addr)
    for(const detail of [true,false]){
      const g=new District(w)
      building(g,b,detail)
      assert.ok(g.batches.size)
      for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),b.addr)
      if(detail)for(const d of entries.filter(d=>d.b===b)){
        assert.ok(g.signs.some(a=>a[0]==='ПОДЪЕЗД '+d.porch.stairNo),b.addr+' № '+d.porch.stairNo)
      }
    }
  }
})
test('89 жилых дверей открываются и выпускают обратно к нужному подъезду',async()=>{
  await warmRooms()
  const games=[false,true].map(mobile=>{
    const game=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    game.load(true)
    return game
  })
  for(const d of entries){
    const g=games[d.id%2],name=d.id+' '+d.b.addr
    trackWood(w,d)
    assert.ok(g.travel({x:d.x,z:d.z}),name)
    assert.equal(g.interaction?.[2]?.id,d.id,name)
    g.action()
    assert.equal(g.door?.id,d.id,name)
    assert.equal(g.room.home.levels,d.b.levels,name)
    g.leave()
    assert.ok(dist(g.player,d)<2.13,name)
  }
})
