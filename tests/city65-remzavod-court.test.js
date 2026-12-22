import assert from 'node:assert/strict'
import test from 'node:test'
import {w,dist,stream,fixtures,walkers} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {forestTile} from '../src/geo/wood.js'
import plants from '../src/geo/remzavod-gardens65.json' with {type:'json'}
import courts from '../src/geo/remzavod-rails65.json' with {type:'json'}

const {lotClear,laneAt,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const park=w.sites.remLots65
await walkers()

test('Связность проезда у торца Либкнехта, 80А и въезды в обе стоянки при полной загрузке',()=>{
  const s=w.segments
  assert.equal(park.first,10446)
  for(const id of [91286,91287,91288,91289,9550,9551,9552,5032,79782,44896]){
    const link=s[id],near=cars.filter(c=>dist(c,link.a)<link.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(link.len/.13);n++){
      const p=laneAt(link,Math.min(link.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,n])
    }
  }
})

test('Оба выезда из всех семи мест у Пятёрочки и Ozon проходимы для фургона',t=>{
  let slot=park.first,checks=0,steps=0,routes=0
  assert.equal(park.count,7)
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
  assert.equal(routes,14)
  assert.ok(checks>1200&&steps>155)
  t.diagnostic(JSON.stringify({checks,steps,routes}))
})

test('Стволы и кусты не попадают в асфальт. Низкая голубая ограда у Либкнехта, 76А совпадает с физическими секциями',()=>{
  assert.equal(courts.rails.length,21)
  for(const [x,z,u,v]of courts.rails){
    const at={x:(x+u)/2,z:(z+v)/2}
    stream(at)
    const fence=fixtures.at(at.x,at.z,.05)
    assert.equal(fence?.kind,'edging')
    assert.ok(fence.pipeEdge)
    assert.ok(Math.abs(fence.width-Math.hypot(u-x,v-z))<.001)
  }
  for(const [id,x,z,h]of plants.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(p=>p.x===x&&p.z===z&&p.site==='planted'),[id,x,z])
    assert.equal(w.courtSurface(x,z,.64),null,[id,x,z])
    stream({x,z})
    if(h>0)assert.ok(!fixtures.at(x,z,.67),[id,x,z])
  }
})
