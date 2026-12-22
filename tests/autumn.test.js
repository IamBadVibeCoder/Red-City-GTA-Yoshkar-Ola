import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Autumn,blade,driftRows,lift,passing} from '../src/render/autumn.js'
import {DryCabins} from '../src/render/dry-cabin.js'
import {random} from '../src/render/mesh.js'

const road={id:734,a:{x:-131,z:20},len:302,dx:1,dz:0,r:{drive:true,width:8}}
const p={x:3,z:18}
const world={near(){return [road,{...road,id:861,r:{...road.r,tunnel:true}}]}}
const rng=random(12)
const samples=Array.from({length:34},()=>[(rng()-.5)*36,rng()*14,(rng()-.5)*36])

test('У бордюра листья остаются на своих местах при движении камеры и смене профиля',()=>{
  const rows=driftRows(world,p,0)
  assert.ok(rows.length>30&&rows.length<=112)
  assert.equal(new Set(rows.map(o=>o.id)).size,rows.length)
  const other=driftRows(world,{...p,x:p.x+2},2)
  for(const a of rows){
    const b=other.find(o=>o.id===a.id)
    assert.ok(b)
    assert.deepEqual([a.x,a.z,a.spin,a.tint],[b.x,b.z,b.spin,b.tint])
    assert.ok(Math.abs(a.z-20)<=4&&Math.abs(a.z-20)>2.7)
  }
  assert.equal(blade().index.count/3,22)
})

test('Порыв за машиной, оседающие мокрые листья и ограничения по высоте',()=>{
  const car={variant:0,x:3,z:16.5,yaw:Math.PI*.5,speed:14,ground:0}
  const gust=passing([car],p)
  assert.equal(gust.length,1)
  assert.equal(passing([{...car,ground:3},{...car,speed:1},{...car,bike:true}],p).length,0)
  const rows=driftRows(world,p,1)
  let dry=0,wet=0
  for(const o of rows){
    const a={...o},b={...o}
    lift(a,1,gust,0);lift(b,1,gust,.987)
    if(a.travel){
      dry++
      assert.ok(a.x<car.x)
      assert.ok(a.up<.86)
      if(b.travel){wet++;assert.ok(b.up<a.up)}
    }
  }
  assert.ok(dry>0&&wet<dry)
})

test('Три режима детализации помещаются в один пакет отрисовки, движение затихает после отъезда',()=>{
  const scene=new T.Scene(),autumn=new Autumn(scene)
  const cabins=new DryCabins()
  const car={variant:0,x:3,z:16.5,yaw:Math.PI*.5,speed:17,ground:0}
  const weather={wet:.1,wind:1,rain:0}
  for(const q of [0,1,2]){
    cabins.set(p,[car])
    autumn.update(q,1,p,weather,world,[car],cabins,samples,false)
    const raised=autumn.rows.filter(o=>o.travel)
    assert.ok(raised.length>0)
    const o=raised[0],x=o.x
    autumn.update(q,1.34,p,weather,world,[],cabins,samples,false)
    assert.equal(scene.children.length,1)
    assert.ok(autumn.mesh.count<=[123,261,418][q])
    assert.ok(autumn.mesh.instanceMatrix.array.every(Number.isFinite))
    autumn.update(q,3,p,weather,world,[],cabins,samples,false)
    assert.ok(raised.every(a=>a.travel===0&&a.back===0))
    assert.ok(o.x>x)
  }
})
