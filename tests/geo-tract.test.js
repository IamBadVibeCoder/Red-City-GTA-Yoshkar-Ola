import test from 'node:test'
import assert from 'node:assert/strict'
import {World,along} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {District,building} from '../src/render/buildings.js'
import {trackWood} from '../src/geo/wood.js'
import {Fixtures} from '../src/destruction.js'
import {Life} from '../src/life/index.js'
import {aisleAt,clearPath,parkingPath} from '../src/life/parking-path.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),f=new Fixtures(w)
const at={x:-2544,z:-789}
test('Western approach retains the local names, ref and the three linked service exits',()=>{
  const rows=directory(w)
  assert.ok(search(rows,'Козьмодемьянский тракт 127',at).some(r=>r.b===w.buildings[29874]))
  assert.ok(search(rows,'88К-002',at).some(r=>r.label==='улица Йывана Кырли'))
  assert.equal(w.roads[3961].name,'улица Йывана Кырли')
  assert.equal(w.roads[1105].name,'88К-002')
  assert.equal(w.roads[5706].name,'улица Чехова')
  const s=w.segments
  assert.equal(s[76363].b.id,s[19023].b.id)
  assert.equal(s[76362].a.id,s[76356].a.id)
  assert.equal(s[76361].b.id,s[59819].b.id)
  const pad=w.network.component[s[76362].a.id]
  assert.equal(w.network.main,pad)
  trackWood(w,at)
  f.refresh(at)
  for(const id of [76354,76355,76356,76357,76358,76359,76360,76361,76362,76363]){
    const q=s[id]
    for(const dir of [-1,1])for(let t=0;t<=q.len;t+=.25){
      const p=along(q,t,dir*q.r.width*.25)
      assert.ok(!w.blocked(p.x,p.z,1.08,0,true)&&!f.at(p.x,p.z,1.08),id+' @ '+t)
    }
  }
})
test('Every marked bay behind the stores has a safe pullout with neighbours occupied',()=>{
  const life=new Life(w,{fixture:(x,z,r)=>f.at(x,z,r)})
  life.player={hidden:true}
  const bays=w.near(at.x,at.z,60,'parking').filter(p=>p.x< -2517&&p.x> -2581&&p.z< -814&&p.z> -826)
  assert.equal(bays.length,16)
  for(const p of bays){
    const road=aisleAt(w,p),car={variant:0,...p}
    assert.ok([76355,76356].includes(road.s.id))
    f.refresh(p)
    life.cars=bays.filter(q=>q!==p).map(b=>({...b,variant:0}))
    assert.ok([1,-1].some(dir=>{
      const join=parkingPath(p,road,dir)
      return join&&clearPath(life,car,join.path)
    }))
  }
})
test('Westbound signs, door numbers, tenants, loaded geometry and approach clearances',()=>{
  for(const id of [29873,29874]){
    const b=w.buildings[id]
    for(const detail of [false,true]){
      const group=new District(w)
      building(group,b,detail)
      let n=0
      for(const batch of group.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite))
        assert.ok(batch.tex.every(Number.isFinite))
        n+=batch.idx.length/3
      }
      assert.ok(n<(detail?7500:2500),String(n))
      if(detail)for(const d of b.doors){
        assert.ok(!w.blocked(d.x+d.nx*2,d.z+d.nz*2,.53))
        for(const t of d.tenants)assert.ok(group.signs.some(s=>s[0]===t.name),t.name)
      }
    }
  }
})
