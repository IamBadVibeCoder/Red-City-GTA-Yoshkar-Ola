import {catalogue} from '../src/garage.js'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}
import {makeCar,disposeCar} from '../src/vehicles/index.js'
import {vehicleLength,vehicleWidth} from '../src/life/math.js'
import {carriage,washProfile} from '../src/vehicles/wash-fit.js'
import {alignment} from '../src/vehicles/wash.js'
import {washLens} from '../src/render/wash-plant.js'
import {PerspectiveCamera,Vector3} from 'three'
import {pathToFileURL} from 'node:url'

export function assess(bays,stress=false){
  const cam=new PerspectiveCamera(55,16/9,.079,1100)
  const p=new Vector3()
  let poses=0,cameras=0,placements=0
  const worst={}
  const update=(label,level,key)=>{
    if(!worst[label]||level<worst[label].level)worst[label]={level,key}
  }
  for(const entry of catalogue){
    const c={...entry.shape,x:0,z:0,yaw:0,hp:100}
    if(alignment(c,{...bays[0].carWash,x:0,z:0,yaw:0}))continue
    const model=makeCar(c)
    const profile=washProfile(model,c)
    const L=vehicleLength(c)*.5,W=vehicleWidth(c)*.5
    for(const door of bays)for(const b of door.carWashes||[door.carWash]){
      const cos=Math.cos(b.yaw),sin=Math.sin(b.yaw)
      const w={car:c,bay:b,time:0}
      const span=stress?[-1.25,-.6,0,.6,1.25]:[0]
      for(const dir of [0,Math.PI])for(const x of (stress?[-.82,-.41,0,.41,.82]:[0]))for(const z of span){
        for(const twist of (stress?[-.31,-.15,0,.15,.31]:[0])){
          c.x=b.x+cos*x-sin*z;c.z=b.z+sin*x+cos*z;c.yaw=b.yaw+dir+twist
          if(alignment(c,b))continue
          placements++
          const label=door.id+' '+entry.key+' '+[dir,x,z,twist].join(' ')
          for(let i=0;i<=(stress?42:16);i++){
            poses++
            const t=w.time=i*(stress?.2:.525)
            const m=carriage(w,profile)
            const id=label+' at '+t.toFixed(2)
            for(const a of m.arms){
              const offX=(1-m.glide)*a.side*(b.width-.4)*.36+m.glide*a.x
              const offZ=m.z+a.z*m.glide
              update('sideClear',b.width/2-Math.abs(offX)-.405,id)
              update('endClear',b.length/2-Math.abs(offZ)-.405,id)
              if(m.lower>.93){
                const localX=(offX-x)*Math.cos(c.yaw-b.yaw)+(offZ-z)*Math.sin(c.yaw-b.yaw)
                update('sideGap',Math.abs(localX)-W-.405,id)
              }
            }
            update('ceiling',b.height-(m.y+.41),id)
            if(t<.94||t>7.72||i%4)continue
            cameras++
            washLens(w,cam)
            cam.updateMatrixWorld()
            cam.updateProjectionMatrix()
            for(const side of [-W,W])for(const end of [-L,L]){
              p.set(c.x+side*Math.cos(c.yaw)-end*Math.sin(c.yaw),.08,c.z+side*Math.sin(c.yaw)+end*Math.cos(c.yaw))
              p.project(cam)
              update('horizontal',1-Math.abs(p.x),id)
              update('bottom',1+p.y,id)
            }
          }
        }
      }
    }
    disposeCar(model)
  }
  return {poses,cameras,placements,worst}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  console.time('fit')
  console.log(assess(new World(data).sites.carWashes,process.argv.includes('--stress')))
  console.timeEnd('fit')
}
