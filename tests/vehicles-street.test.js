import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Matrix4} from 'three'
import {indicatorOn} from '../src/vehicles/flasher.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {updateWipers} from '../src/vehicles/wet.js'
import {Cast} from '../src/render/people.js'
import lib from '../public/actors-v6.json' with {type:'json'}

test('Indicators start with a visible pulse and share only their own vehicle clock',()=>{
  const a={hp:100,turn:1,priority:.92},b={hp:100,turn:-1,priority:.03}
  assert.equal(indicatorOn(a,1.61),true)
  assert.equal(indicatorOn(b,1.84),true)
  assert.equal(indicatorOn(a,2.1),false)
  assert.equal(indicatorOn(b,2.1),true)
  assert.equal(indicatorOn(a,2.1),false)
  a.hazard=1
  assert.equal(indicatorOn(a,2.11),true)
  a.hp=0
  assert.equal(indicatorOn(a,2.12),false)
})

test('Intermittent wipers pause at the bottom, vary by driver and park at the end of rain',()=>{
  function strokes(rain,priority){
    const c={hp:100,rain,priority}
    const lamps={wipers:{phase:0,value:0,start:0,corners:[[0,0,0],[1,0,0],[1,1,1],[0,1,1]]},
      geometry:{attributes:{position:{setXYZ(){}}}}}
    let rest=0
    for(let i=0;i<300;i++){
      updateWipers(lamps,c,1/30)
      if(!lamps.wipers.value)rest++
    }
    c.rain=0
    for(let i=0;i<32;i++)updateWipers(lamps,c,1/30)
    assert.equal(lamps.wipers.value,0)
    return rest
  }
  assert.ok(strokes(.16,.3)>80)
  assert.ok(strokes(.16,.89)>strokes(.16,.1))
  assert.ok(strokes(.9,.35)<2)
})

test('Umbrellas stay on the left palm and clear the head throughout the opening stroke',()=>{
  const cast=new Cast(lib)
  const v=new Vector3(),palm=new Vector3(),local=new Matrix4()
  for(let variant=0;variant<32;variant++){
    const n={variant,x:4,z:6,yaw:.417,gesture:'walk',umbrella:1,shade:variant%8,speed:1.55,hp:100}
    const actor=cast.create(n),u=actor.userData
    u.seed=variant%7*.8
    const head=u.rig.skeleton.bones.indexOf(u.bones.head)
    for(const lod of [2,1,0]){
      n.seatLOD=lod
      const samples=lod?2:11
      for(let i=1;i<=samples;i++){
        const t=n.umbrella=i/samples
        cast.pose(actor,n,t,1/30)
        actor.updateMatrixWorld(true)
        u.rig.skeleton.update()
        const prop=u.parasol
        assert.ok(prop.visible&&prop.parent===u.bones.handL)
        assert.ok(prop.geometry.index.count/3<=[1120,280,56][lod])
        prop.getWorldPosition(v)
        palm.set(0,-.071,-.011).applyMatrix4(u.bones.handL.matrixWorld)
        assert.ok(v.distanceTo(palm)<.001)
        local.copy(prop.matrixWorld).invert().multiply(u.rig.matrixWorld)
        const skin=u.rig.geometry.attributes.skinIndex
        const folded=prop.morphTargetInfluences[0]
        for(let j=0;j<skin.count;j+=2){
          if(skin.getX(j)!==head&&skin.getY(j)!==head)continue
          u.rig.getVertexPosition(j,v).applyMatrix4(local)
          const r=Math.hypot(v.x,v.z),f=r/(.607*(1-.921*folded))
          assert.ok(r>.022)
          if(f<=1){
            const underside=.905-.205*f*f*(1-folded)-.676*f*folded-.024*f*(1-folded)
            assert.ok(v.y<underside-.035)
          }
        }
      }
    }
    n.umbrella=0
    cast.pose(actor,n,2,1/30)
    assert.equal(u.parasol.visible,false)
    cast.dispose(actor)
  }
})

test('Seated commuters rest on the top slat with both shoes near pavement level',()=>{
  const cast=new Cast(lib)
  const p=new Vector3()
  for(const variant of [12,13,14,15,24,25,26,27,28,29,30,31]){
    for(const seed of [.2,2,4,6]){
      const n={variant,x:0,z:0,yaw:0,hp:100,seatLOD:0,gesture:'idle',seated:.478,bench:{amount:1}}
      const actor=cast.create(n),u=actor.userData
      u.seed=seed
      cast.pose(actor,n,0,1/30)
      actor.updateMatrixWorld(true)
      const rig=u.rig
      rig.skeleton.update()
      let seat=Infinity,left=Infinity,right=Infinity
      for(let i=0;i<rig.geometry.attributes.position.count;i++){
        rig.getVertexPosition(i,p).applyMatrix4(rig.matrixWorld)
        if(p.x<0)left=Math.min(left,p.y)
        else right=Math.min(right,p.y)
        // Slat front edge is 232 mm ahead of centre. Seat point
        // is offset forwards by 146 mm on the same axis.
        if(p.y>.3&&p.z>=-.086&&p.z<=.32)seat=Math.min(seat,p.y)
      }
      assert.ok(Math.abs(seat-.431)<.022,String(variant)+' seat '+seat)
      for(const foot of [left,right])assert.ok(foot>=0&&foot<.026,String(variant)+' shoe '+foot)
      cast.dispose(actor)
    }
  }
})

test('Передние колёса на дуге задним ходом смотрят в сторону, обратную вращению кузова',()=>{
  const car={x:0,z:0,yaw:3.1,variant:0,hp:100,speed:1.55}
  const group=makeCar(car),data=group.userData.vehicle
  poseCar(group,car,0)
  for(let i=1;i<=60;i++){
    car.yaw=Math.atan2(Math.sin(3.1+i*.011),Math.cos(3.1+i*.011))
    car.speed=i<=30?1.55:-1.55
    const last=data.steer
    poseCar(group,car,i/30)
    assert.ok(Math.abs(data.steer-last)<.08)
    if(i===30||i===60)assert.ok(Math.abs(data.steer-Math.atan(data.spec.span*.33/car.speed))<.001)
  }
  car.speed=0
  const held=data.steer
  poseCar(group,car,3)
  assert.equal(held,data.steer)
  Object.assign(car,{driven:true,wheelAngle:.424})
  poseCar(group,car,4)
  assert.equal(data.steer,.424)
  disposeCar(group)
})
