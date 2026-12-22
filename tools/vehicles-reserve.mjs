// The optional fuel setting must never leave the player stranded. Probe
// the actual station footprint and road furniture, with traffic excluded
// so a temporary queue cannot mask a permanent collision.
import {pathToFileURL} from 'node:url'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import {driveCar} from '../src/vehicles/handling.js'
import {reservePower,level,pumpAt,buyService,quoteService} from '../src/vehicles/fuel.js'
import {lineup} from './road-test.mjs'
import data from '../public/data/world.json' with {type:'json'}

export function reserveCases(world,stress=false){
  const g=new Run({world,settings:{quality:0,fuel:true},sound:{fx(){},speak(){},stopVoice(){}},hint(){}})
  let total=0,steps=0,clear=0,served=0,empty=0,longest=0
  const failures=[]
  const shapes=stress?lineup:lineup.slice(0,1)
  for(const d of world.sites.fuelStops)for(const p of d.fuelPumps)for(const turn of [0,Math.PI]){
    g.load(true,{explore:{money:0,car:{cab:true,variant:0,x:p.x,z:p.z,yaw:p.yaw+turn,litres:0,hp:61,tankDamage:.81},driving:true}})
    const {life,player}=g
    life.cars.length=life.people.length=life.scooters.length=0
    life.refreshAt=Infinity
    life.cars.push(g.car)
    const station=pumpAt(g)
    if(station?.point!==p||!quoteService(g,'tank')||buyService(g,station,'tank'))throw Error('Incorrect service '+d.id)
    for(const shape of shapes){
      total++
      const c={cab:false,...shape,driven:true,fire:false,speed:0,litres:0,hp:61,tankDamage:.81,
        x:p.x,z:p.z,yaw:p.yaw+turn}
      const exact=shape.cab
      Object.assign(player,{x:p.x,z:p.z,speed:0,yaw:c.yaw,car:c})
      g.car=life.cars[0]=c
      if(!reservePower(g,c))throw Error('No reserve '+d.id)
      let s=0
      const goal=Math.max(4.5,p.length*.5)
      const dt=exact?1/30:.1
      while(dist(c,p)<goal&&s<6&&c.hp===61){
        if(exact)g.step(dt,{gas:1})
        else driveCar(c,{gas:1},dt,world,life,reservePower(g,c))
        steps++;s+=dt
      }
      const moved=dist(c,p)
      if(moved>=goal&&c.hp===61&&level(c)===0&&!g.money&&!pumpAt(g)){
        clear++
        longest=Math.max(longest,s)
      }else failures.push({id:d.id,no:p.number,truck:shape.model||shape.variant,turn:turn!==0,
        moved:+moved.toFixed(2),goal,hp:c.hp,other:pumpAt(g)?.point?.number})
    }
    empty++
    // Delivery must be requested on foot. Use the regular animated exit,
    // a second car and its own tank, with no change in funds.
    const cab={cab:true,variant:0,x:p.x,z:p.z,yaw:p.yaw+turn,speed:0,driven:true,owned:true,hp:61,litres:0,tankDamage:.81}
    g.car=life.cars[0]=cab
    Object.assign(player,{x:p.x,z:p.z,speed:0,yaw:cab.yaw,car:cab})
    g.ride()
    for(let i=0;i<120&&(player.car||player.ride?.hero);i++)g.step(1/30,{})
    const supplied=g.callCar('sedan')
    if(supplied&&g.currentCar==='sedan'&&level(g.car)>0&&g.money===0&&g.garage.cab.tankDamage===.81)served++
    else failures.push({id:d.id,no:p.number,turn:turn!==0,reason:'delivery',occupied:!!player.car,supplied})
  }
  return {total,clear,steps,empty,served,longest,failed:failures.length,examples:failures.slice(0,20)}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=reserveCases(new World(data),process.argv.includes('--stress'))
  console.log(r)
  if(r.failed)process.exitCode=1
}
