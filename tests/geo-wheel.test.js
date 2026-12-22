import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Scene,Vector3} from 'three'
import {World,dist} from '../src/geo/index.js'
import {wheelPass,wheelTicket,wheelPoint,wheelSeat,wheel} from '../src/geo/wheel.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {landmarks} from '../src/render/landmarks.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
test('The ticket booth is clear from the park path and searchable. The old 40 m wall is gone',()=>{
  const results=search(directory(world),'колесо обозрения',wheelTicket)
  assert.equal(results.length,1)
  assert.ok(dist(targetFor(world,results[0],wheelTicket),wheelTicket)<.01)
  assert.equal(world.sites.wheel.id,30262)
  assert.equal(world.blocked(wheelTicket.x,wheelTicket.z,.94),false)
  for(let d=11;d<15.9;d+=.14){
    const p=wheelPoint(4.8,d)
    assert.equal(world.blocked(p.x,p.z,.72),false)
  }
  assert.ok(world.blocked(wheel.x,wheel.z,.34))
  const ticket=wheelPoint(4.8,8.6),foot=wheelPoint(10.31,5.3)
  for(const p of [ticket,foot])assert.ok(world.blocked(p.x,p.z,.54))
  assert.equal(world.solid(wheel.x,35,wheel.z),false)
  assert.ok(world.solid(wheel.x,3,wheel.z))
  const formerWall=wheelPoint(12,0)
  assert.equal(world.blocked(formerWall.x,formerWall.z,.35),false)
})

test('All 18 physical gondolas align with the passenger camera and remain level through a full revolution',()=>{
  const scene=new Scene(),model=landmarks(scene,world)
  const indices=new Set()
  for(let i=0;i<18;i++){
    const pass=wheelPass(i*4+.26)
    indices.add(pass.index)
    assert.ok(pass.start>=i*4+.26&&pass.start<i*4+4.26)
    assert.equal(pass.end-pass.start,wheelTicket.duration)
    for(const delta of [0,7.12,18,36,51.326,54,71.999,72]){
      const t=pass.start+delta,p=wheelSeat(pass,t)
      model.update({...p,wheelPass:pass},1190,t)
      scene.updateMatrixWorld(true)
      const g=scene.getObjectByName('Колесо обозрения')
      const shells=g.getObjectByName('Кабины'),glass=g.getObjectByName('Стёкла кабин')
      assert.equal(shells.count,18)
      assert.equal(glass.count,delta===72?18:17)
      const matrix=new Matrix4()
      shells.getMatrixAt(pass.index,matrix)
      const center=new Vector3().setFromMatrixPosition(matrix).applyMatrix4(shells.matrixWorld)
      assert.ok(dist(p,center)<.00001)
      assert.ok(Math.abs(center.y-p.y-wheel.drop)<.00001)
      assert.ok(Math.abs(matrix.elements[5]-1)<.00001)
      assert.ok(Math.abs(p.progress-delta/72)<.00001)
      if(!delta)assert.ok(Math.abs(p.y-3.98)<.0001)
      if(delta===36)assert.ok(Math.abs(p.y-36.36)<.0001)
    }
  }
  assert.equal(indices.size,wheel.count)
  model.update({x:wheel.x+292,z:wheel.z},1230,4)
  assert.ok(scene.getObjectByName('Колесо обозрения · вдали'))
  assert.ok(scene.getObjectByName('Колесо обозрения'))
  model.update({x:wheel.x+822,z:wheel.z},1230,28)
  assert.ok(!scene.getObjectByName('Колесо обозрения'))
  assert.ok(scene.getObjectByName('Колесо обозрения · вдали').getObjectByName('Кабины'))
  model.dispose()
})
