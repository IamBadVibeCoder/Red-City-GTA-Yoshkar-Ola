import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {makeRoom} from '../src/indoors/index.js'
import {identify} from '../src/indoors/profiles.js'
import {Run} from '../src/run.js'
import {Graphics} from '../src/render/graphics.js'
import {bearing} from '../src/render/mesh.js'
import {World,dist} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
const door=world.doors[1558],tenant=door.tenants[0]

test('В музее Эшкинина, 10А лестницы открываются на разные уровни, на спуске нет ложного пола',t=>{
  const room=makeRoom(door)
  assert.equal(room.profile.code,'archaeology')
  assert.deepEqual(room.profile.floors,['analogue','part','part'])
  assert.notEqual(identify(door,{...tenant,addr:'улица Эшкинина, 10'})?.code,room.profile.code)
  assert.ok(room.width*room.depth<=room.footprint)
  assert.ok(room.height<=door.b.h+.24)
  const {balcony:b}=room
  const {rise,flights}=b
  assert.equal(flights.length,2)
  assert.equal(room.objects.length,7)
  const figures=room.scene.getObjectByName('Экспонаты · Ткань и металл')
  assert.ok(figures.geometry.index.count>3000)
  assert.ok(room.scene.getObjectByName('Стекло выставочных витрин').material.transparent)
  for(const s of flights){
    assert.ok(room.blocked(s.x,s.start+.118,.394,s.to))
    assert.ok(room.blocked(s.x,s.end-.116,.394,s.from))
    assert.ok(room.blocked(s.x+s.width*.5,s.end+.146,.396,s.to))
    const third=s.from===0?2*rise:0
    assert.ok(!room.blocked(s.x,.402,.396,third))
    for(const dir of [1,-1]){
      let h=dir>0?s.from:s.to
      for(let i=0;i<94;i++){
        const f=dir>0?i/93:1-i/93
        const z=s.start+.531-(s.start-s.end+1.062)*f
        assert.ok(!room.blocked(s.x,z,.398,h),[s.x,z,h].join(' '))
        const next=room.floor(s.x,z,h)
        assert.ok(Math.abs(next-h)<.048)
        assert.ok(room.headroom(s.x,z,h)-next>2.82)
        h=next
      }
      assert.equal(h,dir>0?s.to:s.from)
    }
  }
  for(const o of room.objects){
    assert.ok(o.prompt)
    assert.equal(room.blocked(o.x,o.z,.394,o.ground),false,o.prompt)
    assert.equal(room.floor(o.x,o.z,o.ground),o.ground)
  }
  for(const n of room.waiting)assert.ok(room.blocked(n.x,n.z,.343,n.ground)&&n.seated)
  let draws=0,tri=0
  for(const m of room.scene.children)if(m.isMesh){
    const g=m.geometry
    draws++
    tri+=(m.isInstancedMesh?m.count:1)*(g.index?.count??g.attributes.position.count)/3
    for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
    if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    else{
      g.computeBoundingBox()
      const {min,max}=g.boundingBox
      assert.ok(min.z>=-room.depth*.5&&max.z<=room.depth*.5,m.name)
      assert.ok(min.x>=-room.width*.5&&max.x<=room.width*.5,m.name)
      assert.ok(min.y>=0&&max.y<=room.height,m.name)
    }
  }
  assert.ok(draws<=11&&tri<68900)
  t.diagnostic(draws+' мешей, '+tri+' треугольников без печати и персонажей')
  room.dispose()
  assert.equal(room.scene.children.length,0)
})

test('Оба марша и обратный путь по настоящей физике. Один и тот же квадрат на разных этажах даёт правильную подпись',()=>{
  const texts=[]
  const game=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(text,duration){if(duration===5500)texts.push(text)},sound:{fx(){},speak(){},stopVoice(){}}})
  game.load(true)
  game.graphics=Object.assign(Object.create(Graphics.prototype),{
    world,camera:new PerspectiveCamera(55,innerWidth/innerHeight,.08,1200)})
  const p=game.player
  Object.assign(p,{x:door.x,z:door.z,speed:0,car:null,ground:0})
  game.life.reset()
  game.enter(door,tenant)
  const r=game.room,b=r.balcony
  const [a,c]=b.flights
  function walk(x,z){
    const target={x,z}
    for(let i=0;i<336&&dist(p,target)>.094;i++){
      game.cameraYaw=bearing(p,target)
      game.step(1/36,{forward:1})
      if(i%11===0){
        game.graphics.lens(game)
        assert.ok(game.graphics.camera.position.toArray().every(Number.isFinite))
      }
    }
    assert.ok(dist(p,target)<.12,'Остановка у '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
  }
  function read(prompt,trial){
    const o=r.objects.find(q=>q.prompt===prompt)
    assert.ok(o)
    walk(o.x,o.z)
    assert.equal(game.interaction?.[0],prompt)
    assert.equal(game.interaction?.[1],'look')
    assert.equal(p.ground,o.ground)
    const wallet=game.money
    game.action()
    assert.equal(game.money,wallet)
    assert.ok(texts.at(-1)?.includes(trial),prompt)
  }
  const upper=a.end-1.771,bottom=a.start+1.376
  walk(0,bottom)
  walk(a.x,bottom)
  walk(a.x,upper)
  assert.equal(p.ground,b.rise)
  assert.equal(b.upstairs.ground,b.rise)
  read('Осмотреть жилище','очаг')
  read('Рассмотреть вышивку','птица')
  walk(0,upper)
  walk(0,bottom)
  walk(c.x,bottom)
  walk(c.x,upper)
  assert.equal(p.ground,2*b.rise)
  assert.equal(b.upstairs.ground,p.ground)
  read('Рассмотреть фотоаппарат','фотографа')
  read('Прочитать машинописный лист','мяукнул')
  read('Осмотреть счёты','прилавке')
  walk(-4.33,upper)
  walk(c.x,upper)
  walk(c.x,bottom)
  assert.equal(p.ground,b.rise)
  walk(0,bottom)
  walk(0,upper)
  walk(a.x,upper)
  walk(a.x,bottom)
  walk(0,bottom)
  walk(0,r.counter.z)
  assert.equal(game.interaction?.[1],'counter')
  walk(0,r.exit.z)
  assert.equal(game.interaction?.[1],'exit')
  game.action()
  assert.ok(!game.room)
})
