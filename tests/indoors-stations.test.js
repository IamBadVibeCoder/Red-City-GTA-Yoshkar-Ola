import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}
import {makeRoom,venue} from '../src/indoors/index.js'
import {order,stationMenu} from '../src/indoors/refreshment.js'
import {outsideLens} from '../src/render/window.js'
import {departureBoard} from '../src/indoors/station-board.js'
import {stationVoice,stationLines} from '../src/story/station.js'

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
const doors=[196,306,632,1582,1695,2052,2054,2479]
const album='Акварель «Палыч»',tape='Кассета «Последний рейс»',show='Календарик «Два вокзала»'
const snapshot=g=>structuredClone(g.runs)
function make(saved=null,free=true){
  const voice=[]
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(text){this.message=text},sound:{fx(){},speak(line){voice.push(line)},stopVoice(){}}})
  g.load(free,saved)
  g.voice=voice
  return g
}
function stand(g,o){
  Object.assign(g.player,{x:o.x,z:o.z,ground:0,y:0,speed:0})
}
function enter(g,id){
  if(g.room)g.leave()
  g.life.reset()
  const d=world.doors[id]
  const x=d.x+1.052*d.nx,z=d.z+1.052*d.nz
  stand(g,{x,z})
  g.player.ground=world.floor(x,z,0)
  g.fixtures.refresh(g.player)
  assert.equal(g.interaction?.[2]?.id,id,'Вход d'+id)
  g.action()
  assert.ok(g.room?.station,'Зал d'+id)
  return g.room
}
function press(g,id){
  const o=id==='counter'?g.room.counter:g.room.objects.find(a=>a.station===id)
  stand(g,o)
  assert.equal(g.interaction?.[1],'look',id)
  if(id!=='counter')assert.equal(g.interaction[2],o)
  g.action()
}
function run(g,seconds){
  for(let n=0;n<Math.ceil(seconds*30);n++)g.step(1/30,{})
}
function scene(g,line){
  const cam=new PerspectiveCamera(55,2.1,.08,1200)
  assert.equal(g.voice.at(-1),stationVoice[line])
  assert.ok(g.room.station.framed)
  assert.ok(g.room.drill(cam,g.player))
  assert.ok(Number.isFinite(cam.position.length()+cam.fov))
  assert.ok(cam.position.y>.38&&cam.position.y<g.room.height)
  assert.ok(Math.abs(cam.position.x)<g.room.width/2&&Math.abs(cam.position.z)<g.room.depth/2)
  assert.ok(cam.fov>20&&cam.fov<65)
}

