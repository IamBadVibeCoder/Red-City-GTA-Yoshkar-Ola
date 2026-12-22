import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Vector3} from 'three'
import {Graphics} from '../src/render/graphics.js'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {stage,stageAt} from '../src/geo/landing-stage.js'
import {Life} from '../src/life/index.js'
import {besideRoad} from '../src/life/people.js'
import {outfit} from '../src/life/response.js'
import {yawTo} from '../src/life/math.js'
import {bankGrade,bankGradient,dryWalk} from '../src/life/shore-watch.js'
import {tickFight,readyFight,clearView,shielding} from '../src/fighting.js'
import {banks,waterTrial,observers} from '../tools/vehicles-shore.mjs'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const dt=1/30

test('Riverbank slope follows the rendered plane and keeps steep faces off the walking network',()=>{
  let checked=0
  for(const [x,z,u,v] of banks){
    for(let i=1;i<30;i++){
      const a=i/30,X=x+(u-x)*a,Z=z+(v-z)*a,info={}
      const h=world.riverBank(X,Z,info)
      if(!h||!info.a)continue
      const grade=bankGrade(info.a,info.b,X,Z)
      const normal=bankGradient(info.a,info.b,X,Z)
      // Numerical derivatives are undefined on a shared edge.
      const e=.0001,right={},south={}
      const dx=(world.riverBank(X+e,Z,right)-h)/e,dz=(world.riverBank(X,Z+e,south)-h)/e
      if(info.a!==right.a||info.a!==south.a)continue
      assert.ok(Math.abs(dx-normal.dx)<1e-5)
      assert.ok(Math.abs(dz-normal.dz)<1e-5)
      assert.ok(Math.abs(Math.hypot(normal.dx,normal.dz)-grade)<1e-7)
      assert.equal(dryWalk(world,X,Z,h),h>=-2.943&&grade<=.85)
      checked++
    }
  }
  assert.ok(checked>=180)
  const x=1122.724,z=1616.244,info={}
  const h=world.riverBank(x,z,info),grade=bankGrade(info.a,info.b,x,z)
  assert.ok(grade>.85&&grade<1.2)
  assert.equal(dryWalk(world,x,z,h),false)
  // The head of a retaining wall can collapse one of the triangles.
  const a={x:0,z:0,u:0,v:0},b={x:8,z:0,u:8,v:4}
  assert.ok(Math.abs(bankGrade(a,b,6,1)-3.257/4)<.001)
  assert.equal(bankGrade(a,a,0,0),Infinity)
})

function dryWatch(run,where){
  for(const k of ['invalid','fire','hits','attack','dry','wrongHeight','arrest'])
    assert.equal(run[k],0,where+' '+k)
  assert.ok(run.grade<=.85&&run.seen>150&&run.travel>4.5,where)
}

test('Officers climb down eighteen real banks without pursuing a swimmer into the river',()=>{
  for(const [x,z,u,v] of banks){
    const run=waterTrial(world,{x,z},{x:u,z:v})
    dryWatch(run,'bank '+x)
    assert.ok(run.start-run.d>4&&run.d<9&&run.height<-.7)
  }
})

test('All six bridges support watching both banks and following a swimmer along the railing',()=>{
  for(const b of world.sites.riverBridges)for(const dir of [-1,1]){
    const v=dir>0?b.right:b.left,origin=b.at(b.length*.5,v-dir*.75)
    const move=i=>b.at(b.length*.5+i*.06,v+dir*22)
    const run=waterTrial(world,origin,move(0),move)
    dryWatch(run,b.name+' '+dir)
    assert.ok(run.travel>=9&&run.travel<17)
  }
})

test('Hidden swimmer does not update the radio fix and can be arrested only after reaching dry ground',()=>{
  const [x,z,u,v]=banks[10],p={x:u,z:v,hp:100,swimming:true,ground:-4.55,speed:0},q={x,z}
  const life=new Life(world,{quality:0})
  life.report('mission',p,1)
  life.dispatchAt=life.refreshAt=Infinity
  const n=Object.assign(besideRoad(life,q,2,true),q,{rank:1,yaw:yawTo(q,p),ground:world.floor(x,z)})
  life.people.push(n)
  outfit(life,n)
  for(let i=0;i<46;i++)life.update(dt,p)
  assert.ok(life.lastSeen.swimming&&n.waterPost)
  const fix={...life.lastSeen}
  Object.assign(p,{hidden:true,x:p.x+24})
  for(let i=0;i<70;i++)life.update(dt,p)
  assert.deepEqual(life.lastSeen,fix)
  assert.ok(life.search>0&&n.waterPost.search)
  Object.assign(p,{x:n.x+.01,z:n.z-.02,ground:-3.2,swimDepth:0,hidden:false})
  for(let i=0;i<36;i++)life.update(dt,p)
  assert.equal(life.arrest,0)
  assert.equal(life.surrender(p),false)
  Object.assign(p,{ground:n.ground,swimming:false})
  for(let i=0;i<26;i++)life.update(dt,p)
  assert.ok(!life.lastSeen.swimming&&!n.waterPost&&life.arrest>0)
  assert.equal(life.canSurrender(p),true)
})

test('Five-star patrols share sight checks on a span but verify individual shots',()=>{
  const run=observers(world,5)
  assert.equal(run.officers,8)
  assert.ok(run.fire>100&&run.hits>8)
  assert.ok(run.probes<run.steps*run.officers*35)
})

