import {test} from 'node:test'
import assert from 'node:assert/strict'
import {throughTrain} from '../src/ballistics.js'
import {sees,inReach,eyeHeight} from '../src/life/perception.js'

function stage(ground=0,pitch=0){
  const c={x:100,z:8,ux:0,uz:-1,ground,pitch}
  const life={world:{blocked:()=>false},cars:[],trains:[{x:100,z:19,coaches:[c]}]}
  const p={x:c.x+.657,z:c.z-9.338,yaw:0,ground:ground+1.6,rail:{coach:c,mode:'driver'}}
  const witness=(dx,along)=>{
    const x=c.x+dx,z=c.z-along
    return {x,z,ground,yaw:Math.atan2(p.x-x,z-p.z),hp:100,police:true}
  }
  return {c,life,p,witness}
}

test('Видимость через лобовое стекло и боковое окно отличается от прострела и захвата',()=>{
  for(const pitch of [0,.038,-.038]){
    const {life,p,witness,c}=stage(4.6,pitch)
    const officer=witness(.65,25)
    assert.ok(sees(life,officer,p))
    assert.ok(!sees(life,witness(.65,-14),p))
    assert.ok(sees(life,witness(8,12.8),p))
    assert.ok(!sees(life,witness(8,-7),p))
    assert.ok(!inReach(life,witness(1.8,9.33),p))
    const a={x:officer.x,z:officer.z,y:eyeHeight(officer)}
    const v={x:0,z:1,y:0}
    assert.ok(throughTrain(life,a,v,25)<15)
    p.rail.mode='passenger'
    assert.ok(!sees(life,officer,p))
    p.rail.mode='driver'
    life.trains.unshift({x:c.x,z:c.z-18,coaches:[{...c,z:c.z-18,ux:1,uz:0}]})
    assert.ok(!sees(life,officer,p))
  }
})

test('Поезд на насыпи останавливает попадание на высоте вагона и оставляет свободным проезд под насыпью',()=>{
  for(const pitch of [0,.04,-.04]){
    const {life,c}=stage(6.7,pitch)
    for(const along of [-10.2,0,10.2]){
      const ray={x:1,y:0,z:0},at={x:80,y:1.55,z:c.z-along}
      assert.equal(throughTrain(life,at,ray,40),40)
      at.y=c.ground+along*Math.tan(pitch)+4.22
      assert.ok(throughTrain(life,at,ray,40)<20)
      at.y+=.8
      assert.equal(throughTrain(life,at,ray,40),40)
    }
  }
})