// Actual reachable floor rather than distance from the entrance through
// furniture. All maps are traversed at 20 cm resolution with 40 cm clearance.
function reached(r){
  const n=Math.floor(r.width/.2),m=Math.floor(r.depth/.2),visited=new Uint8Array(n*m)
  const x=i=>(i%n-n*.5)*.2,z=i=>(Math.floor(i/n)-m*.5)*.2
  const queue=[Math.round(r.start.z/.2+m*.5)*n+Math.round(r.start.x/.2+n*.5)]
  visited[queue[0]]=1
  for(let i=0;i<queue.length;i++)for(const di of [1,-1,n,-n]){
    const j=queue[i]+di
    if(j>=0&&j<n*m&&!visited[j]&&!r.blocked(x(j),z(j),.4)){
      visited[j]=1
      queue.push(j)
    }
  }
  for(const a of [...r.objects,r.counter,r.exit]){
    assert.ok(!r.blocked(a.x,a.z,.428),a.station)
    assert.ok(queue.some(i=>Math.hypot(x(i)-a.x,z(i)-a.z)<.201),r.scene.name+' · '+a.station)
  }
}
test('Два вокзала и четыре остановки. Все интерактивные точки доступны, актёры сидят на креслах, стекло Куяра смотрит к путям',t=>{
  const totals=[]
  for(const id of doors){
    const d=world.doors[id]
    const tenant=d.tenants.find(t=>venue(t).category==='station')
    const r=makeRoom(d,tenant)
    assert.ok(r.station)
    reached(r)
    if(id===1582){
      const a=outsideLens(r,0),b=outsideLens(r,1)
      assert.ok(a.dx*b.dz-a.dz*b.dx<-.99)
      assert.equal(world.blocked(a.x,a.z,.224),false)
      assert.equal(world.blocked(b.x,b.z,.224),false)
    }
    if(id===196||id===2052||id===2054){
      assert.ok(r.queue?.members.length>=2)
      assert.equal(r.waiting.length,4)
      assert.equal(r.profile.evidence,'hall')
    }
    for(const n of r.waiting)assert.ok(r.blocked(n.x,n.z,.23)&&n.seated)
    let count=0,batches=0
    for(const m of r.scene.children)if(m.isMesh){
      if(m.isInstancedMesh)batches++
      const geom=m.geometry
      count+=(m.count||1)*(geom.index?.count||geom.attributes.position.count)/3
      if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    }
    assert.ok(batches<=6&&count<=70000)
    totals.push(id+' — '+count)
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
  t.diagnostic(totals.join(', '))
})
test('Игровые минуты на табло, полночь, посадка, день, объявления дежурной и отсутствие дублей',()=>{
  const board=departureBoard('rail')
  board.tick(19*60+13)
  assert.equal(board.rows[0].voice,'moscow')
  assert.equal(board.rows[0].boarding,true)
  const same=board.rows
  assert.ok(!board.tick(19*60+13.99))
  assert.equal(same,board.rows)
  board.tick(19*60+26)
  assert.match(board.message,/отправление/)
  board.tick(1439.812)
  assert.ok(board.rows.every(r=>r.tomorrow))
  board.tick(1440.21)
  assert.equal(board.clock,'00:00')
  assert.ok(board.rows.every(r=>!r.tomorrow))
  const g=make()
  g.minutes=19*60+13
  const r=enter(g,196)
  run(g,9)
  assert.equal(r.station.board.minute,Math.floor(g.minutes))
  assert.equal(g.voice.at(-1),stationVoice.moscow)
  run(g,37)
  assert.equal(g.voice.filter(v=>v===stationVoice.moscow).length,1)
  g.minutes=12*60+22
  enter(g,2052)
  run(g,9)
  assert.equal(g.voice.at(-1),stationVoice.kazan)
  press(g,'timetable')
  assert.ok(g.room.station.framed)
  assert.equal(g.money,2200)
  g.leave()
})
test('Выход на другую сторону с обеих сторон вокзалов и доступ в кассу d13-g1 через каждую дверь',()=>{
  for(const [a,b] of [[196,7426],[2054,7438]])for(const [i,j] of [[a,b],[b,a]]){
    const g=make()
    const r=enter(g,i)
    assert.equal(r.door.id,a)
    assert.equal(g.otherExit.id,j)
    assert.ok(g.otherExit.exitLabel&&g.door.exitLabel)
    stand(g,r.exit)
    assert.equal(g.interaction?.[0],'Выбрать выход')
    const to=g.otherExit
    g.leave(true,false,to)
    assert.ok(dist(g.player,to)<2&&!g.room)
    assert.ok(!world.blocked(g.player.x,g.player.z,.318))
  }
  for(const id of [2052,2054,7438]){
    const campaign={id:'d13-g1',version:2,choices:{witness:0,bargain:1}}
    const g=make({story:{campaign}},false)
    assert.equal(g.goal.id,campaign.id)
    const r=enter(g,id)
    assert.ok(g.atMissionShop)
    assert.equal(r.station.guide,undefined)
    stand(g,r.counter)
    assert.equal(g.interaction?.[1],'shop')
    g.action()
    assert.equal(g.goal?.id,'d13-g2')
    assert.deepEqual(g.stationStories,{})
    g.leave()
  }
})
test('Акварель и кассета можно вернуть в любом порядке. Сохранение после каждого поручения и повторное прослушивание',()=>{
  for(const outer of [[196,2054],[2052,7426]]){
    let g=make()
    const old=enter(g,306)
    assert.equal(old.shop.loot,0)
    press(g,'counter')
    scene(g,'keeper')
    press(g,'tape')
    assert.ok(!g.inventory[show])
    let previous
    for(const id of outer){
      const art=id===196||id===7426,story=art?'rail':'bus',reward=art?album:tape
      const r=enter(g,id)
      assert.ok(r.station.guide)
      const shelf=r.objects.find(o=>o.station==='shelf')
      assert.equal(shelf.read(g),'')
      press(g,'shelf')
      assert.ok(!g.stationStories[story])
      press(g,'traveller')
      scene(g,art?'kate':'driver')
      assert.equal(r.station.guide.point.x,shelf.x)
      assert.equal(g.stationStories[story],1)
      assert.equal(shelf.read(g),'')
      const next=make(snapshot(g))
      g.leave()
      g=next
      const view=enter(g,id===2052?7438:id)
      const prop=view.scene.getObjectByName(art?'Альбом с лентой':'Копия кассеты')
      assert.ok(prop.visible)
      press(g,'shelf')
      scene(g,art?'album':'tape')
      assert.ok(prop.visible)
      assert.equal(shelf.read(g),'')
      run(g,3)
      assert.equal(prop.visible,false)
      assert.equal(g.stationStories[story],2)
      assert.equal(g.inventory[reward],undefined)
      const saved=make(snapshot(g))
      g.leave()
      g=saved
      const current=enter(g,id)
      assert.equal(current.scene.getObjectByName(prop.name).visible,false)
      press(g,'traveller')
      scene(g,art?'portrait':'copy')
      assert.equal(g.inventory[reward],1)
      assert.equal(g.posts[0].place,previous?'306':art?'2054':'196')
      press(g,'traveller')
      assert.equal(g.inventory[reward],1)
      enter(g,306)
      press(g,'counter')
      scene(g,previous?'keeperReady':art?'halfArt':'halfTape')
      assert.equal(g.inventory[show],undefined)
      previous=reward
    }
    const deck=g.room.scene.getObjectByName('Последний рейс')
    const pose=deck.instanceMatrix.array.slice()
    press(g,'tape')
    scene(g,'last')
    run(g,.33)
    assert.notDeepEqual(deck.instanceMatrix.array,pose)
    assert.equal(g.inventory[show],1)
    run(g,6)
    assert.equal(g.room.station.framed,false)
    const once=g.posts.length
    press(g,'tape')
    assert.equal(g.posts.length,once)
    assert.equal(g.inventory[show],1)
    const reload=make(snapshot(g))
    g.leave()
    g=reload
    enter(g,306)
    press(g,'counter')
    scene(g,'after')
    assert.equal(g.inventory[show],1)
    g.leave()
  }
})
test('Открытки только с четырёх небольших станций, старый формат записи и покупка горячего напитка',()=>{
  const g=make({explore:{money:1100,hp:54}})
  for(const [i,id] of [2479,1695,632,1582].entries()){
    const r=enter(g,id)
    if(id===2479){
      assert.equal(r.shop.loot,0)
      press(g,'counter')
      press(g,'counter')
      assert.equal(g.inventory['Билетик «Ключевая»'],1)
      assert.match(r.station.board.message,/Из Куяра/)
    }
    press(g,'postcard')
    assert.equal(g.inventory['Открытка · '+r.scene.name],1)
    assert.equal(g.inventory['Набор «Четыре станции»'],i===3?1:undefined)
    press(g,'postcard')
    assert.equal(g.inventory['Открытка · '+r.scene.name],1)
    press(g,'timetable')
    g.leave()
  }
  const r=enter(g,7426)
  const coffee=r.objects.find(o=>o.menu==='machine')
  assert.deepEqual(stationMenu(g,coffee).map(t=>t.id),['coffee','cocoa','tea'])
  assert.equal(order(g,r,'coffee',false,coffee),undefined)
  stand(g,coffee)
  assert.equal(order(g,r,'bun',false,coffee),undefined)
  const sale=order(g,r,'coffee',false,coffee)
  assert.ok(sale?.gained>0&&g.money===1100-sale.item.price)
  g.leave()
  assert.equal(order(g,r,'coffee',false,coffee),undefined)
})
test('Вокзалы. Каждый голос и объявление имеют уникальную локальную дорожку',()=>{
  const folder=new URL('../public/voices/station/',import.meta.url)
  assert.equal(stationLines.length,29)
  const files=stationLines.map(line=>line.voice.slice(15)).sort()
  assert.deepEqual(readdirSync(folder).filter(n=>n.endsWith('.mp3')).sort(),files)
  for(const line of stationLines){
    const clip=readFileSync(new URL('../public/'+line.voice,import.meta.url))
    assert.ok(clip.length>2500&&clip.toString('utf8',0,3)==='ID3')
  }
})
test('Посадка в обоих залах. Пассажир отвечает на объявление, встаёт, пропускает героя и доходит до двери',()=>{
  for(const [id,minutes] of [[196,19*60+17],[2054,12*60+24]]){
    const g=make()
    g.minutes=minutes
    const r=enter(g,id),d=r.station.departure,n=d.actor
    const hands=r.scene.getObjectByName('Вокзальные часы').geometry.attributes.position
    const clock=hands.array.slice()
    assert.ok(n.seated)
    run(g,9.816)
    assert.equal(d.trip.name,id===196?'Москва':'Казань')
    assert.notDeepEqual(hands.array,clock)
    stand(g,id===196?{x:2.136,z:1.088}:{x:.887,z:3.711})
    run(g,6)
    assert.equal(d.phase,'walk')
    assert.ok(n.speed<.001&&dist(n,g.player)>.7)
    stand(g,r.counter)
    for(let i=0;i<420&&!n.offstage;i++){
      const before={x:n.x,z:n.z}
      g.step(1/30,{})
      assert.ok(!r.blocked(n.x,n.z,.167))
      assert.ok(dist(n,before)<.072)
    }
    assert.equal(d.phase,'gone')
    assert.equal(n.offstage,true)
    assert.equal(n.seated,0)
    assert.equal(n.speed,0)
    assert.ok(dist(n,r.exit)<.876)
    g.leave()
  }
})

test('Путевые заметки. Рамка ждёт настоящий поезд, не принимает кадр с путей, сквозь машину или без участия героя',async()=>{
  const {platformSpot,trainSubject,trainFrame,cameraPlatform,restoreStation}=await import('../src/station-frame.js')
  const g=make()
  enter(g,306)
  press(g,'frame')
  assert.equal(g.stationStories.forKate,undefined)
  g.inventory[show]=g.inventory[album]=g.inventory[tape]=1
  press(g,'frame')
  scene(g,'frame')
  assert.equal(g.stationStories.forKate,true)
  g.leave()
  const spot=platformSpot(g)
  assert.ok(!world.blocked(spot.x,spot.z,.6))
  const t=g.life.trains[0]
  stand(g,t.route.platforms[0])
  assert.equal(cameraPlatform(g),undefined)
  stand(g,spot)
  assert.equal(cameraPlatform(g),t)
  assert.equal(trainSubject(g),undefined)
  run(g,22)
  assert.equal(t.available,true)
  assert.equal(g.interaction?.[1],'photo')
  const q=trainSubject(g)
  assert.ok(q)
  const eye={x:spot.x,z:spot.z,y:1.67}
  g.graphics={camera:{position:eye},project(){return {x:0,y:0,visible:false}}}
  g.openCamera()
  assert.equal(trainFrame(g),'framing')
  assert.equal(g.zoom,q.zoom)
  g.graphics.project=o=>({x:422,y:195,visible:o.x===q.x})
  const car={x:(q.x+eye.x)/2,z:(q.z+eye.z)/2,yaw:0,variant:4,transit:true,hp:100}
  g.life.cars.push(car)
  assert.equal(trainFrame(g),'traffic')
  g.life.cars.pop()
  assert.equal(trainFrame(g),'ready')
  const pic='data:image/jpeg;base64,UkNE'
  g.snapshot=stamp=>{assert.equal(stamp,false);return pic}
  g.shootPhoto()
  assert.equal(g.stationStories.printShot?.pic,pic)
  assert.ok(!g.stationStories.forKate)
  g.photos=[]
  g.save()
  const h=make(snapshot(g))
  assert.equal(h.stationStories.printShot.pic,pic)
  assert.equal(restoreStation({printShot:{pic:'https://example.org/',at:124}}).printShot,undefined)
  enter(h,306)
  press(h,'frame')
  scene(h,'print')
  assert.equal(h.stationStories.forKate,undefined)
  h.leave()
})
