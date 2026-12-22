// Movement audit in simulation time. Count high angular velocities,
// backwards displacement and repeated direction reversals without progress.
import map from '../public/data/world.json' with {type:'json'}
import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {Parking} from '../src/life/bays.js'
import {gap,angle,yawTo} from '../src/life/math.js'

const world=new World(map),dt=1/30
const sites=[
  [5208,-2288,'tower'],[-5191,172,'church'],[819,23,'clock'],[2436,-477,'uraeva'],[57,122,'opera'],
  [1228,-46,'brugge'],[76,316,'lenin'],[1030,-341,'patriarshaya'],[-5316,78,'culture'],
  [-616,1298,'station'],[1054,-320,'quay'],[2293,-1222,'coffee'],[-946,-1202,'stadium'],
]
const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')))
const quality=+(args.q??2),rain=+(args.rain??0),seconds=+(args.seconds??60)
function tag(p){
  return p.chat?.photo?'photo':p.chat?'chat':p.bench?'bench':p.waiting?'stop':p.crossing?'zebra':
    p.byWater?'water':p.errand?.yard?'yard':p.errand?'shop':p.friend?'friend':p.leaveBus?'exit':p.gesture
}
for(const [x,z,id] of sites){
  if(args.only&&!args.only.split(',').includes(id))continue
  const p={x,z,hp:100,speed:0,yaw:0}
  const fixtures=new Fixtures(world),parking=new Parking()
  const life=new Life(world,{quality,fixture:(x,z,d)=>fixtures.at(x,z,d)})
  fixtures.refresh(p)
  Object.assign(life,{rain,minutes:997,cameraYaw:p.yaw,peopleRange:[92,128,155][quality],carRange:[165,220,285][quality]})
  const hist=new Map(),snaps={},bad={},shifts={}
  let frames=0,moving=0,dist=0,snap=0,wrong=0,worst=0,flicker=0,turns=0,blocked=0,large=0
  for(let i=0;i<30*seconds;i++){
    parking.update(life,p,localModel)
    life.update(dt,p)
    for(const n of life.people){
      if(n.hp<=0||n.ragdoll||n.scooter||n.ride||n.police||n.board||n.rail||n.roadRole||!n.walk||gap(n,p)>67){hist.delete(n);continue}
      let h=hist.get(n)
      if(!h){
        h={x:n.x,z:n.z,yaw:n.yaw,trail:[],tag:tag(n),moved:0,stationary:0}
        hist.set(n,h)
        continue
      }
      const d=gap(n,h),a=Math.abs(angle(n.yaw-h.yaw))
      const mode=tag(n)
      frames++
      const issue=reason=>{if("detail" in args)console.log(JSON.stringify({reason,id,t:+life.time.toFixed(2),x:+n.x.toFixed(2),z:+n.z.toFixed(2),v:n.variant,s:n.walk.segment?.id,tag:mode,last:h.tag,angle:+a.toFixed(2),d:+d.toFixed(3)}))}
      if(d>.15)large++
      if(a>.295){
        snap++
        snaps[mode]=(snaps[mode]||0)+1
        if(a>1)issue('snap')
      }
      if(d>.016){
        moving++
        dist+=d
        const direct=yawTo(h,n)
        const err=Math.abs(angle(n.yaw-direct))
        if(err>1.611){
          wrong++;bad[mode]=(bad[mode]||0)+1
          h.moved++
          worst=Math.max(worst,h.moved)
          if(h.moved===23)issue('back')
        }else h.moved=0
        if(h.direction!=null&&Math.abs(angle(direct-h.direction))>1.32){
          h.trail.push(i)
          while(h.trail.length&&h.trail[0]<i-29)h.trail.shift()
          if(h.trail.length===5){flicker++;issue('flicker');shifts[mode]=(shifts[mode]||0)+1}
          turns++
        }
        h.direction=direct
      }else h.direction=null
      if(n.gesture==='walk'&&d<.005){
        if(++h.stationary===12)blocked++
      }else h.stationary=0
      h.x=n.x;h.z=n.z;h.yaw=n.yaw;h.tag=mode
    }
  }
  console.log(JSON.stringify({id,quality,rain,seconds,frames,moving,dist:+dist.toFixed(2),turns,flicker,blocked,large,snap,wrong,worst,snaps,bad,shifts}))
}
