import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,stream,fixtures,walkers} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const site=w.sites.lesnayaParking69
await walkers()

test('При полной стоянке фургоны разъезжаются на проездах у домов 18 и 23',t=>{
  let probes=0
  for(const id of [76013,76029,76030,76031,76033,76036]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
      const p=laneAt(s,Math.min(s.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,n])
      probes++
    }
  }
  assert.ok(probes>6000)
  t.diagnostic(JSON.stringify({probes}))
})
test('Каждое место на асфальте, доступно для манёвра в обе стороны и не перекрывает крыльцо',t=>{
  assert.equal(site.count,25)
  let slot=site.first,checks=0,steps=0,routes=0
  for(const row of site.groups)for(let j=0;j<row.n;j++,slot++){
    const c=cars[slot],hit=aisleAt(w,c),near=cars.filter(q=>q!==c&&dist(c,q)<19)
    stream(c)
    assert.equal(hit?.s.id,row.id)
    for(const x of [-.97,.97])for(const z of [-1.6,1.6]){
      const px=c.x+x*Math.cos(c.yaw)+z*Math.sin(c.yaw)
      const pz=c.z+x*Math.sin(c.yaw)-z*Math.cos(c.yaw)
      assert.equal(w.courtSurface(px,pz),'tar',[slot,x,z])
    }
    for(const dir of [-1,1]){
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
  assert.equal(slot,site.first+site.count)
  assert.equal(routes,50)
  assert.ok(checks>5150&&steps>=78)
  t.diagnostic(JSON.stringify({checks,steps,routes}))
})
