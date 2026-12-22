// Exhaustive geometry audit. Build small batches and drop each one before
// moving on to avoid keeping the entire city mesh resident at once.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../../src/geo/index.js'
import {District,building} from '../../src/render/buildings.js'

const data=JSON.parse(readFileSync(new URL('../../public/data/world.json',import.meta.url)))
const world=new World(data)
for(const detail of [true,false]){
  let count=0
  for(let offset=0;offset<world.buildings.length;offset+=36){
    const g=new District(world)
    for(const b of world.buildings.slice(offset,offset+36))building(g,b,detail)
    for(const [name,b] of g.batches) {
      count+=b.idx.length/3
      const trace=name+' · '+offset
      assert.equal(b.pos.length,b.rgb.length,trace)
      assert.equal(b.pos.length*2,b.tex.length*3,trace)
      // Width and colour are both numbers. Accidentally supplying a tint
      // in place of a width produces huge yet finite road triangles.
      for(let i=0;i<b.pos.length;i+=3){
        const x=b.pos[i],y=b.pos[i+1],z=b.pos[i+2]
        if(!(x>=world.extent.left-256&&x<=world.extent.right+256&&z>=world.extent.top-256&&
            z<=world.extent.bottom+256&&y>=-32&&y<=255))assert.fail(trace+' · '+[x,y,z].join(','))
      }
      assert.ok(b.tex.every(Number.isFinite),trace)
      assert.ok(b.rgb.every(Number.isFinite),trace)
      assert.ok(b.idx.every(i=>i>=0&&i*3<b.pos.length),trace)
    }
  }
  console.log({detail,buildings:world.buildings.length,triangles:count})
}
