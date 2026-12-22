import test from 'node:test'
import assert from 'node:assert/strict'
import {StreetShade,shadePeriod} from '../src/render/street-shade.js'
import avenue from '../src/render/uraeva.json' with {type:'json'}
const blocks=[{p:[-10,-24,24,-24,24,16,-10,16],holes:[[-5,-18,-5,9,16,9,16,-18]],h:19}]
const links=[{r:{width:7.6,drive:true},a:{x:-43,z:28},b:{x:85,z:28}}]
const tiny={near(x,z,r,key){return key==='buildings'?blocks:links}}
function sample(grid,x,z,channel=0){
  const n=grid.texture.image.width
  const toU=v=>(Math.floor(v*n/shadePeriod)%n+n)%n
  return grid.bytes[2*(toU(x)+n*toU(z))+channel]
}
test('Ground tint follows real walls, courtyard holes and road edges across the zero meridian',()=>{
  const grid=new StreetShade(tiny)
  grid.update({x:-2,z:5})
  assert.ok(sample(grid,-10,0)>146)
  assert.ok(sample(grid,-5,0)>146)
  assert.ok(sample(grid,3,0)<5)
  assert.ok(sample(grid,-11,0)>sample(grid,-13,0))
  assert.equal(sample(grid,20,28,1),255)
  assert.equal(sample(grid,20,35,1),0)
})
test('Wrapped cells preserve world samples while driving and update immediately on a long jump',()=>{
  const grid=new StreetShade(tiny)
  grid.update({x:0,z:0})
  const version=grid.texture.version
  const a=sample(grid,-10,0)
  grid.update({x:1,z:0})
  assert.equal(grid.texture.version,version)
  for(let i=0;i<5;i++){
    grid.update({x:26+i,z:27+i})
    assert.equal(sample(grid,-10,0),a)
  }
  grid.update({x:-5*shadePeriod,z:-9*shadePeriod})
  assert.equal(sample(grid,-10,0),0)
  assert.equal(sample(grid,20,28,1),0)
  grid.update({x:24,z:16})
  assert.equal(sample(grid,-10,0),a)
  assert.equal(grid.queue.length,0)
})
test('Streetlights do not occupy the two parking aprons exported from Unreal',()=>{
  const rows=avenue.set.filter(a=>a[0]==='parking')
  assert.equal(rows.length,2)
  assert.equal(avenue.lights.length,6)
  for(const [_,x,,z,w,,d,a] of rows){
    for(const l of avenue.lights){
      const dx=l.x-x,dz=l.z-z
      const u=dx*Math.cos(a)+dz*Math.sin(a)
      const v=dz*Math.cos(a)-dx*Math.sin(a)
      assert.ok(Math.abs(u)>.32+w/2||Math.abs(v)>.32+d/2,JSON.stringify(l))
    }
  }
})
