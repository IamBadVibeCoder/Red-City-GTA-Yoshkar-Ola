import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {attached69,sharedWall} from '../src/geo/attached69.js'
import {roofAt} from '../src/geo/climb-geometry.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import data from '../public/data/world.json' with {type:'json'}
import rows from '../src/geo/attached69.json' with {type:'json'}
import zones from '../src/geo/workzones.json' with {type:'json'}

const world=new World(data)

test('Every inferred wing has a shared wall and stays off specialised plots',()=>{
  let wood=0
  assert.equal(rows.rows.length,70)
  assert.equal(new Set(rows.rows.map(a=>a[1])).size,68)
  const excluded=new Set(zones.rows.map(q=>q[0]))
  for(const [id,parent,i,j,span] of rows.rows){
    const a=world.buildings[id],b=world.buildings[parent]
    assert.ok(!excluded.has(id))
    assert.equal(a.attached69.parent,b.id)
    if(a.proletarskaya72){
      assert.equal(id,20027)
      assert.equal(a.addr,b.addr)
      assert.deepEqual(a.doors.map(d=>d.tenants[0].name),['Апрель','ФерМама'])
    }else if(a.prokhorova72){
      assert.equal(id,19667)
      assert.equal(a.addr,b.addr)
      assert.ok(a.doors.some(d=>d.tenants.some(t=>/Электрощит/i.test(t.name))))
    }else if(a.arcade71){
      assert.ok([19132,20026].includes(id)&&a.doors.length&&a.addr===b.addr)
    }else assert.ok(!a.doors.length&&!a.addr)
    const old=styleFor(a.arcade71||a.proletarskaya72||a.prokhorova72?{...a,doors:[],addr:undefined,arcade71:false,attached69:null,levels:1,h:3.7}:{...a,attached69:null})
    assert.ok(old.home)
    if(old.timber)wood++
    const e=edge(a.p,i),f=edge(b.p,j)
    assert.equal(+sharedWall(e,f).toFixed(2),span)
    assert.equal(sharedWall(e,e),0)
    assert.equal(sharedWall(e,{...f,x:f.x+f.nx*.26,z:f.z+f.nz*.26}),0)
    const profile=styleFor(a)
    assert.ok(!profile.home&&!profile.timber&&!profile.peak)
  }
  assert.equal(wood,29)
})

test('Flat deck is consistent with the climbing surface. Both detail settings render finite meshes',()=>{
  const a=world.buildings[21320],roof=roofAt({world},a.x,a.z)
  assert.equal(roof?.top,a.h+.012)
  for(const [id] of rows.rows)for(const detail of [false,true]){
    const g=new District(world)
    building(g,world.buildings[id],detail)
    assert.ok(g.batches.get('district')?.pos.length,'wall '+id)
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),'mesh '+id)
  }
})

test('Address, tenants, explicit roof or edited outline override inference',()=>{
  const b=world.buildings[2203],a=world.buildings[21320]
  for(const patch of [{addr:'Новый'},{doors:[{}]},{roofShape:'hipped'},{color:'#fff'},
    {p:a.p.map((v,i)=>v+(i%2?0:1))}]){
    const c={...a,attached69:null,...patch}
    attached69({sourceSha256:world.sourceSha256,buildings:{2203:b,21320:c}})
    assert.equal(c.attached69,null)
  }
})
