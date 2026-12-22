import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {taxiLens} from '../src/render/taxi-film.js'
import {selection} from './seat-fit.mjs'
import {pathToFileURL} from 'node:url'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {streetOccupants} from '../src/vehicles/passengers.js'
import library from '../public/actors-v6.json' with {type:'json'}

export function check(entry,poses=[0,1.3,4],aspect=16/9){
  const cam=new T.PerspectiveCamera(54,aspect,.079,1122)
  const fov=h=>2*Math.atan(Math.tan(h*Math.PI/360)/Math.min(1.7,aspect))*180/Math.PI
  const cast=new Cast(library,true)
  const c={...entry.shape,x:0,z:0,yaw:0,driven:true,hp:100,speed:0,passengers:1,fares:['Соня']}
  const player={car:c},world={solid:()=>false}
  const group=makeCar(c)
  const results=[]
  for(const [index,speaker] of ['Даня','Соня'].entries()){
    c.speaker=speaker
    for(const age of poses){
      const game={world,life:{cars:[c]},player,dialogue:{id:index?'d03-l3':'d03-l2',speaker}}
      if(!taxiLens(game,cam,age,fov))throw Error(entry.key+' no camera')
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld()
      poseCar(group,c,3+age,.73)
      streetOccupants(group,c,cast,age+index*10,1/30,cam,0,player)
      group.updateMatrixWorld(true)
      const model=group.userData.vehicle.crew[index]?.actor
      if(!model?.visible)throw Error(entry.key+' missing '+speaker)
      const {bones}=model.userData
      const ray=new T.Raycaster()
      const walls=[]
      const scan=node=>{
        if(!node.visible||node===model||node.isSkinnedMesh)return
        if(node.isMesh&&!node.material.transparent)walls.push(node)
        for(const child of node.children)scan(child)
      }
      scan(group)
      const head=[]
      let hits=0,source=''
      for(const [u,v,z] of [[-.044,0,-.079],[.044,0,-.079],[0,-.063,-.094],[0,.091,-.03],[0,-.097,-.077]]){
        const p=bones.lid.localToWorld(new T.Vector3(u,v,z))
        const dir=p.clone().sub(cam.position)
        ray.set(cam.position,dir.clone().normalize())
        ray.near=cam.near;ray.far=dir.length()-.013
        const hit=ray.intersectObjects(walls,false)[0]
        if(hit&&process.env.HITLOG&&age===0)console.log('hit',entry.key,speaker,hit.object.geometry.attributes.position.count,hit.distance.toFixed(3),hit.point.toArray().map(n=>n.toFixed(3)),cam.position.toArray().map(n=>n.toFixed(3)))
        if(hit){hits++;source=hit.object.name||hit.object.parent?.name||hit.object.geometry.attributes.position.count}
        const ndc=p.project(cam)
        head.push([.5*(1+ndc.x),.5*(1-ndc.y)])
      }
      const top=Math.min(...head.map(p=>p[1])),bottom=Math.max(...head.map(p=>p[1]))
      results.push({key:entry.key,index,age,hits,source,top,bottom,
        x:.5*(head[0][0]+head[1][0]),y:.5*(head[0][1]+head[1][1])})
    }
  }
  disposeCar(group)
  return results
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv.includes('--stress')){
    for(const a of [16/9,2.185]){
      const frames=selection.flatMap(c=>check(c,Array.from({length:39},(_,i)=>+(.12*i).toFixed(2)),a))
      const extreme=(key,sign=1)=>frames.reduce((a,b)=>a[key]*sign>b[key]*sign?a:b)
      const blocked=frames.filter(q=>q.hits)
      console.log(a,frames.length,blocked.length)
      for(const q of [extreme('x'),extreme('x',-1),extreme('top',-1),extreme('bottom'),...blocked.slice(0,6)])
        console.log(q.key,q.index,q.age,q.hits,q.source,...['x','y','top','bottom'].map(k=>q[k].toFixed(3)))
      if(blocked.length)process.exitCode=1
    }
  }else{
    const all=selection.flatMap(entry=>check(entry))
    for(const r of all.filter(q=>q.age===1.3||q.hits))console.log(r.key,r.index,r.age,r.hits,r.source,...['top','bottom','x','y'].map(k=>r[k].toFixed(3)))
  }
}