function fight(point,yaw=0,melee=false){
  const life=new Life(world,{quality:0}),p={...point,ground:world.floor(point.x,point.z),yaw,speed:0,hp:100}
  const g={life,world,player:p,enemies:[],t:0,highest:melee?0:1,goal:{kind:'fight',id:'probe',...point,radius:12,count:3},
    cameraYaw:yaw,fixtures:{at:()=>null},sound:{fx(){}},rounds:[0,34],clip:[0,14],hint(){},hitDirection(){},hits:0,damage(){this.hits++}}
  readyFight(g)
  return g
}
function runFight(g,count){
  for(let i=0;i<count;i++){
    g.life.time=g.t+=dt
    tickFight(g,dt,()=>{})
    for(const n of g.enemies){
      assert.ok(!world.blocked(n.x,n.z,.29,n.ground)&&dryWalk(world,n.x,n.z,n.ground))
      assert.ok(Math.abs(n.ground-world.floor(n.x,n.z,n.ground))<.002)
    }
  }
}

test('Melee and armed encounters can play on raised decks, both pier levels and a shoreline',()=>{
  const sites=world.sites.riverBridges.filter(b=>b.walk).map(b=>[b.at(b.length*.5),Math.atan2(b.c,-b.s)])
  sites.push([stageAt(6,-8.6),stage.angle],[stageAt(6,1),stage.angle],[{x:896.49,z:436.51},Math.atan2(4.7,13.12)])
  for(const [point,yaw] of sites)for(const melee of [true,false]){
    const g=fight(point,yaw,melee)
    runFight(g,180)
    assert.equal(g.enemies.length,3)
    assert.ok(g.hits>0)
    if(!melee)assert.ok(g.enemies.some(n=>n.weapon&&Number.isFinite(n.aimPitch)))
  }
})

test('A swimmer pauses enemy attacks without clearing the wave or starting a new one',()=>{
  const [x,z,u,v]=banks[10],g=fight({x,z},Math.atan2(4.7,13.12))
  const p=g.player,dry={...p}
  const wet={x:u,z:v,ground:-4.55,swimDepth:1.35,swimming:true}
  Object.assign(p,wet)
  runFight(g,8)
  assert.equal(g.combat,null)
  Object.assign(p,dry,{swimming:false})
  runFight(g,75)
  const {hits,combat}=g
  assert.ok(combat)
  Object.assign(p,wet)
  runFight(g,180)
  assert.equal(g.hits,hits)
  assert.equal(g.combat,combat)
  assert.ok(g.enemies.some(n=>n.lastWater&&clearView(g,n,p)))
  assert.ok(g.enemies.every(n=>!n.focus&&!n.swingAt&&!n.trigger&&!n.punch))
  Object.assign(p,dry,{swimming:false})
  runFight(g,160)
  assert.ok(g.hits>hits)
})

test('A car on the span intercepts a low shot only at its true height',()=>{
  const b=world.sites.riverBridges.find(b=>b.walk),t=b.length*.5
  const g=fight(b.at(t)),p=g.player,n={...b.at(t+9),ground:p.ground}
  const car={...b.at(t+3),ground:p.ground,yaw:Math.atan2(b.c,-b.s),variant:0,hp:100}
  g.life.cars.push(car)
  const hit=shielding(g,n,p,true)
  assert.ok(hit&&hit.car===car&&hit.y>p.ground)
  car.ground=0
  assert.equal(shielding(g,n,p,true),null)
})

test('Follow camera keeps the upper body clear of steep river edges up to and including the first wading frame',()=>{
  const camera=new PerspectiveCamera(50,1128/584,.1,600)
  const graphics=Object.assign(Object.create(Graphics.prototype),{camera,world})
  const projection=new Vector3()
  const cases=[...banks,[959.174,445.339,955.83,443.144],[1294.092,1782.952,1291.753,1779.707],
    [1122.187,1618.17,1123.261,1614.317],[1139.67,1622.13,1138.97,1612.13]]
  let frames=0
  for(const pitch of [.197,.328,-.122])for(const [x,z,u,v] of cases){
    const yaw=Math.atan2(u-x,z-v),p={x,z,hp:100,vy:0,y:0,yaw,speed:0,ground:world.floor(x,z)}
    const g={pitch,player:p,world,life:new Life(world,{quality:0}),sound:{fx(){}},fixtures:{at:()=>null},
      cameraYaw:yaw,open:Run.prototype.open,hint(){}}
    for(let i=1;i<=86&&!p.swimming;i++){
      Run.prototype.go.call(g,dt,{forward:1,sprint:true})
      g.t=i*dt
      graphics.lens(g)
      const eye=camera.position,shoulder=p.ground+1.469
      projection.set(p.x,shoulder,p.z).project(camera)
      assert.ok(Math.abs(projection.x)<.9&&Math.abs(projection.y)<.9&&graphics.camDist>=.55)
      for(let j=1;j<24;j++){
        const t=j/24,qx=p.x+(eye.x-p.x)*t,qz=p.z+(eye.z-p.z)*t
        const terrain=world.wet(qx,qz)?-3.2:world.riverBank(qx,qz)
        assert.ok(terrain<shoulder+(eye.y-shoulder)*t)
      }
      frames++
    }
    assert.ok(p.swimming)
  }
  assert.ok(frames>2600)
})

test('Bicycles and scooters can use the landing but stop before riding down a grass bank',async()=>{
  const {hardObstacle}=await import('../src/life/scooter-map.js')
  const life=new Life(world,{quality:0})
  assert.equal(hardObstacle(life,391.33,1153.44,.32,-1),true)
  const {x,z}=stageAt(0,1)
  assert.equal(hardObstacle(life,x,z,.32,world.floor(x,z)),false)
})
