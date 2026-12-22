import test from 'node:test'
import assert from 'node:assert/strict'
import {World,along,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {District,building} from '../src/render/buildings.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {updatedEntrance} from '../src/room-snapshot.js'
import survey from '../src/geo/petrova44.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Петрова. Нумерация сохраняется через арки, все старые подъезды сохраняют ключи',()=>{
  let id=survey.first,moved=0
  const numbers=new Map(),old=new Set()
  for(const [house,addr,levels,n,entries,start=1] of survey.profiles){
    const b=w.buildings[house]
    assert.equal(b.addr,addr)
    assert.equal(b.levels,levels)
    assert.equal(b.suburbHome,'petrova44')
    assert.ok(Number.isInteger(b.surveyedPorches)&&b.surveyedPorches>=1)
    assert.equal(b.porches.length,entries.length)
    for(const [j,[wall,u,key]] of entries.entries()){
      const d=w.doors[key??id++],p=d.porch
      assert.equal(d.b,b)
      assert.equal(p.stairNo,j+start)
      assert.equal(p.stairNo,(numbers.get(addr)||0)+1)
      numbers.set(addr,p.stairNo)
      assert.ok(dist(d,edge(b.p,wall).point(u,.956))<.001)
      assert.ok(!w.blocked(d.x,d.z,.37),String(d.id))
      const q=approachPath(w,d)
      assert.ok(q&&q.road&&dist(q.path[0],d)<.04,String(d.id))
      if(key===null)continue
      old.add(d.id)
      assert.ok(d.previousPorch)
      const location=d.previousPorch
      const interior={id:key,...location,type:'residential',name:'Подъезд'}
      const before={location,interior,money:3145}
      const next=updatedEntrance(w,before)
      assert.equal(next.money,3145)
      assert.equal(next.interior.id,key)
      assert.ok(dist(next.location,d)<2)
      if(dist(location,d)>=2)moved++
      assert.equal(updatedEntrance(w,next),next)
      assert.equal(updatedEntrance(w,{location}).location,location)
    }
  }
  assert.equal(id-survey.first,51)
  assert.equal(old.size,61)
  assert.ok(moved>=30)
  assert.equal(numbers.get('улица Петрова, 18А'),6)
  assert.equal(numbers.get('улица Петрова, 20'),9)
  assert.equal(numbers.get('улица Петрова, 22А'),4)
})

test('Оба свода Петрова полностью проходимы под дождём и на сухом покрытии',()=>{
  for(const [id,house] of [[43194,3216],[51786,6305]]){
    const s=w.segments[id],span=w.buildings[house].spans[0]
    assert.ok(span.gateway)
    for(let i=0;i<80;i++)for(const d of [0,-.54,.54]){
      const p=along(s,s.len*i/79,d)
      assert.ok(!w.blocked(p.x,p.z,1.055,0,true),id+' vehicle '+i)
      assert.ok(!w.blocked(p.x,p.z,.37),id+' foot '+i)
    }
    const before=s.a.links.find(t=>t!==s),after=s.b.links.find(t=>t!==s)
    const outer=before.a===s.a?before.b:before.a,inner=after.a===s.b?after.b:after.a
    for(const [u,v] of [[outer,inner],[inner,outer]]){
      const a={x:u.x,z:u.z},b={x:v.x,z:v.z,radius:3}
      const path=w.path(a,b)
      assert.ok(path.length>2)
      for(const variant of [0,2]){
        const ride=testDrive(w,{a,b,path},{variant,rain:variant?1:0,fixtures:true})
        assert.ok(ride.ok&&ride.peak===0,[id,variant,ride.reason,ride.peak,ride.left].join(' '))
      }
    }
  }
})

test('Петрова. Стены, арки и окна остаются на обеих ступенях детализации',()=>{
  for(const [id] of survey.profiles)for(const detail of [false,true]){
    const g=new District(w)
    building(g,w.buildings[id],detail)
    const facade=g.batches.get('district')
    assert.ok(facade?.pos.length>144,String(id))
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),String(id))
  }
})

test('Петрова. Ступени 112 подъездов оставляют свободной всю ширину проезжей части',()=>{
  let checked=0
  for(const step of w.sites.courtyardSteps){
    if(step.porch?.suburb!=='petrova44')continue
    for(const v of [0,step.depth*.5,step.depth])for(const u of [-step.half,0,step.half]){
      const p=step.at(u,v),hit=w.nearest(p.x,p.z,13,s=>s.r.drive)
      if(hit)assert.ok(hit.d>hit.s.r.width*.5+.37,[hit.s.id,p.x,p.z,hit.d].join(' '))
    }
    checked++
  }
  assert.equal(checked,112)
  const n=w.segments[10523].b
  assert.deepEqual(n.links.map(s=>s.id),[10523,10524,43196,76123])
  assert.ok(w.segments[43196].len>5.35)
})

test('Петрова, 28. Низкий свод над двумя участками, без стыка внутри арки',async()=>{
  const {gatewayCeiling}=await import('../src/geo/bridge-gate.js')
  const s=w.segments[51952],q=w.segments[51953]
  assert.equal(s.b,q.a)
  const arch=w.buildings[13193].spans[0].gateway
  assert.ok(arch)
  const gate=w.sites.liftGates.find(q=>q.osm===11116037416)
  assert.ok(gate.folding&&gate.width>4.2)
  const raised=1.06+.127+(gate.width-.222)*.5
  assert.ok(w.clearance(gate.x,gate.z,gate.width*.5)>raised+.09)
  assert.ok(Math.abs(gatewayCeiling(arch,q.a.x,q.a.z,0)-3.8)<.001)
  assert.ok(Math.abs(gatewayCeiling(arch,s.a.x,s.a.z,2.34)-3.102)<.001)
  for(const leg of [s,q])for(let i=0;i<80;i++){
    const p=along(leg,leg.len*i/79)
    assert.ok(!w.blocked(p.x,p.z,1.055,0,true),JSON.stringify(p))
    assert.ok(gatewayCeiling(arch,p.x,p.z,1.055)>3.67)
  }
})

test('Улица Петрова. Для шин и шагов гравий и асфальт совпадают с покрытием 86 мест',async()=>{
  const {shoeSurface}=await import('../src/geo/shoe-surface.js')
  const {tyreSurface}=await import('../src/geo/tyre-surface.js')
  const bays=w.parking.slice(9034,9120)
  assert.equal(bays.length,86)
  for(const [i,p] of bays.entries()){
    const gravel=i>=16&&i<33
    for(const dx of [-.71,0,.71])for(const dz of [-1.76,0,1.76]){
      const x=p.x+dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw)
      const z=p.z+dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw)
      assert.equal(w.courtSurface(x,z),gravel?'grit':'tar',i)
      assert.equal(shoeSurface({world:w},{},x,z),gravel?'grit':'tar',i)
      assert.equal(tyreSurface(w,x,z),gravel?'gravel':'paved',i)
    }
  }
})
