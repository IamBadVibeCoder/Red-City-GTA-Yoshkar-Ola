import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {hardwarePlan} from '../src/indoors/hardware-profile.js'
import archive from '../public/data/world.json' with {type:'json'}

const w=new World(archive)
const all=w.doors.flatMap(d=>d.tenants.filter(t=>venue(t).category==='hardware').map(t=>({t,d})))

function walk(r,a,b,radius=.388){
  const n=Math.max(1,Math.ceil(dist(a,b)/.088))
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,radius),r.door.id+' '+r.scene.name+' at '+x+', '+z)
  }
}

test('Адресные отделы окон и света привязаны к филиалу, другие адреса используют образцы по ассортименту',()=>{
  const offices=[[1320,'p11'],[423,'k34'],[858,'p5'],[7534,'fandeco']]
  for(const [id,code] of offices){
    const d=w.doors[id]
    const t=d.tenants.find(t=>venue(t).category==='hardware')
    assert.ok(t)
    const p=hardwarePlan(d,t)
    assert.equal(p.code,code)
    assert.equal(p.evidence,'part')
    assert.equal(hardwarePlan(d,{...t,addr:'Другой адрес'}).evidence,'analogue')
    if(id===7534)assert.ok(p.windowRise>=4)
  }
  for(const [id,level] of [[2317,'window'],[7535,'goods'],[2002,'chain'],[344,'chain'],[2281,'goods']]){
    const d=w.doors[id],t=d.tenants.find(t=>venue(t).category==='hardware')
    assert.equal(hardwarePlan(d,t).evidence,level)
  }
})
test('Отделка, окна, техника и хозтовары. К кассе и образцам можно подойти, смена цвета не пересоздаёт зал',t=>{
  const modes=new Set()
  let max=0
  for(const {t:tenant,d} of all){
    const r=makeRoom(d,tenant)
    try{
      const p=r.profile
      assert.equal(p.family,'hardware')
      assert.ok(['part','analogue','goods','chain','window'].includes(p.evidence))
      modes.add(p.mode)
      walk(r,r.exit,r.counter,.48)
      assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.344))
      const [o]=r.objects
      assert.ok(dist(r.start,o)>1.55&&dist(r.exit,o)>1.55&&dist(r.counter,o)>1.82,d.id+' '+tenant.name)
      // Turn just in front of shopping carts in the larger stores.
      const z=o.z+(['home','warehouse'].includes(p.mode)?.61:0)
      walk(r,{x:0,z},{x:o.x,z})
      walk(r,{x:o.x,z},o)
      const swatch=r.scene.getObjectByName('Сменный образец')
      assert.ok(swatch)
      const objects=r.scene.children.length
      const samples=new Set(),captions=new Set()
      const initial=swatch.material.color.getHex()
      for(let i=0;i<4;i++){
        const caption=o.read()
        assert.equal(o.caption,caption)
        samples.add(swatch.material.color.getHex())
        captions.add(caption)
      }
      assert.equal(samples.size,4)
      assert.equal(captions.size,4)
      assert.equal(initial,swatch.material.color.getHex())
      assert.equal(objects,r.scene.children.length)
      assert.equal(swatch,r.scene.getObjectByName('Сменный образец'))
      let total=0,batches=0
      for(const child of r.scene.children)if(child.isMesh){
        total+=(child.count||1)*(child.geometry.index?.count||child.geometry.attributes.position.count)/3
        assert.ok(child.geometry.attributes.position.array.every(Number.isFinite))
        if(child.isInstancedMesh){
          batches++
          assert.ok(child.instanceMatrix.array.every(Number.isFinite),d.id+' '+tenant.name)
        }
      }
      assert.ok(total<=65000&&batches<=6,d.id+' '+total+' '+batches)
      max=Math.max(max,total)
    }finally{r.dispose()}
  }
  assert.ok(modes.size>=19&&all.length>=130)
  t.diagnostic(all.length+' залов, '+modes.size+' видов, до '+max+' треугольников')
})

test('Отделы снастей определяются по типу магазина и сохраняют рыболовный ассортимент',async()=>{
  const {localGoods}=await import('../src/indoors/goods.js')
  const shops=all.filter(({t})=>t.type==='fishing')
  assert.ok(shops.length>=4)
  for(const {t,d}of shops){
    assert.equal(hardwarePlan(d,t).mode,'angling',d.id)
    assert.equal(venue(t).label,'Рыбалка')
    const stock=new Set(localGoods(t).map(p=>p.id))
    for(const id of ['float','line','spoon'])assert.ok(stock.has(id),t.name+' '+id)
  }
})
