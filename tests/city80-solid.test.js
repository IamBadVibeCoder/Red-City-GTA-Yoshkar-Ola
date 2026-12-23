import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {courtyardRail} from '../src/geo/shop-steps.js'
import data from '../public/data/world.json' with {type:'json'}

test('Лучи у торцов оград, лестничных перил и столбов совпадают с полным перебором ячейки',t=>{
  const w=new World(data,{consume:true}),fixed=w.layers.fixed
  const objects=new Set(),probes=[]
  for(const bin of fixed.bins.values())for(const o of bin)objects.add(o)
  let i=0
  for(const o of objects){
    if(i++%29&&!o.pierRail)continue
    const {s}=o
    for(const k of s?[0,.5,1]:[0]){
      const x=s?s.a.x+k*s.len*s.dx:o.x,z=s?s.a.z+k*s.len*s.dz:o.z
      const h=o.top??(o.thinRail?courtyardRail(o.thinRail,x,z):s?1.17:5.6)
      // Check both sides of the ray radius as well as the height cutoff.
      for(const r of [0,o.r+.02499,o.r+.02501]){
        for(const y of [.04,h-.00001,h,h+.00001]){
          probes.push([x+r*(s?.dz??1),y,z-r*(s?.dx??0)])
        }
      }
    }
  }
  fixed.fine=null
  const expected=probes.map(p=>w.solid(...p))
  assert.ok(expected.includes(true)&&expected.includes(false))
  fixed.fine=new Map()
  for(const [index,p] of probes.entries())assert.equal(w.solid(...p),expected[index],p.join(', '))
  assert.ok(fixed.fine.size>0)
  t.diagnostic('Сверено '+probes.length+' проб')
})
