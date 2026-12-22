import {inspect} from '../city41/local-browser.mjs'
import {inspectEntrances} from './inspect-entrances.mjs'
import assert from 'node:assert/strict'

await inspect('pushkina77',async browser=>{
  const doors=await browser.p.evaluate(()=>{
    const w=window.rc.world
    const list=[...w.buildings[13157].doors.filter(d=>d.porch),...w.sites.pushkina77.doors,...w.sites.lermontova77.doors]
    return list.map(d=>[d.id,d.porch?.stairNo||0,d.tenants[0]?.name||'',d.tenants.length])
  })
  assert.equal(doors.length,10)
  assert.deepEqual(doors.filter(q=>q[2]).map(q=>q[2]).sort(),
    ['Пятёрочка','Плёс','Зебра','Магнит','Гарибальди','Ozon','Надо'].sort())
  await inspectEntrances(browser,doors)
})
