import {test} from 'node:test'
import assert from 'node:assert/strict'
import {carAttention,busAttention} from '../src/vehicles/attention.js'

test('Водитель следит за дорогой, проверяет зеркала и смотрит на Соню во время стоянки',()=>{
  const driver={variant:4},sonya={variant:5},car={speed:14,speaker:'Соня',fares:['Соня']}
  let peaks=0
  for(let i=0;i<38*60;i++){
    carAttention(driver,car,i/60,-1,0)
    assert.ok(Math.abs(driver.glance)<.22)
    if(driver.glance>.18)peaks++
  }
  assert.ok(peaks>12&&peaks<150)
  car.speed=0
  for(let i=0;i<25;i++){
    carAttention(driver,car,38+i/30,-1,0)
    carAttention(sonya,car,38+i/30,0,0)
  }
  assert.ok(driver.glance>.19&&sonya.glance<-.17)
  car.speed=9
  for(let i=0;i<9;i++)carAttention(driver,car,39+i/30,-1,-.401)
  assert.ok(driver.glance<-.25)
})

test('У пассажиров на разных местах свой ритм, на торможении взгляд возвращается к дороге',()=>{
  for(const fps of [10,30,60]){
    const a={variant:4},b={variant:4},car={speed:12}
    let difference=0
    for(let i=0;i<30*fps;i++){
      carAttention(a,car,i/fps,0)
      carAttention(b,car,i/fps,1)
      if(Math.abs(a.glance-b.glance)>.28)difference++
    }
    assert.ok(difference>fps*4)
    car.speakingSeat=-1
    const before=a.glance
    carAttention(a,car,30,0)
    assert.ok(Math.abs(a.glance-before)<1.36*(1-Math.exp(-13/fps)))
    car.brake=true
    for(let i=1;i<=fps;i++)carAttention(a,car,30+i/fps,0)
    assert.ok(Math.abs(a.glance)<.09)
  }
})

test('В автобусе собеседник определяется по месту, водитель смотрит к открытым дверям',()=>{
  const car={speed:0,doorsOpen:true},pilot={variant:3,motorist:true},n={variant:2}
  const a={x:.83,z:1.55,order:1}
  busAttention(pilot,car,0,{},0)
  assert.ok(pilot.glance>.47)
  busAttention(n,car,0,a,0,{x:.83,z:0})
  assert.ok(n.glance<0&&n.glance>-.16)
  busAttention(n,car,.4,a,0,{x:-.83,z:1.55})
  assert.ok(n.glance<-.5)
  busAttention(n,car,.8,a,0,null,true)
  assert.equal(n.glance,0)
  assert.ok(n.headPitch<-.1)
})

test('Даня поворачивает голову к нужному окну до конца проверки и смотрит вперёд при старте',()=>{
  for(const side of [-1,1]){
    const car={speed:0,brake:true,variant:0,inspectorSide:side},driver={variant:4}
    carAttention(driver,car,0,-1,0)
    assert.ok(driver.glance*side>.8&&driver.headPitch>0)
    const turn={variant:4}
    car.passingCard=1
    carAttention(turn,car,0,-1,0)
    assert.ok(turn.glance*side>1&&turn.headPitch<-.12)
    car.speed=1
    carAttention(driver,car,.033,-1,0)
    assert.ok(driver.glance*side>.47)
    for(let i=2;i<=18;i++)carAttention(driver,car,i/30,-1,0)
    assert.ok(Math.abs(driver.glance)<.06)
    car.speed=car.inspectorSide=0
    carAttention(driver,car,1,-1,0)
    assert.ok(Math.abs(driver.glance)<.2)
  }
})

test('A slowing driver follows people crossing in front of this lane and ignores other levels',async()=>{
  const {crossingLook}=await import('../src/vehicles/attention.js')
  const car={x:0,z:0,yaw:0,speed:2.6,brake:true,hp:100}
  const driver={motorist:true},walker={x:-3,z:-5,hp:100,crossing:true}
  const life={people:[walker,{x:4,z:-3,hp:100},{x:1.1,z:-2,hp:100,ground:4}]}
  const p={x:0,z:6,hp:100}
  const watch=t=>{
    crossingLook(car,life,p,t)
    carAttention(driver,car,t,-1,0)
  }
  watch(0);assert.ok(driver.glance<-.39)
  walker.x=2.8
  watch(.13)
  assert.ok(driver.eyeLead>.14)
  watch(.26)
  assert.ok(driver.glance>.48)
  walker.z=3
  watch(.4);watch(.53);watch(.66);watch(.8);watch(.88)
  assert.ok(Math.abs(driver.glance)<.01)
  car.speed=11
  walker.z=-8
  watch(.94);watch(1.1)
  assert.ok(Math.abs(driver.glance)<.01)
})
test('During reverse the driver switches to the mirror on the steered side',()=>{
  const n={motorist:true},c={speed:-2.7}
  let centre=0,left=0,right=0
  for(let i=0;i<720;i++){
    carAttention(n,c,i/60,-1,i<360?-.37:.37)
    if(n.glance<-.55)left++
    if(n.glance>.55)right++
    if(Math.abs(n.glance-.214)<.05)centre++
  }
  assert.ok(centre>100&&left>60&&right>60)
})
