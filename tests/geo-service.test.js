import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {driveways,lanes,laneAt} from '../src/geo/service-route.js'
import {checkPaths} from '../tools/service-routes.mjs'
import {travelCases} from '../tools/drive-to-service.mjs'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const rows=[...world.sites.fuelStops.flatMap(d=>d.fuelPumps),...world.sites.carWashes.flatMap(d=>d.carWashes||[d.carWash])]
const approaches=rows.reduce((n,p)=>n+(p.approaches?.length||0),0)
const entries=directory(world),p={x:2481,z:-492}
test('Map search distinguishes pumps, wash lanes, dealerships and their pedestrian tills',()=>{
  let points=0
  for(const row of entries){
    if(row.type!=='fuel'&&row.type!=='car_wash')continue
    const foot=targetFor(world,row,p)
    assert.ok(!foot.service&&dist(foot,row.door)<3.15)
    const driver={...p,car:{}}
    assert.deepEqual(targetFor(world,{...row,lane:0},driver),foot)
    assert.equal(targetFor(world,row,driver).lane,1)
    for(const [index,lane] of lanes(row).entries()){
      const q=targetFor(world,{...row,lane:index+1},driver)
      assert.equal(q.lane,index+1)
      assert.equal(q.site,row.door.id)
      assert.equal(q.service,row.type)
      assert.equal(dist(q,lane),0)
      const pin=JSON.parse(JSON.stringify(q))
      assert.equal(laneAt(world,pin),lane)
      assert.ok(driveways(world,pin).length)
      assert.deepEqual(targetFor(world,{type:'pin',point:pin},driver),pin)
      points++
    }
  }
  assert.ok(rows.length>=106)
  assert.equal(points,rows.length)
  for(const [s,t] of [['автомойка','car_wash'],['Лукойл Кирова','fuel'],['бензин','fuel'],['автосалон','car']]){
    const row=search(entries,s,p)[0]
    assert.equal(row.type,t,s);assert.ok(row.door,s)
  }
})
test('Approach legs follow the intended road direction and continue through the correct aperture',()=>{
  const results=checkPaths(world)
  assert.ok(approaches>=207)
  assert.equal(results.ways,approaches)
  assert.equal(results.plans,rows.length)
  for(const key of ['wrong','noAisle','noPath','reverse','turns'])
    assert.equal(results[key],0,JSON.stringify(results))
})
test('Free travel leaves the car facing the selected aisle at every destination',()=>{
  const result=travelCases(world)
  assert.equal(result.total,rows.length)
  assert.equal(result.failures,0,JSON.stringify(result))
})
