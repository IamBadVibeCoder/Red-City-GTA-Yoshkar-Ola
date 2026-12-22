import test from 'node:test'
import assert from 'node:assert/strict'
import {Fixtures} from '../src/destruction.js'
import {terminal} from '../src/render/terminals.js'
import {District} from '../src/render/buildings.js'
import {World} from '../src/geo/index.js'
import {readRoute,wireAnchor} from '../src/life/transit.js'
import {linesAt} from '../src/life/departures.js'
import aprons from '../src/geo/aprons41.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}
import lines from '../src/life/bus-lines.json' with {type:'json'}
import termini from '../src/geo/termini.json' with {type:'json'}

const world=new World(data)
test('Six bus numbers include both directions of 2А and the new 24-П terminus',()=>{
  assert.deepEqual(lines.map(a=>a.ref),['2А','2А','3-П','6-П','7-П','10-П','24-П'])
  const [a,b]=lines
  assert.notEqual(a.direction,b.direction)
  assert.notDeepEqual(a.path,b.path)
  assert.ok(a.platforms.some(p=>p[2]==='Улица Яна Крастыня'))
  const east=lines.at(-1)
  assert.equal(east.platforms.at(-1)[2],'Баня №4')
  assert.equal(east.platforms[0][2],'Улица Кутрухина')
  assert.ok(east.path.some((x,i)=>!(i%2)&&Math.hypot(x-3823.6,east.path[i+1]-726.3)<5))
  assert.equal(termini.source,data.sourceSha256)
  assert.equal(termini.pads.length,5)
  const fixtures=new Fixtures(world)
  let signs=0
  for(const a of termini.pads){
    fixtures.refresh(a)
    for(const o of fixtures.objects.values()){
      assert.ok(!world.onTurnPad(o.x,o.z,.25),o.kind)
      if(o.kind==='stop'&&world.onTurnPad(o.x,o.z,3))signs++
    }
    const pad=world.near(a.x,a.z,3,'turnPads')[0]
    const g=new District(world)
    terminal(g,pad,true)
    for(const mat of ['tar','stripes','plain','paving']){
      const batch=g.batches.get(mat)
      assert.ok(batch?.pos.length>0&&batch.pos.every(Number.isFinite),mat)
    }
    assert.ok(world.onTurnPad(a.x,a.z))
    assert.ok(!world.blocked(a.x,a.z,1.3,0,true))
    assert.ok(a.p.length>=40&&a.p.every(Number.isFinite))
  }
  assert.equal(signs,6)
})

test('Bus waiting points face the right doors and the swept body clears buildings',()=>{
  let count=0,length=0
  for(const raw of lines){
    const l=readRoute(raw),service=[l]
    assert.deepEqual(raw.path.slice(0,2),raw.path.slice(-2))
    assert.equal(l.stops.length,raw.platforms.length,raw.ref)
    for(const s of l.stops){
      assert.ok(s.name&&s.name!=='Остановка')
      const p=wireAnchor(world,l,s.at),dx=s.x-p.x,dz=s.z-p.z
      assert.ok(dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw)>2.04,s.name)
      assert.ok(Math.hypot(dx,dz)<14,s.name)
      assert.ok(!world.blocked(s.x,s.z,.33),s.name)
      // The stop reference on the route keeps a paid ticket's exact
      // distance. A sign moved away from a tree can be further along
      // the kerb, but must serve this specific visit in the timetable.
      const move=aprons.stops.find(q=>q[0]===s.x&&q[1]===s.z)
      const marker=world.near(s.x,s.z,5,'stops').find(r=>
        r.x===(move?.[2]??s.x)&&r.z===(move?.[3]??s.z))
      assert.ok(marker,s.name)
      assert.ok(linesAt(service,marker).some(e=>e.stop===s),s.name)
    }
    const hop=5
    for(let d=0;d<l.length;d+=hop){
      const p=wireAnchor(world,l,d)
      for(const u of [-4.94,0,4.94]){
        const x=p.x+u*Math.sin(p.yaw),z=p.z-u*Math.cos(p.yaw)
        assert.ok(!world.blocked(x,z,1.19,0,true),raw.ref+' '+d)
        assert.ok(world.clearance(x,z,1.28)>=3.54,raw.ref+' '+d)
      }
    }
    count+=l.stops.length
    length+=l.length
  }
  assert.equal(count,348)
  assert.ok(length>205000&&length<207000)
})
