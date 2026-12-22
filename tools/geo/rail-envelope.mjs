// Sweep the game cab on the physical rail coordinates. Exercise both
// bogies, both ends, roof and all four corners, including tree and fence
// fragments loaded from nearby terrain tiles. No rendering required.
import {World} from '../../src/geo/index.js'
import data from '../../public/data/world.json' with {type:'json'}
import {trackWood} from '../../src/geo/wood.js'
import {throughRoute} from '../../src/life/railway-line.js'
import {railPoint,cabPose,stationRoute,trainSize} from '../../src/life/railway.js'
import {Fixtures} from '../../src/destruction.js'

const w=new World(data),props=new Fixtures(w)
const half=trainSize.width*.5,length=trainSize.length*.5
const step=.293
for(const route of [throughRoute(w),stationRoute(w)]){
  let frames=0,probes=0,maxDelta=0,maxGrade=0,bogieError=0,maxOverhang=0,maxLift=0
  let reserve=Infinity,recent=-Infinity,previous,failures=0
  const hits=new Map(),c={},p={}
  const from=route.east-trainSize.spacing*.5,to=route.west+trainSize.spacing*.5
  const sections=[-length,-trainSize.pivot,-3.72,0,3.72,trainSize.pivot,length]
  const problem=(id,x,z,y,d)=>{
    failures++
    if(!hits.has(id))hits.set(id,[x,z,y,d].map(n=>Number(n.toFixed(2))))
  }
  for(let d=from;d<=to;d+=step){
    cabPose(route,c,d,1)
    if(d-recent>45){
      props.refresh(c)
      trackWood(w,c)
      recent=d
    }
    const cos=Math.cos(c.pitch),sin=Math.sin(c.pitch)
    const gap=Math.hypot(c.a.x-c.b.x,c.a.z-c.b.z,route.height(c.a.x,c.a.z)-route.height(c.b.x,c.b.z))
    bogieError=Math.max(bogieError,Math.abs(gap-trainSize.pivot*2)*.5)
    maxGrade=Math.max(maxGrade,Math.abs(Math.tan(c.pitch)))
    if(previous!=null)maxDelta=Math.max(maxDelta,Math.abs(previous-c.pitch)/step)
    previous=c.pitch
    frames++
    for(const t of sections){
      railPoint(route,d+t,p)
      const x=c.x+c.ux*cos*t,z=c.z+c.uz*cos*t,h=c.ground+sin*t
      maxOverhang=Math.max(maxOverhang,Math.hypot(p.x-x,p.z-z))
      maxLift=Math.max(maxLift,Math.abs(h-route.height(p.x,p.z)))
      const roof=trainSize.height-.042
      const ceiling=w.clearance(x,z,half,h)
      reserve=Math.min(reserve,ceiling-h-trainSize.height)
      if(ceiling<h+trainSize.height)problem('ceiling',x,z,h,d)
      const o=props.at(x,z,half+.04)
      if(o&&Math.abs((o.ground||0)-h)<4.51)problem(o.id,x,z,h,d)
      if(w.blocked(x,z,half+.04,h))problem('fixed',x,z,h,d)
      if(ceiling!==Infinity||h>0){
        for(const v of [-half,half]){
          const u=x-c.uz*v,r=z+c.ux*v
          for(const y of [.251,roof]){
            // Pitch displaces the roof horizontally as well as vertically.
            const tx=u-c.ux*sin*y,tz=r-c.uz*sin*y,ty=h+y*cos
            probes++
            if(w.solid(tx,ty,tz))problem('solid-'+y,tx,tz,ty,d)
          }
        }
      }
    }
  }
  const format=n=>Number(n.toFixed(5))
  console.log(route.through?'line':'station',JSON.stringify({
    frames,sections:frames*sections.length,probes,failures,reserve:format(reserve),maxGrade:format(maxGrade),
    maxDelta:format(maxDelta),bogieError:format(bogieError),maxOverhang:format(maxOverhang),maxLift:format(maxLift)
  }))
  if(failures){
    console.log([...hits].slice(0,14))
    process.exitCode=1
  }
}
