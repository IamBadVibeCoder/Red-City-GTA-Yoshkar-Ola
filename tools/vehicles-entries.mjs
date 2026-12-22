// A pair of drivers at every qualifying two-way T junction. The one in
// the through lane continues straight. The resident turns out of a side
// street. Real OSM curves, walls, grades, turn selection and car controller.
import {pathToFileURL} from 'node:url'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {makeCar,drive,canFit,collision} from '../src/life/traffic.js'
import {gated} from '../src/life/junction.js'
import {sin,cos,distance2,abs,gap,point,vehicleLength,vehicleWidth} from '../src/life/math.js'
import map from '../public/data/world.json' with {type:'json'}

const dt=1/30,local=new Set(['service','living_street','residential','unclassified'])
const through=new Set(['trunk','primary','secondary','tertiary'])
const round=a=>+a.toFixed(3)

export function* entries(w){
  for(const s of w.segments){
    if(!s.r.drive||!local.has(s.r.type)||s.r.bridge||s.r.width<3.7||s.len<18)continue
    for(const dir of [1,-1]){
      if(dir<0&&s.r.oneway)continue
      const node=dir>0?s.b:s.a
      const main=node.links.filter(o=>o!==s&&o.r.drive&&o.r.type!=='track')
      if(main.length!==2||main.some(o=>o.r.oneway||o.r.bridge||!through.has(o.r.type)||
        abs(o.dx*s.dz-o.dz*s.dx)<.87||o.len<40))continue
      if(w.near(node.x,node.z,49,'lights').some(q=>distance2(q,node)<49**2))continue
      const [a,b]=main
      if(abs(a.dx*b.dx+a.dz*b.dz)<.949)continue
      yield {s,dir,node,main}
    }
  }
}

function separation(c,b){
  const u=sin(c.yaw),v=-cos(c.yaw),x=b.x-c.x,z=b.z-c.z
  const forward=abs(cos(c.yaw-b.yaw)),side=abs(sin(c.yaw-b.yaw))
  const length=(vehicleLength(c)+vehicleLength(b)*forward+vehicleWidth(b)*side)*.5
  const width=(vehicleWidth(c)+vehicleWidth(b)*forward+vehicleLength(b)*side)*.5
  return Math.max(abs(x*u+z*v)-length,abs(z*u-x*v)-width)
}

