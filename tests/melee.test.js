import {test} from 'node:test'
import assert from 'node:assert/strict'
import {punch,readyFight,position,reachFor,tickFight} from '../src/fighting.js'
import {Run} from '../src/run.js'
import {Fixtures} from '../src/destruction.js'

function lane(distance=2.22,guard=false){
  const world={
    floor(){return 0},blocked(){return false},solid(){return false},
    wet(){return false},riverBank(){return 0}
  }
  const g=Object.assign(Object.create(Run.prototype),{
    free:true,life:{people:[],cars:[]},world,player:{hp:100,x:0,z:0,yaw:0,y:0,vy:0,ground:0},
    t:5,weapon:0,sound:{fx(){}},fixtures:new Fixtures(world),
    pitch:.11,cameraYaw:0,settings:{},enemies:[{x:0,z:-distance,yaw:Math.PI,hp:100,blocking:guard}],
  })
  readyFight(g)
  return g
}

function play(g,index,hz,stay=false){
  const target=g.enemies[0],p=g.player
  let harm=0
  g.lastStrike=g.t
  g.streak=index
  punch(g,target)
  for(let i=0;i<hz;i++){
    g.t+=1/hz
    const keys=position(g,{},1/hz)
    if(!stay)g.go(1/hz,keys)
    tickFight(g,1/hz,(_,damage)=>{harm+=damage})
    if(!p.swing)return {harm,delta:Math.hypot(target.x-p.x,target.z-p.z)-reachFor(p,target)}
  }
  assert.fail('animation did not finish')
}

test('Ближний бой. Можно дотянуться коротким шагом, без шага с двух метров попадания нет',()=>{
  for(const hz of [30,45,60,90,120]){
    for(let i=0;i<4;i++){
      const {harm,delta}=play(lane(),i,hz)
      assert.equal(harm,[22,29,34,41][i],hz+' / '+i)
      assert.ok(Math.abs(delta)<.061,delta)
      assert.equal(play(lane(),i,hz,true).harm,0)
    }
  }
})

test('Кулак задерживают стена, ограждение и кузов. Движение не переносит бойца сквозь препятствия',()=>{
  for(const stop of ['wall','fence','car']){
    const g=lane()
    if(stop==='wall')g.world.blocked=g.world.solid=(x,z)=>z<-.39
    if(stop==='fence')g.fixtures.objects.set(0,{id:'f',kind:'picket',x:0,z:-.789,cos:1,sin:0,hp:43})
    if(stop==='car')g.life.cars.push({x:0,z:-1.31,variant:0,yaw:Math.PI/2})
    assert.equal(play(g,0,60).harm,0)
    assert.ok(g.player.z>-.49)
    if(stop==='fence')assert.equal(g.fixtures.objects.get(0).hp,33)
  }
  const off=lane(1.02)
  off.world.solid=()=>true
  assert.equal(play(off,0,60).harm,0)
  const high=lane(.93)
  high.enemies[0].ground=.7
  assert.equal(play(high,0,60).harm,0)
})

test('Блок снижает урон с первой серии. Быстрый ответ после защиты и удар ногой преодолевают блок',()=>{
  const guard=lane(1.2,true)
  assert.equal(play(guard,0,60).harm,6)
  const reply=lane(1.2,true)
  reply.counterUntil=reply.t+.73
  assert.equal(play(reply,0,60).harm,45)
  assert.equal(play(lane(1.2,true),3,60).harm,41)
})
