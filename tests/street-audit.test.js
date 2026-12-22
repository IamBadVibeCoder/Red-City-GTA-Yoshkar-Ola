import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {auditBuilding,selectBuildings} from '../tools/geo/street-audit.mjs'
import data from '../public/data/world.json' with {type:'json'}
import records from '../src/geo/housing-records.json' with {type:'json'}

const w=new World(data)

test('Resolve an exact normalized address and retain separate wings and namesakes',()=>{
  const ids=(...queries)=>selectBuildings(w,queries).map(b=>b.id)
  assert.deepEqual(ids('ул. Павленко, 5','448'),[448])
  assert.deepEqual(ids('Ураева 4'),[29756,29757,29758])
  assert.ok(ids('Полевая 3').includes(1349)&&ids('Полевая 3').length>1)
  assert.throws(()=>ids('Несуществующая улица, 0'),/Не найден/)
})

test('Street views use opposite coordinate orders and the QA camera uses radians and negative pitch',()=>{
  const b=auditBuilding(w,w.buildings[448])
  assert.deepEqual([b.originalLevels,b.levels,b.structure],[3,5,'panel'])
  const v=b.views[0],{lat,lon}=v.from
  const params=name=>new URL(v.links[name]).searchParams
  assert.equal(params('yandex').get('panorama[point]'),[lon,lat].join(','))
  assert.equal(params('yandex').get('panorama[direction]'),[v.heading,v.pitch].join(','))
  assert.equal(params('google').get('viewpoint'),[lat,lon].join(','))
  assert.equal(params('google').get('map_action'),'pano')
  assert.ok(Math.abs(lat-(56.634-v.from.z/111350))<1e-6)
  assert.ok(Math.abs(lon-(47.89+v.from.x/61370))<1e-6)
  const [x,z,yaw,pitch]=params('qa').get('pos').split(',').map(Number)
  assert.equal(x,v.from.x)
  assert.equal(z,v.from.z)
  assert.ok(Math.abs(yaw*180/Math.PI-v.heading)<.001)
  assert.ok(Math.abs(pitch*180/Math.PI+v.pitch)<.001)
})

test('All survey views have an open camera position, a wall target and distinct approaches',()=>{
  for(const id of [...records.homes.map(r=>r[0]),1349,29756,29757,29758]){
    const b=w.buildings[id],{views}=auditBuilding(w,b)
    assert.ok(views.length,b.addr)
    if(views.length===2)assert.ok(dist(views[0].from,views[1].from)>7.98)
    for(const v of views){
      const road=w.segments[v.segment].r
      assert.ok(road.drive&&!road.passage&&!road.bridge)
      const {x,z}=v.from
      assert.ok(!w.blocked(x,z,.37))
      assert.equal(w.clearance(x,z,.37),Infinity)
      assert.ok(v.edge>=0&&v.edge<b.p.length/2)
      const a=v.heading*Math.PI/180
      assert.ok(Math.abs(x+v.distance*Math.sin(a)-v.target.x)<.11)
      assert.ok(Math.abs(z-v.distance*Math.cos(a)-v.target.z)<.11)
    }
  }
})

test('No drivable viewpoint leaves the footprint links available for manual review',()=>{
  const noRoads=Object.create(w)
  noRoads.near=()=>[]
  const b=auditBuilding(noRoads,w.buildings[29756])
  assert.deepEqual(b.views,[])
  assert.ok(b.spans>0&&b.osm&&b.yandex)
})
