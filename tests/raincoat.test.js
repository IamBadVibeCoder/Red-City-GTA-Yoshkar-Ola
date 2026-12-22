import {test} from 'node:test'
import assert from 'node:assert/strict'
import {moisture} from '../src/render/wet-clothes.js'
import {Cast,wetCostume} from '../src/render/people.js'
import library from '../public/actors-v6.json' with {type:'json'}

test('A raised umbrella shelters the head but not the cuffs, and immersion lingers after reaching land',()=>{
  const dry={speed:0},wet={speed:3},shield={speed:3,umbrella:1}
  for(const n of [dry,wet,shield])moisture(n,0,1,1,n===dry)
  const {x,y,z}=moisture(wet,13,1,1,false)
  assert.ok(x>.93&&y>.62&&z===0)
  const sheltered=moisture(shield,13,1,1,false)
  assert.ok(sheltered.x<.08&&sheltered.y===y)
  assert.equal(moisture(dry,13,1,1,true).length(),0)
  dry.swimming=true
  assert.deepEqual(moisture(dry,16,1,1,false).toArray(),[1,1,1])
  dry.swimming=false
  const exit=moisture(dry,17,0,1,false)
  assert.ok(exit.z>.96&&exit.x>.9)
  assert.ok(moisture(dry,341,0,0,true).length()<.001)
})
test('Approaching an arch or driving does not accumulate fresh rain and stepping indoors lets a coat dry',()=>{
  const cast=new Cast(library)
  const create=()=>({role:'Даня',speed:2,x:0,z:0,yaw:0,hp:100,seatLOD:0})
  const a=create(),b=create(),c={...create(),seated:.41}
  const groups=[a,b,c].map(n=>cast.create(n))
  const [outside,arch,cab]=groups.map(g=>g.userData)
  const plain=arch.rig.material
  wetCostume(outside,a,0,1,1,false)
  wetCostume(arch,b,0,1,1,false,{solid:()=>true})
  wetCostume(cab,c,0,1,1,false)
  assert.ok(outside.damp.wetUniform.value.x>.64)
  assert.notEqual(outside.rig.material,plain)
  assert.equal(arch.rig.material,plain)
  assert.equal(cab.rig.material,plain)
  assert.equal(plain.customProgramCacheKey(),outside.damp.customProgramCacheKey())
  const profile=outside.damp
  wetCostume(outside,a,18,1,1,true)
  assert.ok(profile.wetUniform.value.x<.32)
  assert.equal(profile,outside.damp)
  let disposed=0
  profile.addEventListener('dispose',()=>disposed++)
  for(const g of groups)cast.dispose(g)
  assert.equal(disposed,1)
})
