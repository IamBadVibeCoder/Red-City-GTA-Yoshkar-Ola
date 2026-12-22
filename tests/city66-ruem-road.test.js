import {forestTile} from '../src/geo/wood.js'
import plants from '../src/geo/ruem-gardens66.json' with {type:'json'}
import assert from 'node:assert/strict'
import test from 'node:test'
import {w,dist,stream,fixtures,walkers} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
const {lotClear,laneAt,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const park=w.sites.ruemGround66
await walkers()

test('На Победы и Кооперативной фургоны разъезжаются и при полностью занятом кармане',()=>{
  const s=w.segments
  assert.equal(park.first,10453)
  const gravel=park.pads.find(p=>p.material==='grit')
  assert.equal(gravel.p.length,8)
  for(const id of [17789,17794,70821,71118,71119]){
    const link=s[id],near=cars.filter(c=>dist(c,link.a)<link.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(link.len/.13);n++){
      const p=laneAt(link,Math.min(link.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,n])
    }
  }
})

test('Из каждого места у Сернура можно сдать назад и выехать в обе стороны',t=>{
  let slot=park.first,checks=0,steps=0,routes=0
  assert.equal(park.count,5)
  for(const row of park.groups)for(let j=0;j<row.n;j++,slot++){
    const c=cars[slot],hit=aisleAt(w,c)
    assert.equal(hit?.s.id,row.id)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19)
    stream(c)
    for(const dir of c.parallel?[Math.sign(row.d)]:[-1,1]){
      const route=parkingPath(c,hit,dir)
      assert.ok(route,[slot,dir])
      const n=Math.ceil(route.length/.11)
      for(let k=0;k<=n;k++){
        const p=samplePath(route.path,k/n*route.length)
        assert.ok(lotClear(life,c,p,near),[slot,dir,k])
        checks++
      }
      routes++
    }
    for(const d of w.near(c.x,c.z,15,'doors')){
      const path=approachPath(w,d)?.path
      assert.ok(path?.length,d.id)
      for(const p of path){
        assert.ok(!insideCar(p,c,.394),[d.id,slot])
        steps++
      }
    }
  }
  assert.equal(slot,park.first+park.count)
  assert.equal(routes,10)
  assert.ok(checks>840&&steps>11)
  t.diagnostic(JSON.stringify({checks,steps,routes}))
})

test('У детсада свободный проход по оси парадного входа. Пролёты ограды разрушаемы и совпадают с физическими секциями',()=>{
  const {fence}=w.sites.ruem66
  assert.ok(fence.length>22)
  for(const panel of fence){
    stream(panel)
    const f=fixtures.at(panel.x,panel.z,.061)
    assert.equal(f?.kind,'fence',[panel.x,panel.z])
    assert.equal(f.schoolFence,true)
    assert.equal(f.width,panel.width)
    assert.ok(f.width<=2.45)
  }
  const school=w.doors[9327]
  for(let d=0;d<32;d+=.1){
    const p={x:school.x+school.nx*d,z:school.z+school.nz*d}
    stream(p)
    assert.ok(!fixtures.at(p.x,p.z,.48),d)
    if(d>.63)assert.ok(!w.blocked(p.x,p.z,.404),d)
  }
})

test('Высаженные деревья и низкие кусты не закрывают подходы к магазинам и детсадам',()=>{
  for(const [id,x,z,h]of plants.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(p=>p.x===x&&p.z===z&&p.site==='planted'),[id,x,z])
    assert.equal(w.courtSurface(x,z,.64),null,[id,x,z])
    stream({x,z})
    if(h>0)assert.ok(!fixtures.at(x,z,.67),[id,x,z])
  }
})
