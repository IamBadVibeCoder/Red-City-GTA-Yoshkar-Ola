import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {HorizonBatch,horizonRoof} from '../src/render/horizon-roofs.js'
import {silhouette} from '../src/render/visibility.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
function area(p){
  let a=0
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)a+=p[j]*p[i+1]-p[i]*p[j+1]
  return Math.abs(a/2)
}
function check(g){
  const pos=g.getAttribute('position'),norm=g.getAttribute('normal'),uv=g.getAttribute('uv')
  assert.ok(Number.isFinite(g.boundingSphere?.center.x)&&Number.isFinite(g.boundingSphere?.radius))
  assert.ok(pos.count===uv.count&&pos.count===norm.count)
  assert.ok(pos.array.every(Number.isFinite)&&uv.array.every(Number.isFinite))
  assert.ok(g.index.array.every(k=>k>=0&&k<pos.count))
}
test('Дальний план · отражения получают границы даже до первого кадра у пустого берега',()=>{
  const sea=new HorizonBatch()
  sea.strip(0x515352,130,440,217,451,6,0)
  const out=sea.geometry()
  check(out)
  assert.ok(out.boundingSphere.radius>42)
  out.dispose()
})
test('Совмещённые кварталы сохраняют проёмы в кровле, свет в окнах и нейтральные UV крыши',()=>{
  const shapes=[
    {p:[-18,0,-18,8,-11,8,-11,0],h:1},
    {p:[-38,1,-38,12,-30,12,-30,9,-14,9,-14,1],h:2},
    {p:[-42,-15,-42,17,-20,17,-20,-15],holes:[[-40,-9,-24,-9,-24,14,-40,14]],h:3}
  ]
  const batch=new HorizonBatch()
  for(const s of shapes)horizonRoof(batch,s,s.h,0x87615b)
  const out=batch.geometry(),p=out.getAttribute('position'),uv=out.getAttribute('uv')
  check(out)
  const totals=[0,0,0,0]
  for(let i=0;i<out.index.count;i+=3){
    const triangle=[]
    for(let j=0;j<3;j++){
      const n=out.index.getX(i+j)
      assert.ok(uv.getX(n)>-.5)
      triangle.push(p.getX(n),p.getZ(n))
    }
    totals[p.getY(out.index.getX(i))]+=area(triangle)
  }
  for(const s of shapes)assert.equal(totals[s.h],area(s.p)-(s.holes?.reduce((v,p)=>v+area(p),0)||0))
  out.dispose()
})
test('Кровли по всей карте · корректные индексы и номера ячеек во всех пакетах',()=>{
  let count=0
  for(let i=0;i<w.buildings.length;i+=184){
    const batch=new HorizonBatch()
    for(const b of w.buildings.slice(i,i+184)){
      silhouette(batch,b)
      count++
    }
    const geometry=batch.geometry()
    check(geometry)
    geometry.dispose()
  }
  assert.ok(count>=data.buildings.length&&count===w.buildings.length)
})
