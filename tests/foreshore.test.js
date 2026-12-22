import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {sections,bankLevel,rimY,toeY} from '../src/geo/foreshore.js'
import {stage,stageAt} from '../src/geo/landing-stage.js'
import data from '../public/data/world.json' with {type:'json'}
import south from '../public/data/south48.json' with {type:'json'}
const w=new World(data)
test('Контуры совпадают с картой и не отбрасывают острова. Поверхность склона совпадает с видимыми гранями',()=>{
  let count=0,samples=0,mismatched=0
  for(const a of w.areas){
    if(a.type!=='water')continue
    count++
    const rings=sections(a)
    assert.equal(rings.length,1+(a.holes?.length||0))
    for(const row of rings)for(let i=0;i<row.length;i++){
      const a=row[i],b=row[(i+1)%row.length]
      assert.ok([a.u,a.v,a.x,a.z].every(Number.isFinite))
      if(a.style>=3||Math.hypot(a.x-a.u,a.z-a.v)<.8||Math.hypot(b.x-b.u,b.z-b.v)<.8)continue
      const x=(a.x+b.x+b.u)/3,z=(a.z+b.z+b.v)/3
      const dy=Math.abs(bankLevel(w,x,z)-(2*toeY+rimY)/3)
      samples++
      if(dy>.005)mismatched++
    }
  }
  const lakes=south.areas.filter(a=>a.type==='water')
  assert.equal(lakes.length,8)
  assert.equal(count,501+lakes.length)
  assert.ok(samples>16000)
  console.log({count,samples,mismatched})
  assert.equal(mismatched,0)
})
test('Лестница и оба сходня соединены с понтоном, у киоска и за перилами прохода нет',()=>{
  const {spans,bottom,floating}=stage
  const walk=(u,d)=>{
    const {x,z}=stageAt(u,d)
    assert.equal(w.wet(x,z),false)
    assert.equal(w.blocked(x,z,.32,w.floor(x,z)),false)
    return w.floor(x,z)
  }
  let y=0
  for(let d=20;d>=0;d-=.1){
    const h=walk(0,d)
    assert.ok(Math.abs(y-h)<.021)
    y=h
  }
  assert.equal(y,bottom)
  for(const u of spans){
    y=bottom
    for(let d=1;d>=-8.74;d-=.1){
      const h=walk(u,d)
      assert.ok(Math.abs(y-h)<.021)
      y=h
    }
    assert.equal(y,floating)
  }
  for(let u=-20.8;u<21.5;u+=.137)assert.equal(walk(u,-8.6),floating)
  const kiosk=stageAt(20.5,1.52)
  assert.ok(w.blocked(kiosk.x,kiosk.z,.33))
  assert.ok(w.solid(kiosk.x,-.74,kiosk.z))
  const {x,z}=stageAt(0,-3.84)
  assert.ok(w.blocked(x,z,.33))
  assert.ok(w.solid(x,bottom-.03,z))
  assert.ok(!w.solid(x,bottom+1.6,z))
  assert.ok(w.blocked(x,z,.33,bottom,true))
})
test('Со стороны Брюгге ограда и старый откос не пересекают путь по мосту',()=>{
  const bridge=w.sites.riverBridges.find(b=>b.id===4557)
  for(const u of [-3,-2,-1,0,1,2,3])for(let t=12;t<24;t+=.25){
    const {x,z}=bridge.at(t,u)
    assert.equal(w.blocked(x,z,.35,bridge.deck(t),true),false)
  }
})
import {packBanks,unpackBanks} from '../src/geo/bank-codec.js'
import banks from '../src/geo/banks.json' with {type:'json'}
import {forestTile} from '../src/geo/wood.js'
test('Кодирование берега не меняет точности полигонов, в том числе отверстий островов',()=>{
  const packed=JSON.stringify(packBanks(banks))
  assert.ok(packed.length<.8*JSON.stringify(banks).length)
  assert.deepEqual(unpackBanks(JSON.parse(packed)),banks)
})
test('Если участок леса целиком на откосе, нельзя превращать отсутствующее дерево в ель',()=>{
  const flooded=Object.create(w)
  flooded.riverBank=()=>-1.6
  const area=w.areas.find(a=>a.type==='forest'&&a.right-a.left>720&&a.bottom-a.top>720)
  assert.ok(area)
  const i=Math.floor((area.right+area.left)/256),j=Math.floor((area.bottom+area.top)/256)
  let trees=0
  for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++){
    trees+=forestTile(w,a,b).plants.length
    assert.deepEqual(forestTile(flooded,a,b).plants,[])
  }
  assert.ok(trees>10)
})
