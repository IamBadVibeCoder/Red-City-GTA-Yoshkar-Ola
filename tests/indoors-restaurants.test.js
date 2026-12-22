import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {World,dist} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {restaurantPlan} from '../src/indoors/restaurant-plan.js'
import {order,localMenu,stationMenu} from '../src/indoors/refreshment.js'
import {Cast} from '../src/render/people.js'
import library from '../public/actors-v6.json' with {type:'json'}
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive)
const all=world.doors.flatMap(d=>d.tenants.filter(t=>restaurantPlan(d,t)).map(t=>({t,d})))
function visit(id,name){
  const {d,t}=all.find(a=>a.d.id===id&&(!name||a.t.name===name))
  const r=makeRoom(d,t),cam=new PerspectiveCamera(58,2,.017,85)
  const p={...r.start,hp:79,y:0,ground:0,role:'Даня',speed:0}
  const move=o=>Object.assign(p,{x:o.x,z:o.z})
  const lines=[]
  const g={door:d,tenant:t,room:r,player:p,money:2500,inventory:{},saves:0,
    sound:{fx(){}},save(){this.saves++},roomLine(l){if(l)lines.push(l)}}
  const at=(key,i=0)=>r.objects.filter(o=>o.station===key)[i]
  const frame=(dt=1/30)=>r.update(dt,p,952)
  return {r,g,p,t,move,cam,frame,at,lines}
}

// Some counters line up with a table when viewed from the entrance.
// Flood the walkable floor instead of assuming a straight sightline.
function reachable(r){
  const step=.145,radius=.395,half=step*.5
  const w=Math.ceil(r.width/step),d=Math.ceil(r.depth/step)
  const from=(x,z)=>Math.round((z+r.depth/2)/step)*w+Math.round((x+r.width/2)/step)
  const bag=[from(r.start.x,r.start.z)],visited=new Uint8Array(w*d)
  for(let i=0;i<bag.length;i++){
    const u=bag[i]
    if(visited[u]||u<0||u>=w*d)continue
    visited[u]=1
    const x=(u%w)*step-r.width/2,z=Math.floor(u/w)*step-r.depth/2
    if(r.blocked(x,z,radius))continue
    visited[u]=2
    bag.push(u+w,u-w,u+1,u-1)
  }
  return p=>!r.blocked(p.x,p.z,radius-half*.1)&&visited[from(p.x,p.z)]===2
}

test('Прямая привязка проверенных залов не переносится на соседей',()=>{
  for(const [id,house] of [[16,'mountain'],[1356,'silk'],[2161,'china'],[1951,'bamboo'],[2426,'dynasty'],
    [359,'guests'],[731,'onar'],[1604,'ram'],[1586,'vine'],[340,'sakura'],[1289,'milano'],[737,'chicago']]){
    const {d,t}=all.find(a=>a.d.id===id)
    assert.equal(restaurantPlan(d,t).house,house)
    assert.equal(restaurantPlan(d,t).evidence,'hall')
    assert.notEqual(restaurantPlan(d,{...t,addr:'Другой квартал'})?.evidence,'hall')
    assert.equal(restaurantPlan(d,{...t,type:'hardware'}),undefined)
  }
  const exact=[[1422,'Советская улица, 128/1'],[2082,'бульвар Чавайна, 33/1'],[2449,'улица Логинова, 10/1'],
    [1641,'улица Карла Либкнехта, 67'],[2318,'улица Йывана Кырли, 7']]
  for(const [id,address] of exact){
    const {d,t}=all.find(a=>a.d.id===id)
    assert.equal(t.addr||d.b.addr,address)
    assert.notEqual(restaurantPlan(d,t).evidence,'hall')
  }
  assert.equal(all.filter(a=>a.d.id===1063).length,1)
  assert.equal(all.find(a=>a.d.id===7568).t.name,'Сабджой')
})

