import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {businessHours} from '../src/geo/opening-hours.js'
import {makeRoom} from '../src/indoors/index.js'
import {localMenu,stationMenu} from '../src/indoors/refreshment.js'
import {access} from './floor-access.js'
import data from '../public/data/world.json' with {type:'json'}

test('Рыжик. Компактный торцевой зал, отдельный вход, доступные отделы и касса',()=>{
  const w=new World(data),b=w.buildings[352],d=b.doors.find(d=>d.ryzhik54)
  const tenant=d.tenants.find(t=>t.ryzhik54),r=makeRoom(d,tenant)
  try{
    assert.equal(tenant.name,'Рыжик')
    assert.equal(tenant.addr,'улица Зои Космодемьянской, 128')
    assert.equal(businessHours(tenant).rule,'07:30-21:30')
    assert.equal(r.profile.code,'ryzhik54')
    assert.equal(r.shop.category,'grocery')
    assert.ok(r.width<10&&r.depth<10&&r.width*r.depth<r.footprint)
    const connected=access(r)
    assert.ok(connected(r.counter)&&connected(r.exit))
    const g={door:d,room:r,tenant},seen=new Set()
    for(const o of r.objects){
      assert.ok(connected(o)&&!r.blocked(o.x,o.z,.38),o.prompt)
      for(const item of stationMenu(g,o))seen.add(item.id)
    }
    assert.ok(seen.size>=30)
    assert.ok(localMenu(g).every(item=>seen.has(item.id)))
  }finally{r.dispose()}
})