export function approach(life,fixture,site,target,stream,options={}){
  const {s,dir,node,main}=site
  life.time=0
  life.reset()
  life.seed=0x121026
  life.rain=options.rain??0
  fixture.refresh(node)
  if(gated(life,s))return
  const u=s.dx*dir,v=s.dz*dir
  const p=life.player={x:node.x+16*u,z:node.z+16*v,yaw:0,speed:0,hidden:true}
  const out=main[target],r=out.a===node?1:-1
  const turn=Math.sign(u*out.dz*r-v*out.dx*r)
  const lane=main[stream],travel=lane.a===node?-1:1
  const other=main[1-stream],end=other.a===node?1:-1
  const near=lane.r.width*.5
  const start=Math.min(s.len-1.6,near+(options.local??7.35))
  const c=makeCar(life,s,dir===1?s.len-start:start,dir,options.van?2:0)
  c.speed=options.speed??4.1
  c.style=1
  const initial=options.main??26.1
  const b=makeCar(life,lane,travel===1?lane.len-initial:initial,travel,options.mainVan?2:0)
  b.speed=options.cross??11.28
  b.style=1
  b.route.s=other
  b.route.dir=end
  const offset=end*Math.min(2.1,other.r.width*.25)
  b.route.points=[{...point(lane,travel===1?lane.len:0,travel*Math.min(2.1,lane.r.width*.25)),limit:14},
    {...point(other,end===1?31:other.len-31,offset),limit:14}]
  if(!canFit(life.world,c,c,c.yaw)||!canFit(life.world,b,b,b.yaw))return
  life.cars.push(c,b)
  const old=life.random
  const left=u*lane.dz*travel-v*lane.dx*travel>0
  const conflict=left||turn<0
  let closest=99,atSide,atMain,passed=0,stopped=0,wait=0,loss=0,hard=0,hits=0,blocked=0
  for(let i=0;i<420;i++){
    life.time+=dt
    // Select either of the two branches with the ordinary weighted selector.
    if(!i)life.random=()=>target?.000001:.99999
    const aSpeed=c.speed,bSpeed=b.speed
    drive(life,c,p,dt)
    if(!i){
      life.random=old
      if(c.route?.s!==out)return
    }
    drive(life,b,p,dt)
    closest=Math.min(closest,Math.max(separation(c,b),separation(b,c)))
    if(collision(c,c,c.yaw,b))hits++
    if(bSpeed-b.speed>hard*dt)hard=(bSpeed-b.speed)/dt
    if(aSpeed-c.speed>29*dt)blocked++
    if(c.speed<.14){stopped+=dt;wait=Math.max(wait,stopped)}
    else stopped=0
    const x=c.x-node.x,z=c.z-node.z
    const proj=x*u+z*v
    const width=abs(u*cos(c.yaw)+v*sin(c.yaw))*vehicleWidth(c)
    const length=abs(u*sin(c.yaw)-v*cos(c.yaw))*vehicleLength(c)
    if(proj+near+(width+length)*.5>=0)atSide??=life.time
    const cross=(b.x-node.x)*lane.dx*travel+(b.z-node.z)*lane.dz*travel
    if(cross>0)atMain??=life.time
    if(cross<=3.5)loss=Math.max(loss,(options.cross??11.28)-b.speed)
    if(options.trace&&i%6===0){
      const xy=o=>[round(o.x-node.x),round(o.z-node.z),round(o.yaw),round(o.speed),round(o.accel),o.turn]
      console.log(JSON.stringify({t:round(life.time),side:xy(c),main:xy(b),proj:round(proj),cross:round(cross)}))
    }
    if((x*out.dx+z*out.dz)*r>12.2&&cross>10){
      passed=life.time
      break
    }
  }
  return {id:s.id,road:lane.r.name,service:s.r.type==='service',turn,dir,target,stream,conflict,
    closest:round(closest),atSide:round(atSide??99),atMain:round(atMain??99),passed:round(passed),
    wait:round(wait),hard:round(hard),loss:round(loss),hits,blocked}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')))
  const w=new World(map),fixture=new Fixtures(w)
  const life=new Life(w,{fixture:(x,z,r)=>fixture.at(x,z,r)})
  const rows=[]
  for(const site of entries(w))for(const target of [0,1])for(const stream of [0,1]){
    if(args.only&&!args.only.split(',').includes(String(site.s.id))||
       args.stream&&+args.stream!==stream||args.target&&+args.target!==target)continue
    const r=approach(life,fixture,site,target,stream,{rain:+(args.rain??0),
      van:'van'in args,mainVan:'mainVan'in args,trace:'trace'in args,
      speed:+(args.speed??4.1),local:+(args.local??7.35),main:+(args.main??26.1),cross:+(args.cross??11.28)})
    if(!r)continue
    rows.push(r)
    if('detail'in args||!r.passed||r.hits)console.log(JSON.stringify(r))
  }
  for(const conflict of [true,false]){
    const data=rows.filter(r=>r.conflict===conflict)
    const number=f=>data.filter(f).length
    const mean=f=>round(data.reduce((a,r)=>a+f(r),0)/Math.max(1,data.length))
    console.log(JSON.stringify({conflict,total:data.length,done:number(r=>r.passed),first:number(r=>r.atSide<r.atMain),
      close:number(r=>r.closest<.6),hits:number(r=>r.hits),brake:number(r=>r.hard>5.8),blocked:number(r=>r.blocked),
      lost:mean(r=>r.loss),pause:mean(r=>r.wait),time:mean(r=>r.passed||14)}))
  }
}
