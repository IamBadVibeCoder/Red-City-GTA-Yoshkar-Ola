import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {identify} from '../src/indoors/profiles.js'
import {Run} from '../src/run.js'
import {moviePrice,movieLens} from '../src/matinee.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const stages=w.doors.flatMap(d=>d.tenants.filter(t=>identify(d,t)?.family==='stage').map(t=>[d,t]))

test('All stage seats, projections, cashier approaches, broadcasts and release',t=>{
  const passes=new Set(),modes={},evidence={}
  let maximum=0
  for(const [d,tenant] of stages){
    const r=makeRoom(d,tenant)
    const s=r.screen
    assert.ok(r.width*r.depth<=r.footprint+.001)
    assert.equal(s.cue,tenant.type==='cinema'?'trolley':'umbrella')
    assert.equal(s.duration,36)
    assert.equal(s.pass,r.scene.name+' · '+s.title)
    assert.equal(s.seat.yaw,Math.PI*.5)
    assert.ok(r.blocked(s.seat.x,s.seat.z,.03))
    assert.ok(r.waiting.length>=2)
    assert.ok(r.waiting.every(n=>n.seated>0&&n.cheer&&r.blocked(n.x,n.z,.01)&&Math.hypot(n.x-s.seat.x,n.z-s.seat.z)>.65))
    assert.ok(r.visitors.some(n=>n.job==='presenter'))
    for(let z=r.counter.z;z<=r.exit.z;z+=.089)assert.ok(!r.blocked(0,z,.418))
    passes.add(s.pass)
    modes[s.cue]=(modes[s.cue]||0)+1
    evidence[r.profile.evidence]=(evidence[r.profile.evidence]||0)+1
    let tris=0
    const puppets=r.scene.children.find(n=>n.name.startsWith('Забытый зонт'))
    const film=r.scene.children.find(n=>n.name.includes(s.title)&&n.material?.isShaderMaterial)
    assert.equal(!!puppets,s.cue==='umbrella')
    assert.equal(!!film,s.cue==='trolley')
    r.scene.traverse(n=>{
      if(!n.isMesh)return
      tris+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3*(n.count??1)
    })
    maximum=Math.max(maximum,tris)
    assert.ok(tris<=70000)
    const seats=r.waiting
    s.play()
    const first=puppets?.instanceMatrix.array.slice()
    for(let frame=0;frame<216;frame++){
      r.update(1/6,s.seat,416)
      if(puppets){
        assert.ok(puppets.count<=puppets.instanceMatrix.count)
        assert.ok(puppets.instanceMatrix.array.every(Number.isFinite))
      }
      if(frame===85&&puppets)assert.notDeepEqual(first,puppets.instanceMatrix.array)
      if(frame===192)assert.ok(seats.every(n=>n.task.kind==='clap'))
    }
    assert.ok(Math.abs(s.remaining)<.00001)
    s.play()
    assert.equal(s.remaining,36)
    if(puppets)assert.deepEqual(first,puppets.instanceMatrix.array)
    else assert.equal(film.material.uniforms.time.value,0)
    s.stop()
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
  assert.equal(passes.size,stages.length)
  assert.ok(modes.trolley>=3&&modes.umbrella>=19)
  t.diagnostic(JSON.stringify({modes,evidence,maximum}))
})

test('All four corners remain on screen at phone and desktop aspect ratios',()=>{
  for(const [d,tenant] of stages){
    const r=makeRoom(d,tenant)
    const screen=r.screen
    const width=Math.min(r.depth-5.822,r.profile.code==='october'?10:10.593,
      (r.height-(screen.cue==='trolley'?1.092:1.82))*2)
    const target=screen.target
    for(const ratio of [4/3,568/320,812/375,21/9]){
      const cam=new PerspectiveCamera(65,ratio,.05,60)
      movieLens({cinema:{screen}},cam)
      cam.updateProjectionMatrix();cam.updateMatrixWorld()
      for(const z of [-.5,.5])for(const y of [-.219,.249]){
        const q=new Vector3(target.x,target.y+width*y,width*z).project(cam)
        assert.ok(Math.max(Math.abs(q.x),Math.abs(q.y))<1,d.id+' '+ratio+' '+q.toArray())
      }
    }
    r.dispose()
  }
})

test('Early exit tickets are bound to a single venue, finished tickets and seats are cleared',()=>{
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:{hp:30}})
  function enter(id){
    if(g.room)g.leave()
    const d=w.doors[id]
    g.enter(d,d.tenants.find(t=>t.type==='cinema'||t.type==='theatre'))
    Object.assign(g.player,g.room.counter)
  }
  enter(3)
  const ticket=g.room.screen.pass
  const money=g.money
  g.transaction()
  assert.equal(g.money,money-340)
  assert.equal(g.inventory[ticket],1)
  g.step(.1,{})
  g.action()
  assert.equal(moviePrice(g),0)
  for(const id of [2100,64,2039,2166]){
    enter(id)
    assert.equal(moviePrice(g),340)
  }
  enter(3)
  assert.equal(moviePrice(g),0)
  g.transaction()
  for(let i=0;i<1080;i++)g.step(1/30,{})
  assert.equal(g.cinema,null)
  assert.equal(g.money,money-340)
  assert.equal(g.player.seated,0)
  assert.equal(g.inventory[ticket],undefined)
  assert.equal(g.player.hp,42)
  g.leave()
})