test('Посетители, меню, стойки, все интерактивные объекты и бюджет залов',t=>{
  let max=0,count=0,visitors=0,draws=0
  const stats={}
  for(const {d,t:tenant} of all){
    const {r,g}=visit(d.id,tenant.name),label=d.id+' '+tenant.name
    try{
      const k=r.profile.route
      stats[k]=(stats[k]||0)+1
      const canReach=reachable(r)
      assert.equal(r.blocked(r.clerk.x,r.clerk.z,.42),false,label+' рабочее место')
      for(const o of [r.counter,r.exit,...r.objects||[]]){
        assert.ok(canReach(o),label+' '+o.prompt+' ['+o.x+','+o.z+']')
        if(!o.prompt)continue
        count++
        assert.ok(dist(o,r.counter)>1.82,label+' совпадение с кассой')
        assert.ok(dist(o,r.exit)>1.32,label+' совпадение с выходом')
        if(o.station==='screen'||o.station==='dining')assert.ok(stationMenu(g,o).length>=8,label)
      }
      assert.ok(localMenu(g).length>=8,label)
      assert.ok(localMenu(g).every(a=>a.id&&a.price>0&&a.heal>0),label)
      assert.ok(r.visitors.length<=4,label)
      assert.ok(r.waiting.length<=4,label)
      for(const n of r.waiting)assert.ok(r.blocked(n.x,n.z),label)
      visitors+=r.visitors.length+r.waiting.length
      let tris=0,batches=0
      r.scene.traverse(n=>{
        if(!n.isMesh)return
        tris+=(n.count??1)*(n.geometry.index?.count??n.geometry.attributes.position.count)/3
        batches++
      })
      max=Math.max(max,tris);draws=Math.max(draws,batches)
      assert.ok(tris<=64000,label+' '+tris)
      assert.ok(batches<=6,label+' '+batches)
    }finally{
      r.dispose()
      assert.equal(r.scene.children.length,0,label)
    }
  }
  assert.ok(all.length>=74)
  assert.ok(stats.table>=18&&stats.court===8&&stats.buffet>=10)
  t.diagnostic(JSON.stringify({rooms:all.length,count,visitors,max,draws,stats}))
})

test('Фуд-корт доступен из атриума. У восьми арендаторов можно купить только их блюда',()=>{
  const {r,g,p,move}=visit(2042,'БлинБери')
  const main=world.doors[2040]
  const lobby=makeRoom(main,main.tenants.find(t=>t.name==='Эссен'))
  assert.ok(lobby.portals.some(o=>o.food))
  assert.ok(lobby.directory.some(a=>a.tenant===g.tenant))
  const secondary=r.objects.filter(o=>o.seller)
  assert.equal(secondary.length,7)
  const menus=[localMenu(g)]
  assert.ok(r.queue?.members.length===2)
  assert.equal(r.visitors.filter(n=>n.job==='outlet').length,2)
  for(const o of secondary){
    const prices=stationMenu(g,o)
    const wrong=localMenu(g).find(i=>!prices.includes(i))
    menus.push(prices)
    const other=secondary.find(e=>e!==o&&dist(o,e)>1.64)
    g.money=900;p.hp=42
    move(o)
    assert.equal(order(g,r,wrong.id,false,o),undefined)
    assert.equal(order(g,r,prices[0].id,false,{...o}),undefined)
    assert.equal(order(g,r,prices[0].id,false,other),undefined)
    assert.equal(order(g,r,prices[0].id),undefined)
    assert.equal(g.money,900)
    assert.equal(order(g,r,prices[0].id,false,o)?.gained,prices[0].heal)
    assert.equal(g.money,900-prices[0].price)
    assert.equal(g.room,r)
  }
  assert.equal(new Set(menus.map(a=>a.map(c=>c.id).join('/'))).size,8)
  const shell=visit(2042,'Мидийное место')
  assert.equal(shell.r.profile.route,'table')
  assert.equal(localMenu(shell.g)[0].id,'shell')
  assert.equal(stationMenu(shell.g,secondary[0]).length,0)
  r.dispose();lobby.dispose();shell.r.dispose()
  const bistro=visit(2318)
  const coffee=bistro.r.objects.find(o=>o.seller)
  assert.equal(stationMenu(bistro.g,coffee)[0].id,'coffee')
  const barista=bistro.r.visitors.find(n=>n.job==='outlet'&&n.seller===coffee.seller)
  assert.equal(barista?.clerkName,'Бариста')
  assert.equal(bistro.r.react('buy',coffee.seller)?.actor,barista)
  assert.equal(localMenu(bistro.g)[0].id,'burger')
  bistro.r.dispose()
})

