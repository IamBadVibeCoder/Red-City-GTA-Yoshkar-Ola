import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {World,dist} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {Cast} from '../src/render/people.js'
import data from '../public/data/world.json' with {type:'json'}
import library from '../public/actors-v6.json' with {type:'json'}

const w=new World(data)
const cast=new Cast(library,true)
function location(id,index=0){
  const d=w.doors[id]
  const tenant=typeof index==='string'?d.tenants.find(t=>t.name===index):d.tenants[index]
  assert.ok(tenant,id+' '+index)
  return makeRoom(d,tenant)
}

function next(r,n,kind,p=.48){
  for(let i=0;i<60*76;i++){
    r.update(1/60,r.start,875)
    const a=n.task
    if(a.kind===kind&&a.phase>=p&&a.phase<p+.029&&a.weight>.98)return
  }
  throw Error(r.scene.name+' waiting for '+kind)
}

function update(g,n,t){
  cast.pose(g,n,t,1/60)
  g.updateMatrixWorld(true)
  for(const b of Object.values(g.userData.bones))assert.ok(b.matrixWorld.elements.every(Number.isFinite))
  g.traverseVisible(o=>{
    if(!o.isMesh||!o.userData.shared||!o.geometry.name)return
    assert.ok(o.geometry.index.count<=201*3,o.geometry.name)
  })
}

test('В очереди оплачивают покупку, отходят в соседний проход и освобождают место следующему',t=>{
  let distance=Infinity,total=0
  for(const id of [11,57,76,97,196,461]){
    const r=location(id)
    assert.ok(r.queue,id)
    const q=r.queue,phases=new Set(),gestures=new Set()
    const before=q.members.map(n=>n.variant)
    assert.ok(new Set(before).size===before.length)
    for(let i=0;i<2550;i++){
      r.update(.046,r.start)
      phases.add(q.stage)
      for(const n of q.members){
        gestures.add(n.task.kind)
        assert.ok(!r.blocked(n.x,n.z,.368))
        assert.ok(Math.abs(n.x)>1&&n.z>r.counter.z&&n.z<r.start.z)
        for(const m of q.members)if(m!==n)distance=Math.min(distance,dist(m,n))
      }
    }
    assert.ok(q.served>=4,id+' served '+q.served)
    assert.equal(phases.size,6,id)
    assert.ok(gestures.has('pay')&&gestures.has('accept'))
    total+=q.served
    r.dispose()
  }
  assert.ok(distance>1.04)
  t.diagnostic('Обслужено '+total+', минимальная дистанция '+distance.toFixed(3)+' м')
})

test('У кассы приоритет у игрока. При тревоге предметы из рук исчезают',()=>{
  const r=location(57),q=r.queue
  for(let i=0;i<300;i++)r.update(.05,r.counter)
  assert.equal(q.served,0)
  assert.equal(q.front,null)
  for(let i=0;i<11;i++)r.update(.05,r.start)
  assert.equal(q.front,q.members[0])
  r.react('buy')
  for(let i=0;i<19;i++)r.update(.05,r.counter)
  const n=r.clerk
  assert.equal(n.task.kind,'offer')
  const g=cast.create(n)
  update(g,n,1)
  assert.equal(g.userData.workItem.geometry.name,'ticket')
  r.react('rob')
  r.update(.06,r.start)
  update(g,n,1.06)
  assert.equal(g.userData.workItem.visible,false)
  for(const guest of [n,...r.visitors]){
    assert.equal(guest.task.weight,0)
    assert.equal(guest.task.talking,false)
    assert.equal(guest.speed||0,0)
  }
  r.dispose()
  cast.dispose(g)
})

