import test from 'node:test'
import assert from 'node:assert/strict'
import {Cast} from '../src/render/people.js'
import {warmSalon,look,services,styleId,headStyle,atSalon,haircut,salonQuote} from '../src/barber.js'
import {inspect,selection} from '../tools/seat-fit.mjs'
import {busPeople} from '../src/vehicles/bus-people.js'
import {makeCar,disposeCar} from '../src/vehicles/index.js'
import library from '../public/actors-v6.json' with {type:'json'}

const origin={x:0,z:0,yaw:0,speed:0,hp:100}
await warmSalon()

test('A paid haircut requires a salon, an actual change and valid affordable selections',()=>{
  const receipts=[]
  const g={money:839,player:{barber:look()},room:{mirror:{},profile:{mode:'optician'}},
    sound:{fx:a=>receipts.push(a)},roomLine(){},save(){receipts.push(this.money)}}
  const choice={cut:4,beard:2,tint:1}
  assert.equal(atSalon(g),false)
  assert.equal(haircut(g,choice),false)
  g.room.profile.mode='hairdresser'
  assert.equal(salonQuote(g,choice),840)
  assert.equal(haircut(g,choice),false)
  for(const bad of [{},null,look(),{cut:0,beard:1,tint:'1'},{...choice,cut:6},{...choice,beard:1.2},{...choice,cut:-1}]){
    assert.equal(haircut(g,bad),false)
  }
  assert.deepEqual(look({cut:6,tint:2,beard:NaN}),{cut:0,beard:0,tint:2})
  assert.deepEqual(g.player.barber,look())
  assert.equal(g.money,839)
  g.money=840
  assert.ok(haircut(g,choice))
  assert.equal(g.money,0)
  assert.equal(haircut(g,choice),false)
  assert.deepEqual(receipts,['cash',0])
  choice.cut=0
  assert.equal(salonQuote(g,choice),360)
  assert.equal(salonQuote(g,{...g.player.barber,tint:3}),290)
  assert.equal(salonQuote(g,{...g.player.barber,beard:1}),190)
  assert.equal(g.player.barber.cut,4)
})

test('All salon options combine independently at three distances and cannot grow the actor cache',()=>{
  const cast=new Cast(library,true)
  const person={...origin,role:'Даня',outfit:{coat:1,shirt:2,jeans:1,boots:2},portrait:true}
  const model=cast.create(person)
  const hud=model.userData
  const combinations=new Set()
  const ref=cast.model('civilian',0,2).g
  let released=0
  for(const [cut] of services.cut.names.entries())for(const [beard] of services.beard.names.entries())for(const [tint] of services.tint.names.entries()){
    person.barber={cut,beard,tint}
    const id=styleId(person.barber)
    combinations.add(id)
    for(const level of [0,1,2]){
      const head=headStyle(id,level)
      if(!id)assert.equal(head,null)
      else{
        assert.ok(head.hair?.v)
        assert.equal(!!head.shadow,!beard)
        assert.equal(!!head.beard,beard>1)
      }
    }
    if(tint!==cut)continue
    for(const level of [0,1,2]){
      person.seatLOD=level
      const t=3.12+hud.seed*.41-hud.seed+.061
      cast.pose(model,person,t,0)
      const g=hud.rig.geometry
      assert.equal(hud.style,id)
      assert.equal(hud.coat,1)
      assert.equal(hud.bones.lid.scale.y,1)
      assert.ok(g.attributes.color.array.every(Number.isFinite))
      assert.ok(g.attributes.position.count<65535)
      assert.ok(g.index.array.every(v=>v<g.attributes.position.count))
      assert.ok(hud.garments.size<=3)
      if(level===0){
        assert.ok(g.userData.depthRange.count<4700)
        assert.ok(g.drawRange.count/3<40500)
        assert.ok(g.attributes.textile.array.includes(beard?18:10))
        g.addEventListener('dispose',()=>released++)
      }
    }
  }
  assert.equal(combinations.size,216)
  assert.equal(released,35)
  assert.equal(cast.cache.size,4)
  assert.equal(cast.model('civilian',0,2).g,ref)
  cast.dispose(model)
  assert.equal(released,36)
})

test('A standing trolley passenger keeps his chosen beard and coat on all three profiles',()=>{
  const cast=new Cast(library,true)
  const car={...origin,variant:4,transit:true,bus:false,routeNumber:'М11',riders:[{variant:25,hp:100}]}
  const g=makeCar(car)
  try{
    const player={...origin,passenger:car,role:'Даня',outfit:{coat:2},barber:{cut:1,beard:4,tint:2}}
    for(const level of [0,1,2]){
      const crew=busPeople(g,car,cast,level+1,.05,null,level,player).crew
      const hero=crew.get(player).actor.userData
      assert.equal(hero.style,97)
      assert.equal(hero.coat,2)
      assert.equal(hero.grip,'rail')
      assert.equal(crew.get(car.riders[0]).actor.userData.style,0)
    }
  }finally{disposeCar(g)}
})

test('Even the most voluminous cut clears the 22 model roofs at straight and steered poses',t=>{
  let lowest=100
  for(const entry of selection){
    const [key,clearance,,palm,boot]=inspect(entry,{cut:5,beard:5,tint:3})
    assert.ok(clearance>.05,key+' '+clearance)
    assert.ok(palm<.014&&boot<.008,key)
    lowest=Math.min(lowest,clearance)
  }
  t.diagnostic('Минимальный расчётный просвет до крыши '+Math.round(lowest*1000)+' мм')
})