test('Официант подаёт заказ со стороны столика. Движение, тревога и выход завершают позу',()=>{
  for(const {d,t} of all.filter(a=>restaurantPlan(a.d,a.t).route==='table')){
    const {r,g,p,move,at,cam,frame,lines}=visit(d.id,t.name)
    const o=at('dining'),food=localMenu(g)[0],host=r.visitors.find(n=>n.job==='server')
    const count=r.waiting.length,resources=r.scene.children.length
    const place=()=>r.scene.getObjectByName('Заказ на двенадцатый стол')
    const diner=()=>r.waiting.find(n=>n.diningDani)
    move(o)
    assert.ok(order(g,r,food.id,false,o),d.id+' '+t.name)
    assert.ok(o.busy&&diner()&&place()&&host,d.id+' '+t.name)
    assert.equal(order(g,r,food.id,true,o),undefined)
    assert.equal(g.saves,1)
    let moved=0,passed=false
    for(let i=0;i<240;i++){
      const before=host.z
      frame()
      moved+=Math.abs(host.z-before)
      assert.ok(!r.blocked(host.x,host.z,.36),d.id+' '+t.name)
      if(!o.busy)break
      assert.ok(r.drill(cam,p))
      assert.ok(cam.position.toArray().every(Number.isFinite))
      if(diner().task.weight>.5){
        assert.ok(Math.abs(place().position.y-.81)<.005)
        passed=true
      }
    }
    assert.ok(moved>1.55&&passed&&!o.busy,d.id+' '+t.name)
    assert.ok(!place()&&!diner()&&!r.drill(cam,p))
    assert.equal(lines.at(-1)?.actor,host)
    assert.equal(r.scene.children.length,resources)
    assert.equal(r.waiting.length,count)
    for(const cancel of ['move','manual','alarm','dispose']){
      move(o);p.hp=100
      assert.ok(order(g,r,food.id,false,o))
      frame()
      if(cancel==='move')p.z+=.258
      if(cancel==='manual')o.read(g)
      if(cancel==='alarm')r.alarm=true
      if(cancel==='dispose')r.dispose()
      else frame()
      assert.ok(!o.busy&&!diner()&&!place())
      r.alarm=false
    }
    assert.equal(r.scene.children.length,0)
  }
})

test('Даня и официант. Движение подноса синхронно с ладонями, без повреждения скелета',t=>{
  const {r,g,move,at,frame}=visit(1951)
  const o=at('dining')
  move(o)
  assert.ok(order(g,r,'pho',false,o))
  const host=r.visitors.find(n=>n.job==='server')
  const actor=[r.waiting[0],host]
  const cast=new Cast(library,true),rigs=actor.map(a=>cast.create(a))
  const palm=new Vector3()
  let max=0
  try{
    for(let f=0;f<195;f++){
      frame()
      for(let i=0;i<2;i++){
        const n=actor[i],group=rigs[i]
        n.seatLOD=f>63&&f<99?1:0
        cast.pose(group,n,f/30,1/30)
        group.updateMatrixWorld(true)
        const bones=group.userData.bones
        for(const b of Object.values(bones))assert.ok(b.matrixWorld.elements.every(Number.isFinite))
        if(i===1&&f>9&&f<72){
          const dish=r.scene.getObjectByName('Заказ на двенадцатый стол')
          for(const hand of [bones.handL,bones.handR]){
            hand.localToWorld(palm.set(0,-.071,-.011))
            max=Math.max(max,palm.distanceTo(dish.position))
          }
        }
      }
    }
    t.diagnostic('Максимальный вынос ладони от центра подноса '+Math.round(1000*max)+' мм')
    assert.ok(max>.109&&max<.244)
  }finally{rigs.forEach(a=>cast.dispose(a));r.dispose()}
})

test('Настенные тарелки. Неверный ответ сбрасывает попытку, приз единожды',()=>{
  const {r,g,at}=visit(1604)
  const tap=i=>at('plate',i).read(g)
  assert.match(tap(0),/чёрного/)
  assert.match(tap(2),/влево/)
  assert.match(tap(1),/Не угадали/)
  for(let k=0;k<2;k++){
    tap(2);tap(0);tap(1)
    assert.equal(g.inventory['Оловянный барашек'],1)
  }
  assert.equal(g.saves,1)
  r.dispose()
})

