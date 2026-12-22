import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {makeRoom} from '../src/indoors/index.js'
import {identify} from '../src/indoors/profiles.js'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive)
const rooms=[
  [445,'forest','hall'],[667,'dshi5-c','analogue'],[727,'canvas','part'],
  [730,'stitch','analogue'],[827,'town','hall'],[1099,'tales','hall'],
  [1128,'silver','part'],[1273,'show','analogue'],[1478,'loom','hall'],
  [1563,'bells','hall'],[1746,'dshi5-m','analogue'],[1811,'violin','equipment'],
  [2286,'chime','part']
]
function create(saves={explore:{hp:30}}){
  const messages=[],tones=[]
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false,audio:true},
    hint(t){messages.push(t)},sound:{fx(){},speak(){},stopVoice(){},note(){},piano(i){tones.push(i)}}})
  g.load(true,saves)
  return {g,messages,tones}
}
function straight(room,a,b,radius=.424){
  for(let i=0;i<=120;i++){
    const t=i/120,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
    assert.ok(!room.blocked(x,z,radius),room.door.id+' '+x+','+z)
  }
}
function use(g,o){
  Object.assign(g.player,{x:o.x,z:o.z,ground:0,speed:0})
  assert.equal(g.interaction?.[1],'look',g.room.door.id+' '+o.prompt)
  assert.equal(g.interaction[2],o)
  g.action()
}

test('Адрес, подступы к экспонатам, геометрия, самостоятельные демонстрации',t=>{
  let maximum=0,count=0
  for(const [id,code,evidence] of rooms){
    const d=world.doors[id]
    const tenant=d.tenants.find(a=>identify(d,a)?.code===code)
    assert.ok(tenant,id)
    assert.equal(identify(d,tenant).evidence,evidence,id)
    assert.notEqual(identify(d,{...tenant,addr:'Лишний адрес'})?.code,code)
    const r=makeRoom(d,tenant)
    straight(r,r.exit,r.counter,.468)
    assert.ok(r.width*r.depth<=r.footprint+.01)
    assert.ok(r.waiting.length<=2)
    for(const o of r.objects){
      count++
      assert.ok(dist(r.exit,o)>1.321&&dist(r.start,o)>1.551)
      assert.ok(dist(r.counter,o)>1.821)
      straight(r,{x:0,z:o.z},o)
      assert.ok(r.visitors.every(n=>dist(o,n)>1))
      assert.ok(r.waiting.every(n=>dist(o,n)>1))
    }
    const a=r.scene.children.filter(c=>c.isMesh)
    const triangles=a.reduce((n,k)=>n+(k.count??1)*(k.geometry.index?.count??k.geometry.attributes.position.count)/3,0)
    assert.ok(triangles<70000)
    assert.ok(a.filter(k=>k.isInstancedMesh).length<=6)
    maximum=Math.max(maximum,triangles)
    for(const k of a){
      assert.ok(k.geometry.attributes.position.array.every(Number.isFinite))
      if(k.isInstancedMesh)assert.ok(k.instanceMatrix.array.every(Number.isFinite))
    }
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
  t.diagnostic(JSON.stringify({maximum,count}))
})

test('Управление движениями и крупными планами с возвратом при шаге',()=>{
  const {g,messages}=create()
  const camera=new PerspectiveCamera(65,1.58,.05,60)
  for(const [id,member] of [[445,'Два лося · рога'],[727,'Два берега · створка 1'],[730,'Челнок'],
    [827,'Маятник'],[1099,'Сказка · птица'],[1128,'Подвеска'],[1478,'Бердо'],[1563,'Учебный колокол']]){
    const d=world.doors[id]
    g.enter(d,d.tenants[0])
    const r=g.room,o=r.objects[0]
    const m=r.scene.getObjectByName(member)
    assert.ok(m,member)
    m.updateMatrix()
    const before=m.matrix.clone()
    assert.ok(!r.drill(camera,g.player))
    use(g,o)
    assert.ok(messages.at(-1)?.length)
    for(let i=0;i<8;i++)g.step(1/30,{})
    assert.ok(r.drill(camera,g.player))
    m.updateMatrix()
    assert.ok(!m.matrix.equals(before),member)
    assert.ok(camera.position.toArray().every(Number.isFinite))
    g.player.z+=.24
    assert.ok(!r.drill(camera,g.player))
    g.player.z-=.24
    assert.ok(!r.drill(camera,g.player))
    for(let i=0;i<184;i++)g.step(1/30,{})
    assert.ok(!r.drill(camera,g.player))
    use(g,o)
    assert.ok(r.drill(camera,g.player))
    g.leave()
    assert.equal(r.scene.children.length,0)
  }
})

test('Дом с тремя голосами. Ошибка, повтор, открытие, сувенир в сохранении и решение без звука',()=>{
  const id=2286,d=world.doors[id],prize='Латунная ласточка'
  const first=create()
  for(let i=0;i<2;i++){
    const {g,messages,tones}=i?create(structuredClone(first.g.runs)):first
    if(i){
      assert.equal(g.inventory[prize],1)
      g.settings.audio=false
    }
    const money=g.money
    g.enter(d,d.tenants[0])
    const r=g.room,[chest,candle,tree,moon]=r.objects
    const lid=r.scene.getObjectByName('Шкатулка')
    const camera=new PerspectiveCamera(65,1.58,.05,60)
    use(g,moon)
    assert.match(messages.at(-1),/записка/)
    use(g,chest)
    assert.match(messages.at(-1),/деревом/)
    assert.equal(r.drill(camera,g.player),false)
    use(g,tree);use(g,candle)
    assert.match(messages.at(-1),/прервалась/)
    assert.match(moon.prompt,/0\/3/)
    use(g,tree);use(g,moon);use(g,candle)
    assert.equal(chest.prompt,'Открыть шкатулку')
    if(!i)assert.equal(g.inventory[prize],undefined)
    assert.deepEqual(tones,i?[]:[0,4,0,9,4])
    use(g,chest)
    for(let tick=0;tick<36;tick++)g.step(1/30,{})
    assert.equal(g.inventory[prize],1)
    assert.ok(lid.rotation.x<-1.47)
    assert.ok(r.drill(camera,g.player))
    use(g,chest)
    assert.equal(g.inventory[prize],1)
    assert.equal(g.money,money)
    g.leave()
  }
})
