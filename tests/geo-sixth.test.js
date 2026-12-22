import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,along,contains,dist} from '../src/geo/index.js'
import {District,building} from '../src/render/buildings.js'
import {silhouette} from '../src/render/visibility.js'
import {HorizonBatch} from '../src/render/horizon-roofs.js'
import {driveCar} from '../src/vehicles/index.js'
import {Run} from '../src/run.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Шестой микрорайон. Старые индексы, новые залы и все одиннадцать расчётных подъездов доступны с тротуара',()=>{
  const game=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  game.load(true)
  const list=new Set(w.sixth)
  assert.equal(list.size,26)
  const doors=[75,23,349,400,1087,1521,1946,2080,7609,7621,7622].map(n=>w.doors[n])
  const entries=w.doors.slice(7610,7621)
  assert.equal(entries.length,11)
  assert.equal(w.doors[75].tenants[0].name,'Coffee Like')
  assert.equal(w.doors[75].tenants[1].name,'ВкусВилл')
  assert.equal(w.doors[7609].tenants[1].type,'indoor_playground')
  assert.ok(w.doors[2080].tenants.every(t=>t.addr==='улица Ползунова, 25Б'))
  assert.equal(w.doors[2193].tenants.find(t=>t.name==='Чайный Йети').addr,'бульвар Чавайна, 36А')
  for(const d of entries){
    assert.ok(d.porch.estimated&&!d.porch.ref)
    assert.equal(d.theme,'residential')
    assert.ok(d.b.porches.includes(d.porch))
  }
  for(const [ids,n] of [[[330,331],7],[[29837,29838],2],[[8154,8155],3],[[29711],3],[[29836],7]])
    assert.equal(ids.reduce((s,id)=>s+w.buildings[id].porches.length,0),n)
  for(const door of [...entries,...doors]){
    const offers=door.extra?[null]:door.tenants.filter(t=>list.has(t))
    assert.ok(offers.length)
    for(const shop of offers){
      if(shop)assert.ok(list.delete(shop))
      const q=door.stairs?.start*.707||.957
      const x=door.x+q*door.nx,z=door.z+q*door.nz
      assert.ok(!w.blocked(x,z,.49),'access '+door.id)
      assert.ok(!w.solid(x,w.floor(x,z)+1.62,z),'view '+door.id)
      game.life.reset()
      game.ui={directory(entry){assert.equal(entry,door);game.enter(entry,shop)}}
      Object.assign(game.player,{x,z,car:null,y:0,speed:0,ground:w.floor(x,z)})
      game.fixtures.refresh(game.player)
      assert.equal(game.interaction?.[2]?.id,door.id)
      game.action()
      assert.equal(game.door?.id,door.id)
      if(!shop)assert.equal(game.room.home.level,1)
      else assert.equal(game.tenant,shop)
      game.leave()
      assert.ok(!game.room)
      assert.ok(dist(door,game.player)<4)
      assert.ok(!w.blocked(game.player.x,game.player.z,.33))
    }
  }
  assert.equal(list.size,0)
})

const walk=[59883,49639,60636],drive=[19193,46646,59889]
test('Арки на Красноармейской, Димитрова и Ползунова. Проходимость, высота, отсечение лучей',()=>{
  for(const id of [...walk,...drive]){
    const s=w.segments[id]
    assert.equal(!!s.r.drive,drive.includes(id))
    for(let d=0;d<s.len;d+=.15){
      const p=along(s,d)
      assert.ok(!w.blocked(p.x,p.z,.49),id+' / '+d)
      assert.ok(!w.solid(p.x,1.9,p.z),id+' / '+d)
    }
    const p=along(s,s.len/2),h=w.clearance(p.x,p.z,.04)
    assert.ok(h>=3.79&&h<4.64,id+' / '+h)
    assert.ok(!w.solid(p.x,h-.05,p.z))
    assert.ok(w.solid(p.x,h+.05,p.z))
  }
  const s=w.segments[19193]
  for(const t of [.1,.5,.9]){
    const c=along(s,s.len*t),l=along(s,s.len*t,-1.64),r=along(s,s.len*t,1.64)
    const middle=w.clearance(c.x,c.z,.03)
    assert.ok(middle>4.49&&middle<4.57)
    for(const side of [l,r]){
      const flank=w.clearance(side.x,side.z,.04)
      assert.ok(flank>3.5&&flank<middle-.34)
    }
  }
})

