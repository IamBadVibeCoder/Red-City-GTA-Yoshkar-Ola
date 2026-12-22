import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3,Object3D,Matrix4} from 'three'
import {Graphics} from '../src/render/graphics.js'
import {World} from '../src/geo/index.js'
import {matchDeck,deckLocal} from '../src/vehicles/deck.js'
import {rayBox} from '../src/destruction.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const roads=world.sites.riverBridges.filter(b=>!b.walk)
const lens=()=>Object.assign(Object.create(Graphics.prototype),{world,camera:new PerspectiveCamera(55,2,.03,1000)})
const vehicle=(b,t,v)=>({...b.at(t*b.length,v),yaw:Math.atan2(b.c,-b.s),variant:0,cab:true,speed:14})

test('Forward, side and opposite shoulder views stay aligned with the actual cabin in both slopes',()=>{
  assert.equal(roads.length,3)
  const {sin,cos}=Math
  for(const b of roads)for(const t of [.18,.51,.77])for(const offset of [-2.7,2.7]){
    const c=vehicle(b,t,offset)
    matchDeck(world,c)
    for(const delta of [0,1.56,-1.56,.71]){
      const gfx=lens()
      gfx.lens({player:{car:c},cameraYaw:c.yaw+delta,pitch:0,t:1,lineStart:0,vehicleView:'inside'})
      const local=deckLocal(new Vector3(sin(delta),0,-cos(delta)),c)
      const head=gfx.camera.getWorldDirection(new Vector3())
      assert.ok(Math.abs(head.y-local.y)<.00015,b.name)
      const right=new Vector3(1,0,0).applyQuaternion(gfx.camera.quaternion)
      assert.ok(Math.abs(right.y-deckLocal(new Vector3(cos(delta),0,sin(delta)),c).y)<.00015,b.name)
    }
  }
})
test('Chase camera cannot dip below the elevated road when orbiting a stopped vehicle',()=>{
  for(const b of roads)for(const t of [.15,.51,.79]){
    const c=vehicle(b,t,2.35)
    matchDeck(world,c)
    const graphics=lens()
    for(const pitch of [-.61,-.3,-.08,.24]){
      for(let j=0;j<20;j++){
        graphics.lens({player:{...c,car:c},cameraYaw:c.yaw+j*Math.PI/10,pitch,t:1,lineStart:0,vehicleView:'follow'})
        const q=graphics.camera.position
        const base=world.roadDeck(q.x,q.z)?.height(q.x,q.z)||0
        assert.ok(Number.isFinite(q.y)&&q.y>=base+.18,b.name)
      }
    }
  }
})
test('Shadow plane follows both slopes and hit boxes start at the foot of a raised light post',()=>{
  const graphics=lens()
  let matrix
  graphics.shadows={count:0,instanceMatrix:{count:1},setMatrixAt(i,m){matrix=new Matrix4().copy(m)}}
  graphics.tmp=new Object3D()
  const c=vehicle(roads[0],.22,3.8)
  matchDeck(world,c)
  graphics.shadow(c,c.ground+.05,1,1,c.yaw)
  const shadow=new Vector3(1,0,0).transformDirection(matrix)
  assert.ok(Math.abs(shadow.y-deckLocal(new Vector3(1,0,0),c).y)<.0001)
  const post={kind:'light',x:0,z:0,cos:1,sin:0,ground:1.04}
  assert.ok(rayBox(post,{x:-4,y:.85,z:0},{x:1,y:0,z:0},8)>=8)
  assert.ok(rayBox(post,{x:-4,y:4.15,z:0},{x:1,y:0,z:0},8)<4)
})
test('Bridge posts clear each pavement, support a removable span and use the local deck elevation',async()=>{
  const {CrossWires}=await import('../src/render/bridge-wires.js')
  const {Fixtures}=await import('../src/destruction.js')
  const fixtures=new Fixtures(world),wires=new CrossWires(new Object3D())
  let count=0
  for(const b of roads){
    fixtures.refresh(b)
    const poles=[...fixtures.objects.values()].filter(o=>o.bridgeLamp===b.id)
    assert.equal(poles.length,8)
    for(const o of poles){
      assert.ok(Math.abs(o.ground-b.height(o.x,o.z))<1e-6&&o.ground>.2)
      const v=(o.z-b.z0)*b.c-(o.x-b.x0)*b.s
      assert.ok((v-b.outer[0]<0?-1:1)*(o.sin*b.s+o.cos*b.c)>.999)
    }
    for(const sign of [-1,1]){
      const v=sign>0?(b.right+b.outer[1])*.5:(b.left+b.outer[0])*.5
      for(let t=0;t<b.length;t+=.1){
        const q=b.at(t,v)
        assert.equal(fixtures.at(q.x,q.z,.34),null)
        count++
      }
    }
    wires.update(fixtures)
    const before=wires.mesh.count
    if(b.id===117)continue
    assert.ok(before>=56)
    const o=poles[0]
    fixtures.damage(o,999,{x:1,z:0})
    wires.update(fixtures)
    assert.equal(wires.mesh.count,before-14) // Ten span pieces and four conductor hangers.
    const state=fixtures.snapshot()
    fixtures.restore(state)
    fixtures.refresh(b)
    assert.equal(fixtures.objects.get(o.id).hp,0)
  }
  assert.ok(count>8000)
})