test('Двоим за столом хватает места для рук, разговор чередуется, край чашки совпадает с губами',t=>{
  const rim=new Vector3(),mouth=new Vector3(),handle=new Vector3(),fingers=new Vector3()
  let max=0,grip=0
  for(const [id,i] of [[7473,0],[7473,1],[1428,0],[1564,0],[7472,0],[969,0],[1764,0],[2013,0]]){
    const r=location(id,i)
    assert.equal(r.waiting.length,2,r.scene.name)
    const [a,b]=r.waiting
    assert.ok(a.table&&b.table&&a.table.side!==b.table.side)
    assert.ok(dist(a,b)>1.166&&dist(a,b)<1.852)
    assert.ok(r.blocked(a.x,a.z)&&r.blocked(b.x,b.z))
    for(let j=0;j<800;j++){
      r.update(.05,r.start)
      assert.ok(!(a.task.talking&&b.task.talking))
      if(a.task.talking)assert.ok(a.task.kind==='chat')
    }
    for(const n of r.waiting){
      const g=cast.create(n)
      next(r,n,'sip')
      update(g,n,2.13)
      const {cup,palm,bones}=g.userData
      assert.ok(cup.visible&&palm.visible)
      rim.set(0,.048,.042).applyMatrix4(cup.matrixWorld)
      mouth.set(0,.063,-.107).applyMatrix4(bones.head.matrixWorld)
      max=Math.max(max,mouth.distanceTo(rim))
      handle.set(.064,0,0).applyMatrix4(cup.matrixWorld)
      fingers.set(0,-.071,-.011).applyMatrix4(bones.handR.matrixWorld)
      grip=Math.max(grip,handle.distanceTo(fingers))
      next(r,n,'chat')
      update(g,n,4)
      assert.ok(!palm.visible)
      cup.getWorldPosition(rim)
      assert.ok(Math.abs(rim.y-(n.table.height+.047))<.007)
      cast.dispose(g)
    }
    r.dispose()
  }
  assert.ok(max<.006&&grip<.009,max+' '+grip)
  t.diagnostic('Контакт с чашкой, максимум у рта '+max.toFixed(4)+' м, у ручки '+grip.toFixed(4)+' м')
})

test('Хват штампа сохраняет геометрию одежды и касается заявления в ЗАГСе. В гостинице дают ключ',()=>{
  const r=location(1462),n=r.clerk
  const g=cast.create(n)
  next(r,n,'read')
  update(g,n,0)
  const {rig}=g.userData,body=rig.geometry
  next(r,n,'stamp')
  update(g,n,1)
  const {palm,workItem}=g.userData
  assert.ok(palm.visible&&workItem.visible)
  assert.equal(workItem.geometry.name,'seal')
  const tip=new Vector3(0,-.072,0).applyMatrix4(workItem.matrixWorld)
  assert.ok(Math.abs(tip.y-1.023)<.022&&Math.abs(tip.x-.229)<.171)
  assert.ok(Math.abs(tip.z-r.counter.z+1.336)<.131)
  assert.equal(rig.geometry.attributes.position,body.attributes.position)
  assert.equal(rig.geometry.index,body.index)
  assert.ok(rig.geometry.drawRange.count<body.drawRange.count)
  assert.equal(rig.geometry.userData.depthRange.full,rig.geometry.drawRange.count)
  next(r,n,'read')
  update(g,n,2)
  assert.ok(!palm.visible)
  assert.equal(rig.geometry,body)
  cast.dispose(g)
  r.dispose()
  const hotel=location(2166)
  assert.equal(hotel.waiting.length,2)
  assert.ok(hotel.waiting.every(q=>hotel.blocked(q.x,q.z)))
  const front=cast.create(hotel.clerk)
  hotel.react('buy')
  for(let i=0;i<27;i++)hotel.update(1/30,hotel.counter)
  update(front,hotel.clerk,4)
  assert.equal(front.userData.workItem.geometry.name,'key')
  cast.dispose(front)
  hotel.dispose()
})

test('Мастерские и студии имеют разные услуги и реквизит, проход к администратору свободен',()=>{
  for(const [id,t,mode] of [[55,0,'portrait'],[278,0,'cooking'],[1107,'Пульс-Радио','radio'],
    [1107,'Авторадио','radio'],[903,0,'television'],[1027,0,'print'],[363,0,'print'],
    [1282,0,'print'],[1824,'ЁЖ','print']]){
    const r=location(id,t)
    assert.equal(r.profile.mode,mode)
    assert.equal(r.profile.evidence,mode==='television'||mode==='cooking'?'part':'analogue')
    assert.ok(r.shop.price===65&&r.shop.loot===1150)
    if(id!==55)assert.notEqual(r.shop.item,'Фотокарточка')
    for(let z=r.counter.z;z<r.exit.z;z+=.089)assert.ok(!r.blocked(0,z,.447))
    if(mode==='portrait'||mode==='cooking'){
      const host=r.visitors.find(n=>n.job)
      assert.ok(host&&!r.blocked(host.x,host.z,.36))
      const g=cast.create(host)
      next(r,host,mode==='portrait'?'photo':'pour')
      update(g,host,2)
      if(mode==='portrait')assert.equal(g.userData.workItem.geometry.name,'camera')
      else assert.ok(g.userData.cup.visible&&g.userData.stream.visible)
      cast.dispose(g)
    }
    if(mode==='radio'||mode==='television'){
      assert.equal(r.waiting.length,2)
      assert.ok(r.waiting.every(n=>n.broadcast&&r.blocked(n.x,n.z)))
      for(let j=0;j<480;j++){
        r.update(.05,r.start)
        assert.ok(r.waiting.filter(n=>n.task.talking).length<=1)
      }
    }
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
})
