import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import {BootTrails} from '../src/render/boot-trails.js'
import {eyeLens,localBody} from '../src/render/eyes.js'

const cast=new Cast(JSON.parse(readFileSync(new URL('../public/actors-v6.json',import.meta.url))))
function actor(speed=3.1){
  const p={role:'Макс',x:0,z:0,yaw:0,hp:100,poseSeed:.6,speed}
  const g={player:p,t:0,cameraYaw:0,pitch:.1}
  const model=cast.create(p),steps=new BootTrails(new Scene()),hits=[]
  steps.contact=(game,n,x,z,side)=>hits.push({t:game.t,x,z,side})
  const step=(dt,heading=0)=>{
    g.t+=dt
    p.x+=p.speed*dt*Math.sin(heading)
    p.z-=p.speed*dt*Math.cos(heading)
    cast.pose(model,p,g.t,dt)
    steps.strike(g,p,model,0)
  }
  return {p,g,model,hits,step}
}
test('Max plants alternating feet at a walking, indoor, jogging and running pace',()=>{
  for(const [speed,spm] of [[1.55,123],[3.1,167],[3.46,171],[5.65,196]]){
    const {model,hits,step}=actor(speed)
    for(let i=0;i<600;i++)step(1/60)
    assert.ok(Math.abs(6*hits.length-spm)<6,speed+' m/s')
    for(let i=1;i<hits.length;i++)assert.equal(hits[i].side,-hits[i-1].side)
    cast.dispose(model)
  }
})
test('Short lateral support survives low FPS and leaves the print under the planted boot',()=>{
  for(const fps of [8,12,30,60,90]){
    const {model,hits,step}=actor(5.65)
    const dt=1/fps
    let late=0
    for(let i=0;i<10*fps;i++){
      step(dt,Math.PI/2)
      if(model.userData.treadX!=null)late++
    }
    if(fps===8)assert.ok(late>0)
    assert.ok(hits.length>=35&&hits.length<=36)
    const cycle=5.65/model.userData.motionRate
    for(let i=3;i<hits.length;i++){
      const a=hits[i],b=hits[i-2]
      assert.equal(a.side,-hits[i-1].side)
      assert.ok(Math.abs(a.x-b.x-cycle)<.03,'slip at '+fps+' fps')
      assert.ok(Math.abs(a.z-b.z)<.03)
    }
    cast.dispose(model)
  }
})
test('Changing direction or pace neither drops nor repeats a contact',()=>{
  for(const fps of [8,12,30,60,90]){
    const {model,hits,step,p,g}=actor()
    for(let i=0;i<40*fps;i++){
      const t=g.t+1/fps
      p.speed=Math.floor(t/.69)%2?1.55:5.65
      step(1/fps,t*3.2)
    }
    assert.ok(hits.length>=114&&hits.length<=119)
    for(let i=1;i<hits.length;i++){
      const a=hits[i],b=hits[i-1]
      assert.equal(a.side,-b.side)
      assert.ok(a.t-b.t>.15&&a.t-b.t<.61)
    }
    cast.dispose(model)
  }
})
test('The lateral and reverse stride keep knees apart and tread steady as the torso sways',()=>{
  const v=new Vector3(),knee=new Vector3()
  for(const speed of [1.55,3.1,3.46,5.65])for(const direction of [Math.PI/2,-Math.PI/2,Math.PI,.78,2.44,-.87]){
    const {model,step}=actor(speed),b=model.userData.bones,last=[null,null]
    let slip=0,samples=0,gap=Infinity
    for(let i=0;i<210;i++){
      step(1/60,direction)
      if(i<25)continue
      model.updateMatrixWorld()
      gap=Math.min(gap,b.shinL.getWorldPosition(v).distanceTo(b.shinR.getWorldPosition(knee)))
      for(const [j,boot] of [b.footL,b.footR].entries()){
        v.set(0,-.106,-.031).applyMatrix4(boot.matrixWorld)
        if(last[j]&&v.y<.036){
          slip+=Math.hypot(v.x-last[j].x,v.z-last[j].z)*60
          samples++
        }
        last[j]=v.y<.036?v.clone():null
      }
    }
    assert.ok(samples>30&&slip/samples<.085&&gap>.132,[speed,direction,samples,slip/samples,gap].join(' '))
    cast.dispose(model)
  }
})
test('First person follows the same stride indoors and transport cannot emit shoe contacts',()=>{
  const {p,g,model,step,hits}=actor(3.46),cam=new PerspectiveCamera()
  const view={playerModels:new Map([[p,model]])}
  const dt=1/12
  g.room={floor:()=>0}
  step(dt)
  for(let i=0;i<48;i++){
    eyeLens(view,{...g,t:g.t+dt},cam,1)
    step(dt)
    localBody(model.userData,true)
    const y=1.627+.017*Math.cos(model.userData.phase*Math.PI*4)+.0024*Math.sin(g.t*2.9)
    assert.ok(Math.abs(cam.position.y-y)<.00001)
  }
  assert.ok(hits.length>=11)
  hits.length=0
  for(const prop of ['car','passenger','rail','boat','scooter','ride','y']){
    p[prop]=1
    for(let i=0;i<12;i++)step(dt)
    delete p[prop]
  }
  assert.equal(hits.length,0)
  cast.dispose(model)
})
