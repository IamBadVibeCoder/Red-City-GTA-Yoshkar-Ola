import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {LowBeams,dippedMask} from '../src/render/low-beams.js'
import {RainLight} from '../src/render/rainlight.js'

test('A dipped beam reaches the right verge and stops probing scenery behind a car',()=>{
  const mask=dippedMask()
  const level=(x,y)=>mask.image.data[(y*96+x)*4]
  assert.ok(level(60,53)>2*level(35,53))
  assert.ok(level(60,53)>3*level(60,60))
  mask.dispose()
  const c={x:0,z:0,yaw:0,variant:0,hp:100}
  const g={player:{car:c},t:0,weather:{rain:0},life:{cars:[c,{...c,z:-8}]}}
  let samples=0
  g.world={solid(){samples++;return false}}
  const beam=new LowBeams(new T.Scene())
  beam.update(g,.2,{night:1,lamps:1})
  const obstructed=beam.light.distance
  assert.ok(obstructed>6&&obstructed<9)
  assert.ok(samples>0&&samples<20)
  g.t=.2
  g.life.cars.pop()
  beam.update(g,.2,{night:1,lamps:1})
  assert.equal(beam.light.distance,37)
})

test('Road lamps follow both eyes and refresh the projection once per turn or teleport',t=>{
  t.mock.method(T.TextureLoader.prototype,'load',()=>new T.Texture())
  const old=globalThis.document
  const context={createRadialGradient:()=>({addColorStop(){}}),fillRect(){}}
  globalThis.document={createElement:()=>({getContext:()=>context})}
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old})
  const scene=new T.Scene()
  scene.fog=new T.Fog(0x000000,1,100)
  const surfaces=Object.fromEntries(['river','soil','tar','promenade','plaza','paving','lawn','stripes']
    .map(name=>[name,new T.MeshLambertMaterial()]))
  const light=new RainLight(scene,{sites:{lamps:[]},near:()=>[]},surfaces)
  const sky={night:1,lamps:1,sun:{shadow:{}},shell:{material:{uniforms:{
    sun:{value:new T.Vector3(0,1,0)},light:{value:new T.Color()}}}}}
  const game={t:0,minutes:1200,player:{},weather:{wet:.8,rain:0},fixtures:{objects:new Map()}}
  const camera=new T.PerspectiveCamera(),rear=new T.PerspectiveCamera()
  camera.position.set(0,4,0)
  rear.position.set(20,3,-20)
  light.bulbs=[{x:0,y:8,z:-20}]
  let passes=0
  const renderer={getContext:()=>({invalidateFramebuffer(){}}),shadowMap:{},
    getRenderTarget:()=>null,setRenderTarget(){},render(){passes++}}
  const frame=()=>{
    game.t+=1/60
    light.update(renderer,camera,game,sky,1)
    surfaces.tar.onBeforeRender(renderer,scene,camera)
  }
  frame()
  const u=light.uniforms
  assert.equal(u.rcLampCount.value,1)
  const axis=u.rcLampLine.value[0]
  assert.deepEqual(axis.toArray(),[0,-1,.05,1/12])
  const size=light.halo.instanceMatrix.array[0]
  surfaces.paving.onBeforeRender(renderer,scene,rear)
  assert.deepEqual(axis.toArray(),[-1,0,.05,1/11])
  game.weather.rain=1
  frame()
  assert.ok(light.halo.instanceMatrix.array[0]>size)
  assert.deepEqual(axis.toArray(),[0,-1,.05,1/12])
  frame();frame()
  assert.equal(passes,1)
  frame()
  assert.equal(passes,2)
  camera.rotation.y=1
  frame();frame()
  assert.equal(passes,3)
  camera.position.x=1000
  frame()
  assert.equal(passes,4)
  assert.equal(u.rcLampCount.value,0)
})
