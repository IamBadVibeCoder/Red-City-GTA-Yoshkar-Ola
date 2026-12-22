import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {World} from '../src/geo/index.js'
import {Graphics} from '../src/render/graphics.js'
import {Run} from '../src/run.js'
import map from '../public/data/world.json' with {type:'json'}
const w=new World(map)
function setup(aspect=844/390){
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  const camera=new PerspectiveCamera(55,aspect,.03,1000)
  const gfx=Object.assign(Object.create(Graphics.prototype),{world:w,camera})
  g.life.cars=[];g.life.people=[]
  const p=g.player
  function pose(x,z,yaw,pitch=.10){
    g.cameraYaw=yaw;g.pitch=pitch
    Object.assign(p,{x,z,yaw,ground:0,car:null,y:0,scooter:null})
    g.fixtures.refresh(p)
    g.t+=.5
    gfx.lens(g)
    const head=new Vector3(x,1.66,z).project(camera)
    return {d:gfx.camDist,screen:head.x,eye:camera.position.clone()}
  }
  return {g,gfx,pose}
}
test('У стены Павленко камера оставляет героя в кадре при повороте. На улице сохраняется длинное плечо',()=>{
  for(const ratio of [4/3,16/9,844/390]){
    const {pose}=setup(ratio)
    for(let i=0;i<48;i++){
      const {eye,d,screen}=pose(3449,368,1.94+i*.011)
      assert.ok(d>=.55&&d<1.6,[i,d])
      assert.ok(Math.abs(screen)<.86,[i,screen])
      assert.ok(!w.blocked(eye.x,eye.z,.16,0,false,eye.y))
    }
    assert.equal(pose(3490,1373,4.876).d,4.71)
  }
})
test('Целая секция закрывает нижнюю часть камеры. После разрушения и восстановления истории камера отходит',()=>{
  const {g,gfx,pose}=setup()
  const yaw=5.24
  const p=pose(3449,368,yaw)
  assert.ok(p.d>1.1&&p.d<1.9)
  const o=g.fixtures.at(3450.7,369,.18)
  assert.equal(o.kind,'picket')
  const history=[]
  for(const obj of g.fixtures.objects.values()){
    if(obj.kind==='picket'&&Math.hypot(obj.x-3449,obj.z-368)<4)history.push([obj.id,0])
  }
  g.fixtures.restore(history)
  g.fixtures.refresh(g.player)
  const free=pose(3449,368,yaw)
  assert.ok(free.d>3)
  g.firstPerson=true
  gfx.lens(g)
  assert.equal(gfx.camDist,0)
})

test('Восстановление плеча после разворота плавное на телефоне и ПК',()=>{
  for(const fps of [30,60]){
    const {g,gfx,pose}=setup()
    pose(3449,368,2.1)
    const p=g.player,eye=gfx.camera.position
    let prev=gfx.camDist
    for(let i=1;i<=fps;i++){
      p.yaw=g.cameraYaw=2.1+i*.36/fps
      g.t+=1/fps
      gfx.lens(g)
      const shoulder=new Vector3(p.x,1.66,p.z).project(gfx.camera)
      assert.ok(Math.abs(shoulder.x)<.75)
      assert.ok(Math.abs(gfx.camDist-prev)<.08,[fps,i,prev,gfx.camDist])
      assert.ok(!w.blocked(eye.x,eye.z,.16,0,false,eye.y))
      prev=gfx.camDist
    }
  }
})
