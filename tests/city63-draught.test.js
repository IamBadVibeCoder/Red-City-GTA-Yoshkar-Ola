import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {retailDrinks} from '../src/indoors/bottles62.js'
import {makeRoom} from '../src/indoors/index.js'
import {localMenu} from '../src/indoors/refreshment.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

test('Три сети разливных магазинов. Доступны прилавок, оба отдела, проход персонала и выход',t=>{
  const w=new World(data),byType={oak:0,hop:0,med:0}
  const reference=new Set([98,9239,9252,9253,9254,1996,9246,9248])
  const cart=[]
  for(const d of w.doors)for(const tenant of d.tenants){
    const type={'пивпункт':'hop','пивоман':'oak','медведевское':'med'}[tenant.name?.toLowerCase()]
    if(!type||!retailDrinks(tenant))continue
    byType[type]++
    const room=makeRoom(d,tenant)
    try{
      const p=room.profile
      assert.equal(p.fit63,type,d.id)
      if(reference.delete(d.id))assert.equal(p.evidence,'hall',d.id)
      if(p.snackCart){
        cart.push(d.id)
        assert.ok(room.blocked(-1.624,.653,.38))
        assert.ok(!room.blocked(0,.653,.38))
      }
      const floor=access(room)
      assert.equal(room.objects.length,2)
      for(const pt of [room.start,room.exit,room.counter,room.clerk,...room.objects])assert.ok(floor(pt),d.id)
      for(const m of room.scene.children)if(m.geometry)checkBounds(m,room,tenant.name+' '+d.id)
      const sections=room.objects.flatMap(o=>o.sections)
      const goods=localMenu({room,tenant})
      assert.ok(goods.length>10)
      for(const item of goods)assert.ok(sections.includes(item.section),d.id+' '+item.title)
      assert.ok(goods.some(item=>item.section==='Разливное пиво'))
      assert.ok(goods.some(item=>item.section==='Пиво безалкогольное'))
    }finally{room.dispose()}
  }
  assert.deepEqual(cart,[1996])
  assert.equal(reference.size,0)
  assert.ok(byType.med>=18&&byType.hop>=9&&byType.oak>=6)
  t.diagnostic(JSON.stringify(byType))
})
