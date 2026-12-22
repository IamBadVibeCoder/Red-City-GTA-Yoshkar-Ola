import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {World} from '../src/geo/index.js'
import {Graphics} from '../src/render/graphics.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import {tower,towerAngle,towerAt,towerStair} from '../src/geo/beach.js'
import {beachTower} from '../src/render/beach.js'
import {walk,walkable} from '../src/life/people.js'
import {riverStep} from '../src/life/river-pursuit.js'
import {fall,simulate} from '../src/ragdoll.js'
import {Run} from '../src/run.js'
import {hardObstacle} from '../src/life/scooter-map.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
function fresh(){
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.life.cars=[];g.life.people=[]
  g.fixtures.refresh(tower)
  return g
}

test('Центральный пляж · навесы, открытые кабинки, проход от моста и ступени',()=>{
  const b=w.sites.beach
  assert.equal(b.id,30670)
  assert.equal(b.shades.length,21)
  assert.equal(b.screens.length,28)
  for(const p of b.shades){
    assert.ok(w.blocked(p.x,p.z,.12))
    assert.ok(w.solid(p.x,1.3,p.z))
    assert.ok(!w.wet(p.x,p.z))
    assert.ok(!w.nearest(p.x,p.z,2.4,s=>true))
  }
  for(const s of b.screens){
    assert.ok(w.blocked(s.a.x+.5*s.dx,s.a.z+.5*s.dz,.12))
    assert.ok(!w.nearest(s.a.x,s.a.z,2.2,s=>true))
  }
  for(const detail of [false,true]){
    const out=new DistrictBatch()
    beachTower({use:()=>out},b,detail)
    assert.ok(out.pos.every(Number.isFinite))
    assert.ok(out.count>4000&&out.count<(detail?30000:8000))
  }
  const life=fresh().life
  for(let i=0;i<500;i++){
    const t=i*.01,q=towerAt(t)
    const h=towerStair(t)
    assert.equal(w.floor(q.x,q.z,h).toFixed(3),h.toFixed(3))
    assert.ok(Math.abs(w.walkSurface(q.x,q.z,h)-h)<.113)
    assert.ok(w.blocked(q.x,q.z,.74,0,true))
    assert.ok(hardObstacle(life,q.x,q.z,.33))
    assert.ok(!w.blocked(q.x,q.z,.33,h))
  }
  assert.ok(!walkable(w.segments[88521]))
  assert.ok(!w.blocked(tower.x,tower.z,.34,0))
  assert.equal(w.floor(tower.x,tower.z),0)
  assert.equal(w.floor(tower.x,tower.z,6),tower.top)
  assert.ok(!w.solid(tower.x,1.7,tower.z))
  assert.ok(w.solid(tower.x,5,tower.z))
  assert.ok(!w.solid(tower.x,7.88,tower.z))
})

test('Башня · подъём и спуск в движке с камерой за обоими плечами',()=>{
  const g=fresh(),p=g.player,camera=new PerspectiveCamera(55,844/390,.03,1000)
  const gfx=Object.assign(Object.create(Graphics.prototype),{world:w,camera})
  for(const sprint of [false,true])for(const shift of [0,.16,-.16])for(const dir of [1,-1]){
    Object.assign(p,towerAt(dir>0?-.3:4.795,2.47+shift),{ground:dir>0?0:6.2,speed:0,yaw:0})
    let last=null,k=0
    for(;k<220;k++){
      const t=towerAngle(p.x,p.z),a=t>5.5?t-2*Math.PI:t
      if(dir>0?a>4.72:a<-.32)break
      const q=towerAt(a+dir*.145,2.47+shift)
      p.yaw=g.cameraYaw=Math.atan2(q.x-p.x,p.z-q.z)
      g.pitch=.21
      g.t+=1/30
      g.go(1/30,{forward:1,sprint})
      gfx.lens(g)
      const c=camera.position
      assert.ok(!w.solid(c.x,c.y,c.z))
      if(last)assert.ok(c.distanceTo(last)<(shift?1.12:.45))
      last=c.clone()
    }
    assert.ok(k<220)
    assert.equal(p.ground,dir>0?tower.top:0)
  }
})

test('Башня · поддержка подъёма на этаж у пеших, возвращение по тому же маршу с 24 направлений',()=>{
  const g=fresh()
  for(let j=0;j<24;j++){
    const start={...towerAt(j*Math.PI/12,12.31),ground:0}
    const n={...start,yaw:0,speed:0},target={...towerAt(.1,.18),ground:6.2}
    for(const end of [target,start]){
      let k=0
      for(;k<398;k++){
        const q=riverStep(w,n,end)
        g.life.time+=1/30
        walk(g.life,n,g.player,1/30,Math.atan2(q.x-n.x,n.z-q.z),3.8)
        if(Math.hypot(n.x-end.x,n.z-end.z)<.47&&Math.abs(n.ground-end.ground)<.28)break
      }
      assert.ok(k<398,'подход '+j+' к высоте '+end.ground)
    }
  }
})

test('Башня · перила, падения, восстановление и возврат из сохранения на тот же уровень',()=>{
  const g=fresh()
  for(const [a,r] of [[4.39,2.52],[4.78,2.5],[1,.1],[4.7,1.9],[1.89,2.46],[3.46,2.47]]){
    const q=towerAt(a,r),ground=w.floor(q.x,q.z,6.2)
    Object.assign(g.player,q,{ground})
    g.save()
    g.load(true,g.runs)
    assert.equal(g.player.ground,ground)
    assert.equal(g.player.x,q.x)
    assert.equal(g.player.z,q.z)
    for(let j=0;j<10;j++){
      const n={...q,yaw:0,hp:45,ground},life={time:0,cars:[]}
      fall(n,Math.sin(j*.628),Math.cos(j*.628),7,'fist')
      for(let f=0;f<210;f++){
        life.time+=1/60
        simulate(n,1/60,w,life)
      }
      assert.ok(!n.ragdoll&&n.ground>.4&&!w.blocked(n.x,n.z,.32,n.ground))
    }
  }
})
