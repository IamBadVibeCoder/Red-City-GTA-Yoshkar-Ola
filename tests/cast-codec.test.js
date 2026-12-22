import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {bakeCast} from '../tools/cast-bake.mjs'
import {fetchCast,unpackCast} from '../src/cast-codec.js'

const raw=readFileSync(new URL('../public/actors-v6.json',import.meta.url))
const compressed=readFileSync(new URL('../public/cast-1.bin',import.meta.url))
const cast=JSON.parse(raw)

test('Shipped Blender library reconstructs every vertex, weight and face before skinning',async t=>{
  const data=await fetchCast('',async name=>{
    assert.equal(name,'./cast-1.bin')
    return new Response(compressed)
  })
  let vertices=0,indices=0
  for(const p of data.parts){
    vertices+=p.v.length/12;indices+=p.n
    p.v=Buffer.from(p.v).toString('base64')
    p.f=Buffer.from(p.f).toString('base64')
  }
  assert.deepEqual(data,cast)
  assert.ok(compressed.byteLength<gzipSync(raw).length*.56)
  t.diagnostic(JSON.stringify({parts:data.parts.length,vertices,indices,gzip:gzipSync(raw).length,compact:compressed.byteLength}))
})

test('16-bit delta wrap, incomplete file and cache fallback',async()=>{
  const buf=Buffer.alloc(24)
  for(const [i,n] of [32767,-32768,32000,-32768,32767,-31000].entries())buf.writeInt16LE(n,Math.floor(i/3)*12+i%3*2)
  const file=gunzipSync(bakeCast({skins:{'hero.0':{}},parts:[{v:buf.toString('base64'),f:'aaaa'}]}))
  assert.equal(Buffer.compare(unpackCast(file).parts[0].v,buf),0)
  for(const n of [0,5,14,file.length-1])assert.throws(()=>unpackCast(file.subarray(0,n)))
  const names=[]
  const result=await fetchCast('?fresh=2',async name=>{
    names.push(name)
    return name.includes('.bin')?new Response('no'):Response.json({test:1})
  })
  assert.deepEqual(names,['./cast-1.bin?fresh=2','./actors-v6.json?fresh=2'])
  assert.deepEqual(result,{test:1})
})
