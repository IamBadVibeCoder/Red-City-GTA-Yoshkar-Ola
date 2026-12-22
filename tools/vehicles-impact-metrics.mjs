// CPU cost of filling the dynamic geometry only. Rendering and AI are
// excluded. Build the production meshes and run on both budget profiles.
import * as T from 'three'
import {lineup} from './road-test.mjs'
import {vehicleLength,vehicleWidth} from '../src/life/math.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {hurtCar} from '../src/vehicles/damage.js'
import {impactEffects} from '../src/vehicles/impact.js'
const samples=1800
const result=[]
for(const q of [0,2])for(const damaged of [0,1,3,22]){
  const graphics={cars:new Map(),q,scene:new T.Scene(),camera:new T.PerspectiveCamera()}
  const g={player:{},t:0}
  for(const [i,shape] of lineup.entries()){
    const car={...shape,x:(i%6-2)*3,z:Math.floor(i/6)*5-8,yaw:0,speed:5,hp:100}
    const model=makeCar(car)
    graphics.cars.set(car,model)
    graphics.scene.add(model)
    if(i<damaged)hurtCar(car,car.x+vehicleWidth(car)*.361,car.z+vehicleLength(car)*.499,20,'crash',.62)
    poseCar(model,car,0)
  }
  impactEffects(graphics,g,0)
  // Slow time to keep the particles in flight over all measured frames.
  const timings=[]
  for(let i=0;i<samples+300;i++){
    g.t+=.55/(samples+300)
    const t=performance.now()
    impactEffects(graphics,g,0)
    if(i>=300)timings.push(performance.now()-t)
  }
  timings.sort((a,b)=>a-b)
  const pool=graphics.impact
  result.push({quality:q,damaged,faces:pool?.n/3||0,flying:pool?.flying.length||0,
    'p50 µs':+(1000*timings[Math.floor(samples*.5)]).toFixed(2),
    'p95 µs':+(1000*timings[Math.floor(samples*.95)]).toFixed(2)})
  for(const model of graphics.cars.values())disposeCar(model)
}
console.table(result)
