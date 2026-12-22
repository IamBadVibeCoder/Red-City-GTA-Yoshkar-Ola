import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { World, along, inside, contains, dist } from '../src/geo/index.js'

const data = JSON.parse(readFileSync(new URL('../public/data/world.json', import.meta.url)))
const w = new World(data)
const start = { x: 1064, z: -302 }

test('One imported OSM snapshot supports independent world instances',()=>{
  const next=new World(data,{recreation:false})
  assert.notEqual(w.buildings,next.buildings)
  assert.notEqual(w.doors[1427].b,next.doors[1427].b)
  assert.notEqual(w.doors[1427].tenants[0],next.doors[1427].tenants[0])
  assert.deepEqual(next.coverage,w.coverage)
  assert.equal(next.pois.length,w.pois.length)
  assert.equal(next.doors.length,w.doors.length)
  assert.equal(next.outlets.length,w.outlets.length)
  assert.equal(next.doors[1427].b,next.buildings[next.doors[1427].b.id])
  assert.equal(next.doors.filter(d=>d.tenants.includes(undefined)).length,0)
  assert.equal(typeof data.buildings[11984].doors[0].tenants[0],'number')
  assert.equal(data.buildings.find(o=>o.addr==='бульвар Ураева, 4').spans.length,3)
})

function area(p) {
  let total = 0
  for (let i=0, j=p.length-2; i<p.length; j=i,i+=2) total += p[j]*p[i+1] - p[i]*p[j+1]
  return Math.abs(total / 2)
}

test('The measured playable area includes the full municipal boundary and satellite settlements', () => {
  assert.ok(area(w.bounds) > 300e6)
  assert.equal(area(w.bounds), w.areaKm2 * 1e6)
  assert.ok(Math.abs(area(w.cityBoundary) / 1e6 - w.cityAreaKm2) < 0.1)
  for (let i=0;i<w.cityBoundary.length;i+=2)
    assert.ok(inside(w.cityBoundary[i],w.cityBoundary[i+1],w.bounds))
  for (const name of ['Йошкар-Ола','Медведево','Руэм','Семёновка','Куяр','Краснооктябрьский','Нолька']) {
    assert.ok(w.places.some(p => p.name === name),name)
  }
  assert.ok(w.buildings.filter(b => b.addr).length > 15000)
  assert.ok(w.housing.matches > 1750)
  assert.equal(w.location(start.x,start.z).street,'Патриаршая площадь')
})

test('Polygons keep islands, closed courtyards, sections and landmark towers', () => {
  const shape = {p:[-5,-5,5,-5,5,5,-5,5],holes:[[-2,-2,2,-2,2,2,-2,2]]}
  assert.equal(contains(0,0,shape),false)
  assert.equal(contains(3,3,shape),true)
  const mini = new World({bounds:w.bounds,roads:[],buildings:[shape],areas:[]})
  assert.equal(mini.blocked(0,0,1.9),false)
  assert.equal(mini.blocked(0,0,2.1),true)
  assert.equal(mini.blocked(NaN,0),true)
  assert.ok(w.buildings.filter(b => b.holes?.length).length>10)
  assert.ok(w.areas.filter(a => a.type==='water' && a.holes?.length).length>=5)
  assert.ok(w.buildings.some(b => b.addr === 'Царьградский проспект, 35' && b.parts?.length>=35))
  assert.ok(w.buildings.some(b => b.addr === 'Царьградский проспект, 37' && b.parts?.length>=12))
  assert.ok(w.buildings.some(b => b.spans?.length))
  for (const b of [...w.buildings,...w.areas]) {
    assert.ok(b.p.length>=6 && b.p.length%2===0 && b.p.every(Number.isFinite))
    assert.ok(area(b.p) > 0)
    if (b.h) assert.ok(b.h>0 && b.levels>0)
  }
})

