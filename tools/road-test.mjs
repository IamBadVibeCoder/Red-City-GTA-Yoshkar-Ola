import {driveCar,specFor} from '../src/vehicles/handling.js'
import {carName,commuters,imports} from '../src/vehicles/chassis.js'
import {heavySpecs} from '../src/vehicles/heavy-spec.js'
import {pathToFileURL} from 'node:url'

const road={blocked:()=>false,nearest:()=>({d:0,s:{r:{width:11,surface:'asphalt'}}})}
const frame=1/60
export const lineup=[
  {variant:0,cab:true},{variant:0},{variant:0,model:'retro'},{variant:1},{variant:1,model:'cross'},
  {variant:2},{variant:2,model:'pickup'},{variant:3,police:true},{variant:2,model:'patrolVan',police:true},
  ...Object.entries({...commuters,...imports}).map(([model,s])=>({variant:s.variant,model})),
  ...Object.keys(heavySpecs).map(model=>({model,variant:2})),
]
export function measure(shape,rain,roadWater=0){
  const init=speed=>({...shape,x:0,z:0,yaw:0,hp:100,speed})
  const life={rain,roadWater,cars:[]}
  const move=(c,gas,steer=0)=>driveCar(c,{gas,steer},frame,road,life)
  const fifty=50/3.6
  const run=init(0)
  let seconds=0
  while(run.speed<fifty&&seconds<21){move(run,1);seconds+=frame}
  const stop=init(fifty)
  for(let i=0;i<600&&stop.speed>.1;i++)move(stop,-1)
  const circ=init(3.2)
  let low=Infinity,high=0,span=0
  for(let i=0;i<360;i++){
    move(circ,Math.max(0,Math.min(1,(3.4-circ.speed)*1.6)),1)
    if(i>155){
      const r=circ.speed/circ.yawRate
      high=Math.max(high,r);low=Math.min(low,r)
    }
  }
  const corner=init(fifty)
  for(let i=0;i<65;i++){move(corner,.36,.91);span=Math.max(span,Math.abs(corner.slide))}
  return {seconds,stop:-stop.z,radius:(low+high)*.5,slide:span,turn:corner.yaw}
}
export const trials=()=>lineup.map(c=>({name:carName(c),variant:c.variant,model:c.model,mass:specFor(c).mass,dry:measure(c,0),wet:measure(c,1)}))
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const table=trials()
  if(process.argv.includes('--json'))console.log(JSON.stringify(table,null,2))
  else{
    console.log('| Модель | кг | До 50 км/ч, с | Торможение, м | В дождь, м | Радиус, м | Боковое скольжение, м/с |')
    console.log('| --- | ---: | ---: | ---: | ---: | ---: | ---: |')
    for(const {name,mass,dry,wet} of table){
      const fields=[dry.seconds,dry.stop,wet.stop,dry.radius,wet.slide].map(n=>n.toFixed(2).replace('.',','))
      console.log('| '+[name,mass,...fields].join(' | ')+' |')
    }
  }
}
