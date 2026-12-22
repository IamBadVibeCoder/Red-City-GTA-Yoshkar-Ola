// Street-level observers measure dedicated one-way lanes on Chavaina.
// The counters distinguish a short crossing from sustained travel along
// the bikeway. A dismounted rider can walk the bike against traffic.
import map from '../public/data/world.json' with {type:'json'}
import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {Parking} from '../src/life/bays.js'
import {gap,cos,sin,point} from '../src/life/math.js'

const world=new World(map),dt=1/30
const sites=[51355,51356,51364,51388]
const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')))
const quality=+(args.q??2),rain=+(args.rain??0),seconds=+(args.seconds??60)
for(const id of sites){
  const link=world.segments[id]
  const at=point(link,link.len*(link.dx<0?.29:.39))
  const lane=world.nearest(at.x,at.z,24,s=>s.r.type==='footway')
  const p={x:lane.x,z:lane.z,hp:100,speed:0,yaw:Math.atan2(link.dx,-link.dz)}
  const fixtures=new Fixtures(world),parking=new Parking()
  const life=new Life(world,{quality,fixture:(x,z,d)=>fixtures.at(x,z,d)})
  fixtures.refresh(p)
  Object.assign(life,{rain,minutes:997,cameraYaw:p.yaw,peopleRange:[92,128,155][quality],carRange:[165,220,285][quality]})
  const history=new Map(),residents=new Set(),riders=new Set(),onLane=new Set(),seated=new Set()
  let walked=0,ride=0,wrong=0,off=0,wait=0,longest=0,watch=0,clips=0,hits=0
  for(let i=0;i<30*seconds;i++){
    parking.update(life,p,localModel)
    life.update(dt,p)
    for(const n of life.people){
      if(n.hp<=0||n.ragdoll||n.ride||n.police||n.board||n.rail||n.roadRole||!n.walk||gap(n,p)>73)continue
      const w=n.walk,s=w.segment
      const track=s.r.type==='cycleway'&&s.r.oneway
      if(!n.scooter){
        residents.add(n)
        if(n.bench)seated.add(n)
        if(track)walked+=dt
        continue
      }
      const c=n.scooter
      if(c.kind==='motorcycle'||!c.ai)continue
      riders.add(n)
      if(!track)continue
      onLane.add(n)
      if(c.walking){off+=dt;continue}
      const u=sin(c.yaw),v=-cos(c.yaw)
      const dir=s.dx*u+s.dz*v
      if(dir<-.28&&c.speed>.8)wrong+=dt
      if(c.speed<.14){
        const stuck=(history.get(c)||0)+dt
        history.set(c,stuck)
        longest=Math.max(longest,stuck)
        wait+=dt
      }else history.set(c,0)
      ride+=dt
      const t=w.t
      if(t<1.4||t>s.len-1.4||dir<.86)continue
      const side=s.dx*(c.z-s.a.z)-s.dz*(c.x-s.a.x)
      watch++
      if(Math.abs(side)>.58)clips++
      if(fixtures.at(c.x,c.z,.29)||world.blocked(c.x,c.z,.29))hits++
    }
  }
  const r=n=>+n.toFixed(2)
  console.log(JSON.stringify({id,quality,rain,seconds,at:[r(p.x),r(p.z)],residents:residents.size,seated:seated.size,
    riders:riders.size,onLane:onLane.size,walked:r(walked),ride:r(ride),off:r(off),wrong:r(wrong),
    wait:r(wait),longest:r(longest),watch,clips,hits}))
}
