// Exercise the real swept body, fixtures, streamed trees and the same
// stopping prompts as a player. Run separately from the fast map tests.
import {World} from '../../src/geo/index.js'
import {Fixtures} from '../../src/destruction.js'
import {trackWood} from '../../src/geo/wood.js'
import {localFrame} from '../../src/geo/civic-square.js'
import {pumpAt,pumpPrompt} from '../../src/vehicles/fuel.js'
import {alignment} from '../../src/vehicles/wash.js'
import {testDrive} from '../vehicles-drive.mjs'
import data from '../../public/data/world.json' with {type:'json'}

const w=new World(data),f=new Fixtures(w)
const lanes={wash:0,fuel:0,park:0},ok={...lanes}
let maxLength=0,dist=0,sin=0,fail=0
function issue(...msg){
  fail++
  console.error(...msg)
}

function through(kind,d,p,variant){
  const fuel=kind==='fuel',v=p.length*.5,offset=fuel?.37:.61
  const g=localFrame(p.x,p.z,p.yaw)
  const end=dir=>v+(fuel?3.582:dir>0&&d.id===1675?2.345:5.116)
  for(const dir of [-1,1])for(const u of [-offset,0,offset]){
    const a=g.at(u,-dir*end(-dir)),b=g.at(u,dir*end(dir))
    const result=testDrive(w,{a,b:{...b,radius:.51},path:[a,b]},{variant,rain:variant?1:0,fixtures:true})
    lanes[kind]++
    if(!result.ok||result.hp<100)issue(kind,d.id,p.number,dir,u,variant,result.reason,result.hp)
    else ok[kind]++
  }
}

function stop(kind,d,p,variant,path){
  const trip={a:path[0],b:{...p,radius:.826},path}
  const r=testDrive(w,trip,{variant,rain:variant?1:0,fixtures:true,parking:true})
  lanes.park++
  dist+=r.length
  maxLength=Math.max(maxLength,r.length)
  sin=Math.max(sin,Math.abs(Math.sin(r.car.yaw-p.yaw)))
  const g={world:w,life:{},player:{car:r.car}}
  if(!r.ok||r.hp<100)issue('approach',d.id,p.number,variant,path[0].road,r.reason,r.hp)
  else if(kind==='fuel'&&(pumpAt(g)?.point!==p||pumpPrompt(g)?.[1]!=='pump'))
    issue('wrong dispenser',d.id,p.number,variant,path[0].road,pumpPrompt(g)?.[0])
  else if(kind==='wash'&&alignment(r.car,p))issue('alignment',d.id,variant,path[0].road,alignment(r.car,p))
  else ok.park++
}

for(const kind of ['wash','fuel']){
  const fuel=kind==='fuel'
  for(const d of fuel?w.sites.fuelStops:w.sites.carWashes){
    for(const p of fuel?d.fuelPumps:d.carWashes||[d.carWash]){
      trackWood(w,p)
      if(!p.approaches?.length)issue('no GPS link',kind,d.id,p.number)
      for(const variant of [0,2]){
        through(kind,d,p,variant)
        for(const leg of p.approaches||[])stop(kind,d,p,variant,leg)
      }
    }
  }
}

for(const c of w.parking.slice(8025,8110)){
  f.refresh(c)
  trackWood(w,c)
  for(let t=-1.42;t<2;t+=.42){
    const x=c.x+Math.sin(c.yaw)*t,z=c.z-Math.cos(c.yaw)*t
    const rc=w.nearest(x,z,3,s=>s.r.drive),wc=w.nearest(x,z,3,s=>!s.r.drive&&!s.r.bridge)
    const fix=f.at(x,z,1.05),door=w.near(x,z,3,'doors').find(q=>Math.hypot(q.x-x,q.z-z)<2.653)
    const msg=w.blocked(x,z,1.051,0,true)?'blocked':fix?'fix '+fix.id:
      rc&&rc.d<rc.s.r.width*.5+.861?'road '+rc.s.id:wc&&wc.d<wc.s.r.width*.5+.762?'walk '+wc.s.id:door?'door '+door.id:''
    if(msg){issue('parking',c,msg);break}
  }
}
console.log({ok,lanes,fail,approachMeters:dist,maxLength,maxHeadingErrorDeg:Math.asin(sin)*180/Math.PI})
if(fail)process.exitCode=1
