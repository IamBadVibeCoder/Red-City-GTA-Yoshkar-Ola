import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import {catalogue} from '../src/garage.js'
import {lanes,servicePin} from '../src/geo/service-route.js'
import {pumpAt} from '../src/vehicles/fuel.js'
import {washPrompt} from '../src/vehicles/wash.js'
import {arriveByCar} from '../src/vehicles/arrival.js'
import data from '../public/data/world.json' with {type:'json'}
import {pathToFileURL} from 'node:url'

export function travelCases(world,stress=false){
  const g=new Run({world,settings:{quality:0,fuel:true},sound:{fx(){},speak(){},stopVoice(){}},hint(){}})
  g.load(true,{explore:{driving:true}})
  const failures=[]
  let total=0,steps=0
  for(const [type,stops] of [['fuel',world.sites.fuelStops],['car_wash',world.sites.carWashes]]){
    for(const door of stops){
      const row={door,type,label:door.tenants[0].name}
      for(const [index,bay] of lanes(row).entries()){
        const pin=servicePin({...row,lane:index+1},g.player)
        for(const entry of catalogue.slice(0,stress?type==='fuel'?20:17:1)){
          total++
          const key=[type,door.id,index,entry.key]
          const c=g.car
          delete c.model
          Object.assign(c,{...entry.shape,cab:!!entry.shape.cab,hp:100,fire:false})
          if(!arriveByCar(g,pin)||!g.travel(pin)){
            failures.push([...key,'placement'])
            continue
          }
          g.life.refreshAt=Infinity
          g.life.cars.splice(0,g.life.cars.length,c)
          g.life.people.length=0
          // From the public free-travel command, use only throttle and
          // the reverse/brake control. No position or steering correction.
          for(let i=0;i<195;i++){
            const d=dist(c,bay)
            const limit=Math.min(5.2,Math.sqrt(Math.max(0,d-.31)*11))
            const gas=d<.515&&c.speed<.24?0:c.speed>limit+.098?-1:c.speed<limit-.042?1:0
            g.step(1/30,{gas,handbrake:d<.82})
            steps++
            if(d<1.46&&Math.abs(c.speed)<.01)break
          }
          const good=type==='fuel'?pumpAt(g)?.point===bay:washPrompt(g)?.[1]==='wash-start'
          if(!good||c.hp<100||g.pin||dist(c,bay)>1.65)failures.push([...key,dist(c,bay),c.hp,g.interaction?.[1],!!g.pin])
        }
      }
    }
  }
  return {total,steps,failures:failures.length,examples:failures.slice(0,10)}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  console.time('approach')
  console.log(travelCases(new World(data),process.argv.includes('--stress')))
  console.timeEnd('approach')
}
