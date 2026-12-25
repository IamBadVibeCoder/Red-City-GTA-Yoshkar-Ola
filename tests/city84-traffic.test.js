import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {makeCar,drive,collision} from '../src/life/traffic.js'

function scene(lights=[]){
  const world=new World({bounds:[-400,-400,400,-400,400,400,-400,400],buildings:[],areas:[],lights,
    roads:[{type:'primary',width:10,p:[0,325,0,-325]}]})
  const impacts=[]
  const life=new Life(world,{damage:v=>impacts.push(v)})
  const p=life.player={x:22,z:0,speed:0,yaw:0}
  function add(z=10,speed=8,priority=.95){
    const c=Object.assign(makeCar(life,world.segments[0],325-z,1,0),{speed,priority,style:.98})
    life.cars.push(c)
    return c
  }
  function step(){
    life.time+=1/30
    for(const c of life.cars)drive(life,c,p,1/30)
  }
  const shot=at=>life.gunfire(at)
  return {life,p,impacts,add,step,shot}
}

test('Only a startled moving driver can miss a newly exposed walker at this distance',()=>{
  for(const mode of ['calm','freeze','flee','other deck','sidewalk']){
    const {p,add,step,shot,impacts}=scene()
    const c=add(10,8,mode==='freeze'?.03:.96)
    if(mode!=='sidewalk')p.x=c.x
    if(mode==='other deck')p.ground=7
    if(mode!=='calm')shot({x:c.x+1,z:0})
    const x=c.x
    for(let i=0;i<80;i++){
      step()
      assert.ok(Math.abs(c.x-x)<.25)
    }
    if(mode==='flee'){
      assert.equal(impacts.length,1)
      assert.ok(impacts[0]>6&&impacts[0]<=36)
    }else assert.deepEqual(impacts,[],mode)
  }
})

test('Gunfire keeps red lights, lead vehicles, road speed caps and steering intact',()=>{
  const {life,add,step,shot}=scene([{x:0,z:0}])
  life.time=15.1
  const a=add(24,7),b=add(36,8)
  for(let i=0;i<360;i++){
    if(i%8===0)shot({x:1,z:a.z+2})
    step()
    assert.ok(a.z>5&&b.z>a.z&&!collision(a,a,a.yaw,b))
    for(const c of [a,b])assert.ok(c.speed<=c.route.cap+.01)
  }
  assert.equal(a.speed,0)
  assert.equal(b.speed,0)
})

test('Panic is local and temporary, with no reset during bursts or scripted vehicle takeover',()=>{
  const {life,add,step,shot}=scene()
  const c=add(),far=add(120)
  const source={x:4,z:12}
  shot(source)
  assert.ok(c.startled?.flee)
  assert.equal(far.startled,undefined)
  const look=c.startled.look
  for(let i=0;i<40;i++){step();shot(source)}
  assert.equal(c.startled.look,look)
  assert.ok(life.time>look)
  for(let i=0;i<260;i++){step();assert.ok(c.speed<=c.route.cap+.01)}
  assert.equal(c.startled,null)
  for(const key of ['police','chase','hired','transit','emergency','borrowed','production','owned','driven','parked','mission']){
    const q=add()
    q[key]=true
    shot(source)
    assert.equal(q.startled,undefined,key)
  }
})
