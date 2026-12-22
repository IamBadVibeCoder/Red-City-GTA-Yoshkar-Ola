import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {targetFor} from '../src/geo/places.js'
import {District,building} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const [quay,street,daisy,joy]=w.doors.slice(1844,1848)
function start(snapshot){
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,snapshot)
  return g
}

test('Both shop doors reach the same counter, but the museum and cafe have a single exit',()=>{
  const t=street.tenants[0]
  assert.equal(t.name,'Сырная лавка')
  assert.equal(quay.tenants[2],t)
  assert.equal(street.alternate,quay.id)
  assert.equal(street.exitLabel,'На улицу Эшкинина')
  assert.equal(quay.exitLabel,'На набережную')
  assert.ok(quay.nx*street.nx+quay.nz*street.nz<-.999)
  const g=start()
  for(const [a,b] of [[quay,street],[street,quay]]){
    Object.assign(g.player,a.stairs.at(0,1.34),{ground:a.stairs.height})
    g.enter(a,t)
    assert.equal(g.otherExit,b)
    g.leave(true,false,b)
    assert.equal(g.player.ground,b.stairs.height)
    assert.ok(dist(g.player,b)<2.06)
    const loaded=start(structuredClone(g.runs))
    assert.ok(dist(g.player,loaded.player)<.001)
    assert.equal(loaded.player.ground,b.stairs.height)
  }
  for(const t of quay.tenants.slice(0,2)){
    g.enter(quay,t)
    assert.equal(g.otherExit,null)
    g.leave()
  }
})

test('All four raised entrances preserve the pedestrian passage and the approach from each street',()=>{
  for(const d of [quay,street,daisy,joy]){
    const s=d.stairs,target=targetFor(w,{door:d,point:d,label:''},d)
    assert.equal(w.floor(target.x,target.z),s.height)
    assert.ok(!w.blocked(target.x,target.z,.56))
    assert.ok(w.blocked(target.x,target.z,.59,0,true))
    const {path}=approachPath(w,d)
    assert.ok(path.every((q,i)=>!i||clearPath(w,path[i-1],q,.381)))
    for(let i=0;i<30;i++){
      const p=s.at(0,.71+i*.13)
      assert.ok(!w.blocked(p.x,p.z,.659))
      assert.ok(!w.solid(p.x,1.374+w.floor(p.x,p.z),p.z))
    }
  }
  const span=quay.b.spans[0],entry=edge(span.p,1)
  for(let i=-1.42;i<17.15;i+=.29){
    const p=entry.point(entry.length/2,-i)
    assert.ok(!w.blocked(p.x,p.z,.853))
    assert.ok(!w.solid(p.x,2.117,p.z))
    if(i>0&&i<14.8)assert.ok(w.solid(p.x,4.14,p.z))
  }
})

test('Eshkinina merchant ranges render finite positions, matching signs and bounded detail',()=>{
  for(const detail of [true,false]){
    const g=new District(w)
    for(const b of [quay.b,joy.b])building(g,b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      const mesh=batch.geometry()
      assert.ok(mesh.getAttribute('position').array.every(Number.isFinite))
      triangles+=mesh.index.count/3
      mesh.dispose()
    }
    assert.ok(triangles<(detail?24700:6900))
    if(detail){
      const labels=g.signs.map(s=>s[0])
      assert.equal(labels.filter(t=>t==='МУЗЕЙ СЫРА').length,1)
      for(const name of ['ЛАВКА','РОМАШКА','Счастье','ТЕРРУАР'])assert.ok(labels.includes(name))
    }
  }
})

import {at,length,flights,rail,rails,angle} from '../src/geo/east-rim.js'
import {shoreExit} from '../src/swimming.js'
import {archiveQuay} from '../src/render/east-rim.js'

test('East bank rails match the stone walk. All three openings connect the promenade to the water',()=>{
  for(const [a,b] of rails)for(let u=a+.242;u<b;u+=.698){
    const p=at(u,rail),q=at(u,rail+2.01)
    assert.ok(w.blocked(p.x,p.z,.31))
    assert.ok(!w.blocked(q.x,q.z,.39))
  }
  const g=start(null)
  for(const [a,b] of flights){
    const u=(a+b)/2
    let y=-3.3
    for(let i=.081;i<7;i+=.137){
      const p=at(u,i),ground=w.floor(p.x,p.z)
      assert.ok(ground>=y&&ground<y+.134)
      // At the last wet tread shoreExit tests the foot point.
      const radius=ground< -2.41&&w.wet(p.x,p.z,.33)?0:.33
      assert.ok(!w.blocked(p.x,p.z,radius,ground))
      y=ground
    }
    assert.equal(y,0)
    const p=g.player
    Object.assign(p,at(u,7),{ground:0,swimming:false,speed:0,yaw:angle})
    g.cameraYaw=angle
    for(let i=0;i<118&&!p.swimming;i++)g.go(1/24,{forward:1,sprint:true})
    assert.ok(p.swimming)
    for(let i=0;i<20;i++)g.go(1/24,{forward:1})
    g.cameraYaw=p.yaw=angle+Math.PI
    for(let i=0;i<213&&p.ground<0;i++)g.go(1/24,{forward:1})
    assert.ok(!p.swimming&&p.ground===0)
    assert.ok(dist(p,at(u,7))<2.1)
  }
  for(const d of [-1.4,-5.7,-13.7,-26.4])for(let u=.482;u<length;u+=2.21){
    const p=at(u,d)
    assert.ok(w.wet(p.x,p.z,.12))
    assert.ok(shoreExit(w,{...p,swimming:true,ground:-4.1}))
  }
})
test('The rail sections, light fixtures and steps only appear in their own tile',()=>{
  for(const detail of [false,true]){
    const count=g=>[...g.batches.values()].reduce((n,b)=>n+b.idx.length/3,0)
    const all=new District(w)
    archiveQuay(all,1000,345,()=>true,detail)
    let sum=0
    for(let i=6;i<10;i++)for(let j=1;j<5;j++){
      const g=new District(w)
      archiveQuay(g,(i+.5)*128,(j+.5)*128,(x,z)=>Math.floor(x/128)===i&&Math.floor(z/128)===j,detail)
      sum+=count(g)
      for(const b of g.batches.values())assert.ok(b.pos.every(Number.isFinite))
    }
    assert.ok(sum>0&&sum<(detail?29800:9750))
    assert.equal(sum,count(all))
  }
})
