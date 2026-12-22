import data from '../public/data/world.json' with {type:'json'}
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {throughRoute} from '../src/life/railway-line.js'
import {stationRoute,updateTrains,trainControl,restoreTrain} from '../src/life/trains.js'
import {stepRail} from '../src/life/rail-boarding.js'

export const world=new World(data)
export const routes=[stationRoute(world),throughRoute(world)]

// Place only the start. All interactions after this point use normal Run or
// the train controller. isolatedTick skips unrelated traffic, never movement.
export function railGame(service=1,index=2,dir=1){
  const voices=[],hints=[]
  const g=new Run({world,mobile:false,settings:{quality:0,aim:true,auto:false,fuel:true},
    sound:{fx(){},speak(a){voices.push(a.id)},stopVoice(){}},hint(s){hints.push(s)}})
  const s=routes[service].stations[index],location={...s.approach,yaw:0}
  g.load(true,{explore:{location,money:1300}})
  g.life.reset()
  const p=g.player,t=g.life.trains[service]
  g.started=true
  g.life.player=p
  Object.assign(p,location)
  g.fixtures.refresh(p)
  const stop=()=>restoreTrain(t,{at:s.at,dir,stage:service?index:dir>0?0:2,hold:21,pause:25,cycle:1,doors:1})
  const tick=(frames=1,keys={})=>{for(let i=0;i<frames;i++)g.step(1/30,keys)}
  const isolatedTick=(frames=1,keys={})=>{
    for(let i=0;i<frames;i++){
      g.t+=1/30;g.life.time+=1/30
      trainControl(t,keys);updateTrains(g.life,p,1/30);stepRail(g,1/30)
      if(g.subtitle?.end<g.t)g.subtitle=null
    }
  }
  return {g,t,p,s,tick,isolatedTick,stop,hints,voices}
}
