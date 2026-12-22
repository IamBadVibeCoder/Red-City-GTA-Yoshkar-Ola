import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {gabriel,coupleBasin,raisedBasin} from '../src/geo/basin.js'
import {monumentFor,monumentTarget,monumentAt} from '../src/geo/monuments.js'
import {navigable} from '../src/geo/water.js'
import {sections} from '../src/geo/foreshore.js'
import {at,rim} from '../src/geo/east-rim.js'
import {sightline} from '../src/photo.js'
import {Run} from '../src/run.js'
import {zone} from '../src/render/coast.js'
import coast from '../src/geo/banks.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('На площади Пресвятой Девы Марии стоит чаша с бортиком. Вокруг неё ровная плитка',()=>{
  const pools=w.areas.filter(raisedBasin)
  assert.deepEqual(pools.map(a=>a.id),[1151])
  const [pool]=pools
  assert.ok(sections(pool)[0].every(p=>p.style>=3&&p.x===p.u&&p.z===p.v))
  const drawn=[]
  zone({use:name=>({horizontal(c,a,y){drawn.push([name,a.id,y])}})},pool)
  assert.deepEqual(drawn,[['paving',1151,-.021]])
  const {x,z,r}=gabriel
  const slabs=coast.ground[Math.floor(x/coast.step)+':'+Math.floor(z/coast.step)]
  assert.ok(!slabs||slabs.some(a=>contains(x,z,a)))
  assert.equal(w.floor(843.2,41.1,-2.825),0)
  assert.ok(!w.submerged(x,z)&&!navigable(w,x,z)&&!w.wet(x,z))
  assert.ok(w.solid(x,4,z)&&w.solid(x+3.8,1.2,z)&&w.solid(x+12,.3,z))
  assert.ok(!w.solid(x+12,.5,z)&&!w.solid(x+3.8,1.5,z))
  for(let i=0;i<360;i++){
    const a=i*Math.PI/180
    const point=d=>[x+Math.cos(a)*d,z+Math.sin(a)*d]
    assert.ok(w.blocked(...point(r+.3),.33))
    assert.ok(w.blocked(...point(r+.8),.95,0,true))
    for(const d of [r+.4,13.2,14,15,16,17]){
      const p=point(d)
      assert.equal(w.floor(...p),0)
      assert.ok(!w.blocked(...p,.35)&&!w.wet(...p,.35))
    }
  }
  const card=monumentFor(w,gabriel),marker=monumentTarget(w,card)
  assert.equal(monumentAt(w,marker),card)
  assert.ok(!w.blocked(marker.x,marker.z,.55))
  assert.equal(sightline(w,{...marker,y:1.67},{x:830,z:41,y:4}),'ready')
})

test('Старая запись под плиткой либо в чаше возвращает игрока на площадь с прежним балансом',()=>{
  for(const [x,z,ground,swimming] of [[843.2,41.1,-2.825,false],[830.2,41.1,-4.55,true],[818.4,39,0,false]]){
    const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{explore:{revision:23,location:{x,z,ground,yaw:0},swimming,day:4,money:2100,bank:9900}})
    const p=g.player
    if(x===843.2)assert.equal(dist(p,{x,z}),0)
    assert.ok(dist(p,gabriel)<15)
    g.cameraYaw=p.yaw=Math.atan2(gabriel.x-p.x,p.z-gabriel.z)
    for(let i=0;i<50;i++){
      g.step(1/30,{forward:1,sprint:true})
      assert.equal(p.ground,0)
      assert.ok(!p.swimming&&dist(p,gabriel)>gabriel.r+.3)
    }
    assert.equal(g.money,2100)
    assert.equal(g.bank,9900)
  }
})
test('У Петра и Февронии коллизия охватывает гранитный обод и оставляет обзор поверх него',()=>{
  const {angle,offset,r}=coupleBasin
  const x=1116.8-Math.sin(angle)*offset,z=-280+Math.cos(angle)*offset
  for(const sign of [-1,1]){
    assert.ok(w.blocked(x+sign*(r+.3),z,.34))
    assert.ok(!w.blocked(x+sign*(r+.51),z,.34))
    assert.ok(w.solid(x+sign*2.7,.45,z)&&!w.solid(x+sign*2.7,.55,z))
  }
})

test('Контуры шести прудов вырезаны и в траве, и в лесу. Плоские полигоны не закрывают откос',()=>{
  for(const [lake,land,x,z] of [[619,637,13983.09,-4826.51],[638,637,13980.76,-4781.02],
    [1353,3957,-9073.23,10324.58],[3958,3957,-9083.63,10358.42],
    [1674,1675,-7826.56,-771.04],[3082,3956,-9080.55,10270.19]]){
    const a=w.areas[land],pieces=coast.trim[a.p.slice(0,4).join('/')]??[a]
    assert.ok(w.floor(x,z)<-.4&&!w.blocked(x,z,.33),String(lake))
    assert.ok(contains(x,z,a)&&!pieces.some(b=>contains(x,z,b)),String(land))
  }
})
test('У реки край тротуара ровный, а ступени у МФЦ спускаются без второй плоской дорожки',()=>{
  for(const [x,z] of [[1834.39,-4737.64],[5472.72,3927.66],[-11126.21,-9027.41],[-12291,-4138.4]]){
    assert.equal(w.floor(x,z),0)
  }
  const s=w.segments[69304]
  assert.ok(s.quaySteps&&s.a.links.includes(s)&&s.b.links.includes(s))
  for(let step=0;step<20;step++){
    const p=at(7,(step+.5)*rim/20)
    const tread=-3.29+(step+1)/20*3.257+.016
    assert.ok(Math.abs(w.floor(p.x,p.z)-tread)<.11)
  }
})