test('Аквариум и кофейная мастерская. Паузы, промах, три подачи и сброс камеры',()=>{
  const {r,g,p,move,at,cam,frame}=visit(1951)
  const o=at(undefined)
  move(o)
  const mesh=r.scene.getObjectByName('Золотые рыбки')
  const start=mesh.instanceMatrix.array.slice()
  o.read(g);frame(.165)
  assert.ok(r.drill(cam,p))
  assert.notDeepEqual(mesh.instanceMatrix.array,start)
  assert.match(o.read(g),/сыты/)
  for(let j=0;j<90;j++)frame(.08)
  assert.ok(!r.drill(cam,p))
  r.dispose()
  for(const d of [65,172,1748]){
    const s=visit(d)
    const key=s.at('foam')
    s.move(key)
    key.read(s.g)
    s.frame(0)
    assert.match(key.read(s.g),/мимо/)
    for(let i=0;i<3;i++){
      for(let j=0;j<180&&key.prompt!=='Лить молоко';j++)s.frame(1/30)
      assert.ok(s.r.drill(cam,s.p))
      assert.equal(key.prompt,'Лить молоко')
      key.read(s.g)
    }
    assert.ok(s.r.scene.getObjectByName('Молочная пенка').visible)
    for(let j=0;j<60;j++)s.frame(.1)
    assert.ok(!s.r.drill(cam,s.p)&&!s.r.scene.getObjectByName('Молочная пенка').visible)
    key.read(s.g)
    s.p.x+=2
    s.frame()
    assert.ok(!s.r.drill(cam,s.p))
    assert.equal(s.g.money,2500)
    s.r.dispose()
  }
})

