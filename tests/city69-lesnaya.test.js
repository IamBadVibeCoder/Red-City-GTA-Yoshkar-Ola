import {retirePorch} from '../src/geo/retire-porch69.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {addressDoors} from '../src/geo/choose-entry.js'
import {directory} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=4
  g.minutes=754
  return g
}
const {entries,aliases}=w.sites.lesnaya69

test('Лесная, 18 и 23. Только две действующие парадные, оба номера в поиске и выборе входов',()=>{
  const addresses=directory(w)
  for(const [id,d1,d2,k]of [[23208,6731,6732,6733],[29918,7149,7150,7148]]){
    const b=w.buildings[id],a=w.doors[k]
    assert.equal(b.structure,'brick')
    assert.equal(b.levels,9)
    assert.equal(b.porches.length,2)
    assert.equal(a.porch,undefined)
    assert.ok(a.savedAlias&&a.extra&&a.theme!=='residential')
    const q=w.doors[a.previousLobby]
    assert.equal(q.b,b)
    assert.equal(dist(q,a),0)
    assert.ok(!w.layers.doors.at(a.x,a.z).includes(a))
    const path=approachPath(w,a)
    assert.ok(path?.path.length>=2)
    const live=[d1,d2]
    assert.deepEqual(addressDoors(w,b).map(u=>u.door.id).sort(),live)
    assert.deepEqual(addresses.filter(u=>u.b===b&&u.type==='residential').map(u=>u.door.id).sort(),live)
    for(const [j,key]of live.entries()){
      const d=w.doors[key],p=b.porches[j]
      assert.ok(!w.blocked(d.previousPorch.x,d.previousPorch.z,.49))
      assert.equal(p,d.porch)
      assert.equal(p.stairNo,j+1)
      assert.equal(d.label,'Подъезд № '+(j+1))
      assert.equal(p.i,1)
      assert.equal(d.theme,'residential')
      assert.equal(w.near(d.x,d.z,.428,'doors').filter(v=>dist(v,d)<.421).length,1)
      assert.equal(w.steps(d.x,d.z).porch,p)
      assert.ok(approachPath(w,d)?.path.length>=2)
      const location=({6731:[-8462.62,699.50],6732:[-8472.55,674.14],7149:[-8482.47,854.43],7150:[-8491.84,828.52]})[key]
      assert.ok(dist(p,{x:location[0],z:location[1]})<.6)
    }
  }
})

test('Оба старых номера остаются только для сохранений с этих адресов',t=>{
  let restored=0
  for(const d of [...entries,...aliases]){
    const target=d.savedAlias?w.doors[d.previousLobby]:d
    const here=d.previousPorch,exterior={location:{...here,yaw:.33},view:.33}
    const interior={id:d.id,name:'Подъезд',type:'residential',...here}
    const saved={...exterior,interior}
    const upgraded=updatedEntrance(w,saved)
    assert.equal(updatedEntrance(w,exterior),exterior)
    assert.equal(updatedEntrance(w,upgraded),upgraded)
    assert.equal(upgraded.interior.id,target.id)
    if(d.savedAlias||dist(d,here)>=2)assert.equal(dist(upgraded.interior,target),0)
    for(const alt of [{...saved,driving:true},{...saved,location:{x:1,z:2}},
      {...saved,interior:{...interior,type:'shop'}},{...saved,interior:{...interior,x:0}}])
      assert.equal(updatedEntrance(w,alt),alt)
    for(const mobile of [false,true]){
      const g=game(mobile,saved)
      assert.equal(g.door?.id,target.id,d.id)
      assert.equal(g.room?.home?.level,1)
      g.save()
      const current=JSON.parse(JSON.stringify(g.runs.explore))
      assert.equal(current.interior.id,target.id)
      const next=game(mobile,current)
      assert.equal(next.door?.id,target.id)
      next.leave()
      assert.equal(next.room,null)
      assert.ok(dist(next.player,target)<3.5)
      assert.ok(!w.blocked(next.player.x,next.player.z,.362,next.player.ground))
      g.leave()
      restored++
    }
  }
  assert.equal(restored,12)
  t.diagnostic(JSON.stringify({restored}))
})

