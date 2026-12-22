import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalogue} from '../src/garage.js'
import {DryCabins} from '../src/render/dry-cabin.js'
import {vehicleLength,vehicleWidth} from '../src/life/math.js'
import {random} from '../src/render/mesh.js'

const vehicles=catalogue.map(v=>v.shape).concat([
  {variant:2,police:true},{variant:3,police:true},
  ...[{}, {bus:true}, {bus:true,shortBus:true,routeNumber:'2А'}, {bus:true,shortBus:true,routeNumber:'1'}].map(q=>({variant:4,transit:true,...q})),
])
function point(c,x,h,z){
  const u=Math.sin(c.yaw),v=Math.cos(c.yaw)
  return [c.x+x*v+z*u, c.ground+Math.tan(c.grade)*z+Math.tan(c.crossfall)*x+h, c.z+x*u-z*v]
}

test('Wind-driven rain cannot land on the head or shoulders inside any rotated or sloped vehicle',()=>{
  const masks=new DryCabins()
  let count=0
  for(const entry of vehicles){
    for(let i=0;i<16;i++){
      const c={...entry,x:26,z:-11,ground:2.6,grade:.174*Math.sin(i),crossfall:.078*Math.cos(2*i),yaw:i*Math.PI/8}
      const p={x:c.x,z:c.z,passenger:c}
      masks.set(p,[c])
      assert.equal(masks.count,1)
      const w=vehicleWidth(c)*.5,d=vehicleLength(c)*.5
      for(const x of [-w+.03,0,w-.03])for(const z of [-d+.03,0,d-.03]){
        const eye=point(c,x,1.226,z)
        assert.ok(masks.stroke(...eye))
        for(const wind of [0,.5,1]){
          const dx=.39*(.046+.223*wind),dz=.39*(.038+.077*wind)
          assert.ok(masks.stroke(eye[0]-dx,eye[1]+.39,eye[2]-dz,dx,dz))
        }
        assert.ok(masks.covers(...eye,.106))
        assert.ok(!masks.stroke(...point(c,x,5,z)))
        count++
      }
      assert.equal(masks.stroke(...point(c,w+.41,1.57,0)),false)
    }
  }
  assert.equal(count,3744)
})
test('Reset clears a departing bus and rain still reaches open road, even under a bridge deck',()=>{
  const car={x:3,z:2,yaw:0,grade:0,crossfall:0,ground:6,variant:4,transit:true}
  const masks=new DryCabins()
  masks.set({x:1,z:0},[car,{...car,x:99}])
  assert.equal(masks.count,1)
  assert.equal(masks.stroke(3,8.52,-2),true)
  assert.equal(masks.stroke(3,1.24,-2),false)
  masks.set({x:3,z:2},[])
  assert.equal(masks.stroke(3,8.52,-2),false)
})
test('Rain samples crossing passenger space at three densities all intersect the vehicle mask',t=>{
  const masks=new DryCabins(),rng=random(12)
  const samples=Array.from({length:1240},()=>[(rng()-.5)*36,rng()*14,(rng()-.5)*36,12+rng()*5])
  let direct=0,stopped=0,passing=0
  for(const count of [430,790,1240]){
    for(let f=0;f<120;f++){
      const time=f/30,wind=f/119,bend=.046+.223*wind,sideWind=.038+.077*wind
      const c={...vehicles.at(-3),x:Math.cos(time)*5,z:time,yaw:time*.39,ground:0,grade:0,crossfall:0}
      masks.set(c,[c])
      for(let i=0;i<count;i++){
        const [u,v,w,speed]=samples[i],y=(v+14-(time*speed)%14)%14
        const x=u+Math.round((c.x-u)/36)*36-y*bend,z=w+Math.round((c.z-w)/36)*36-y*sideWind
        const hidden=masks.stroke(x,y,z,.39*bend,.39*sideWind)
        if(!hidden)passing++
        const x0=x+.195*bend-c.x,z0=z+.195*sideWind-c.z
        const side=Math.abs(x0*Math.cos(c.yaw)+z0*Math.sin(c.yaw))
        const front=Math.abs(x0*Math.sin(c.yaw)-z0*Math.cos(c.yaw))
        if(y>.7&&y<2.74&&side<1.17&&front<5.68){
          direct++
          if(hidden)stopped++
        }
      }
    }
  }
  t.diagnostic(JSON.stringify({direct,stopped,passing}))
  assert.equal(direct,stopped)
  assert.ok(direct>250&&passing>290000)
})
