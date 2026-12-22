import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {navigable,spanClearance,swimDepth} from '../src/geo/water.js'
import {stageAt} from '../src/geo/landing-stage.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const beach={x:1139.67,z:1622.13,yaw:-.0698}
function begin(start,saved){
  const events=[]
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(n){events.push(n)},speak(){},stopVoice(){}}})
  g.load(true,saved||{explore:{location:start,view:start.yaw}})
  g.sounds=events
  return g
}
test('Переход с песчаного пляжа в воду, движение и выход после загрузки без оружия',()=>{
  let g=begin(beach),p=g.player
  g.equip(1)
  for(let i=0;i<196;i++)g.step(1/30,{forward:1,sprint:true})
  assert.ok(p.swimming,JSON.stringify({x:p.x,z:p.z,g:p.ground}))
  assert.equal(p.swimDepth,1.35)
  assert.ok(p.speed>2.42)
  assert.ok(g.sounds.includes('splash')&&g.sounds.includes('stroke'))
  assert.equal(g.weapon,0)
  assert.equal(g.nearCar,null)
  assert.equal(g.nearBike,null)
  g.switchTo(1);g.takeCover();g.openCamera();g.ride()
  assert.ok(!g.weapon&&!p.passenger&&!g.aiming&&!g.photo&&!p.car)
  const {x,z,ground}=p
  g.save()
  g=begin(null,structuredClone(g.runs))
  p=g.player
  assert.ok(p.swimming)
  assert.equal(p.ground,ground)
  assert.equal(p.x,x);assert.equal(p.z,z)
  g.cameraYaw=p.yaw=beach.yaw+Math.PI
  for(let i=0;i<390&&dist(p,beach)>.3;i++)g.step(1/30,{forward:1})
  assert.ok(dist(p,beach)<.31,JSON.stringify({x:p.x,z:p.z,g:p.ground}))
  assert.ok(!p.swimming&&!p.swimMix&&!world.submerged(p.x,p.z))
  g.switchTo(1)
  assert.equal(g.weapon,1)
})
test('Шесть мостов. Под настилом можно плыть, на опорах и у судов проката прохода нет',()=>{
  for(const b of world.sites.riverBridges){
    // The central bridge was surveyed off-centre. Cross through the
    // middle of its open span, then test each actual support separately.
    const t=b.walk?b.length*.5:(b.joints[1]+b.joints[2])*.5
    for(let i=0;i<=40;i++){
      const {x,z}=b.at(t,b.left-1+(b.width+2)*i/40)
      assert.ok(navigable(world,x,z),JSON.stringify({id:b.id,x,z,wet:world.submerged(x,z),clear:spanClearance(world,x,z)}))
      if(i===20){
        assert.ok(!world.wet(x,z))
        assert.ok(swimDepth(world,x,z)>1.3)
      }
    }
    for(const joint of b.id===92?b.joints:b.joints.slice(1,-1)){
      const a=b.at(joint,b.walk?0:b.id===117?3.611:(b.median+b.right)/2)
      assert.equal(spanClearance(world,a.x,a.z,.28),0)
      assert.ok(!navigable(world,a.x,a.z))
    }
  }
  for(const d of [1,-8.7,-11.83]){
    const a=stageAt(-3,d)
    assert.ok(!navigable(world,a.x,a.z))
  }
})
test('Остановка на воде, отдых, ускорение и восстановление после провала',()=>{
  const b=world.sites.riverBridges[1],a=b.at(b.length*.5)
  const g=begin(null,{explore:{location:{...a,yaw:0},swimming:true}})
  const p=g.player
  for(let i=0;i<90;i++)g.step(1/30,{})
  assert.ok(p.swimming&&!p.speed&&p.stroke>1)
  assert.equal(dist(p,a),0)
  g.recover()
  assert.ok(!p.swimming&&p.ground>=0&&!world.submerged(p.x,p.z))
})
test('При попытке выйти под пролётом подсказка ведёт на пологий берег, сохраняя отметку GPS',()=>{
  const at={x:4867.3049,z:10227.09894,yaw:Math.atan2(-4.88,-1.905)}
  const pin={x:1000,z:-400}
  const g=begin(null,{explore:{location:at,swimming:true,pin,view:at.yaw}})
  for(let i=0;i<41;i++)g.step(1/30,{forward:1})
  const p=g.player
  assert.ok(p.shoreHint)
  assert.ok(dist(p,p.shoreHint)<70)
  const dest=p.shoreHint.next||p.shoreHint
  assert.equal(world.wet(dest.x,dest.z),false)
  assert.equal(world.blocked(dest.x,dest.z,.33),false)
  assert.deepEqual(g.pin,pin)
})
