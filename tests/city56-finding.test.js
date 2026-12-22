import test from 'node:test'
import assert from 'node:assert/strict'
import {w} from '../tools/city41/access-core.mjs'
import {addressDoors} from '../src/geo/choose-entry.js'
import {businessPins} from '../src/geo/business-map.js'
import {directory,search,targetFor,doorOccupant} from '../src/geo/places.js'
import {radarView} from '../src/geo/radar.js'
import {filters,nearby} from '../src/geo/outings.js'

const entries=directory(w),p={x:243,z:-1470}
const find=query=>search(entries,query,p)
test('Детские больницы ищутся по названию, фамилии, адресу и сокращению',()=>{
  for(const [id,names] of [
    [2244,['ДГБ','ЙОДГБ','Детская городская больница','Детская больница','городская детская больница','больница Соколовой','детская на Волкова','соматический стационар']],
    [673,['ДРКБ','детская республиканская клиническая больница','республиканская детская больница']],
    [382,['ДП1','детская поликлиника 1']],
    [1834,['ДП 5','детская поликлиника 5']]
  ])for(const name of names){
    const row=find(name)[0]
    assert.equal(row.door?.id,id,name)
    assert.equal(row.point,w.doors[id])
  }
  assert.equal(find('остановка детская городская больница')[0].type,'stop')
  assert.equal(find('Волкова 104')[0].type,'building')
})
test('Маршруты к обоим входам на Волкова ведут в свободные точки перед дверью',()=>{
  const ends=addressDoors(w,w.doors[2244].b)
  for(const [id,part] of [[2244,'Со двора'],[9120,'Со стороны улицы Волкова']]){
    const e=ends.find(e=>e.door.id===id)
    assert.equal(e.detail,part)
    const q=targetFor(w,e,p)
    assert.ok(!w.blocked(q.x,q.z,.37))
    assert.ok(Math.hypot(q.x-e.door.x,q.z-e.door.z)<3.15)
    assert.ok(Number.isFinite(q.yaw))
  }
})
test('Оба дома быта имеют приоритет перед остановкой, при поиске остановки можно выбрать обе стороны',()=>{
  assert.deepEqual(find('дом быта').slice(0,2).map(e=>e.door.id),[2216,9113])
  assert.equal(find('Дом быта Смена')[0].door.id,9113)
  assert.ok(find('остановка дом быта').filter(q=>q.type==='stop').length>=2)
  assert.equal(doorOccupant(w.doors[2216]).name,'Дом Быта')
  assert.equal(w.doors[2216].tenants[0].name,'Дом.ru')
})
test('Фильтры и мини-карта отмечают здания, даже когда у входа несколько организаций',()=>{
  for(const [id,label,kind] of [[2244,'Больницы','hospital'],[2216,'ТЦ','department_store'],[9113,'ТЦ','mall']]){
    const d=w.doors[id],choice=filters.findIndex(q=>q[0]===label)
    assert.ok(choice>0)
    assert.ok(nearby(w,entries,choice,d).some(q=>q.door===d))
    for(const n of [116,150,194]){
      const v=radarView(null,{player:d},n)
      assert.ok(businessPins(w,v,true).some(q=>q.entry.door===d&&q.entry.type===kind))
      assert.ok(businessPins(w,v,false,filters[choice]).some(q=>q.entry.door===d&&q.entry.type===kind))
    }
  }
})
