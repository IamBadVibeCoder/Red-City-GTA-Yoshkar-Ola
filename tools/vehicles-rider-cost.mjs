import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {PerspectiveCamera,Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import {busPeople} from '../src/vehicles/bus-people.js'
import {makeCar,poseCar,disposeCar,cabinEye} from '../src/vehicles/index.js'

const cast=new Cast(JSON.parse(readFileSync(new URL('../public/actors-v6.json',import.meta.url))))
const frames=Number(process.argv[2]||600)
for(const q of [0,1,2])for(const kind of ['seat','stop','distant']){
  const camera=new PerspectiveCamera(65,q===0?2.16:1.75,.067,250)
  const c={x:0,z:0,yaw:0,variant:4,transit:true,bus:true,shortBus:true,routeNumber:'3-П',speed:8,hp:100,quality:q,
    riders:[2,5,11,16,19,4,21,6,9].map(variant=>({variant,hp:100}))}
  const p={passenger:c,x:0,z:0}
  const g=makeCar(c)
  const seat=kind==='seat'
  if(seat)cabinEye(c,camera.position)
  else camera.position.set(kind==='stop'?6:41,1.79,-.366)
  const out=[]
  let peak=0,maxTri=0
  for(let i=0;i<frames+80;i++){
    const t=i/30
    poseCar(g,c,t,.33,seat,665)
    if(seat){
      const theta=Math.sin(t*.72)*1.59
      camera.lookAt(camera.position.clone().add(new Vector3(Math.sin(theta),-.11,-Math.cos(theta))))
    }else camera.lookAt(.023,1.31,.1)
    camera.updateMatrixWorld(true)
    const begin=performance.now()
    busPeople(g,c,cast,t,1/30,camera,q,p)
    const elapsed=performance.now()-begin
    if(i<80)continue
    out.push(elapsed)
    const state=g.userData.vehicle.busPeople
    let visible=0,tri=0
    for(const {actor} of state.crew.values())if(actor.visible){
      visible++
      tri+=actor.userData.rig.geometry.index.count/3
    }
    peak=Math.max(peak,visible)
    maxTri=Math.max(maxTri,tri)
  }
  out.sort((a,b)=>a-b)
  console.log(JSON.stringify({quality:q,kind,frames,peak,maxTri,medianMs:+out[frames>>1].toFixed(4),
    p99Ms:+out[Math.floor(frames*.99)].toFixed(4)}))
  disposeCar(g)
}
