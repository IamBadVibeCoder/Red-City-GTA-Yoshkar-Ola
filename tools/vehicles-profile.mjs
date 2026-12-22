import { performance } from 'node:perf_hooks'
import { PerspectiveCamera } from 'three'
import { makeCar, poseCar, disposeCar } from '../src/vehicles/index.js'

const options=process.argv.includes('--commuters')?[
  [0,'liftback'],[0,'wagon'],[0,'executive'],[1,'city'],[1,'touring'],[1,'sport'],
]:process.argv.includes('--imports')?[
  [0,'importSedan'],[0,'importLux'],[1,'importSuv'],[0,'importExtra'],
]:[
  [0,'taxi'],[0,'retro'],[1,'cross'],[2,'pickup'],[2,'patrolVan'],
  [2,'special'],[3,'patrol'],[1,'hatch'],[4,'bus'],
]
const camera=new PerspectiveCamera()
const geometry=new Set()
function count(model){
  let triangles=0,draws=0
  model.traverseVisible(o=>{
    if(!o.geometry)return
    geometry.add(o.geometry)
    triangles+=o.geometry.index.count*(o.count||1)/3
    draws++
  })
  return {triangles,draws}
}
const cars=options.map(([variant,model])=>{
  const c={variant,x:0,z:0,yaw:0,speed:14,model,hp:100,quality:1,rain:.91,color:model==='pickup'?0x738281:undefined,
    cab:model==='taxi',police:['special','patrolVan','patrol'].includes(model),transit:variant===4}
  const group=makeCar(c)
  group.updateMatrixWorld()
  const tiers=[]
  for(const distance of [6,84,165]){
    camera.position.set(0,0,distance)
    camera.updateMatrixWorld()
    group.userData.vehicle.lod.update(camera)
    tiers.push(count(group))
  }
  console.log(JSON.stringify({model,near:tiers[0],middle:tiers[1],far:tiers[2]}))
  return {c,group}
})
let bytes=0
for(const g of geometry){
  for(const a of Object.values(g.attributes))bytes+=a.array.byteLength
  bytes+=g.index.array.byteLength
}
camera.position.set(0,0,6)
camera.updateMatrixWorld()
for(const {group} of cars)group.userData.vehicle.lod.update(camera)
const timings=[]
for(let t=0;t<3100;t++){
  const start=performance.now()
  for(const {group,c} of cars){
    c.yaw+=.02
    c.speed=Math.abs(Math.sin(t*.013))*18
    poseCar(group,c,t/60,.41)
  }
  if(t>99)timings.push(performance.now()-start)
}
timings.sort((a,b)=>a-b)
console.log(JSON.stringify({geometries:geometry.size,bytes,[cars.length===9?"nineFrameMeanMs":cars.length===6?"sixFrameMeanMs":"fourFrameMeanMs"]:timings.reduce((a,b)=>a+b)/timings.length,
  medianMs:timings[1500],p99Ms:timings[2970]}))
for(const {group} of cars)disposeCar(group)