test('Седан и фургон проходят три дворовых проезда в обе стороны по сухому и мокрому асфальту',()=>{
  for(const id of drive)for(const dir of [-1,1])for(const variant of [0,2])for(const rain of [0,1]){
    const s=w.segments[id],yaw=Math.atan2(dir*s.dx,-dir*s.dz)
    const begin=dir>0?-4:s.len+4,origin=along(s,begin)
    const car={...origin,speed:3.71,yaw,variant,hp:100,driven:true}
    const life={cars:[car],rain}
    const progress=()=>dir*((car.x-origin.x)*s.dx+(car.z-origin.z)*s.dz)
    for(let frame=0;frame<300&&progress()<s.len+8;frame++){
      const impact=driveCar(car,{gas:car.speed<5?.31:0,steer:0},1/30,w,life)
      assert.equal(impact,0,id+' • '+dir+' • '+variant+' • '+rain)
    }
    assert.ok(progress()>=s.len+8)
  }
})

test('Ползунова и Красноармейская. Одноэтажные магазины имеют собственную крышу, верхние этажи отступают от тротуара',()=>{
  for(const id of [29716,28836,28837,30235]){
    const b=w.buildings[id],a=b.sixthTop.annex
    let low=0,high=0
    for(let x=b.left+1;x<b.right;x+=2)for(let z=b.top+1;z<b.bottom;z+=2){
      if(!contains(x,z,b))continue
      if(contains(x,z,b.sixthTop)){
        assert.ok(w.solid(x,6,z))
        high++
      }else if(contains(x,z,a)){
        assert.ok(w.solid(x,a.h-.23,z))
        assert.ok(!w.solid(x,a.h+.54,z),id+' / '+x+', '+z)
        low++
      }
    }
    assert.ok(low>20&&high>20)
  }
})
test('Арки в силуэте города, витрины и балконы сохраняют конечные координаты и бюджеты геометрии',()=>{
  const blocks=w.buildings.filter(b=>b.sixthHome||b.sixthParts||b.sixth)
  assert.equal(blocks.length,21)
  const count=[0,0,0]
  for(const b of blocks){
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,b,detail)
      for(const [,batch] of g.batches){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite))
        count[+detail]+=batch.idx.length/3
      }
      for(const [name,x,y,z,nx,nz,W,H,bg] of g.signs){
        assert.ok(name?.trim()&&[x,y,z,nx,nz,W,H].every(Number.isFinite)&&W>0&&H>0&&bg)
      }
    }
    const distant=new HorizonBatch
    silhouette(distant,b)
    assert.ok(distant.pos.every(Number.isFinite)&&distant.tex.every(Number.isFinite))
    count[2]+=distant.idx.length/3
    if(b.spans)for(const span of b.spans){
      let visible=false
      for(let j=1;j<distant.pos.length;j+=3)if(Math.abs(distant.pos[j]-span.base)<.0001){visible=true;break}
      assert.ok(visible,b.id+' / '+span.base)
    }
  }
  console.log({sixth:count})
  assert.ok(count[2]>500&&count[2]<15000&&count[0]<61000&&count[1]<149000)
})

