import {jog} from '../src/pace.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {Graphics} from '../src/render/graphics.js'
import {PerspectiveCamera} from 'three'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
const pairs=world.doors.filter(d=>d.opposite)
const step=.025
function play(d){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.graphics=Object.assign(Object.create(Graphics.prototype),{world,camera:new PerspectiveCamera(55,innerWidth/innerHeight,.08,1200)})
  Object.assign(g.player,{x:d.x,z:d.z,speed:0,ground:0})
  assert.equal(g.interaction?.[2]?.id,d.id)
  g.action()
  assert.equal(g.door?.id,d.id)
  assert.equal(g.room.home.level,1)
  assert.equal(g.room.clerk,null)
  return g
}
function walk(g,x,z){
  const p=g.player
  const msg=()=>[g.door.id,g.tenant.floor,'from',p.x,p.z,p.ground,'to',x,z].join(' ')
  for(let i=0;i<500;i++){
    const length=Math.hypot(x-p.x,z-p.z)
    if(length<.001)return
    g.cameraYaw=Math.atan2(x-p.x,p.z-z)
    const last=p.ground+(g.tenant.floor-1)*g.room.height
    g.step(step,{forward:Math.min(1,length/(jog*step))})
    assert.ok(Math.abs(last-(p.ground+(g.tenant.floor-1)*g.room.height))<.09,msg())
    assert.ok(length>Math.hypot(x-p.x,z-p.z),msg())
    g.graphics.lens(g)
    const pos=g.graphics.camera.position
    assert.ok(Number.isFinite(pos.x+pos.y+pos.z))
  }
  assert.fail(msg())
}
function wait(g,seconds){
  for(let i=0;i<Math.ceil(seconds/step);i++)g.step(step,{})
}
test('Через все сквозные подъезды можно пройти в обе стороны по первому этажу',()=>{
  const counts=[
    ['улица Кирова, 25',12],
    ['улица Яна Крастыня, 4',2],
    ['улица Героев Сталинградской Битвы, 25',4],
    ['улица Кирова, 27',6],
    ['бульвар Ураева, 8Б',6],
    ['улица Дмитрия Средина, 9А',10],
    ['Молодёжная улица, 19',6],
    ['улица Героев Специальной Военной Операции, 8',12],
    ['улица Героев Специальной Военной Операции, 8А',8]
  ]
  assert.equal(pairs.length,counts.reduce((n,[,k])=>n+k,0))
  for(const [address,count]of counts)assert.equal(pairs.filter(d=>d.b.addr===address).length,count,address)
  for(const d of pairs){
    const o=d.opposite
    if(d.b.kirov){
      assert.equal(d.b.addr,'улица Кирова, 25')
      assert.ok(d.id>=7439)
    }else{
      assert.ok(d.porch.stairNo>0)
      assert.equal(d.porch.stairNo,o.porch.stairNo)
    }
    assert.equal(o.opposite.id,d.id)
    assert.equal(o.b.id,d.b.id)
    if(d.id===2525)assert.equal(d.porch.type,'yes')
    else assert.equal(d.porch.estimated,true)
    assert.notEqual(o.porch.side,d.porch.side)
    assert.ok(world.blocked((o.x+d.x)*.5,(o.z+d.z)*.5,.27))
    const g=play(d),r=g.room
    assert.ok(Math.abs(r.depth-dist(d.porch,o.porch))<.01)
    assert.equal(g.interaction,null)
    walk(g,0,1.316)
    walk(g,r.home.stairs.left,1.316)
    walk(g,0,1.316)
    if(r.home.lift){
      walk(g,0,r.home.lift.z)
      walk(g,r.home.lift.x-.673,r.home.lift.z)
      assert.equal(g.interaction?.[1],'lift')
      walk(g,0,r.home.lift.z)
    }
    const {x,z}=r.home.opposite
    walk(g,x,z)
    assert.equal(g.interaction?.[2]?.id,o.id)
    g.action()
    assert.equal(g.room,null)
    assert.equal(r.scene.children.length,0)
    assert.ok(dist(g.player,o)<2.13)
    assert.ok(!world.blocked(g.player.x,g.player.z,.34))
  }
})
test('Lift moves only inside a called car, locks in transit and reopens after arrival',()=>{
  for(const d of [world.doors[2868],world.doors[7440]]){
    const g=play(d),r=g.room,home=r.home,lift=home.lift
    assert.equal(home.levels,9)
    assert.equal(home.mirny,d.id===2868)
    assert.equal(home.marble,d.id!==2868)
    assert.equal(home.pair,home.marble)
    assert.ok(g.open(0,lift.z))
    walk(g,0,lift.z)
    walk(g,lift.x-.673,lift.z)
    assert.equal(g.interaction[1],'lift')
    assert.equal(g.open(lift.x,lift.z),false)
    g.action()
    wait(g,1)
    assert.equal(g.open(lift.x,lift.z),true)
    assert.equal(g.floor(9),false)
    walk(g,lift.x,lift.z)
    wait(g,6)
    assert.equal(lift.phase,'open')
    walk(g,lift.center,lift.z)
    assert.equal(g.interaction[1],'counter')
    assert.equal(g.floor(0),false)
    assert.equal(g.floor(10),false)
    assert.equal(g.floor(1.5),false)
    assert.equal(g.floor(9),true)
    g.cameraYaw=-Math.PI*.5
    for(let i=0;i<15;i++)g.step(step,{forward:1})
    assert.equal(g.player.x,lift.center)
    assert.equal(g.interaction,null)
    wait(g,3)
    assert.equal(g.tenant.floor,9)
    assert.equal(g.room.home.opposite,null)
    assert.equal(g.room.home.action(g.room.exit),null)
    assert.equal(r.scene.children.length,0)
    wait(g,1)
    assert.equal(g.floor(1),true)
    wait(g,4.4)
    assert.equal(g.tenant.floor,1)
    walk(g,0,lift.z)
    walk(g,g.room.exit.x,g.room.exit.z)
    g.action()
    assert.ok(dist(g.player,d)<2.13)
  }
})
test('Both flights and turns are walkable up and down with no jumping or floor menu',()=>{
  const plain=world.doors.find(d=>d.theme==='residential'&&!d.opposite&&d.b.h>=12.8&&d.b.h<16.5)
  for(const d of [world.doors[2868],pairs[0],plain,world.doors[2810],world.doors[2813],world.doors[7620]]){
    const g=play(d)
    if(d===plain)assert.equal(g.room.home.lift,null)
    const s=g.room.home.stairs,landing=1.316,turn=-3.277
    const travel=dir=>{
      const level=g.tenant.floor,a=dir>0?s.left:s.right,b=dir>0?s.right:s.left
      walk(g,a,landing)
      walk(g,a,turn)
      assert.ok(Math.abs(g.player.ground-dir*g.room.height*.5)<.01)
      walk(g,b,turn)
      walk(g,b,landing)
      assert.equal(g.tenant.floor,level+dir)
      assert.equal(Math.abs(g.player.ground),0)
    }
    walk(g,0,landing)
    assert.equal(g.open(s.right,s.bottom),false)
    travel(1)
    travel(1)
    travel(-1)
    travel(-1)
    walk(g,0,landing)
    walk(g,g.room.exit.x,g.room.exit.z)
    g.action()
    assert.ok(dist(g.player,d)<2.13)
  }
})
test('The 27 small entrance flights block cars and low rays, never a camera or shot above 1.30 m',()=>{
  let n=0
  for(const d of world.doors.filter(d=>d.porch&&d.b.boulevard===4)){
    const g=play(d)
    g.leave()
    const {x,z,nx,nz}=d.porch
    const s=world.steps(x+.56*nx,z+.56*nz)
    assert.equal(s.porch,d.porch)
    let last=0
    for(let i=0;i<=24;i++){
      const v=1.57-.05*i
      const a=s.at(0,v)
      const h=world.floor(a.x,a.z,last)
      assert.ok(h>=last-.001&&h-last<.14)
      last=h
      assert.equal(g.open(a.x,a.z),true)
      Object.assign(g.player,{...a,ground:h})
      assert.equal(g.interaction?.[2]?.id,d.id)
      assert.equal(world.solid(a.x,1.3,a.z),false)
      assert.equal(world.blocked(a.x,a.z,.33,h),false)
      if(v>s.depth)continue
      assert.equal(world.blocked(a.x,a.z,.6,0,true),true)
      for(const side of [-1,1]){
        const p=s.at(side*s.half,v)
        assert.equal(world.blocked(p.x,p.z,.28),true)
        assert.equal(world.solid(p.x,.684,p.z),true)
        assert.equal(world.solid(p.x,1.3,p.z),false)
        assert.equal(g.graphics.blocked(g,p.x,p.z,.23,h,1.3),false)
      }
    }
    assert.equal(last,.66)
    g.action()
    assert.equal(g.room.home.mirny,true)
    assert.equal(g.room.home.pair,false)
    n++
    g.leave()
  }
  assert.equal(n,27)
})

test('All residential stairwells keep both commercial tenants and their independent doors',()=>{
  for(const id of [2382,2383]){
    const d=world.doors[id]
    assert.equal(d.opposite,undefined)
    assert.ok(d.tenants.length>0)
    const g=play(world.doors[7439])
    g.leave()
    Object.assign(g.player,{x:d.x,z:d.z,ground:0})
    assert.equal(g.interaction[2].id,d.id)
    g.action()
    assert.equal(g.door.id,d.id)
    assert.equal(g.room.home,undefined)
    assert.ok(g.room.clerk)
    assert.ok(g.open(g.room.start.x,g.room.start.z))
    g.leave()
  }
})