test('Every registered tenant has an exterior door with free space and outward normal', () => {
  const tenants = new Set()
  assert.ok(w.doors.length>2400)
  for (const d of w.doors) {
    assert.ok(Math.abs(Math.hypot(d.nx,d.nz)-1) < 1e-5)
    assert.equal(w.blocked(d.x+2*d.nx,d.z+2*d.nz,.5),false, d.b.addr)
    assert.ok(d.b.doors.includes(d))
    if (d.extra) {
      assert.ok(d.theme && d.label && !d.tenants.length)
      assert.equal(w.blocked(d.x,d.z,.45),false)
      continue
    }
    assert.ok(d.tenants.length)
    for (const t of d.tenants) {
      assert.equal(t.building,d.b.id)
      assert.ok(t.name && t.type)
      if(d.alternate!==undefined){
        const main=w.doors[d.alternate]
        assert.ok(main.id<d.id&&main.b===d.b)
        assert.ok(main.tenants.includes(t)&&tenants.has(t))
      }else{
        assert.ok(!tenants.has(t))
        tenants.add(t)
      }
    }
  }
  assert.equal(tenants.size,w.coverage.named)
  assert.equal(w.coverage.unmatched,0)
  assert.ok(w.doors.some(d => d.tenants.length>10))
  assert.ok(w.buildings.some(b => b.porches.some(p=>p.ref)))
})

test('Every drivable centreline is clear of buildings and water, sampling every two metres', () => {
  const {left,right,top,bottom}=w.extent
  let count=0
  for (const s of w.segments) {
    if (!s.r.drive) continue
    for (let t=0;t<s.len;t+=2) {
      const {x,z}=along(s,t)
      if (Math.min(x-left,right-x,z-top,bottom-z)<=1) continue
      if (w.blocked(x,z,.94)) assert.fail('Road '+s.id+' blocked at '+x+','+z)
      count++
    }
  }
  assert.ok(count > 1_500_000)
  assert.equal(w.wet(1040,-234),true)
  assert.equal(w.wet(955,-524),false)
  for (const s of w.segments) {
    if (!s.r.bridge || !s.r.name) continue
    const {x,z}=along(s,s.len/2)
    assert.equal(w.blocked(x,z),false,s.r.name)
  }
})

test('GPS connects the square to each settlement along the road network', () => {
  for (const p of w.places) {
    const route = w.path(start,p)
    assert.ok(route.length>3,p.name)
    assert.equal(dist(route[0],start),0)
    assert.equal(dist(route.at(-1),p),0)
    assert.ok(route.every(q=>inside(q.x,q.z,w.bounds)),p.name)
  }
})

test('One-way edges cannot be followed against traffic even with both ends on the same road', () => {
  const loop = new World({bounds:w.bounds,buildings:[],areas:[],roads:[
    {type:'primary',width:7,oneway:true,p:[0,0,100,0,100,80,0,80,0,0]}
  ]})
  const a={x:22,z:0}, b={x:78,z:0}
  assert.equal(loop.path(a,b).length,2)
  assert.deepEqual(loop.path(b,a),[b,{x:100,z:0},{x:100,z:80},{x:0,z:80},{x:0,z:0},a])
  const s = loop.nearest(25,-3)
  assert.equal(s.t,25)
  assert.deepEqual(along(s.s,s.t,2),{x:25,z:2})
})

test('Additional grocery counters share the correct local shopfront, including Semenovka and Uraevsky',()=>{
  assert.equal(w.outlets.filter(t=>t.source==='akashevo').length,7)
  assert.equal(w.outlets.filter(t=>t.source==='semol').length,14)
  assert.equal(w.outlets.filter(t=>t.source==='mknigi').length,3)
  const addresses=new Set()
  for(const shop of w.outlets){
    const b=w.buildings[shop.building]
    assert.equal(b.addr,shop.addr)
    assert.equal(shop.name,shop.type==='butcher'?'Акашево':shop.type==='books'?'Мир книги':'Семол')
    assert.ok(shop.estimated)
    addresses.add(shop.addr+shop.name)
    assert.equal(b.doors.filter(d=>d.tenants.includes(shop)).length,1)
    assert.ok(w.near(shop.x,shop.z,8,'pois').includes(shop))
    if(shop.addr==='бульвар Ураева, 14')assert.ok(b.doors.some(d=>d.tenants.some(t=>t.name==='Ураевский')))
    if(shop.addr==='Молодёжная улица, 3А')assert.ok(shop.x>4900)
  }
  assert.equal(addresses.size,w.outlets.length)
})
