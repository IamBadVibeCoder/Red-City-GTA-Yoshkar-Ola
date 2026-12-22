import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector2} from 'three'
import {makeClue} from '../src/indoors/clues.js'
import level from '../src/render/uraeva.json' with {type:'json'}
import {opening} from '../src/story/shifts/tasks.js'

test('Four separate phones in the Uraeva close shot, one vibrating, freed on pickup',()=>{
  const {positions,cameras}=level
  assert.deepEqual([positions.body.x,positions.body.z],[opening.body.x,opening.body.z])
  const distance=Math.hypot(cameras.screens.eye[0]-opening.phones.x,cameras.screens.eye[2]-opening.phones.z,cameras.screens.eye[1])
  assert.ok(distance>.68&&distance<1)
  const scene=new Group(),at=makeClue({kind:'inspect',id:'phones',...opening.phones})
  scene.add(at)
  const phones=at.children.filter(m=>m.name.startsWith('Телефон'))
  assert.equal(phones.length,4)
  const disposed=new Set(),allocated=new Set()
  at.traverse(n=>{
    for(const obj of [n.geometry,n.material])if(obj&&!allocated.has(obj)){
      allocated.add(obj)
      obj.addEventListener('dispose',()=>disposed.add(obj))
    }
  })
  const rest=phones.map(p=>p.position.x)
  assert.equal(new Set(phones.map(p=>p.children[0].material)).size,2)
  at.userData.update(.307,null,7)
  assert.equal(phones.filter((p,i)=>p.position.x!==rest[i]).length,1)
  for(const [i,p] of phones.entries()){
    const b=new Box3().setFromObject(p,true)
    assert.ok(b.max.y>.035&&b.min.y>.015)
    for(const other of phones.slice(i+1)){
      const dx=other.position.x-p.position.x,dz=other.position.z-p.position.z
      assert.ok(new Vector2(dx,dz).length()>.173)
    }
  }
  at.userData.update(.6,null,25)
  assert.equal(at.visible,false)
  at.userData.update(.62,null,6)
  assert.equal(at.visible,true)
  at.userData.dispose()
  assert.equal(at.children.length,0)
  assert.equal(scene.children.length,0)
  assert.deepEqual(disposed,allocated)
})
