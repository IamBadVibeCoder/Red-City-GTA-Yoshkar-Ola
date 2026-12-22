import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
function checkRoom(r){
  const reach=access(r)
  for(const p of [r.start,r.exit,r.counter,r.clerk,...(r.objects||[])]){
    assert.ok(!r.blocked(p.x,p.z,.351)&&reach(p),[r.scene.name,p.x,p.z].join(' '))
  }
  r.scene.traverse(mesh=>{if(mesh.geometry)checkBounds(mesh,r,r.scene.name)})
}
test('Два пункта выдачи на Медицинской, 9. Разные стойки за одной дверью',()=>{
  const d=w.doors[617]
  for(const t of d.tenants){
    const r=makeRoom(d,t)
    try{
      checkRoom(r)
      assert.equal(r.shop.action,'Забрать заказ')
      assert.equal(r.profile.code==='ozmed68',t.name==='Ozon')
      if(t.name==='Ozon'){
        assert.equal(r.profile.evidence,'hall')
        assert.equal(r.profile.brand,'ozon')
        assert.ok(r.blocked(0,r.counter.z-1.03,.12))
        assert.ok(r.blocked(1.386,r.counter.z-.835,.11))
        for(const z of [.4975,1.6065])assert.ok(r.blocked(-2.01,z,.12))
        assert.ok(r.blocked(2.27,r.depth*.5-1.621,.09))
        assert.ok(!r.blocked(1.395,1.654,.361))
      }else assert.equal(r.profile.brand,'local')
    }finally{r.dispose()}
  }
})
test('«Фасоль» на углу. Прилавок и обе стороны рядов доступны для выбора продуктов',()=>{
  const d=w.doors[9340]
  const r=makeRoom(d,d.tenants[0])
  try{
    checkRoom(r)
    assert.ok(r.profile.medical9)
    assert.equal(r.profile.evidence,'part')
    assert.ok(r.width<14.5&&r.depth<13.2)
    assert.equal(r.shop.category,'grocery')
    assert.ok(r.objects.length>=8)
    for(const o of r.objects)assert.match(o.prompt,/Выбрать/)
  }finally{r.dispose()}
})
