import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {outsideLens} from '../src/render/window.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive)
const tower=world.doors[7536]
function walk(r,...points){
  let a=points.shift()
  for(const b of points){
    const n=Math.max(1,Math.ceil(dist(a,b)/.05))
    for(let i=0;i<=n;i++){
      const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
      assert.ok(!r.blocked(x,z,.43),r.door.id+' at '+x+', '+z)
    }
    a=b
  }
}

test('Эшкинина, 2. Зал на 17-м этаже, доступ к выходу на запад, выдаче путеводителя и макету',()=>{
  const r=makeRoom(tower)
  try{
    assert.equal(r.profile.code,'sky17')
    assert.equal(r.shop.label,'Видовой зал')
    assert.equal(tower.tenants[0].level,17)
    assert.equal(r.shop.item,'Путеводитель')
    const [deck]=r.terraces,[guide]=r.objects
    assert.equal(r.terraces.length,1)
    assert.equal(deck.side,-1)
    assert.equal(new Set([guide.read(),guide.read(),guide.read()]).size,3)
    walk(r,r.exit,r.start,r.counter)
    walk(r,r.counter,{x:0,z:deck.z},deck,{x:deck.x+.37,z:deck.z},r.start)
    walk(r,r.counter,{x:0,z:guide.z},guide)
    const pause=r.visitors.find(n=>n.job==='skyline')
    assert.ok(pause&&pause.x<deck.x+.66&&dist(pause,deck)>1.43)
    const phases=new Set()
    for(let i=0;i<320;i++){
      r.update(.04,r.start)
      if(pause.task.weight>.65)phases.add(pause.task.kind)
    }
    for(const k of ['photo','check','listen'])assert.ok(phases.has(k))
  }finally{r.dispose()}
})
test('Оба вида с 17-го этажа идут из-за стекла, за пределами геометрии, на запад и на юг',()=>{
  const r=makeRoom(tower)
  try{
    const west=outsideLens(r,0),south=outsideLens(r,1)
    assert.ok(west.dx<-.92&&south.dz>.92)
    assert.ok(Math.abs(west.dx*south.dx+west.dz*south.dz)<.00001)
    for(const {x,z,y,dx,dz} of [west,south]){
      assert.ok(Math.abs(y-54.26)<.00001)
      assert.ok(world.solid(x-dx*1.72,y,z-dz*1.72))
      for(let j=0;j<20;j++)assert.ok(!world.solid(x+dx*j,y,z+dz*j))
    }
  }finally{r.dispose()}
})
test('Ориентация обычной витрины, углового зала и павильона с боковым входом',()=>{
  const base={door:{x:1,z:2,nx:1,nz:0,stairs:{height:.31}},depth:8}
  const simple=outsideLens(base,0)
  assert.ok(simple.dx>0&&simple.dz===0&&Math.abs(simple.y-1.87)<.00001)
  const normal={...base,profile:{sideView:true}},side={...base,profile:{sideEntry:true}}
  assert.deepEqual(outsideLens(normal,1),simple)
  assert.deepEqual(outsideLens(side,0),simple)
  assert.ok(outsideLens(side,1).dz===1&&outsideLens(normal,0).dz===-1)
})
