import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {Scene} from 'three'
import {World,inside} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {archways,pitchPoint} from '../src/geo/arches.js'
import {arcFoot,arcRail,corridor,waterline,railing,slope} from '../src/geo/quay.js'
import {landmarks} from '../src/render/landmarks.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const origin={x:2436.35,z:-477.43}

test('Three through gates and two adjacent foot passages have unobstructed approaches',()=>{
  let paths=0
  for(const g of archways)for(const u of g.side?[0,g.side*4.12]:[0]){
    const radius=u?.61:1.425
    for(let i=-1.52;i<g.length+1.6;i+=.17){
      const p=g.point(u,-i)
      assert.equal(world.blocked(p.x,p.z,radius),false,g.name+' · '+u+' · '+i)
      if(i>.35&&i<g.length-.35)assert.equal(world.clearance(p.x,p.z),3.8)
    }
    const p=g.point(2.721*g.side,-g.length/2)
    if(u)assert.equal(world.blocked(p.x,p.z,.301),true)
    paths++
  }
  assert.equal(paths,5)
  for(const [x,z] of [[-10.87,9.12],[10.87,-9.12],[0,0]]) {
    const p=pitchPoint(x,z)
    assert.equal(world.blocked(p.x,p.z,.6),false)
  }
})

test('Residential access preserves mapped addresses and uses only known entrance numbers',()=>{
  const dwellings=world.doors.filter(d=>d.porch)
  const staircases=dwellings.filter(d=>d.porch.ref)
  assert.ok(dwellings.length>345)
  assert.ok(staircases.length>200)
  const measured=dwellings.filter(d=>d.b.boulevard&&d.porch.estimated)
  assert.equal(measured.length,57)
  assert.deepEqual(measured.filter(d=>d.b.boulevard===3).map(d=>d.porch.stairNo).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,10])
  for(const d of dwellings){
    assert.equal(d.theme,'residential')
    assert.ok(!d.porch.estimated||!d.porch.ref)
    assert.ok(d.tenants.length===0&&d.extra)
    assert.equal(world.blocked(d.x,d.z,.45),false)
  }
  const places=directory(world)
  const byName=term=>search(places,term,origin)[0]
  assert.equal(byName('Яна Крастыня 4 подъезд 5').door.porch.ref,'5')
  assert.equal(byName('Skinlav').door.theme,'cosmetics')
  assert.equal(byName('ГорГаз12').door.theme,'hardware')
})

test('The new embankment mask covers the apron and keeps the central walkway accessible',()=>{
  for(const [rim,foot] of [[railing,waterline],[arcRail,arcFoot]]){
    assert.equal(rim.length,foot.length)
    for(let i=1;i<rim.length-1;i++){
      const p=rim[i],q=foot[i]
      assert.ok(inside((p.x+q.x)/2,(p.z+q.z)/2,slope.p))
      // The only new interruption leads down to the dock at Брюгге 5.
      // Both adjoining stretches must still protect the edge.
      if(rim===railing&&i===14){
        assert.ok(world.sites.brugesDock)
        assert.equal(world.blocked(p.x,p.z,.37),false)
        for(const v of [rim[i-1],rim[i+1]]){
          const d=1.76/Math.hypot(v.x-p.x,v.z-p.z)
          assert.ok(world.blocked(p.x+(v.x-p.x)*d,p.z+(v.z-p.z)*d,.37))
        }
      }else assert.equal(world.blocked(p.x,p.z,.37),true)
    }
  }
  for(const p of corridor)assert.equal(world.blocked(p.x,p.z,.37),false,p.x+','+p.z)
  for(const p of [origin,{x:2440,z:-471},{x:1005,z:-291},{x:1007,z:-298}])
    assert.equal(world.blocked(p.x,p.z,.37),false)
})

test('Landmarks keep finite attributes through distance changes and retract each gate in advance',()=>{
  const scene=new Scene()
  const layer=landmarks(scene,world)
  const visited=new Set()
  const update=p=>{
    layer.update(p,938,4.87)
    scene.traverse(o=>{
      const g=o.geometry
      if(!g||visited.has(g))return
      visited.add(g)
      for(const [name,attr] of Object.entries(g.attributes))
        assert.ok(attr.array.every(Number.isFinite),[o.parent.name,name].join(' · '))
      if(g.boundingSphere)assert.ok(Number.isFinite(g.boundingSphere.radius))
    })
  }
  // Game.prepare starts at Uraeva before displaying the menu. Chavayn's
  // avenue must retain separate furniture when the two sites swap detail.
  assert.ok(Array.isArray(world.sites.boulevard))
  assert.ok(world.sites.boulevard.some(b=>b.boulevard===4&&b.mirny))
  const alley=world.sites.chavaynAlley
  assert.ok(Array.isArray(alley.trees)&&alley.trees.length)
  assert.ok(Array.isArray(alley.benches)&&alley.benches.length)
  update(origin)
  for(const p of [{x:456.5,z:-97.7},origin])update(p)
  for(const g of archways){
    const gate=()=>scene.getObjectByName('Ворота · '+g.name)
    update(g.point(0,51))
    assert.ok(gate()?.visible)
    update(g.point(0,36))
    assert.ok(gate().visible&&gate().position.length()>.1)
    update(g.point(0,19))
    assert.equal(gate().visible,false)
    update(g.point(0,-g.length-18))
    assert.equal(gate().visible,false)
  }
  for(const [x,z] of [[1421,-350],[1210,-53],[1060,-290],[1117,-280],[802,49],[-85,306],[-7200,-5600]])
    update({x,z})
  assert.ok(visited.size>20)
  layer.dispose()
  assert.equal(scene.children.length,0)
})

test('Estimated apartment entrances stay on accessible exterior walls and retain spacing',()=>{
  let total=0
  for(const b of world.buildings) {
    for(const p of b.porches){
      if(!p.estimated)continue
      total++
      assert.ok(b.type==='apartments'||b.structure||b.year)
      const d=b.doors.find(d=>d.porch===p)
      assert.ok(d?.extra)
      assert.equal(world.blocked(d.x,d.z,.45),false)
      assert.equal(world.blocked(d.x+2*p.nx,d.z+2*p.nz,.5),false)
      assert.ok(!p.ref)
    }
  }
  assert.ok(total>4400)
})

test('Station and district administration have usable entrances facing the street',()=>{
  const scene=new Scene()
  const layer=landmarks(scene,world)
  for(const key of ['station','hall']){
    const b=world.sites[key],d=b.doors.find(q=>q.extra)
    assert.ok(d&&d.label)
    assert.equal(world.blocked(d.x,d.z,.41),false)
    layer.update({x:d.x,z:d.z},1048,3.8)
    const group=scene.getObjectByName(key==='station'?'Йошкар-Ола · вокзал':'Администрация Медведевского района')
    assert.ok(group)
    for(const m of group.children)assert.ok(m.geometry?.attributes.position.array.every(Number.isFinite))
  }
  layer.dispose()
})
