import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,along,laneAt} from '../tools/city41/access-core.mjs'
import {vehicleWidth} from '../src/life/math.js'

// The garage rows use traffic.js's centre fallback. The generic parking
// offset is only for the wider aisles that actually support a row of bays.
const {canFit}=await import('../src/life/traffic.js')

test('Переулки Дружбы и обход Чавайна, 40 и 36. Прежние контакты и соседние отрезки',async()=>{
  await walkers()
  const restored=[27957,29482,41328,41651,41657,41658,85635,90186,
    20922,20923,20924,80083,80084,29478,29626,29906,29907,45350,
    75108,80427,80435,80436,80459,81920,81921,86061,91749]
  const van={variant:2}
  const seen=new Set()
  for(const id of restored){
    const road=w.segments[id]
    for(const node of [road.a,road.b])for(const s of node.links){
      if(seen.has(s))continue
      seen.add(s)
      const n=Math.ceil(s.len/.08)
      for(let j=0;j<=n;j++){
        const p=along(s,j/n*s.len)
        stream(p)
        if(!s.r.drive){
          assert.ok(open(p,w.floor(p.x,p.z)),[s.id,p.x,p.z])
          continue
        }
        for(const dir of [-1,0,1]){
          const q=along(s,j/n*s.len,dir?laneAt({world:w},s,dir):0)
          assert.ok(canFit(w,van,q,Math.atan2(s.dx,-s.dz)),[s.id,dir,q.x,q.z])
          assert.ok(!fixtures.at(q.x,q.z,vehicleWidth(van)*.51),[s.id,dir,q.x,q.z])
        }
      }
    }
  }
  assert.ok(seen.size>50)
})
