import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {District,building} from '../src/render/buildings.js'
import {atlasSpan75} from '../src/render/spans75.js'
import {styleFor} from '../src/render/district.js'
import {tileUV} from '../src/render/district-textures.js'
import links from '../src/render/spans75.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)

test('Перекрытия. 83 контура совпадают с картой и материалом дома, включая несколько арок у одного адреса',()=>{
  const keys=new Set()
  assert.equal(links.length,83)
  for(const [id,index,x,z,len,base,h,covered]of links){
    const b=w.buildings[id],s=b.spans[index]
    assert.deepEqual([s.p[0],s.p[1],s.p.length,s.base,s.h],[x,z,len,base,h])
    assert.ok(covered.every(i=>i>=0&&i<len/2))
    const tex=tileUV(styleFor(b).tile).map(Math.fround)
    for(const detail of [true,false]){
      const group=new District(w)
      assert.ok(atlasSpan75(group,b,s,detail,styleFor),[id,index])
      const district=group.batches.get('district')
      assert.equal(district.tex[0],tex[0])
      assert.equal(district.tex[1],tex[1])
      assert.ok(district.rgb.some(c=>c>26))
      assert.equal(group.batches.has('panel'),false)
      assert.equal(group.batches.has('brickwork'),false)
      const floor=new Set(),top=new Set()
      for(const batch of group.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite))
        for(let i=0;i<batch.pos.length;i+=3){
          const y=batch.pos[i+1]
          assert.ok(y>=base-.001&&y<=h+.007,[id,index,y])
          if(batch!==district)continue
          for(let j=0;j<len;j+=2){
            if(Math.hypot(s.p[j]-batch.pos[i],s.p[j+1]-batch.pos[i+2])>.002)continue
            if(Math.abs(y-base)<.001)floor.add(j)
            if(Math.abs(y-h)<.001)top.add(j)
          }
        }
      }
      assert.equal(floor.size,len/2,[id,index,'низ'])
      assert.equal(top.size,len/2,[id,index,'верх'])
    }
    keys.add(s)
  }
  assert.equal(keys.size,links.length)
})

test('У зарегистрированных переходов не осталось граней старых независимых текстур',()=>{
  const hosts=new Set(links.map(q=>q[0]))
  assert.equal(hosts.size,74)
  for(const id of hosts){
    const b=w.buildings[id],group=new District(w)
    building(group,b,true)
    for(const [host,index]of links){
      if(host!==id)continue
      const {p,base}=b.spans[index]
      for(const name of ['brickwork','panel']){
        // Neighbouring annexes or rooftop structures may use this batch.
        const pos=group.batches.get(name)?.pos||[]
        for(let k=0;k<pos.length;k+=3)if(Math.abs(pos[k+1]-base)<.001){
          for(let j=0;j<p.length;j+=2)
            assert.ok(Math.hypot(pos[k]-p[j],pos[k+2]-p[j+1])>.002,[host,index,name])
        }
      }
    }
  }
})
