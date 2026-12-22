import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeRoom} from '../src/indoors/index.js'
import {identify} from '../src/indoors/profiles.js'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const branches=world.doors.flatMap(d=>d.tenants.filter(t=>t.type==='library').map(t=>[d,t]))

test('Все библиотеки доступны. Оба читателя сидят на защищённых местах и могут читать, слушать и писать',t=>{
  let peak=0,partial=0,variants=new Set()
  assert.ok(branches.length>=22)
  for(const [d,tenant] of branches){
    const r=makeRoom(d,tenant)
    assert.equal(r.profile.family,'library')
    assert.ok(r.width*r.depth<=r.footprint+.01)
    assert.equal(r.shop.price,0)
    assert.equal(r.shop.loot,0)
    assert.equal(r.clerk.clerkName,'Библиотекарь')
    assert.equal(r.waiting.length,2)
    if(r.profile.evidence==='part')partial++
    variants.add(r.profile.code)
    for(const n of r.waiting){
      assert.ok(n.reader&&n.seated)
      assert.ok(r.blocked(n.x,n.z))
    }
    const [a,b]=r.waiting
    assert.ok(dist(a,b)>1.24)
    const seen=new Set(),clerk=new Set()
    for(let i=0;i<1300;i++){
      r.update(1/20,r.start,940)
      for(const n of r.waiting)seen.add(n.task.kind)
      clerk.add(r.clerk.task.kind)
      for(const n of r.visitors){
        assert.ok(!r.blocked(n.x,n.z,.363))
        assert.ok(dist(a,n)>.581&&dist(b,n)>.581)
      }
    }
    for(const kind of ['read','write','listen'])assert.ok(seen.has(kind))
    for(const kind of ['read','stamp','write'])assert.ok(clerk.has(kind))
    const [o]=r.objects
    for(let i=0;i<=31;i++){
      const t=i/31
      assert.equal(r.blocked(0,r.counter.z+(r.exit.z-r.counter.z)*t,.38),false,d.id)
      assert.equal(r.blocked(o.x*t,o.z,.38),false,d.id)
    }
    assert.equal(o.ground,0)
    assert.ok(Math.abs(o.x)>1.56)
    let tri=0,draws=0
    for(const m of r.scene.children)if(m.isMesh){
      tri+=(m.count||1)*(m.geometry.index?.count??m.geometry.attributes.position.count)/3
      if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
      draws++
    }
    peak=Math.max(peak,tri)
    assert.ok(draws<=6&&tri<=34000)
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
  t.diagnostic(branches.length+' залов, '+partial+' по фото, '+variants.size+' вариантов, до '+peak+' треугольников без печати и персонажей')
})

test('Адрес определяет обстановку. В сельской и детской библиотеках нет подмены филиалов',()=>{
  const locations={1906:'columba',201:'marsu',2141:'art28',1849:'braille',2015:'children',2074:'wings',
    7475:'fil1',7476:'fil7',7477:'fil19',7478:'fil27',7479:'fil28',2118:'fil3',1292:'ruem'}
  for(const [id,code] of Object.entries(locations)){
    const d=world.doors[id]
    const b=d.tenants.find(t=>t.type==='library')
    assert.equal(identify(d,b).code,code)
    assert.equal(identify(d,{...b,addr:'Другой адрес, 10'}).evidence,'analogue')
  }
  const main=world.doors[1906]
  assert.equal(identify(main,main.tenants[0]).wing,'castle')
  const near=world.doors[563]
  assert.equal(identify(near,near.tenants[0]).evidence,'analogue')
})

test('Газетную вырезку листает только действие. После нахождения вещи объявление сменяется другим',()=>{
  const hints=[]
  const game=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(text,duration){if(duration===5500)hints.push(text)},sound:{fx(){},speak(){},stopVoice(){}}})
  game.load(true)
  for(const [id,phrase,type] of [[1906,'Карта памяти',5],[201,'объектив',4],[2074,'Аптечку',6],[2141,'пачку квитанций',3]]){
    const d=world.doors[id],tenant=d.tenants.find(t=>t.type==='library')
    Object.assign(game.player,{x:d.x,z:d.z,speed:0,car:null,ground:0})
    game.life.reset()
    game.enter(d,tenant)
    const room=game.room,[o]=room.objects
    Object.assign(game.player,{x:o.x,z:o.z})
    for(let i=0;i<33;i++)assert.equal(game.interaction?.[1],'look')
    const wallet=game.money
    hints.length=0
    for(let i=0;i<3;i++)game.action()
    assert.equal(new Set(hints).size,3)
    const around=game.stashes.filter(q=>q.type===type)
    if(id===1906)assert.match(hints[0],/Карта памяти/)
    for(const q of around)q.taken=true
    game.action()
    assert.ok(!hints.at(-1).includes(phrase))
    for(const q of around)q.taken=false
    assert.equal(game.money,wallet)
    Object.assign(game.player,room.counter)
    assert.equal(game.interaction?.[1],'counter')
    Object.assign(game.player,room.exit)
    assert.equal(game.interaction?.[1],'exit')
    game.action()
  }
})
