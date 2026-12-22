import {World} from '../src/geo/index.js'
import {catalogue} from '../src/garage.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {attachment,pumpLens} from '../src/render/fuel-hose.js'
import {pumpPrompt} from '../src/vehicles/fuel.js'
import data from '../public/data/world.json' with {type:'json'}
import {PerspectiveCamera,Vector3} from 'three'
import {pathToFileURL} from 'node:url'

export function hoses(world){
  const cam=new PerspectiveCamera(55,16/9,.079,1100)
  const cabin=new Vector3()
  const faulty=[]
  const worst={}
  const update=(label,level,key)=>{
    if(!worst[label]||level<worst[label].level)worst[label]={level,key}
  }
  let count=0
  for(const entry of catalogue){
    const c={...entry.shape,hp:100,x:0,z:0,yaw:0,driven:true,speed:0}
    const model=makeCar(c)
    const game={world,player:{car:c},life:{}}
    for(const door of world.sites.fuelStops)for(const point of door.fuelPumps)for(const extra of [0,Math.PI]){
      Object.assign(c,{x:point.x,z:point.z,yaw:point.yaw+extra})
      const w={station:{door,point},car:c,duration:4.7,time:1}
      const label=door.id+' '+point.number+' '+entry.key+' '+(extra?'rev':'ahead')
      const aim=pumpPrompt(game)?.[1]
      poseCar(model,c,1)
      const {hit,cap,curve}=attachment(w,model)
      if(!hit||aim!=='pump')faulty.push([label,hit,aim])
      pumpLens(w,cam)
      cam.updateProjectionMatrix();cam.updateMatrixWorld()
      const a=Math.sin(c.yaw),b=Math.cos(c.yaw)
      cabin.set(c.x+cap.x*b-cap.z*a,cap.y,c.z+cap.x*a+cap.z*b).project(cam)
      update('horizontal',1-Math.abs(cabin.x),label)
      update('vertical',1-Math.abs(cabin.y),label)
      if(world.solid(cam.position.x,cam.position.y,cam.position.z))faulty.push([label,'blocked'])
      for(let i=0;i<24;i++){
        const p=curve.getPoint(i/24)
        update('floor',p.y-.019,label)
      }
      count++
    }
    disposeCar(model)
  }
  return {count,worst,failures:faulty.length,examples:faulty.slice(0,6)}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(hoses(new World(data)))