test('Красноармейская, 118А. Этажность зависит от секции, старые сохранения открывают ближайший доступный этаж',async()=>{
  const {roomSnapshot,resumeRoom}=await import('../src/room-snapshot.js')
  const b=w.buildings[29836]
  assert.deepEqual(b.sixthParts.map(a=>a.h),[31,31,43.4])
  for(const id of [2810,2811,2812,2813,2814,2815,7620]){
    const d=w.doors[id],levels=id===2813||id===2814?14:10
    const make=()=>{
      const g=new Run({world:w,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
      g.load(true)
      Object.assign(g.player,{x:d.x,z:d.z})
      return g
    }
    const a=make()
    a.action()
    assert.equal(a.door.id,id)
    assert.equal(a.room.home.levels,levels)
    assert.ok(a.room.home.lift&&a.room.home.stairs)
    a.changeFloor(levels)
    const save=roomSnapshot(a)
    assert.equal(save.floor,levels)
    save.floor=14
    const g=make()
    assert.ok(resumeRoom(g,save))
    assert.equal(g.tenant.floor,levels)
    assert.equal(g.room.home.level,levels)
    assert.ok(g.room.home.stairs.low&&!g.room.home.stairs.high)
    assert.equal(g.room.home.lift.level,levels)
    const x=d.x-d.nx*3,z=d.z-d.nz*3
    assert.ok(w.solid(x,30.96,z))
    assert.equal(w.solid(x,33,z),levels===14)
    a.room.dispose()
    g.room.dispose()
  }
})
test('Напротив магазина и аптеки проход свободен у нижней ступени. Посадка на площадку совпадает с видимым уровнем',()=>{
  for(const id of [2410,7621]){
    const d=w.doors[id],s=d.stairs
    const p=s.at(0,s.start*.76)
    assert.equal(w.floor(p.x,p.z),s.height)
    assert.equal(w.steps(p.x,p.z),s)
    assert.ok(!w.blocked(p.x,p.z,.47))
    assert.ok(w.blocked(p.x,p.z,.71,0,true))
    for(const k of [-1,0,1]){
      const q=s.at(k*s.half,s.depth+.727)
      assert.ok(!w.blocked(q.x,q.z,.49),id+' / '+k)
      const r=s.at(k*.893,1.08)
      assert.ok(!w.solid(r.x,1.552+s.height,r.z))
    }
  }
  for(const id of [78888,46605,19094]){
    const s=w.segments[id]
    for(let i=0;i<100;i++){
      const p=along(s,s.len*i/100)
      assert.ok(!w.blocked(p.x,p.z,.49),id+' / '+i)
    }
  }
})


test('Пять мест на площадке 1966 остаются внутри полигона. Проезд по дуге с занятыми местами свободен',async()=>{
  const {collision,canFit}=await import('../src/life/traffic.js')
  const a=w.areas[1966],spots=w.near(a.x,a.z,18,'parking').filter(p=>contains(p.x,p.z,a))
  assert.equal(spots.length,5)
  const parked=spots.map(p=>({...p,variant:2})),road=[46612,46613,46614,46615,46616,46617]
  for(const p of spots){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    for(const u of [-1.34,1.34])for(const v of [-2.766,2.766])
      assert.ok(contains(p.x+u*c-v*s,p.z+u*s+v*c,a))
    for(const variant of [0,1,2])for(let t=0;t<6;t+=.08){
      const car={...p,variant},q={x:p.x+t*s,z:p.z-t*c}
      assert.ok(canFit(w,car,q,p.yaw))
      for(const o of parked)if(o.x!==p.x)assert.ok(!collision(car,q,p.yaw,o))
    }
  }
  for(const id of road){
    const s=w.segments[id]
    for(const variant of [0,1,2])for(const k of [-1,1]){
      const yaw=Math.atan2(s.dx*k,-s.dz*k)
      for(let t=0;t<s.len;t+=.073){
        const q=along(s,t)
        for(const o of parked)assert.ok(!collision({variant},q,yaw,o))
      }
    }
  }
})

test('Адресные часы трёх новых точек и правая сторона Гомзовского кольца',async()=>{
  const {businessHours,weeklyStatus}=await import('../src/geo/opening-hours.js')
  for(const [id,n,dayStart,dayEnd,satEnd] of [[75,1,8,21,21],[7621,0,8,21,20],[7622,0,9,19,17]]){
    const d=w.doors[id],h=businessHours(d.tenants[n])
    assert.equal(h.listed,true)
    assert.equal(weeklyStatus(h.lines,0,60*dayStart).open,true)
    assert.equal(weeklyStatus(h.lines,0,60*dayEnd).open,false)
    assert.equal(weeklyStatus(h.lines,1,60*satEnd).open,false)
  }
  for(const [id,lon,lat] of [[7621,47.85613,56.644845],[7622,47.85595242419,56.644709078144]]){
    const d=w.doors[id]
    assert.ok(dist(d,{x:(lon-47.89)*61370,z:(56.634-lat)*111350})<3.86)
  }
})
