// Repeat the roadside check beside a real curb, with a moving patrol,
// local fixtures and optional ambient simulation. No off-road placement.
import {catalogue} from '../src/garage.js'
import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Parking} from '../src/life/bays.js'
import {Fixtures} from '../src/destruction.js'
import {makeCar,canFit,collision} from '../src/life/traffic.js'
import {sees} from '../src/life/perception.js'
import {insideCar,gap,sin,cos} from '../src/life/math.js'
import map from '../public/data/world.json' with {type:'json'}
import stops from '../src/cab-stops.json' with {type:'json'}

const arg=(key,alt)=>process.argv.find(s=>s.startsWith('--'+key+'='))?.split('=')[1]??alt
const carShape=catalogue.find(c=>c.key===arg('model','cab'))
if(!carShape)throw new Error('Unrecognised --model')
const traffic=process.argv.includes('--traffic'),detail=process.argv.includes('--detail')
const quality=+arg('q',0),rain=+arg('rain',0),start=+arg('start',0),stride=+arg('stride',1)
const world=new World(map),fixtures=new Fixtures(world),dt=1/30

function check(i,driver){
  const goal=stops[i],yaw=goal.yaw
  const p={...(driver?{x:goal.x+cos(yaw)*1.6,z:goal.z+sin(yaw)*1.6}:goal.curb),yaw,speed:0,hp:100}
  fixtures.refresh(p)
  let paid=0
  const life=new Life(world,{quality,fixture:(x,z,r)=>fixtures.at(x,z,r),ticket:()=>paid++})
  Object.assign(life,{rain,player:p,minutes:985})
  const rec={i,driver,name:goal.name}
  const out=status=>({...rec,status})
  if(driver){
    p.car={...p,...carShape.shape,owned:true,driven:true}
    life.cars.push(p.car)
  }
  const pos=world.nearest(goal.x,goal.z)
  const {s,t}=pos
  const dir=sin(yaw)*s.dx-cos(yaw)*s.dz>0?1:-1
  const dist=Math.min(16,(dir>0?t:s.len-t)-.3)
  if(dist<8.6)return out('short')
  const patrol=makeCar(life,s,t-dir*dist,dir,3)
  patrol.speed=Math.min(7.7,dist*.47)
  if(!canFit(world,patrol,patrol,yaw))return out('blocked')
  life.cars.push(patrol)
  if(!traffic)life.refreshAt=Infinity
  else new Parking().update(life,p,localModel)
  life.update(dt,p)
  const point={...goal.curb,hp:0,kind:'stop'}
  if(!sees(life,patrol,p)||!sees(life,patrol,point))return out('obscured')
  life.report('hit',point)
  if(!life.inspection)return out('missed')
  let officer
  for(let f=0;f<1200;f++){
    life.update(dt,p)
    rec.time=+(life.time.toFixed(2))
    if(life.wanted)return out('star')
    if(life.inspection?.officer)officer=life.inspection.officer
    if(officer&&life.people.includes(officer)){
      if(life.cars.some(c=>insideCar(officer,c,.2)))return out('contact')
      if(world.blocked(officer.x,officer.z,.22))return out('wall')
      rec.d=+gap(officer,p).toFixed(2)
    }
    if(life.inspection?.phase==='offer'){
      if(!life.answerInspection(p))return out('offer')
      rec.offer=rec.time
      const x=officer.x-p.x,z=officer.z-p.z,side=x*cos(p.yaw)+z*sin(p.yaw)
      rec.front=+(x*sin(p.yaw)-z*cos(p.yaw)).toFixed(3)
      rec.side=+side.toFixed(3)
      // Conservative distance to the driver's left window. Only
      // count a physical transfer for the reference sedan and a walker.
      if(!driver||carShape.key==='cab')rec.reach=driver?Math.hypot(side+1.01,rec.front-.305)<.757:rec.d<=1.35
    }
    if(!life.inspection){
      if(!paid)return out(officer?'approach':'door')
      if(paid!==1)return out('ticket')
      if(!life.people.includes(officer))return out(patrol.uncrewed?'seat':'ok')
    }
    if(driver&&collision(p.car,p.car,p.car.yaw,patrol))return out('patrol')
  }
  return out('return')
}
const driverMode=mode=>mode==='cab'?carShape.key:mode
for(const mode of arg('modes','foot,cab').split(',')){
  const all=[],count={}
  for(let i=start;i<stops.length;i+=stride){
    const result=check(i,mode==='cab')
    all.push(result)
    count[result.status]=(count[result.status]||0)+1
    if(detail||!['ok','short','obscured'].includes(result.status))console.log(JSON.stringify(result))
  }
  const t=all.filter(a=>a.offer).map(a=>a.offer).sort((a,b)=>a-b)
  console.log(JSON.stringify({summary:driverMode(mode),traffic,quality,rain,count,offers:t.length,handoffs:t.length&&all.some(s=>s.reach!==undefined)?all.filter(s=>s.reach).length:undefined,t:[.5,.95,1].map(q=>t[Math.round(q*(t.length-1))])}))
}