test('С проезда в оба подъезда и обратно без застреваний',t=>{
  let frames=0,n=0
  for(const d of entries)for(const mobile of [false,true]){
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    const stair=w.steps(d.x,d.z)
    const at=v=>stair.at(0,v)
    const start=at(5.87),goal=at(1.07)
    Object.assign(p,start,{speed:0,ground:w.floor(start.x,start.z)})
    const go=target=>{
      for(let i=0;i<220&&dist(p,target)>.146;i++){
        const before=p.ground
        g.cameraYaw=Math.atan2(target.x-p.x,p.z-target.z)
        g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
        frames++
        assert.ok(!p.climb&&!p.y&&Math.abs(before-p.ground)<.146,d.id+' шаг '+i)
      }
      assert.ok(dist(p,target)<.16,d.id+' '+[p.x,p.z,p.ground])
    }
    go(goal)
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.equal(g.door?.id,d.id)
    assert.equal(g.room.home.level,1)
    g.leave()
    go(start)
    n++
  }
  assert.equal(n,8)
  t.diagnostic(JSON.stringify({n,frames}))
})

test('Старое уличное сохранение остаётся на месте, с удалённой части крыши персонаж попадает на землю',()=>{
  for(const d of [...entries,...aliases]){
    const here={...d.previousPorch,ground:0,yaw:.33}
    const g=game(false,{location:here})
    assert.equal(g.room,null)
    assert.ok(dist(g.player,here)<.03,[d.id,g.player.x,g.player.z])
    assert.ok(!w.blocked(g.player.x,g.player.z,.362,g.player.ground))
  }
  for(const [id,u,d]of [[23208,35,-1.05],[29918,8.88,-8]]){
    const q=edge(data.buildings[id].p,1).point(u,d)
    assert.ok(!w.blocked(q.x,q.z,.444))
    const b=w.buildings[id]
    const g=game(false,{location:{...q,ground:28.5},high:{id:'roof_'+id,below:{...b.doors[0].previousPorch,ground:0}}})
    assert.ok(!g.player.support&&g.player.ground<.4,id)
    assert.ok(!w.blocked(g.player.x,g.player.z,.37,g.player.ground))
    assert.ok(dist(g.player,q)<9)
  }
})

test('Оба фасада в трёхмерной сцене имеют конечные вершины и по две входные группы',async()=>{
  const {District}=await import('../src/render/buildings.js')
  const {gradedBuilding}=await import('../src/render/grade-buildings.js')
  for(const id of [23208,29918])for(const detail of [true,false]){
    const b=w.buildings[id],g=new District(w)
    gradedBuilding(g,b,detail)
    for(const channel of ['district','venue']){
      const {pos,idx}=g.use(channel)
      assert.ok(pos.length>4000,[id,detail,channel])
      assert.ok(pos.every(Number.isFinite))
      assert.ok(idx.every(i=>i>=0&&i*3+2<pos.length))
    }
    if(detail)assert.ok(g.use('details').idx.length>120,[id,detail])
  }
})

test('Старый ключ сохраняет первоначальную привязку и не может стать выходом другого дома',()=>{
  const [a,b]=aliases,[first,second,other]=entries
  const target=w.doors[a.previousLobby],old=a.previousPorch
  assert.ok(retirePorch(w,a,target))
  assert.equal(a.previousPorch,old)
  for(const [d,t]of [[a,first],[first,a],[b,a],[second,second],[second,other]])
    assert.equal(retirePorch(w,d,t),false)
  assert.equal(a.previousLobby,target.id)
  assert.equal(first.b.porches.length,2)
  assert.equal(other.b.porches.length,2)
  assert.ok(first.b.doors[0].porch&&other.b.doors[0].porch)
})
