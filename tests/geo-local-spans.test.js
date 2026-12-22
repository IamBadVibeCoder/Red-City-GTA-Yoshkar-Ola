import {run} from '../src/pace.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {World} from '../src/geo/index.js'
import {navigable,spanClearance} from '../src/geo/water.js'
import {parkT,parkRise,parkSteps,floatCenter,archLevel,archSteps} from '../src/geo/local-spans.js'
import {trackWood} from '../src/geo/wood.js'
import {Graphics} from '../src/render/graphics.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import {bridgeModel} from '../src/render/river-bridges.js'
import {Run} from '../src/run.js'
import {Life} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {deckHeight} from '../src/life/overpass.js'
import {blankScooter,link} from '../src/life/scooter-motion.js'
import {cycleDeck} from '../src/life/cycle-deck.js'
import {twoWheel} from '../src/life/two-wheel.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const park=w.sites.localSpans[138],pontoon=w.sites.localSpans[12085]
const spans=[park,pontoon]
const heading=(b,dir)=>Math.atan2(b.c,-b.s)+(dir<0?Math.PI:0)

test('Оба подхода к Вантовому мосту · люди под перекрытием и на настиле не смешиваются',()=>{
  let inside=0
  for(const id of [28442,49194,49195,49196,49197]){
    const s=w.segments[id]
    for(let t=0;t<=s.len;t+=.074)for(const d of [-.43,0,.43]){
      const x=s.a.x+s.dx*t-s.dz*d,z=s.a.z+s.dz*t+s.dx*d
      assert.equal(w.floor(x,z,0),0)
      assert.ok(!w.blocked(x,z,.34,0))
      assert.ok(w.clearance(x,z,.4,0)>2.13)
      if(!w.walkSpan(x,z,5))continue
      const high=deckHeight(w,w.segments[1204],0,{x,z})
      assert.equal(deckHeight(w,s,t,{x,z}),0)
      assert.ok(high>=3.56)
      assert.equal(w.clearance(x,z,.4,high),Infinity)
      assert.ok(w.solid(x,high-.35,z))
      assert.ok(!w.solid(x,1.96,z))
      inside++
    }
  }
  assert.ok(inside>170)
})

test('Уровень подошвы совпадает со ступенями и горизонтальными площадками',()=>{
  for(const side of [0,1])for(let i=0;i<parkSteps;i++){
    const t=parkT(i+.5,park.length,side),p=park.at(t)
    const top=w.walkSurface(p.x,p.z,park.deck(t))
    assert.ok(Math.abs((i+.5)*parkRise/parkSteps+.026-top)<.00001)
  }
  for(const s of [-1,1])for(let i=0;i<archSteps;i++){
    const t=floatCenter+s*(3.5+3.01*(i+.5)/archSteps),p=pontoon.at(t)
    assert.ok(Math.abs(w.walkSurface(p.x,p.z)-pontoon.deck(t)-.026)<.00001)
  }
  for(const b of spans)for(const d of [-1,1])for(let t=2;t<b.length-2;t+=.34){
    const p=b.at(t,d*(b.right-.14)),h=b.deck(t)
    assert.ok(w.blocked(p.x,p.z,.33,h),b.name+' '+t)
    const a=b.at(t,d*b.right)
    assert.ok(w.solid(a.x,h+.084,a.z))
  }
})

test('Понтонный · весь семиметровый створ, плавучие опоры и подмостовой габарит 1,9 м',()=>{
  assert.equal(pontoon.width,2)
  assert.equal(pontoon.deck(floatCenter),archLevel)
  for(const t of [21.81,22.26,floatCenter,28.79]){
    const {x,z}=pontoon.at(t)
    assert.ok(w.submerged(x,z))
    assert.ok(!w.wet(x,z))
    assert.equal(spanClearance(w,x,z,0),1.9)
    assert.ok(!w.solid(x,-1.34,z))
    assert.ok(w.solid(x,-1.17,z))
    assert.ok(!navigable(w,x,z,.1,1.91))
  }
  for(let i=-6;i<6;i+=.12){
    const {x,z}=pontoon.at(floatCenter,i)
    assert.ok(navigable(w,x,z,.74,1.87))
  }
  for(const t of [19,31.6])for(const v of [-2.4,0,2.4]){
    const {x,z}=pontoon.at(t,v)
    assert.equal(spanClearance(w,x,z),0)
    assert.ok(!navigable(w,x,z))
  }
  for(const t of park.joints){
    const p=park.at(t)
    assert.equal(spanClearance(w,p.x,p.z),0)
    assert.ok(w.solid(p.x,1,p.z))
  }
})

