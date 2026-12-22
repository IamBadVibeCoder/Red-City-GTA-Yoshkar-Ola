import {test} from 'node:test'
import assert from 'node:assert/strict'
import {weapons,restoreArms} from '../src/activities.js'
import {ArmsPicker,ammoLabel,canSelect,hasWeapon,sector} from '../src/arms-picker.js'
import {headless,press} from '../tools/journey/controls.js'

function fixture(owned=weapons.map(()=>true)){
  const g={ui:{},settings:{},player:{hp:100},life:{},switchTo(id){this.weapon=id}}
  restoreArms(g,{owned,clip:weapons.map(w=>w.clip),rounds:[0,48,18,24,0,0,64,90,15,2]})
  headless(g)
  g.input.arms=new ArmsPicker(g)
  return g
}

test('Four original sectors remain stable until an extra weapon is acquired, and the bag stays four-way',()=>{
  const g=fixture([true,true,true,true]),a=g.input.arms
  a.start(1)
  assert.equal(a.size,4)
  assert.equal(sector(60,0,19,a.size),1)
  a.cancel()
  g.owned[5]=true
  a.start(2)
  assert.equal(a.size,10)
  a.cancel()
  a.start(3,0,0,true)
  assert.equal(a.size,4)
  assert.equal(sector(-60,0,19,a.size),3)
})

test('All ten slots can be selected with a swipe or the number row, with a neutral centre for cancellation',()=>{
  const g=fixture()
  for(let id=0;id<10;id++){
    for(const angle of [0,-15,15]){
      const a=(id*36+angle)*Math.PI/180
      assert.equal(sector(52*Math.sin(a),-52*Math.cos(a),19,10),id)
      assert.equal(sector(18*Math.sin(a),-18*Math.cos(a),19,10),-1)
    }
    press(g,'Digit'+((id+1)%10))
    assert.equal(g.weapon,id)
  }
  g.dialogue={}
  g.advance=i=>{g.answer=i}
  press(g,'Digit3')
  assert.equal(g.answer,2)
  assert.equal(g.weapon,9)
})

test('A lone knife enables the weapon control outdoors and cannot be selected in a shop',()=>{
  const g=fixture([true,false,false,false,true])
  assert.equal(hasWeapon(g),true)
  g.input.arms.start('Tab')
  assert.equal(g.input.arms.size,10)
  g.room={}
  g.canAimInside=true
  g.input.arms.update()
  assert.equal(g.input.arms.tracking,null)
  assert.equal(hasWeapon(g),false)
  g.highest=8
  g.owned.fill(true)
  assert.deepEqual(weapons.map((_,i)=>canSelect(g,i)),[true,true,true,true,false,false,true,true,true,false])
})

test('Block, aim and ammunition follow the selected weapon on both input methods',()=>{
  const g=fixture()
  for(const [id,ammo] of [
    [0,''],[4,''],[5,''],[6,'32 / 64'],[7,'30 / 90'],[8,'5 / 15'],[9,'× 3']
  ]){
    g.weapon=id
    const melee=!ammo
    assert.equal(ammoLabel(g,id),ammo)
    for(const touch of [false,true]){
      g.input.clear()
      if(touch){
        if(melee)g.input.holds.set(1,'aim')
        else g.lockAim=true
      }else g.input.keys.add('Aim')
      assert.equal(g.input.read().guard,melee)
      assert.equal(g.aiming,!melee)
    }
  }
  g.clip[9]=g.rounds[9]=0
  assert.equal(ammoLabel(g,9),'× 0')
  assert.equal(canSelect(g,9),true)
})
