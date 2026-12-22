import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {District,building} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data),b=world.buildings[23209],neighbour=world.buildings[8943]
const depth=(b,x,z)=>{
  const east=edge(b.p,0)
  return (x-east.x)*east.nx+(z-east.z)*east.nz
}

function glazing(b,near){
  const g=new District(world)
  building(g,b,near)
  const {pos,tex}=g.batches.get('district')
  const rows=[]
  for(let i=0,k=0;i<pos.length;i+=12,k+=8){
    const d=depth(b,pos[i],pos[i+2])
    if(d<=0||tex[k]<2)continue
    const width=Math.hypot(pos[i]-pos[i+3],pos[i+2]-pos[i+5])
    assert.ok(d<.48)
    rows.push({floor:Math.floor(pos[i+1]/3),wide:width>3,seed:Math.floor(tex[k]),x:pos[i],z:pos[i+2]})
  }
  return rows
}

test('Дом к югу от Победы, 11 имеет одинаковые парные лоджии и ночные окна в обеих моделях',()=>{
  assert.equal(neighbour.addr,'улица Шумелёва, 17')
  const rows=glazing(neighbour,true)
  assert.deepEqual(rows,glazing(neighbour,false))
  assert.equal(rows.length,120)
  for(let floor=0;floor<5;floor++){
    const strip=rows.filter(q=>q.floor===floor)
    assert.equal(strip.map(q=>q.wide?'Л':'о').join(''),'ЛооЛ'.repeat(6))
  }
})

test('Победы, 11 сохранил стеклянную галерею над магазинами и все проходы со двора',()=>{
  assert.equal(b.addr,'улица Победы, 11')
  const upper=glazing(b,true)
  assert.deepEqual(upper,glazing(b,false))
  assert.equal(upper.length,96)
  assert.ok(upper.every(q=>q.wide))
  assert.deepEqual(b.doors.filter(d=>d.extra).map(d=>d.id),[6734,6735,6736,6737,world.sites.pobedy67.first])
  assert.deepEqual(b.doors.filter(d=>!d.extra).map(d=>d.tenants[0].name),['Ozon','Булко'])
  trackWood(world,b)
  for(const d of b.doors){
    assert.ok(d.extra?depth(b,d.x,d.z)<-13:Math.abs(depth(b,d.x,d.z))<.001)
    const {path}=approachPath(world,d)
    assert.ok(path.length>1&&path.every((p,i)=>!i||clearPath(world,path[i-1],p,.369)))
  }
})
