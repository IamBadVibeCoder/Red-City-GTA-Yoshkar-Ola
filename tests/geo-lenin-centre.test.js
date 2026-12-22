import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,along,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {entranceFrame} from '../src/geo/civic-square.js'
import {arcadeDepth,arcadePosts,churchDrums,churchGates,courtBasin,
  museumBase,museumColumns,museumEntrance} from '../src/geo/lenin-centre.js'
import {sector} from '../src/geo/sector.js'
import {District,building} from '../src/render/buildings.js'
import {silhouette} from '../src/render/visibility.js'
import {HorizonBatch} from '../src/render/horizon-roofs.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {Run} from '../src/run.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const doors=[67,68,69,70,71,72,73,74,75,76,78,79,80,81,1001,1002,1003,1272,1273,2325,2326,2327,2328,2329,2330,2331,7578,7579,7580,7581,7582,7583,1110,1116,726,727,1366,1566,1567,1613,1756,2236,2237,2238,2333]
const active=[101,102,103,104,106,108,109,6275,6276,10166,30022,30023,30024,3076,3077,7953,7962,10610,13212,13213,13214,13312,19338,19584,20041,20042,29909,30028]
const clear=(p,r=.491)=>assert.ok(!w.blocked(p.x,p.z,r),p.x+' '+p.z)

