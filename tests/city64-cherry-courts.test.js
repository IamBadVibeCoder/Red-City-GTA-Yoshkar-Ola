import assert from 'node:assert/strict'
import test from 'node:test'
import {w,dist,stream,fixtures,walkers} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {forestTile} from '../src/geo/wood.js'
import plants from '../src/geo/cherry-garden64.json' with {type:'json'}
import courts from '../src/geo/cherry-yard64.json' with {type:'json'}

const {lotClear,laneAt,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const park=w.sites.cherryBays
await walkers()

test('Чернякова, 7Б. Оба перекрёстка и обеспечивающие проезды остаются связными при занятой стоянке',()=>{
  const s=w.segments
  assert.equal(s[43916].a,s[46976].b)
  assert.equal(s[43916].a,s[46977].a)
  assert.equal(s[43916].b,s[43917].a)
  assert.equal(s[43916].b,s[37030].b)
  assert.equal(s[43916].b,s[37031].a)
  for(const id of [43916,43917,46976,46977,37030,37031]){
    const link=s[id],near=cars.filter(c=>dist(c,link.a)<link.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(link.len/.13);n++){
      const p=laneAt(link,Math.min(link.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,n])
    }
  }
})

test('Стоянки Чернякова и Яна Крастыня. У всех 126 мест есть выезд при занятых соседних местах',t=>{
  let slot=park.first,checks=0,steps=0,routes=0
  assert.equal(park.count,126)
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
  assert.equal(routes,218)
  assert.ok(checks>20000&&steps>2000)
  t.diagnostic(JSON.stringify({checks,steps,routes}))
})

test('Стволы и кусты не попадают в асфальт. Низкие штакетники совпадают с физическими секциями',()=>{
  assert.equal(courts.rails.length,17)
  for(const [x,z,u,v]of courts.rails){
    const at={x:(x+u)/2,z:(z+v)/2}
    stream(at)
    const fence=fixtures.at(at.x,at.z,.05)
    assert.equal(fence?.kind,'edging')
    assert.ok(fence.timberEdge)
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
