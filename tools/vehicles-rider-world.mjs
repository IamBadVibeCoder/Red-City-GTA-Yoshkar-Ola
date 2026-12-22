// Sample real two-wheeler NPCs with registered routes, nearby traffic,
// road furniture and building collisions. Position only the player.
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Parking} from '../src/life/bays.js'
import {Fixtures} from '../src/destruction.js'
import {twoWheel} from '../src/life/two-wheel.js'
import {gap,insideCar} from '../src/life/math.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const sites=[[368.384,-146.677],[519.646,-62.986],[698,-159],[-5338,84],[2124,1006],[2436,-477],
  [1231,-55],[93,71],[90,-1319],[-944,-1215],[3939,1418],[-4494,-509],[-1049,504],[1,267]]
const results=[],skipped=[],issues=[]
const breakdown={}
const count=(o,k)=>o[k]=(o[k]||0)+1
for(const quality of [0,1,2])for(const rain of [0,.82])for(const kind of ['bicycle','scooter','motorcycle'])
for(const [index,[x,z]]of sites.entries()){
  const run={quality,rain,kind,index}
  const fixtures=new Fixtures(world),parking=new Parking()
  const life=new Life(world,{quality,seed:0x121026+index*11+quality*13,fixture:(x,z,r)=>fixtures.at(x,z,r)})
  Object.assign(life,{minutes:997,day:0,rain,roadWater:rain})
  const p={...world.safe(x,z,.51),ground:0,yaw:.473,speed:0,hp:100}
  fixtures.refresh(p)
  const dt=1/30
  function step(input){
    parking.update(life,p,localModel)
    if(input)life.rideScooter(p,input,dt)
    life.update(dt,p)
  }
  step()
  let selected
  scan:for(const s of life.scooters){
    if(!s.ai||s.kind!==kind||s.speed<.56)continue
    for(const side of [1,-1]){
      const test={...p,x:s.x+1.49*side*Math.cos(s.yaw),z:s.z+1.49*side*Math.sin(s.yaw),
        yaw:s.yaw-side*Math.PI*.5,ground:s.ground}
      if(world.blocked(test.x,test.z,.335,test.ground)||fixtures.at(test.x,test.z,.335)||
          life.cars.some(c=>insideCar(test,c,.31))||life.nearRider(test)!==s)continue
      Object.assign(p,test)
      selected=s
      break scan
    }
  }
  if(!selected){skipped.push(run);continue}
  const s=selected,n=s.rider
  Object.assign(run,{model:s.model,speed:s.speed,x:+s.x.toFixed(2),z:+s.z.toFixed(2)})
  count(breakdown,s.model)
  const check=(ok,key)=>{if(!ok)(run.fail??=new Set()).add(key)}
  check(life.takeScooter(p,s),'start')
  check(!!s.handover&&!n.scooter&&!s.ai,'handover')
  const saved=life.saveScooter(p)
  check(saved&&saved.model===s.model,'save')
  let min=Infinity
  for(let i=0;i<41&&s.handover;i++){
    const a={...p},b={...n}
    step({gas:1})
    check(gap(a,p)<.18&&gap(b,n)<.18,'jump')
    check(gap(n,p)>.721,'actors')
    check(!world.blocked(n.x,n.z,.23,n.ground)&&!world.blocked(p.x,p.z,.23,p.ground),'wall')
    check(!fixtures.at(n.x,n.z,.24)&&!fixtures.at(p.x,p.z,.24),'fixture')
    check(!life.cars.some(c=>insideCar(n,c,.18)||insideCar(p,c,.18)),'car')
    min=Math.min(min,gap(n,p))
  }
  check(!s.handover&&!n.unseated&&s.rider===p&&p.scooter===s,'finish')
  check(life.people.includes(n)&&!n.scooter&&n.hp>0,'original')
  for(let i=0;i<20;i++)step({gas:1})
  check(s.rider===p&&s.speed>.1,'ride')
  check(life.scooters.filter(k=>k===s||k.rider===p).length===1,'duplicate')
  run.min=+min.toFixed(3)
  if(run.fail){
    run.fail=Array.from(run.fail)
    issues.push(run)
    console.log(JSON.stringify(run))
  }
  results.push(run)
}
console.log(JSON.stringify({scenes:sites.length*18,attempted:results.length,unavailable:skipped.length,
  issues:issues.length,breakdown,models:Object.keys(twoWheel).length,closest:Math.min(...results.map(k=>k.min))}))
if(issues.length)process.exitCode=1