test('Детальная и дальняя геометрия совместимы с одним буфером и сохраняют силуэт',()=>{
  for(const b of spans)for(const detail of [false,true]){
    const out=new DistrictBatch()
    bridgeModel(out,b,detail,new DistrictBatch())
    assert.ok(out.count>700&&out.count<(detail?26000:3300),b.name+' '+out.count)
    assert.ok(out.pos.every(Number.isFinite))
    let hi=-Infinity,lo=Infinity
    for(let j=1;j<out.pos.length;j+=3){hi=Math.max(hi,out.pos[j]);lo=Math.min(lo,out.pos[j])}
    assert.ok(hi>(b.pontoon?1:13)&&lo< -3.2)
  }
})

test('Оба берега · бег с контроллером игрока и плавность камеры на лестницах и у воды',()=>{
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  const p=g.player
  for(const b of spans)for(const dir of [-1,1])for(const v of [-.38,0,.38]){
    const camera=new PerspectiveCamera(55,844/390,.03,1000)
    const gfx=Object.assign(Object.create(Graphics.prototype),{world:w,camera})
    Object.assign(p,b.at(dir===1?-5:b.length+5,v),{ground:0,yaw:heading(b,dir),scooter:null,car:null})
    g.life.cars=[];g.life.people=[]
    g.cameraYaw=p.yaw;g.pitch=.21
    g.fixtures.refresh(p)
    let poses=0,last=null,t
    const budget=Math.ceil((b.length+12)*30/run)
    while(poses++<budget){
      g.t+=1/30;g.go(1/30,{forward:1,sprint:true})
      t=(p.x-b.x0)*b.c+(p.z-b.z0)*b.s
      gfx.lens(g)
      const q=camera.position,h=w.floor(q.x,q.z,p.ground)
      const label=b.name+' '+dir+' '+v+' '+t
      assert.ok(Math.abs(p.ground-b.deck(t))<.014&&!p.swimming&&Math.abs(p.speed-run)<.01,label)
      assert.ok(q.y-h>.14&&!w.solid(q.x,q.y,q.z),label)
      if(last)assert.ok(last.distanceTo(q)<.535,label+' камера '+last.distanceTo(q))
      last=q.clone()
      if(dir>0?t>b.length+5:t< -5)break
    }
    assert.ok(poses<budget)
  }
})

test('По три линии в обе стороны · все шесть видов двухколёсного транспорта в дождь',()=>{
  const f=new Fixtures(w)
  for(const b of spans){
    f.refresh(b);trackWood(w,b)
    for(const dir of [-1,1])for(const v of [-.26,0,.26])for(const model of Object.keys(twoWheel)){
      const life=new Life(w,{fixture:(x,z,r)=>f.at(x,z,r)})
      life.rain=1
      const p=life.player={...b.at(dir>0?-.63:b.length+.63,v),ground:0,yaw:heading(b,dir),hp:100}
      const s=blankScooter(p,'probe',model)
      life.scooters=[s]
      assert.ok(life.takeScooter(p,s))
      let passed=false,h=0
      for(let i=0;i<1900;i++){
        life.time+=1/30;life.rideScooter(p,{gas:s.speed>4.1?.23:.87},1/30)
        const t=(p.x-b.x0)*b.c+(p.z-b.z0)*b.s
        assert.ok(s.rider&&p.hp&&Math.abs(h-p.ground)<.22,model+' '+t)
        h=p.ground
        if(dir>0?t>b.length+.11:t<-.11){passed=true;break}
      }
      assert.ok(passed,model+' '+dir+' '+b.name)
    }
  }
})

test('На крутых ступенях шины опираются на кромку или проступь',()=>{
  for(const b of spans)for(const model of ['city','go','enduro']){
    const go=model==='go',motor=model==='enduro',rf=go?.15:motor?.33:.342,rr=go?.13:rf
    const front=go?.451:motor?.738:.536,rear=go?.432:motor?.707:.52
    for(const dir of [-1,1]){
      const p={...b.at(0),ground:0,yaw:heading(b,dir)}
      const s=blankScooter(p,'check',model)
      link(s,p)
      for(let i=0;i<Math.floor(b.length/.07)+15;i++){
        const t=i*.07-.56
        if(!b.pontoon&&t>11&&t<99)continue
        Object.assign(s,b.at(t),{ground:b.deck(t)})
        cycleDeck(w,s)
        const angle=s.rimGrade??s.grade,lift=s.rimLift??s.deckLift
        const ca=Math.cos(angle),sa=Math.sin(angle)
        for(const [d,r] of [[front,rf],[-rear,rr]]){
          let near=Infinity
          const at=t+dir*(d*ca-r*sa),y=s.ground+.017+lift+d*sa+r*ca
          // At a vertical riser use distance to the side of the wheel too.
          for(let j=-125;j<=125;j++){
            const along=j*.01*r,q=b.at(at+along)
            const gap=Math.hypot(along,Math.max(0,y-w.walkSurface(q.x,q.z,s.ground)))-r
            near=Math.min(near,gap)
          }
          assert.ok(near>-.011&&near<.029,model+' '+t+' '+near)
        }
      }
    }
  }
})
