import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {beginVisit,gardenClear,gardenRoute} from '../src/life/neighbours.js'
import {Fixtures} from '../src/destruction.js'
import {makePerson,updatePerson} from '../src/life/people.js'
import {gap,yawTo} from '../src/life/math.js'
import {weatherGear} from '../src/life/leisure.js'
import map from '../public/data/world.json' with {type:'json'}

const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')))
const world=new World(map),props=new Fixtures(world)
const dt=1/30
const homes=world.buildings.filter(b=>b.plot?.home)
const count={houses:0,ineligible:0,passes:0,occupied:0,walked:0,contacts:0,timeouts:0,
  toStreet:0,toDoor:0,round:0,shopping:0,waves:0,near:0}
const traffic='traffic'in args
const stride=+(args.stride??(traffic?149:37))
const t0=performance.now()
const checked=new Set()
function run(index){
  const b=homes[index]
  count.houses++
  const route=gardenRoute(world,b)
  if(!route){count.ineligible++;return}
  const {s,curb,gate,door}=route
  const p={...curb,x:curb.x-s.dx*7,z:curb.z-s.dz*7,hp:100,speed:0}
  p.yaw=yawTo(p,gate)
  props.refresh(p)
  const life=new Life(world,{quality:+(args.q??index%3),fixture:(x,z,d)=>props.at(x,z,d)})
  life.minutes=+(args.time??(index%2?485:1018))
  life.rain=+(args.rain??0)
  life.player=p
  if(!traffic){
    if(!gardenClear(life,route)){count.occupied++;return}
    const n=makePerson(life,s,route.t,1,index%32)
    life.people.push(n)
    Object.assign(n,curb,{ground:world.floor(curb.x,curb.z)})
    beginVisit(life,n,route,false,true,b.id)
    if(!n.errand)return
  }else life.update(dt,p)
  count.passes++
  const cases=life.people.filter(n=>n.errand?.yard)
  if(!cases.length)return
  const pending=new Map()
  for(const n of cases){
    const j=n.errand
    pending.set(n,{x:n.x,z:n.z,rec:j,near:false,reach:false,hit:false,wave:false})
    count.walked++
    if(n.shopping)count.shopping++
    if(j.arrival)count.toDoor++
    else count.toStreet++
    if(gap(n,p)<27)count.near++
  }
  for(let f=0;f<1950&&pending.size;f++){
    if(traffic)life.update(dt,p)
    else{
      life.time+=dt
      for(const n of life.people){
        updatePerson(life,n,p,dt)
        weatherGear(life,n,dt)
      }
    }
    for(const [n,h] of pending){
      if('trace'in args&&f%15===0){
        const r=h.rec.yard
        console.log(JSON.stringify({f,id:r.id,d:+gap(n,r.curb).toFixed(2),target:h.rec.target===r.curb?'curb':h.rec.target===r.gate?'gate':'door',
          position:[n.x,n.z],near:life.people.filter(o=>o!==n&&gap(o,r.curb)<1.9).map(o=>[o.variant,o.gesture,o.speed,o.x,o.z]),
          wait:n.waitForCar,alarm:n.alarm,time:life.time,gesture:n.gesture,speed:n.speed,errand:!!n.errand}))
      }
      const o=props.at(n.x,n.z,.249)
      if(n.gesture==='wave')h.wave=true
      if(!h.hit&&(gap(n,h)>.154||o||world.blocked(n.x,n.z,.279)||Math.abs(n.ground)>.05))
        h.hit={o:o?.id,d:gap(n,h),ground:n.ground,wall:world.blocked(n.x,n.z,.279),x:n.x,z:n.z,t:f}
      h.x=n.x;h.z=n.z
      const r=h.rec.yard
      if(gap(n,r.gate)<.24)h.near=true
      if(gap(n,r.door)<.25)h.reach=true
      if(!n.errand?.yard||f===1949){
        const ok=h.near&&h.reach&&gap(n,r.curb)<.235&&!n.errand
        if(h.hit)count.contacts++
        if(h.wave)count.waves++
        if(ok)count.round++
        else count.timeouts++
        if('detail'in args||!ok||h.hit)console.log(JSON.stringify({index,id:r.id,ok,hit:h.hit,wave:h.wave,
          near:h.near,reach:h.reach,at:[n.x,n.z],curb:r.curb,gate:r.gate,door:r.door,t:+life.time.toFixed(2)}))
        checked.add(r.id)
        pending.delete(n)
      }
    }
  }
}
for(let i=+(args.start??0);i<homes.length;i+=stride)run(i)
console.log(JSON.stringify({traffic,stride,distinct:checked.size,seconds:(performance.now()-t0)/1000,...count}))