test('Ленинский. Сохранились номера дверей, известные адреса и высота каждого выхода',()=>{
  const game=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  game.load(true)
  assert.equal(w.doors[726].tenants[0].name,'Молодёжный театр на Вознесенской')
  assert.equal(w.doors[727].b.addr,'улица Гоголя, 15')
  for(const id of doors)for(const tenant of w.doors[id].tenants){
    game.ui={
      directory(d){assert.equal(d.id,id);game.visit(d,tenant)},
      closed(d,t,mode,status){assert.ok(status.wait>0);game.visit(d,t,mode,true)}
    }
    const d=w.doors[id],a=entranceFrame(d)
    assert.equal(w.near(d.x,d.z,.6,'doors').filter(p=>p===d).length,1)
    for(let v=.59;v<4.089;v+=.079)clear(a.at(0,v))
    const p=a.at(0,1.173)
    game.life.reset()
    Object.assign(game.player,p,{car:null,speed:0,ground:w.floor(p.x,p.z)})
    game.fixtures.refresh(game.player)
    assert.equal(game.interaction?.[1],'door',id+'')
    game.action()
    assert.equal(game.door,d)
    assert.equal(game.tenant,tenant)
    assert.ok(game.room)
    game.leave()
    assert.equal(game.room,null)
    assert.ok(dist(game.player,d)<4)
    assert.equal(game.player.ground,w.floor(game.player.x,game.player.z))
    clear(game.player,.33)
  }
})
test('Дом дружбы. У колонн есть коллизии, каждый из 22 пролётов проходим',()=>{
  const b=w.buildings[19338],e=edge(b.p,5)
  const {step,reach}=b.friendship
  for(let i=0;i<arcadePosts+4;i++){
    const side=i>=arcadePosts
    const at=(k,d)=>side?e.point(reach+d,arcadeDepth-step*(i-arcadePosts+k)):e.point((i+k)*step,arcadeDepth+d)
    const p=at(0,0),q=at(.5,0)
    assert.ok(w.solid(p.x,1.33,p.z))
    assert.ok(!w.solid(q.x,1.33,q.z))
    assert.ok(w.clearance(q.x,q.z)>3)
    for(let z=-.396;z<=5;z+=.088)clear(at(.5,z),.733)
  }
  for(const [id,p] of w.parking.entries())if(id>=3962&&id<=3985){
    for(let t=-2.1;t<6;t+=.237){
      const x=p.x+Math.sin(p.yaw)*t,z=p.z-Math.cos(p.yaw)*t
      assert.ok(!w.blocked(x,z,1.33,0,true),id+'')
    }
  }
})
test('Ленинский, 29 и Гоголя, 2А. Под галереями свободен нижний ярус',()=>{
  const office=w.buildings[29909],span=office.walkOver
  assert.equal(span.base,3.1)
  assert.ok(w.solid(courtBasin.x,.3,courtBasin.z))
  const s=w.segments[85895]
  for(const [p,h] of [[span,3.1],[along(s,s.len/2),3.8]]){
    const {x,z}=p
    clear(p,.65)
    assert.equal(w.clearance(x,z),h)
    assert.equal(w.solid(x,h-.115,z),false)
    assert.equal(w.solid(x,h+.173,z),true)
    const q={x,z,yaw:.3}
    const fan=sector({world:w,cars:[],time:0},q,31,.54)
    assert.ok(fan.length===17&&fan.every(o=>Number.isFinite(o.x+o.z)))
  }
  const e=edge(office.p,7)
  for(let u=96;u<136;u+=.17)clear(e.point(u,11.263),.521)
})
test('Успенская. Два входа через арки, лестница и реальные углы поворотов',()=>{
  const e=edge(w.buildings[101].p,10)
  for(const [u,d] of churchGates){
    const p=e.point(u,d)
    assert.ok(w.clearance(p.x,p.z)>2.43)
    clear(p,.813)
    assert.ok(w.solid(p.x,3.91,p.z))
  }
  for(const [u,v,r,h] of churchDrums){
    const p=e.point(u,v)
    assert.ok(w.solid(p.x,h+r-.369,p.z))
    assert.ok(!w.solid(p.x,h+r+3.67,p.z))
  }
  for(const id of [67,726,727,2238]){
    const d=w.doors[id],s=d.stairs
    assert.ok(s&&s.height>.507)
    for(let v=.667;v<s.depth;v+=.085){
      const p=s.at(0,v)
      assert.equal(w.steps(p.x,p.z),s)
      assert.ok(w.blocked(p.x,p.z,.984,0,true))
      const h=w.floor(p.x,p.z)
      assert.ok(h>0&&h<=s.height+.001)
      if(h>.167)assert.ok(w.solid(p.x,h-.097,p.z))
    }
  }
  for(let id=76813;id<=76824;id++){
    const s=w.segments[id]
    for(let t=id===76817?.679:0;t<s.len;t+=.109)clear(along(s,t),.567)
  }
})
test('Гоголя, 15. Под выступами поднятого этажа можно пройти по тротуару',()=>{
  const b=w.buildings[3077]
  assert.equal(b.upperVias.length,2)
  for(const [u,v] of museumColumns){
    const p=museumEntrance.at(u,v)
    assert.ok(w.solid(p.x,1.4,p.z))
  }
  for(const [u,v] of [[-8.266,-6.12],[9.248,-5.24]]){
    const a=museumEntrance.at(u,v)
    clear(a,.615)
    assert.equal(w.clearance(a.x,a.z),museumBase)
    assert.ok(!w.solid(a.x,2.77,a.z))
    assert.ok(w.solid(a.x,museumBase+.24,a.z))
  }
})
test('Проспект, музей и храм. Проезды с седаном и фургоном в дождь',()=>{
  const routes=[[80125,4,80126,56],[80126,4,80125,8],[80126,51,80125,6],[80126,42,84529,10],
    [72490,1,72494,16],[71911,12,72493,9],[72494,7,72491,3],[8135,20,53293,16],[53293,11,8135,38],
    [48123,7,4875,23],[4875,8,48123,30],[47974,3,47972,3],[47972,3,47974,2],
    [50373,6,50375,22],[50375,22,50373,6],[50375,1,87780,7],[87780,7,50374,9],
    [88329,4,88330,28],[88330,27,88329,7],[50483,3,50486,15],[50486,13,50483,8],
    [1698,2,1701,53],[1701,54,1698,5],[1701,3,1702,43],[1702,42,1701,5],
    [84547,3,84549,76],[7775,4,7777,61],[8135,6,48123,37],[53291,27,48123,9]]
  for(const [i,t,j,d] of routes){
    const a=along(w.segments[i],t),b={...along(w.segments[j],d),radius:3}
    const trip={a,b,path:w.path(a,b)}
    for(const [variant,rain] of [[0,0],[2,1]]){
      const ride=testDrive(w,trip,{variant,rain,fixtures:true})
      assert.ok(ride.ok&&ride.peak===0,i+' '+j+' '+variant+' '+ride.reason)
    }
  }
})
test('Центральные фасады. Три расстояния, видимые купола и конечные координаты',()=>{
  for(const id of active){
    const b=w.buildings[id],stats=[]
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,b,detail)
      let n=0,top=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite)&&batch.rgb.every(Number.isFinite))
        for(let i=1;i<batch.pos.length;i+=3)top=Math.max(top,batch.pos[i])
        n+=batch.idx.length/3
      }
      assert.ok(n>0&&n<(detail?18000:10600),id+' '+n)
      for(const [text,x,y,z,nx,nz,W,H,bg] of g.signs)
        assert.ok(text&&[x,y,z,nx,nz,W,H].every(Number.isFinite)&&W>0&&H>0&&bg)
      stats.push({n,top})
    }
    const distant=new HorizonBatch()
    silhouette(distant,b)
    assert.ok(distant.pos.every(Number.isFinite)&&distant.tex.every(Number.isFinite))
    assert.ok(distant.idx.length/3<490)
    let top=0
    for(let i=1;i<distant.pos.length;i+=3)top=Math.max(top,distant.pos[i])
    assert.ok(Math.abs(stats[1].top-top)<4.4,id+' '+stats[1].top+' '+top)
    assert.ok(stats[0].n<stats[1].n)
  }
})