test('Линия раздачи. Четыре заявки, ошибки, награда один раз на всю сеть', t=>{
  let orders=0
  for(const {d,t:tenant} of all.filter(a=>restaurantPlan(a.d,a.t).route==='buffet')){
    const {r,g,p,move,at,frame,cam}=visit(d.id,tenant.name)
    const key='Значок «Обед на колёсах»'
    const ticket=at('ticket'),pans=r.objects.filter(o=>o.station==='pan')
    const name=()=>r.scene.getObjectByName('Обед на колёсах')
    const press=o=>{move(o);frame();return o.read(g)}
    assert.equal(pans.length,4)
    assert.equal(ticket.read(g),'')
    for(let i=0;i<4;i++){
      const call=press(i?pans[0]:ticket)
      assert.match(call,/пожалуйста/)
      assert.ok(name())
      const right=pans.filter(o=>call.includes(o.prompt.slice('Взять '.length)))
      assert.equal(right.length,3)
      const wrong=pans.find(o=>!right.includes(o))
      assert.match(press(wrong),/лишнее/)
      assert.match(press(ticket),/лишнее/)
      assert.equal(g.money,i?2650:2500)
      let tray=name(),freed=0
      tray.geometry.addEventListener('dispose',()=>freed++)
      const response=press(wrong)
      assert.equal(freed,1)
      assert.match(response,/пусто/)
      for(const o of right){
        const x=name().position.x
        press(o)
        frame(.092)
        assert.ok(r.drill(cam,p))
        assert.ok(Math.abs(name().position.x-o.x)<Math.abs(x-o.x)+.01)
      }
      assert.equal(ticket.prompt,'Отдать собранный обед')
      assert.match(press(wrong),/заполнен/)
      assert.equal(ticket.read(g),'')
      assert.match(press(ticket),i?/Обед готов/:/150 ₽/)
      assert.equal(g.inventory[key],1)
      assert.equal(g.money,2650)
      assert.equal(g.saves,1)
      assert.ok(!name()&&!r.drill(cam,p))
      orders++
    }
    press(ticket)
    press(pans[0])
    r.alarm=true
    frame(.073)
    assert.ok(!name())
    assert.equal(press(ticket),'')
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
  t.diagnostic('Полностью собрано '+orders+' заказов.')
})

test('Узоры на пенке сменяются после полного рисунка, при тревоге всё убирается',()=>{
  const {r,p,g,move,at,cam,frame}=visit(1748)
  const key=at('foam')
  move(key)
  const designs=[]
  for(const name of ['лист','сердце','тюльпан']){
    assert.ok(key.prompt.includes(name))
    key.read(g)
    const pen=r.scene.getObjectByName('Молочная пенка')
    for(let i=0;i<3;i++){
      for(let j=0;j<180&&key.prompt!=='Лить молоко';j++)frame(1/30)
      assert.ok(r.drill(cam,p))
      assert.equal(key.prompt,'Лить молоко')
      key.read(g)
    }
    for(let j=0;j<31;j++)frame(1/30)
    assert.equal(key.prompt,'Полюбоваться и отойти')
    designs.push(pen.instanceMatrix.array.slice())
    key.read(g)
    assert.ok(!pen.visible&&!r.drill(cam,p))
  }
  assert.notDeepEqual(designs[0],designs[1])
  assert.notDeepEqual(designs[1],designs[2])
  assert.match(key.prompt,/лист/)
  key.read(g)
  r.alarm=true
  frame(.073)
  assert.ok(!r.drill(cam,p))
  r.dispose()
})


test('Портрет у мотоцикла. Альбом ограничен, поза и камера сбрасываются даже при сбое захвата',()=>{
  const {p,r,cam,g,frame,at,move}=visit(737)
  const booth=at('cruiser'),before=r.waiting.slice()
  g.photos=Array.from({length:8},(_,i)=>({label:'Прошлое '+i,pic:'Кадр '+i}))
  g.minutes=792
  let fn=0
  g.snapshot=stamp=>{
    assert.equal(stamp,false)
    assert.equal(r.photoSpot,booth)
    assert.equal(r.waiting[0].appearance,'Даня')
    assert.ok(r.drill(cam,p))
    assert.ok(Number.isFinite(cam.fov)&&cam.fov>16&&cam.fov<90)
    return 'Снимок '+(++fn)
  }
  const clean=()=>{
    assert.equal(r.photoSpot,undefined)
    assert.ok(!r.drill(cam,p))
    assert.deepEqual(r.waiting,before)
  }
  assert.equal(booth.read(g),'')
  move(booth)
  for(let i=0;i<2;i++){
    booth.read(g)
    assert.equal(booth.prompt,'Сохранить фото в альбом')
    frame(.04)
    assert.match(booth.read(g),/альбом/)
    assert.equal(g.photos.length,8)
    assert.deepEqual(g.photos[0],{label:'Большое Чикаго · Мотоцикл',at:792,pic:'Снимок '+(i+1)})
    assert.equal(g.saves,i+1)
    clean()
  }
  booth.read(g)
  p.x+=.281;frame();clean()
  move(booth)
  booth.read(g)
  frame(19);clean()
  g.snapshot=()=>{throw new Error('test')}
  booth.read(g)
  assert.match(booth.read(g),/не сохранился/)
  clean()
  booth.read(g)
  r.alarm=true;frame();clean()
  r.dispose()
})


test('У «Лудо» и Grand chateau общий адрес и разные залы. Заводная река замолкает при тревоге',()=>{
  const {p,r,cam,g,frame,at,move}=visit(2090,'Лудо')
  const other=visit(2090,'Grand chateau')
  try{
    assert.equal(r.door,other.r.door)
    assert.equal(r.profile.evidence,'hall')
    assert.equal(r.profile.checker,'squares')
    assert.equal(other.r.profile.evidence,'analogue')
    assert.equal(other.at('duck'),undefined)
    assert.equal(localMenu(g)[0].id,'beet')
    const o=at('duck')
    let notes=0
    g.settings={audio:true}
    g.sound.piano=i=>{assert.ok(i>=12&&i<=24);notes++}
    move(o)
    assert.match(o.read(g),/утка/)
    frame(.03)
    assert.equal(notes,1)
    assert.ok(r.drill(cam,p))
    assert.ok(r.scene.getObjectByName('Утка и три утёнка').visible)
    for(let i=0;i<72;i++)frame(.1)
    assert.equal(notes,12)
    assert.ok(!r.drill(cam,p))
    g.settings.audio=false
    o.read(g);frame(.07)
    assert.ok(r.drill(cam,p))
    assert.equal(notes,12)
    r.alarm=true;frame(.02)
    assert.ok(!r.drill(cam,p))
    assert.ok(!r.scene.getObjectByName('Утка и три утёнка').visible)
  }finally{r.dispose();other.r.dispose()}
})
