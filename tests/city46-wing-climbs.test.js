import test from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {headless} from '../tools/journey/controls.js'
import {Graphics} from '../src/render/graphics.js'
import {roofAt} from '../src/geo/climb-geometry.js'
import {shoeSurface} from '../src/footfall.js'
import {edge} from '../src/geo/blocks.js'
import {walkAbove} from '../src/parkour.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
function start(save={},mobile=false){
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},edition:true,
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,save)
  headless(g)
  g.nextSave=g.life.refreshAt=Infinity
  g.life.people.length=g.life.scooters.length=0
  g.life.cars=[g.car]
  return g
}
function jump(g,hz){
  const p=g.player
  g.input.jump()
  g.step(1/hz,{})
  const target=p.climb?.target
  for(let i=0;i<2*hz&&(p.climb||p.y);i++)g.step(1/hz,{})
  assert.ok(!p.climb&&!p.y)
  return target?.id||target?.kind
}

test('С припаркованной машины на пристройку, затем сохранение, загрузка и спуск',()=>{
  const rows=[
    [29829,0,3,.2,0,30], // Чавайна, 12
    [30188,1,0,.5,0,60], // Свердлова, 32
    [21440,0,0,.5,0,90]  // Гончарова, 27
  ]
  for(const [id,k,wall,ratio,variant,hz] of rows){
    const b=world.buildings[id],v=b.volumes[k],e=edge(v.p,wall)
    const car=e.point(e.length*ratio,1.31),point=e.point(e.length*ratio,1.31+1.76)
    const g=start(),p=g.player,mark='roof_'+id+'_'+k
    Object.assign(g.car,{...car,yaw:e.angle+Math.PI/2,speed:0,parked:true,variant,cab:false,ground:0,hp:100})
    Object.assign(p,{...point,ground:0,y:0,vy:0,yaw:e.angle})
    g.cameraYaw=e.angle
    g.fixtures.refresh(p)
    assert.ok(g.open(point.x,point.z))
    assert.ok(!world.blocked(car.x,car.z,.92,0,true))
    assert.equal(jump(g,hz),'car',id)
    assert.equal(jump(g,hz),mark,id)
    assert.equal(shoeSurface(g,p,p.x,p.z),'stone')
    assert.equal(p.ground,v.h+.012)
    for(let i=0;i<5;i++)g.step(1/hz,{forward:1})
    assert.equal(p.support?.id,mark)
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs))
    const h=start(saved,true),r=h.player
    assert.ok(dist(r,p)<.01)
    assert.equal(r.support?.id,mark)
    assert.equal(r.ground,v.h+.012)
    assert.ok(contains(r.x,r.z,v))
    for(const [y,blocked] of [[v.h-.1,true],[v.h+1.7,false]]){
      assert.equal(Graphics.prototype.blocked.call({world},h,r.x,r.z,.12,r.ground,y),blocked)
    }
    // A window on a taller wall is never a landing.
    const tall=b.volumes.find(x=>x.h===b.h),a=edge(tall.p,0)
    const q=a.point(a.length*.5,-.4)
    assert.equal(roofAt(h,q.x,q.z),null)
    assert.ok(Graphics.prototype.blocked.call({world},h,q.x,q.z,.12,r.ground,r.ground+1.7))
    h.cameraYaw=e.angle+Math.PI
    for(let i=0;i<64;i++)h.step(1/30,{forward:1})
    for(let i=0;i<35;i++)h.step(1/30,{})
    assert.ok(!r.support&&!r.descent&&!r.climb&&!r.y,id)
    assert.equal(r.ground,0)
    assert.ok(h.open(r.x,r.z))
  }
})

test('По общей плоской кровле можно перейти на оба полукруглых эркера без провала',()=>{
  const b=world.buildings[29932]
  for(const k of [2,3]){
    const v=b.volumes[k],i=v.outerWall.findIndex(t=>t===-2),e=edge(v.p,i)
    const g=start(),p=g.player,begin=e.point(e.length*.5,.544)
    const roof=roofAt(g,begin.x,begin.z)
    assert.equal(roof?.id,'roof_29932_1')
    Object.assign(p,{...begin,ground:roof.top,y:0,vy:0,support:roof})
    for(let i=0;i<18;i++){
      walkAbove(g,1/30,-e.nx*.095,-e.nz*.095)
      assert.equal(p.ground,roof.top)
      assert.ok(p.support||p.descent)
    }
    assert.equal(p.support?.id,'roof_29932_'+k)
    assert.ok(contains(p.x,p.z,v))
  }
})
