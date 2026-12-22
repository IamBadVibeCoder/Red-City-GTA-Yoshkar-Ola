import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {catalogue} from '../src/garage.js'
import {opening,driverBeats} from '../src/story/driver.js'
import {taxiLens,taxiDialogue} from '../src/render/taxi-film.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const stop=driverBeats.find(o=>o.id==='d03-g1')

test('При посадке Сони у первого места парковки и у остановки фонарь не перекрывает кадр',()=>{
  const slopes=[]
  for(const spot of [opening.car,stop]){
    const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
      sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(false,{story:{campaign:{version:2,id:stop.id,choices:{}},driving:true,
      car:{...catalogue[0].shape,...opening.car,x:spot.x,z:spot.z}}})
    const cam=new PerspectiveCamera(55,844/390,.084,900)
    const fov=a=>2*Math.atan(Math.tan(a*Math.PI/360)/1.7)*180/Math.PI
    let frames=0,last
    for(let i=0;i<130;i++){
      g.step(1/30,{})
      const n=g.life.people.find(n=>n.ride?.car===g.car)
      if(!n)break
      assert.ok(taxiDialogue(g))
      assert.ok(taxiLens(g,cam,i/30,fov))
      cam.updateProjectionMatrix();cam.updateMatrixWorld()
      const ray=cam.getWorldDirection(new Vector3())
      const head=new Vector3(n.x,1.56,n.z)
      const sight=head.clone().sub(cam.position)
      assert.ok(!g.fixtures.trace(cam.position,ray,5.25))
      assert.ok(!g.fixtures.trace(cam.position,sight.clone().normalize(),sight.length()))
      const screen=head.project(cam)
      assert.ok(Math.abs(screen.x)<.8&&Math.abs(screen.y)<.8)
      if(last)assert.ok(last.distanceTo(cam.position)<.02)
      else slopes.push(ray)
      last=cam.position.clone()
      frames++
    }
    assert.ok(frames>39)
  }
  assert.ok(slopes[0].angleTo(slopes[1])>.56)
})
