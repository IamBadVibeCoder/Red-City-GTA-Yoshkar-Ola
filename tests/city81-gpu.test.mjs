import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Sky} from '../src/render/sky.js'
import {RainLight} from '../src/render/rainlight.js'

function outdoor(t){
  t.mock.method(T.TextureLoader.prototype,'load',()=>new T.Texture())
  const scene=new T.Scene()
  const sky=new Sky(scene)
  const camera=new T.PerspectiveCamera()
  camera.position.y=2
  const world={sites:{lamps:[]},near:()=>[]}
  return {scene,sky,camera,world}
}

test('PCF keeps the native 512 target, depth precision and active target through quality changes',t=>{
  const {scene,sky}=outdoor(t),shadow=sky.sun.shadow
  const saved=new T.WebGLRenderTarget(32,32)
  let bound=saved,draws=0
  const gl={NONE:0,drawBuffers(buffers){
    assert.deepEqual(buffers,[0])
    assert.notEqual(bound,saved)
    draws++
  }}
  const r={shadowMap:{enabled:true,type:T.PCFShadowMap,autoUpdate:false},capabilities:{},
    getActiveCubeFace:()=>3,getActiveMipmapLevel:()=>2,getContext:()=>gl,
    getRenderTarget:()=>bound,setRenderTarget(target,face,level){
      if(target===saved)assert.deepEqual([face,level],[3,2])
      bound=target
    }}
  let expected=0
  for(const q of [0,1,2,0]){
    sky.quality(q)
    r.shadowMap.autoUpdate=false
    scene.onBeforeRender(r)
    assert.equal(shadow.map,null)
    r.shadowMap.autoUpdate=true
    scene.onBeforeRender(r)
    scene.onBeforeRender(r)
    const {map}=shadow,size=[512,1024,2048][q]
    assert.equal(bound,saved)
    if(!q){
      assert.equal(map,null)
      assert.equal(draws,expected)
      continue
    }
    assert.equal(draws,++expected)
    assert.equal(map.texture.format,T.RedFormat)
    assert.equal(map.depthTexture.type,T.UnsignedIntType)
    assert.equal(map.depthTexture.compareFunction,T.LessEqualCompare)
    assert.equal(map.depthTexture.minFilter,T.LinearFilter)
    assert.equal(map.depthTexture.magFilter,T.LinearFilter)
    assert.deepEqual([map.width,map.height],[size,size])
  }
})

test('Rain uploads exactly the visible part after weather and quality changes',t=>{
  const {sky,camera,world}=outdoor(t)
  for(const [q,rain] of [[2,1],[0,.04],[1,.52],[2,.75]]){
    sky.quality(q)
    sky.update(camera,{x:0,z:0},550,11,{rain,cloud:1},400,world,[])
    const g=sky.rain.geometry
    assert.equal(g.drawRange.count,2*Math.floor([430,790,1240][q]*rain))
    assert.deepEqual(g.attributes.position.updateRanges,[{start:0,count:g.drawRange.count*3}])
  }
})

test('Night lights match a full search after turns, movement, lamp damage and fast travel',t=>{
  const {scene,sky,camera,world}=outdoor(t)
  const surfaces=Object.fromEntries(['river','soil','tar','promenade','plaza','paving','lawn','stripes']
    .map(name=>[name,new T.MeshLambertMaterial()]))
  const context={createRadialGradient:()=>({addColorStop(){}}),fillRect(){}}
  const canvas={getContext:()=>context}
  const old=globalThis.document
  globalThis.document={createElement:()=>canvas}
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old})
  const light=new RainLight(scene,world,surfaces)
  const objects=new Map()
  const game={t:0,player:{},weather:{wet:.5,rain:0},fixtures:{objects}}
  sky.lamps=1
  light.bulbs=[{x:.52,z:-1.566,y:5,standard:true},
    ...[-397,397,398,405,699,739,907].map(x=>({x,y:5,z:0}))]
  let found
  light.riverLamps=list=>{found=list}
  for(const x of [0,24,24.01,51,710,-23,10]){
    if(x===24)objects.set('standard_0_0',{hp:0})
    if(x===710)objects.clear()
    camera.position.x=x
    camera.rotation.y=x*.07
    light.update(null,camera,game,sky,0)
    const expected=light.bulbs.map(b=>({...b,range:(b.x-x)**2+b.z**2}))
      .filter(b=>b.range<140000&&!(b.standard&&objects.size))
      .sort((a,b)=>a.range-b.range)
    assert.deepEqual(found,expected)
    const count=found.filter(b=>b.range+9<=373**2).length
    assert.equal(light.halo.count,count)
    if(count)assert.deepEqual(light.halo.instanceMatrix.updateRanges,[{start:0,count:count*16}])
  }
  const gl={DRAW_FRAMEBUFFER:1,DEPTH_ATTACHMENT:2,invalidateFramebuffer(fbo,targets){
    assert.equal(bound,light.target)
    assert.equal(fbo,1)
    assert.deepEqual(targets,[2])
    discarded++
  }}
  let bound=null,discarded=0
  const renderer={getContext:()=>gl,shadowMap:{autoUpdate:true},getRenderTarget:()=>bound,
    setRenderTarget(r){bound=r},render(){}}
  light.update(renderer,camera,game,sky,1)
  assert.equal(discarded,1)
  assert.equal(bound,null)
  assert.equal(light.uniforms.rcImage.value,light.target.texture)
})
