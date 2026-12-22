import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {trackWood} from '../src/geo/wood.js'
import {Fixtures} from '../src/destruction.js'
import {readRoute,wireAnchor} from '../src/life/transit.js'
import {linesAt,nearPlatform} from '../src/life/departures.js'
import data from '../public/data/world.json' with {type:'json'}
import lines from '../src/life/shuttle-lines.json' with {type:'json'}
import aprons from '../src/geo/shuttle-aprons.json' with {type:'json'}

const w=new World(data)
const routes=lines.map(readRoute)

test('Маршрутки · семь полных оборотов и все площадки на правой стороне улицы',()=>{
  assert.equal(aprons.source,data.sourceSha256)
  assert.equal(aprons.pads.length,1)
  assert.deepEqual(lines.map(l=>l.ref),['1К','1К','22К','22К','40К','17К','21К'])
  assert.deepEqual(lines.map(l=>l.platforms.length),[27,27,38,37,56,55,54])
  assert.equal(new Set(lines.map(l=>l.direction)).size,7)
  const {x,z}=aprons.pads[0]
  assert.ok(w.onTurnPad(x,z))
  assert.ok(!w.blocked(x,z,1.3,0,true))
  let length=0
  for(const [index,l] of routes.entries()){
    const raw=lines[index],service=[l]
    assert.equal(raw.path.length%2,0)
    assert.ok(raw.path.every(Number.isFinite))
    assert.deepEqual(raw.path.slice(0,2),raw.path.slice(-2))
    assert.equal(l.stops.length,raw.platforms.length)
    length+=l.length
    for(const s of l.stops){
      const label=l.ref+' '+s.name+' '+s.x+','+s.z
      assert.ok(s.name&&s.name!=='Остановка',label)
      const marker=nearPlatform({world:w},s,service)
      assert.ok(marker&&w.stops.includes(marker),label)
      assert.ok(linesAt(service,marker).some(r=>r.stop===s),label)
      assert.ok(!w.blocked(s.x,s.z,.33),label)
      const p=wireAnchor(w,l,s.at),dx=s.x-p.x,dz=s.z-p.z
      assert.ok(dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw)>2.04,label)
      assert.ok(Math.hypot(dx,dz)<14,label)
    }
  }
  assert.equal(Math.round(length),153015)
})

test('Маршрутки · повороты и габариты от бордюра до навеса и по всей траектории',()=>{
  const f=new Fixtures(w)
  const step=process.env.SHUTTLE_DENSE? .25:4
  for(const l of routes){
    // Leave room for a larger bus on the 22К ring.
    const [half,r]=l.ref==='22К'?[3.823,1.282]:[3.31,1.16]
    const samples=[-half,-half/2,0,half/2,half]
    let prev=null
    for(let d=0;d<l.length;d+=step){
      const q=wireAnchor(w,l,d)
      if(d%96===0){f.refresh(q);trackWood(w,q)}
      const delta=q.yaw-(prev?.yaw??q.yaw)
      if(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))/step>.26)
        assert.fail(l.ref+' резкий поворот на '+d+' м')
      prev=q
      for(const u of samples){
        const x=q.x+u*Math.sin(q.yaw),z=q.z-u*Math.cos(q.yaw)
        if(w.blocked(x,z,r,0,true)||w.clearance(x,z,r)<3.02||f.at(x,z,r))
          assert.fail(l.ref+' '+d+' м, препятствие '+(f.at(x,z,r)?.kind||'геометрия')+' около '+x+','+z)
      }
    }
  }
})
