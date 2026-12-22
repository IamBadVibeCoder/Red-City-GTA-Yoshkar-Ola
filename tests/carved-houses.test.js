import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {District,building} from '../src/render/buildings.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
test('Timber houses keep their full roofline, openings and finite geometry at both distances',()=>{
  for(const [id,no,lowPeak] of [[6274,'25',8.4],[8019,'23',7.9],[8873,'6',8.5]]){
    const heights=[],triangles=[]
    for(const detail of [false,true]){
      const group=new District(world)
      building(group,world.buildings[id],detail)
      let total=0,max=-1
      for(const b of group.batches.values()){
        assert.ok(b.pos.every(Number.isFinite)&&b.tex.every(Number.isFinite))
        for(let i=1;i<b.pos.length;i+=3)max=Math.max(max,b.pos[i])
        total+=b.idx.length/3
      }
      heights.push(max)
      triangles.push(total)
      assert.ok(max>lowPeak,'peak '+id+' '+max)
      assert.ok(group.batches.get('district').idx.length>200)
      if(detail)assert.ok(group.signs.some(a=>a[0]===no))
    }
    assert.ok(triangles[0]<triangles[1]&&triangles[1]<18000,'budget '+id+' '+triangles)
    assert.ok(Math.abs(heights[0]-heights[1])<.01)
  }
})
test('Timber front steps follow the entrance and the posts leave a wide central opening',()=>{
  for(const [id,rise] of [[2699,.246],[1128,.19]]){
    const d=world.doors[id],{x,z,nx,nz}=d.porch||d
    const at=(u,v)=>[x+nx*v+nz*u,z+nz*v-nx*u]
    for(const u of [-.54,0,.54]){
      assert.equal(world.floor(...at(u,.79)),rise)
      assert.equal(world.floor(...at(u,2.1)),0)
      for(let j=0;j<=24;j++)assert.equal(world.blocked(...at(u,.61+j*.17),.319),false)
    }
    if(id===2699)for(const u of [-1.387,1.387])assert.equal(world.blocked(...at(u,1.302),.094),true)
  }
})
