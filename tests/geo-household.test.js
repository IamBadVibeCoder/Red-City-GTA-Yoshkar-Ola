import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {makeRoom} from '../src/indoors/index.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),entries=directory(w)
const start=snapshot=>{
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,snapshot)
  return g
}
test('Listed household stores map to accessible interiors in the right towns',()=>{
  const ples=w.buildings[29737].doors.find(d=>d.retail47?.key==='ples')
  assert.ok(ples&&ples.id!==2094)
  const keys=[7500,7501,7502,7503,7504,7505,7506,283,ples.id,2163,7507,7508,7509,7510,7511,7512,7513,7514,7515,
    7516,7517,2162,7518,7519,7520,7521,7522,7523,7524,7525,7526,7527,7853,7529]
  const all=w.pois.filter(t=>t.source==='ples12')
  assert.equal(w.household.length,34)
  assert.equal(all.length,37)
  assert.equal(new Set(all.map(t=>t.addr)).size,37)
  assert.equal(w.doors[275].tenants[0].source,undefined)
  assert.equal(w.doors[697].tenants[0].name,'Медведевское')
  assert.equal(w.doors[697].tenants[0].type,'alcohol')
  assert.equal(w.doors[697].b.addr,'улица Луначарского, 52А')
  assert.ok(w.doors[1108].tenants.some(q=>q.name==='Белита-Витэкс'))
  for(const [j,t] of w.household.entries()){
    const d=w.doors[keys[j]]
    assert.ok(d.tenants.includes(t)&&t.estimated&&t.type==='chemist')
    assert.ok(contains(t.x,t.z,d.b)&&w.near(t.x,t.z,2,'pois').includes(t))
    const result=search(entries,'Плес '+t.addr,d).find(hit=>hit.door===d)
    assert.ok(result,t.addr)
    const {path}=approachPath(w,d)
    assert.ok(path.every((q,i)=>!i||clearPath(w,path[i-1],q,.369)))
    const room=makeRoom(d,t)
    assert.equal(room.shop.category,'cosmetics')
    assert.ok(!room.blocked(room.start.x,room.start.z,.36))
    room.dispose()
  }
  assert.ok(w.doors[7853].x>4500&&w.doors[7529].x< -7900)
})
test('Essen hall search, arrival and resumed saves refer to one perfume shop at Kirova 6',()=>{
  const d=w.doors[2042],filter=t=>/^Л['’]Этуаль$/.test(t.name)
  const shops=d.tenants.filter(filter)
  assert.equal(shops.length,1)
  assert.equal(w.pois.filter(t=>t.building===d.b.id&&filter(t)).length,1)
  assert.equal(w.near(d.x,d.z,120,'pois').filter(t=>t.building===d.b.id&&filter(t)).length,1)
  const g=start(null),hits=search(entries,'Этуаль Кирова 6',g.player).filter(t=>t.door===d)
  assert.equal(hits.length,1)
  const dest=targetFor(w,hits[0],g.player)
  assert.ok(g.travel(dest))
  assert.ok(dist(g.player,d)<2.86)
  g.enter(d,shops[0])
  assert.equal(g.room.shop.category,'cosmetics')
  const inside=start(structuredClone(g.runs))
  assert.equal(inside.door,d)
  assert.equal(inside.tenant,shops[0])
  assert.equal(inside.room.shop.category,'cosmetics')
  assert.ok(dist(inside.player,g.player)<.02)
  assert.ok(dist(inside.outside,dest)<.02)
  inside.leave()
  assert.ok(dist(inside.player,d)<2.86)
  assert.ok(!w.blocked(inside.player.x,inside.player.z,.53))
  const legacy=structuredClone(g.runs)
  delete legacy[g.phase].interior
  const resumed=start(legacy)
  assert.ok(dist(resumed.player,dest)<.02)
  assert.ok(!w.blocked(resumed.player.x,resumed.player.z,.53))
  g.leave()
})
