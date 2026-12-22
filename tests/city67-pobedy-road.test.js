import {playPad} from "../src/geo/courts42.js"
import {forestTile} from '../src/geo/wood.js'
import plants from '../src/geo/pobedy-gardens67.json' with {type:'json'}
import assert from 'node:assert/strict'
import test from 'node:test'
import {w,dist,stream,fixtures,walkers} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
const {lotClear,laneAt,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const park=w.sites.pobedyBays67
const les=w.sites.lesnayaBays67
await walkers()

test('За Победы, 11 фургоны разъезжаются и при полностью занятом кармане',()=>{
  const s=w.segments
  assert.equal(park.first,10458)
  for(const id of [60386,17799,17800,70821]){
    const link=s[id],near=cars.filter(c=>dist(c,link.a)<link.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(link.len/.13);n++){
      const p=laneAt(link,Math.min(link.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,n])
    }
  }
})

test('Из каждого места у стадиона можно сдать назад и выехать в обе стороны',t=>{
  let slot=park.first,checks=0,steps=0,routes=0
  assert.equal(park.count,16)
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
  assert.equal(routes,32)
  assert.ok(checks>2680&&steps>11)
  t.diagnostic(JSON.stringify({checks,steps,routes}))
})

test('У Лесной, 20 фургоны разъезжаются и при полностью занятом кармане',()=>{
  const s=w.segments
  assert.ok(les.first>=10474)
  for(const id of [76016,76029,56864,76035,76030,76033]){
    const link=s[id],near=cars.filter(c=>dist(c,link.a)<link.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(link.len/.13);n++){
      const p=laneAt(link,Math.min(link.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,n])
    }
  }
})

test('Из каждого места на Лесной можно сдать назад и выехать в обе стороны',t=>{
  let slot=les.first,checks=0,steps=0,routes=0
  assert.equal(les.count,18)
  for(const row of les.groups)for(let j=0;j<row.n;j++,slot++){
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
  assert.equal(slot,les.first+les.count)
  assert.equal(routes,36)
  assert.ok(checks>2680&&steps>11)
  t.diagnostic(JSON.stringify({checks,steps,routes}))
})


test('Высаженные деревья и низкие кусты не закрывают подходы к подъездам',()=>{
  for(const [id,x,z,h]of plants.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(p=>p.x===x&&p.z===z&&p.site==='planted'),[id,x,z])
    assert.equal(w.courtSurface(x,z,.64),null,[id,x,z])
    stream({x,z})
    if(h>0)assert.ok(!fixtures.at(x,z,.67),[id,x,z])
  }
})

test('На Лесной, 20 песок под четырьмя снарядами, колёса припаркованных машин на твёрдой поверхности',()=>{
  const units=w.sites.recreation.slice(649,653)
  assert.deepEqual(units.map(p=>p.kind),['swing','slide','tower','sand'])
  for(const p of units){
    assert.equal(p.area,-2)
    assert.equal(playPad(w,p.x,p.z)?.style,1)
    assert.equal(w.courtSurface(p.x,p.z,.24),null)
  }
  const newer=cars.slice(les.first,les.first+les.count)
  const older=cars.slice(0,les.first).filter(c=>{
    if(dist(w.buildings[29981],c)>75)return false
    return [76016,56864].includes(aisleAt(w,c)?.s.id)
  })
  assert.equal(newer.length,18)
  assert.equal(older.length,10)
  for(const c of [...older,...newer])assert.ok(!playPad(w,c.x,c.z,.93),[c.x,c.z])
})
