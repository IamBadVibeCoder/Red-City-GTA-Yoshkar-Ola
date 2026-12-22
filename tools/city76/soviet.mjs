import {inspect} from '../city41/local-browser.mjs'
import {inspectEntrances} from '../city77/inspect-entrances.mjs'
import assert from 'node:assert/strict'

await inspect('soviet76',async browser=>{
  const {p}=browser
  const doors=await p.evaluate(()=>window.rc.world.buildings[29685].doors.map(d=>[
    d.id,d.porch?.stairNo||0,d.tenants[0]?.name||'',d.tenants.length
  ]))
  assert.equal(doors.filter(q=>q[1]).length,6)
  assert.equal(doors.filter(q=>q[2]).length,3)
  await inspectEntrances(browser,doors)
})
