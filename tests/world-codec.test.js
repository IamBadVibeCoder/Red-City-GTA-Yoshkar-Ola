import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {packCity} from '../tools/world-bake.mjs'
import {fetchCity,unpackCity,series} from '../src/geo/world-codec.js'

test('Every path, address and point index survives the production map codec',async t=>{
  const reference=readFileSync(new URL('../public/data/world.json',import.meta.url))
  const packed=readFileSync(new URL('../public/data/world-1.bin',import.meta.url))
  const bytes=gunzipSync(packed)
  const data=await fetchCity('./data/','',async name=>{
    assert.equal(name,'./data/world-1.bin')
    return new Response(packed)
  })
  assert.deepEqual(data,JSON.parse(reference))
  const count=series.map(k=>[k,data[k].reduce((n,v)=>n+v.p.length/2,0)])
  const before=gzipSync(reference).length
  assert.ok(packed.length<before*.64)
  for(const n of [0,5,14,bytes.length-1])assert.throws(()=>unpackCity(bytes.subarray(0,n)))
  t.diagnostic(JSON.stringify({before,after:packed.length,count}))
})

test('Unaligned slices, reversed directions and network fallback retain coordinates',async()=>{
  const mock={roads:[{p:[-246.3,1.3,819.2,-13826.6]},{p:[.1,-.4]}],buildings:[],areas:[]}
  const packed=gunzipSync(packCity(mock))
  assert.deepEqual(unpackCity(Buffer.concat([Buffer.alloc(7),packed]).subarray(7)),mock)
  assert.throws(()=>packCity({...mock,areas:[{p:[1.46,0]}]}))
  const names=[]
  const result=await fetchCity('./','?rc_retry=2',async name=>{
    names.push(name)
    return name.includes('.bin')?new Response('no'):Response.json(mock)
  })
  assert.deepEqual(names,['./world-1.bin?rc_retry=2','./world.json?rc_retry=2'])
  assert.deepEqual(result,mock)
})