test('Оба бассейна. Открытая середина лестницы, балясины по краям и свободные тротуары',()=>{
  for(const id of [1110,1116]){
    const d=w.doors[id],s=d.stairs
    assert.ok(s&&d.b.sportsClubs.id===id)
    assert.equal(s.count,id===1110?8:5)
    let last=0
    for(let v=s.depth+.318;v>.61;v-=.068){
      const p=s.at(0,v),h=w.floor(p.x,p.z)
      clear(p,.606)
      assert.ok(h>=last-.001&&h-last<(last===0?s.height/s.count*.5+.047:.06),id+' '+v)
      last=h
    }
    assert.ok(Math.abs(last-s.height)<.001)
    for(const k of [-1,1]){
      const p=s.at(k*s.half,s.start)
      assert.ok(w.blocked(p.x,p.z,.148))
    }
    for(const [u,v] of d.b.sportsClubs.lamps){
      const p=s.at(u,v),r=w.nearest(p.x,p.z,24,()=>true)
      assert.ok(w.solid(p.x,1.396,p.z))
      assert.ok(r&&r.d>r.s.r.width*.5+1,id+' '+r?.s.id)
    }
  }
  assert.equal(w.segments[87743].b,w.segments[87744].a)
  assert.equal(w.segments[87743].b,w.segments[87754].a)
  for(const i of [87743,87744,87754,50413,50414]){
    const s=w.segments[i]
    for(let j=0;j<=s.len;j+=.107)clear(along(s,j),.672)
  }
})
test('Первомайская, 164. Сохранены вход во двор, проход под навесом и прежние арендаторы',()=>{
  const arc=w.segments[72028]
  assert.equal(w.doors[7577].alternate,653)
  assert.equal(w.doors[2327].tenants[0].name,'Альфа-Банк')
  assert.equal(w.doors[2329].tenants[1].name,'Хлебница')
  assert.equal(w.firstMay.length,6)
  assert.equal(w.doors[7578].tenants[0].name,'ПСБ')
  for(const [index,t] of w.firstMay.entries()){
    const d=w.doors[7578+index]
    assert.equal(t,d.tenants[0])
    assert.equal(d.b.id,t.building)
    assert.equal(t.addr,'Первомайская улица, 164')
    assert.ok(w.pois.includes(t))
    const entry=entranceFrame(d).at(0,1.697)
    clear(entry,.67)
    assert.equal(w.clearance(entry.x,entry.z),3.708)
  }
  for(const i of [73574,73575,72028,26629,26630,75133,68904]){
    const s=w.segments[i]
    for(let j=0;j<=s.len;j+=.133)clear(along(s,j),.536)
  }
  for(let j=3;j<=21;j+=.274){
    const p=along(arc,j)
    assert.equal(w.clearance(p.x,p.z),3.8)
    assert.ok(!w.solid(p.x,2.1,p.z))
    assert.ok(w.solid(p.x,5.1,p.z))
    clear(p,.883)
  }
  const {x,z,base}=w.buildings[29909].publicOffice.dome
  assert.ok(w.solid(x,base+3.69,z))
  assert.ok(!w.solid(x,base+5.33,z))
})
