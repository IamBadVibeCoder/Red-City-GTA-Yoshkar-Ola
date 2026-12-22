import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Cast} from '../src/render/people.js'
import {blankScooter,link} from '../src/life/scooter-motion.js'
import {twoWheel,pushBack} from '../src/life/two-wheel.js'
import {Vector3} from 'three'
import library from '../public/actors-v6.json' with {type:'json'}

test('При движении назад подошвы опираются на дорогу, руки не отрываются от руля',()=>{
  const cast=new Cast(library)
  for(const model of Object.keys(twoWheel)){
    const p={role:'Макс',x:0,z:0,yaw:0,ground:0,hp:100}
    const s=blankScooter(p,1,model)
    link(s,p)
    s.speed=p.speed=-1
    s.pushing=1
    const actor=cast.create(p),b=actor.userData.bones
    const at=k=>b[k].getWorldPosition(new Vector3())
    let left,right,sole
    for(let i=0;i<60;i++){
      s.roll=-i/60
      cast.pose(actor,p,i/60,1/60)
      actor.updateMatrixWorld(true)
      left??=at('handL')
      right??=at('handR')
      assert.ok(at('handL').distanceTo(left)<.006&&at('handR').distanceTo(right)<.006,model)
      const l=at('footL'),r=at('footR')
      if(model==='go')assert.ok(Math.abs(r.y-.263)<.005)
      else assert.ok(Math.abs(Math.min(l.y,r.y)-.095)<.023,model)
      if(i===0)sole=l
      // The planted foot stays nearly still as the rider rolls back.
      if(i===4)assert.ok(Math.abs(l.z-sole.z+i/60)<.017,model)
    }
    cast.dispose(actor)
  }
})

test('The rider keeps the grips and motorbike footrests through both slopes of a pedestrian bridge',()=>{
  const cast=new Cast(library)
  const axle=new Vector3(1,0,0)
  for(const model of Object.keys(twoWheel)){
    const s=blankScooter({x:0,z:0,yaw:0,ground:1.55},1,model)
    const p={role:'Даня',x:0,z:0,yaw:0,speed:0,hp:100,ground:1.55}
    const walk=s.kind!=='motorcycle'
    link(s,p,{walking:walk})
    const actor=cast.create(p)
    actor.userData.seed=.6
    s.speed=p.speed=walk?1.52:8
    if(walk)p.gesture='walk'
    s.footDown=0
    const base=[]
    const b=actor.userData.bones
    const points=walk?[b.handR]:[b.handR,b.handL,b.footR,b.footL]
    for(let i=0;i<96;i++){
      s.grade=i>64?.13:i>0?-.13:0
      cast.pose(actor,p,i/30,1/30)
      actor.updateMatrixWorld(true)
      const origin=new Vector3(0,s.ground,pushBack(s))
      for(const [j,bone] of points.entries()){
        const at=bone.getWorldPosition(new Vector3()).sub(origin).applyAxisAngle(axle,-s.grade)
        if(!i)base.push(at)
        else assert.ok(base[j].distanceTo(at)<.004,model+' '+bone.name+' '+base[j].distanceTo(at))
      }
    }
    cast.dispose(actor)
  }
})

test('Stepped decks support the leading tyre while keeping ride physics continuous',async()=>{
  const {cycleDeck}=await import('../src/life/cycle-deck.js')
  const b={walkSpan:(x,z)=>1-z*.12,walkSurface:(x,z)=>Math.round((1-z*.12)*10)*.1+.024}
  for(const name of Object.keys(twoWheel))for(const dir of [-1,1]){
    const p={x:0,z:0,yaw:dir>0?0:Math.PI,ground:1}
    const s=blankScooter(p,1,name)
    const motor=s.kind==='motorcycle',go=s.kind==='scooter'
    link(s,p,{walking:!motor})
    for(let i=0;i<80;i++){
      s.z=i*.026-1
      s.ground=b.walkSpan(s.x,s.z)
      const physical=s.ground
      cycleDeck(b,s)
      assert.equal(s.ground,physical)
      assert.ok(Math.abs(Math.tan(s.grade)-dir*.12)<.00001)
      const radius=go?.15:motor?.33:.342,d=go?.451:motor?.738:.536
      const ca=Math.cos(s.rimGrade),sa=Math.sin(s.rimGrade)
      const at=s.z+dir*(pushBack(s)-d*ca+radius*sa)
      const y=s.ground+.017+s.rimLift+d*sa+radius*ca
      let nearest=Infinity
      for(let j=-80;j<=80;j++){
        const a=j/52
        nearest=Math.min(nearest,y-radius*Math.cos(a)-b.walkSurface(0,at+radius*Math.sin(a)))
      }
      assert.ok(Math.abs(nearest)<.016,name+' tyre error '+nearest)
    }
  }
})

test('Bridge footwear adjustment leaves boarding, passengers and an ordinary street pose alone',async()=>{
  const {plantOnBridge}=await import('../src/vehicles/bridge-stance.js')
  const cast=new Cast(library)
  const n={role:'Даня',x:0,z:0,yaw:0,speed:1.55,hp:100,ground:1.1,gesture:'walk'}
  const actor=cast.create(n)
  cast.pose(actor,n,1,1/30)
  const {bones:b}=actor.userData
  const pose=()=>[...b.torso.position,...b.thighR.quaternion,...b.shinR.quaternion,...b.footR.quaternion]
  const before=pose()
  const w={walkSurface:()=>1.148}
  for(const state of [{ride:{hero:true}},{ride:{progress:.22}},{ground:0},{seated:.47},{ragdoll:{}},
    {scooter:{mount:1}},{y:.08},{gesture:'down'}]){
    plantOnBridge(w,actor,{...n,...state},1/30)
    assert.deepEqual(pose(),before)
  }
  plantOnBridge(w,actor,n,1/30)
  assert.notDeepEqual(pose(),before)
  assert.ok(pose().every(Number.isFinite))
  cast.dispose(actor)
})
