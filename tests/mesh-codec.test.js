import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {encodeMesh,meshLibrary} from '../src/vehicles/mesh-codec.js'

const encode=bytes=>Buffer.from(bytes).toString('base64')
test('Packed transport retains every colour, coordinate and index and expands only accessed shapes',t=>{
  let before=0,after=0,raw=0,packed=0,count=0,points=0,faces=0
  for(const name of ['imports','bikes','city-bus','fleet','scooter','commuters','shuttle','railbus','rail-seats','live-set']){
    const source=readFileSync(new URL('../src/vehicles/'+name+'.json',import.meta.url))
    const data=name==='railbus'?{body:JSON.parse(source)}:JSON.parse(source)
    raw+=source.length
    before+=gzipSync(source).length
    const models={}
    for(const [key,shape] of Object.entries(data))models[key]=shape.p?encodeMesh(shape,encode):shape
    const json=JSON.stringify(models)
    packed+=Buffer.byteLength(json)
    after+=gzipSync(json).length
    const result=meshLibrary(JSON.parse(json))
    for(const [key,shape] of Object.entries(result)){
      const expected=data[key]
      if(!expected.p)continue
      assert.ok(shape.packed)
      assert.equal(shape.f.length,expected.f.length)
      assert.equal(shape.p.length,expected.p.length)
      assert.ok(!shape.packed)
      for(let j=0;j<shape.f.length;j++)assert.ok(shape.f[j]===expected.f[j])
      for(let j=0;j<shape.p.length;j++)assert.ok(shape.p[j]===expected.p[j])
      count++;points+=shape.p.length/3;faces+=shape.f.length/4
    }
  }
  assert.ok(after<before*.78)
  t.diagnostic(JSON.stringify({raw,packed,before,after,count,points,faces}))
})
