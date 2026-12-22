import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {forestTile} from '../src/geo/wood.js'
import {spruceRows} from '../src/geo/recreation.js'
import {habitat,bankDistance2} from '../src/render/vegetation.js'
import {vegetation} from '../src/render/planting.js'
import {crownGeometry} from '../src/render/grove.js'
import {Batch} from '../src/render/mesh.js'
import {meadowTile} from '../src/render/meadow.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
function plot(i,j){
  const tile=forestTile(w,i,j)
  const {crown,banks}=habitat(w,i*128+64,j*128+64,tile)
  return tile.plants.map(p=>({...p,...crown(p),d:bankDistance2(banks,p.x,p.z)}))
}

test('Смешанная Сосновая роща, пойма Кокшаги и кленовый бульвар различаются на карте',()=>{
  const grove=plot(14,8)
  const n=grove.filter(p=>p.model===4).length
  assert.ok(n>8&&n<grove.length*.4)
  assert.ok(grove.some(p=>p.model===0)&&grove.some(p=>p.model===3))
  const bank=plot(18,-11)
  const willows=bank.filter(p=>p.model===5)
  assert.ok(willows.length>1&&willows.every(p=>p.d<225))
  assert.ok(bank.every(p=>p.d>=225||p.model!==4))
  const boulevard=plot(-4,-4).filter(p=>p.street==='бульвар Победы')
  assert.ok(boulevard.length>4&&boulevard.filter(p=>p.model===1).length>boulevard.length*.6)
  assert.ok(plot(0,-2).some(p=>[0xff9175,0xf77a64,0xffb377].includes(p.tint)))
  for(const p of spruceRows){
    const row=plot(Math.floor(p.x/128),Math.floor(p.z/128))
    assert.ok(row.some(t=>t.x===p.x&&t.z===p.z&&t.model===3))
  }
})

test('Сосна с высоким штамбом и поникающая ива сохраняют число треугольников исходных сеток',()=>{
  for(const [id,source] of [[4,3],[5,2]]){
    const g=crownGeometry(id),base=crownGeometry(source)
    const {position,bend}=g.attributes
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
    assert.equal(g.index.count,base.index.count)
    const heights=[]
    for(let i=0;i<position.count;i++)if(bend.getX(i))heights.push(position.getY(i))
    assert.ok(Math.max(...heights)>9.7)
    assert.ok(id===4?Math.min(...heights)>3:Math.min(...heights)<1)
  }
})

test('Кроны при смене детализации остаются на тех же стволах с теми же габаритами коллизий',()=>{
  for(const [i,j] of [[0,-2],[14,8],[18,-11],[-4,-4]]){
    const {plants}=forestTile(w,i,j)
    const roots=plants.map(p=>[p.x,p.z,p.h,p.kind])
    let previous
    for(const [near,q] of [[false,0],[true,0],[true,2]]){
      const bins={}
      const g={world:w,canopy:[],use(id){return bins[id]??=new Batch()}}
      vegetation(g,i*128+64,j*128+64,(x,z)=>Math.floor(x/128)===i&&Math.floor(z/128)===j,near,q)
      const rows=g.canopy.filter(a=>a[3])
      assert.deepEqual(rows.map(a=>[a[0],a[1],a[3],a[8]]),roots)
      if(previous)assert.deepEqual(rows,previous)
      previous=rows
      for(const b of Object.values(bins)){
        assert.ok(b.pos.every(Number.isFinite))
        assert.ok(b.tex.every(v=>v>=0&&v<=1))
      }
    }
  }
})

test('Высокая осока у естественного берега проходит проверку профиля склона',()=>{
  const {banks}=habitat(w,2368,-1344,forestTile(w,18,-11))
  let reeds=0
  for(const {s} of banks.slice(0,20)){
    for(const row of meadowTile(w,Math.floor(s.x/12),Math.floor(s.z/12))){
      if(row.y>-.98)continue
      const info={}
      const y=w.riverBank(row.x,row.z,info)
      assert.equal(info.style,0)
      assert.ok(Math.abs(y-row.y-.068)<1e-5)
      if(row.id>=3&&row.h>.48)reeds++
    }
  }
  assert.ok(reeds>10)
})
