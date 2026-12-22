import greenery from '../src/geo/molodyozhnaya-gardens68.json' with {type:'json'}
import {forestTile} from '../src/geo/wood.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,stream,fixtures,walkers} from '../tools/city41/access-core.mjs'
import {gardenRoute} from '../src/life/neighbours.js'
import {styleFor} from '../src/render/district.js'
import {edge} from '../src/geo/blocks.js'
import {lotClear,laneAt} from '../src/life/parking-path.js'
import data from '../public/data/world.json' with {type:'json'}

const {first,houses,garages,walls,aprons}=w.sites.molodyozhnaya68
const road=w.segments[36993]
const frame=edge([road.a.x,road.a.z,road.b.x,road.b.z],0)
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
await walkers()

test('Руэм. Два самостоятельных дома и две гаражные секции на Молодёжной, 25',()=>{
  assert.equal(first,35058)
  assert.deepEqual([...houses.slice(0,2),...garages].map(b=>b.id),[first,first+1,first+2,first+3])
  const [a,b,pair]=houses
  assert.deepEqual([a.addr,b.addr],Array(2).fill('Молодёжная улица, 25'))
  assert.deepEqual(pair.p,data.buildings[23202].p)
  assert.equal(pair.addr,'Молодёжная улица, 29А')
  assert.equal(pair.otherAddress,'Молодёжная улица, 29')
  for(const b of [...houses,...garages]){
    assert.equal(b.doors.length,0)
    assert.equal(b.porches.length,0)
    assert.ok(w.layers.buildings.at(b.x,b.z).includes(b))
    assert.ok(w.blocked(b.x,b.z,.1))
    const house=b.type!=='garage'
    assert.equal(styleFor(b).home,house)
    assert.equal(b.levels,house?2:1)
    assert.equal(b.roofShape,house?'hipped':'gabled')
    assert.ok(house?b.h>6&&b.h<7:b.h>3&&b.h<3.6)
    for(let i=0;i<4;i++){
      const e=edge(b.p,i)
      for(let j=0;j<=16;j++){
        const p=e.point(e.length*j/16,.436)
        assert.ok(!w.blocked(p.x,p.z,.407),[b.id,i,j])
      }
    }
  }
  assert.equal(aprons.length,7)
  assert.ok(aprons.every(p=>p?.material==='stone'||p?.material==='grit'))
  for(const p of walls){
    assert.ok(!w.blocked(p.x,p.z,.38))
    assert.ok(p.width>1&&p.width<=2.45)
    stream(p)
    assert.equal(fixtures.at(p.x,p.z,.126)?.kind,'picket',[p.x,p.z])
  }
})

test('Обе калитки дома 29 и проходы между гаражами на Молодёжной, 25 проходимы до обочины',t=>{
  let probes=0
  const visit=(a,b)=>{
    const steps=Math.ceil(dist(a,b)/.067)
    for(let n=0;n<=steps;n++){
      const p={x:a.x+(b.x-a.x)*n/steps,z:a.z+(b.z-a.z)*n/steps}
      stream(p)
      assert.ok(!w.blocked(p.x,p.z,.49),[p.x,p.z])
      assert.ok(!fixtures.at(p.x,p.z,.49),[p.x,p.z])
      probes++
    }
  }
  for(const b of [...houses,w.buildings[23203],w.buildings[23204]]){
    const q=gardenRoute(w,b)
    assert.equal(q?.s.id,road.id)
    visit(q.door,q.gate)
    visit(q.gate,q.curb)
  }
  const front=edge(houses[2].p,1)
  for(const y of [4.51,10.51])visit(front.point(y,.629),front.point(y,18.271))
  assert.ok(probes>1060)
  t.diagnostic(JSON.stringify({probes}))
})

test('Фургон проходит Молодёжную в обе стороны мимо гаражей и заполненной стоянки у Лесной',t=>{
  let probes=0
  for(const id of [36993,76035,76033,56864]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.127);n++){
      const p=laneAt(s,Math.min(s.len,n*.127),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,n])
      probes++
    }
  }
  for(const [u,l]of [[77.14,10.43],[93.05,10.43],[97.1,10.43]]){
    for(let d=3.79;d<l-.41;d+=.114){
      const p=frame.point(u,-d)
      assert.equal(w.courtSurface(p.x,p.z,.11),'grit')
    }
  }
  t.diagnostic(JSON.stringify({probes}))
})

test('У дома 29 саженцы и ель посажены во дворе, к обеим калиткам ведёт свободный проход',()=>{
  for(const [id,x,z,h,kind]of greenery.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(p=>p.x===x&&p.z===z&&p.kind===kind&&p.site==='planted'),[id,x,z])
    assert.equal(w.courtSurface(x,z,.67),null)
    stream({x,z})
    if(h>0)assert.ok(!fixtures.at(x,z,.67))
  }
  assert.ok(!forestTile(w,-66,5).plants.some(p=>p.x>-8400&&p.x<-8383&&p.z>749&&p.z<752))
})

test('Кровли, гаражи и оба парных крыльца сохраняют размеры вблизи и издали',async()=>{
  const {District,building}=await import('../src/render/buildings.js')
  const heights=new Map()
  for(const detail of [false,true])for(const b of [...houses,...garages]){
    const g=new District(w)
    building(g,b,detail)
    for(const channel of ['venue','district']){
      const {idx,pos}=g.use(channel)
      if(channel==='district'){
        const rows=b.type==='garage'?1:2
        let cells=0
        for(let i=0;i<4;i++)cells+=Math.max(1,Math.round(edge(b.p,i).length/3.764))*rows
        assert.equal(idx.length,cells*6,[b.id,channel])
      }else assert.ok(idx.length>100,[b.id,channel])
      assert.ok(pos.every(Number.isFinite))
      assert.ok(idx.every(i=>i>=0&&i*3+2<pos.length))
    }
    const {pos}=g.use('venue')
    const extent=Math.max(...pos.filter((_,k)=>k%3===1))
    if(b.type!=='garage')assert.ok(extent>b.h+b.cottageRise)
    if(detail)assert.ok(Math.abs(extent-heights.get(b))<.61)
    else heights.set(b,extent)
  }
})
