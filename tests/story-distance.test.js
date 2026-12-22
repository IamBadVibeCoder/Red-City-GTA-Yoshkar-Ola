import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Campaign } from '../src/story/index.js'
import { World,dist } from '../src/geo/index.js'

test('Route choices reach opposite sides of town and keep driving legs below 3 km', t => {
  const w = new World(JSON.parse(readFileSync(new URL('../public/data/world.json', import.meta.url))))
  const summary = new Map(), costs = new Map()
  function measure(from, to) {
    const key = (from.id ?? 'start') + '>' + to.id
    if (costs.has(key)) return costs.get(key)
    const points = w.path(from,to)
    assert.ok(points.length > 1, key)
    const length = points.slice(1).reduce((s,p,i) => s+dist(p,points[i]),0)
    costs.set(key, length)
    return length
  }
  let longest=0, min=Infinity, max=0
  // Other choices change opposition and dialogue only.
  for(let mask=0;mask<8;mask++) {
    const c = new Campaign(), choices={ fare:mask&1, shift:(mask>>1)&1, truth:(mask>>2)&1 }
    let previous=c.start, total=0
    const visits=[]
    const byChapter = Array(c.total).fill(0)
    while(!c.done) {
      if(c.dialogue) {
        c.next(c.dialogue.options ? choices[c.dialogue.choice] ?? 0 : undefined)
        continue
      }
      const g = c.goal
      visits.push(g)
      c.complete()
      const gap = dist(previous,g)
      if(g.kind==='escape' || g.kind==='photo' && gap<g.radius) continue
      const length = gap<150 ? gap : measure(previous,g)
      assert.ok(length<3000, g.id+' is '+Math.round(length)+' m from '+previous.id)
      longest = Math.max(longest,length)
      byChapter[g.number-1] += length
      total+=length
      previous=g
    }
    const byId = id => visits.find(g=>g.id===id)
    assert.ok(byId('village').x < -5000)
    assert.ok(byId('boss').x > 2000)
    assert.ok(choices.shift ? byId('night').z < -1300 : byId('veterans').z > 1000)
    const clock = byId('clock')
    assert.ok(clock.y > 10)
    assert.ok(Math.hypot(dist(c.start,clock), clock.y-1.65) < clock.radius)
    min=Math.min(min,total)
    max=Math.max(max,total)
    for (let n=1;n<=c.total;n++) {
      const lengths=summary.get(n)||[]
      lengths.push(byChapter[n-1])
      summary.set(n,lengths)
    }
  }
  assert.ok(max-min < 1000, 'One route is much longer than the other')
  for(const [chapter,totals] of summary)t.diagnostic('Глава '+chapter+' · '+Math.round(Math.min(...totals))+'–'+Math.round(Math.max(...totals))+' м')
  t.diagnostic('Вся кампания · '+Math.round(min)+'–'+Math.round(max)+' м, максимальный перегон '+Math.round(longest)+' м')
})
