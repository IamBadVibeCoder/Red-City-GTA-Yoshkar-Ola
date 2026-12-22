import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {District,building} from '../src/render/buildings.js'
import {climbGeometry,roofAt} from '../src/geo/climb-geometry.js'
import {Fixtures} from '../src/destruction.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data),g={world}
const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' vs '+b)
function rendered(s,x,z){
  const scene=new District(world)
  building(scene,s.building,true)
  for(const batch of scene.batches.values()){
    const {idx,pos}=batch
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
      if([a,b,c].some(j=>Math.abs(pos[j+1]-s.top)>.0005))continue
      const side=(u,v)=>(pos[v]-pos[u])*(z-pos[u+2])-(pos[v+2]-pos[u+2])*(x-pos[u])
      const signs=[side(a,b),side(b,c),side(c,a)]
      if(signs.every(t=>t>=0)||signs.every(t=>t<=0))return true
    }
  }
  return false
}
test('Проверка опоры по геометрии гаража и соседних крыш, включая Руэм',()=>{
  for(const [x,z,id,h] of [[-7956.41081,197.03335,10422,2.908],[-992.343,566.743,7805,2.508],
    [-2475.68233,1023.20688,22112,3.708],[-457.79563,-917.74911,889,3.712]]){
    const deck=climbGeometry(g,x,z,1.04).find(s=>s.id==='roof_'+id)
    close(deck.top,h)
    const e=deck.edge(x,z)
    close(e.nx*e.d,x-e.x)
    close(e.nz*e.d,z-e.z)
    assert.ok(!deck.contains(x,z,e.d-.01))
    assert.ok(deck.contains(x,z,e.d+.01))
    const a=e.x-e.nx*.6,b=e.z-e.nz*.6
    assert.ok(deck.contains(a,b,-.32))
    assert.ok(!deck.contains(a,b,-.68))
    assert.equal(roofAt(g,a,b),deck)
    assert.ok(rendered(deck,a,b))
  }
  assert.equal(roofAt(g,-2475.68233,1023.20688)?.id,'roof_12317')
  assert.equal(roofAt(g,-457.79563,-917.74911)?.id,'roof_7704')
})
test('Козырьки стандартных входов совпадают с верхней гранью, под ними можно пройти',()=>{
  for(const id of [2133,2491]){
    const d=world.doors[id],x=d.x+d.nx*.58,z=d.z+d.nz*.58
    const cap=roofAt(g,x,z)
    assert.equal(cap?.id,'awning_'+id)
    assert.equal(cap.canopy,d)
    assert.ok(rendered(cap,x,z))
    assert.equal(roofAt(g,x,z,0,2.39),null)
    assert.equal(roofAt(g,x,z,-.19,2.54),cap)
    const e=cap.edge(d.x+1.79*d.nx,d.z+1.79*d.nz)
    close(e.d,.7175)
    close(e.nx,d.nx)
    close(e.nz,d.nz)
  }
})
test('Нельзя встать на воздух над двором, на конёк, купол, навес АЗС или край набережной',()=>{
  const b=world.buildings[30751],p=b.holes[0]
  const x=p.filter((_,i)=>!(i%2)).reduce((a,c)=>a+c)*2/p.length
  const z=p.filter((_,i)=>i%2).reduce((a,c)=>a+c)*2/p.length
  const roof=climbGeometry(g,p[0],p[1],1).find(r=>r.building===b)
  assert.ok(roof&&!roof.contains(x,z))
  const e=roof.edge(x,z)
  assert.ok(roof.contains(e.x-e.nx*.03,e.z-e.nz*.03))
  assert.ok(!roof.contains(e.x+e.nx*.03,e.z+e.nz*.03))
  for(const id of [207,11974,1996]){
    const b=world.buildings[id]
    assert.ok(!climbGeometry(g,b.x,b.z,3).some(s=>s.building===b))
  }
  assert.equal(roofAt(g,1244.48,-21.74),null)
})
test('Секция забора, цепь и скамья перестают быть опорой после разрушения и перезагрузки',()=>{
  const fixtures=new Fixtures(world),game={world,fixtures}
  for(const [id,x,z] of [['fence_-1048_51',-104.51,4.4745],['picket_2017_-531',201.971,-53.73],
    ['bench_-353_-991',-35.99,-99.1],['chain_159_3205',15.661,321.105]]){
    fixtures.refresh({x,z})
    const get=()=>climbGeometry(game,x,z,1).find(s=>s.id===id)
    const s=get(),o=s.fixture
    assert.equal(s.kind,'fence')
    assert.ok(s.contains(o.x,o.z))
    assert.ok(!s.contains(x,z))
    const e=s.edge(x,z)
    close(e.nx,-o.sin)
    close(e.nz,o.cos)
    fixtures.damage(o,999,{x:1,z:0})
    assert.ok(!s.contains(o.x,o.z)&&!get())
    fixtures.restore(fixtures.snapshot())
    fixtures.refresh({x,z})
    assert.equal(get(),undefined)
  }
})
