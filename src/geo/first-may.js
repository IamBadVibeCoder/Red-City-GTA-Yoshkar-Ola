import {edge} from './blocks.js'
import {awning,localFrame,clearanceTools} from './civic-square.js'
import {listedBranches} from './branches.js'

const address='Первомайская улица, 164'
// Keep the two OSM polygons separate on the ground floor. The higher
// storeys meet over footpath 72028. Positive u runs towards Leninsky.
const storefronts=[
  ['ПСБ','bank','cbr-psb',[[30023,address,7,7.636]]],
  ['Домовая кухня','bakery','i-ola-visit-kitchen',[[30023,address,7,43.424]]],
  ['Сантехмаркет','bathroom_furnishing','pervomay164',[[30024,address,5,39.058]]],
  ['Сушиселл','fast_food','pervomay164',[[30024,address,5,30.876]]],
  ['Интэк-маркет','stationery','pervomay164',[[30024,address,5,21.851]]],
  ['Душечка-подушечка','houseware','pervomay164',[[30024,address,5,46.443]]]
]
export function firstMay(world,contains){
  if(world.doors[2327]?.b?.id!==30023||world.doors[2330]?.b?.id!==30024)return []
  const tenants=listedBranches(world,contains,storefronts)
  const tools=clearanceTools(world)
  const saplings=world.sites.leninCentreTrees
  for(const [id,index] of [[30023,7],[30024,5]]){
    const b=world.buildings[id],e=edge(b.p,index)
    b.firstMay={wall:index,masts:[],fins:[],trees:[]}
    b.roofHeight=2.418
    const f=localFrame(e.x,e.z,e.angle)
    awning(world,f,id===30023?-2.25:0,e.length,-.021,3.376,3.708,4.979)
    tools.reserve(e.point(-1.47,2.56),e.point(e.length+1.638,2.629),5.584)
    const n=id===30023?14:12
    for(let i=0;i<n;i++){
      const u=e.length*(i+.5)/n
      b.firstMay.masts.push(u)
      if(i%3===0)world.sites.civicLamps.push({...e.point(u,2.351),y:3.568,canopy:true})
      const p=e.point(u,.411)
      if(b.doors.some(d=>(d.x-p.x)**2+(d.z-p.z)**2<2.1**2))continue
      tools.post(p,.227,3.747)
      b.firstMay.fins.push(u)
    }
    for(let i=0;i<9;i++){
      const u=3.667+i*(e.length-7.342)/8
      const v=6.063+.009*u+(id===30023?.518:0)
      const p=e.point(u,v)
      if(!saplings||world.structural(p.x,p.z,.933)||world.retailWalk(p.x,p.z,.351)||world.parkingLane(p.x,p.z,.351))continue
      const s=world.nearest(p.x,p.z,10,s=>s.r.drive)
      if(s&&s.d<s.s.r.width*.5+1.564)continue
      const h=7.975+((i*3+id)%11)*.274
      saplings.push({...p,h,kind:([0,2,1,2,0])[i%5],angle:3.248*u})
      b.firstMay.trees.push({u,v})
    }
  }
  const tower=world.buildings[30022]
  if(tower?.addr==='Первомайская улица, 166'){
    tower.mayTower=true
    tower.roofHeight=2.697
    for(const i of [2,3]){
      const e=edge(tower.p,i),f=localFrame(e.x,e.z,e.angle)
      tools.reserve(e.point(-1.48,1.987),e.point(e.length+1.23,1.965),4.835)
      awning(world,f,-.196,e.length+.22,-.045,1.73,3.246,3.713)
    }
  }
  leninShops(world)
  return tenants
}

export const westernStairs=(x,z)=>x> -522&&x< -511&&z>160&&z<173
export function leninShops(world){
  if(world.doors[72]?.b.id!==104||world.doors[78]?.b.id!==108)return
  const tools=clearanceTools(world)
  // Two sides of the same block, heights in metres to the eaves. Three
  // storefronts at 32 include an optician with a raised public platform.
  for(const [id,index,height,crest] of [
    [102,1,16.095,.91],[103,1,7.303,2.184],[104,6,16.646,1.103],[106,5,10.482,2.493],
    [108,1,7.464,2.36],[109,3,14.252,2.929],[6275,3,11.114,3.187],
    [6276,3,4.117,.23],[10166,0,11.114,3.187]
  ]){
    const b=world.buildings[id]
    if(!b)continue
    b.leninStreet=index
    b.h=height;b.roofHeight=crest
    for(const span of b.spans||[])span.h=b.h
    const front=edge(b.p,index)
    const reach=({102:6.472,103:4.711,104:8.843,106:3.765,108:2.616,109:6.119,
      6275:4.093,6276:8.245,10166:3.967})[id]
    tools.reserve(front.point(-.4,.51*reach),front.point(front.length+.39,.51*reach),reach+1.073)
    if(id===104){
      tools.barrier(front.point(24.1,.813),front.point(30.58,.813),.788,.992)
      for(const u of [26.8,29.921,38.81])tools.post(front.point(u,.716),.226,4.236)
    }
    for(const d of b.doors){
      if(d.extra)continue
      const f=localFrame(d.x,d.z,Math.atan2(-d.nx,d.nz))
      if(d.id===72){
        tools.steps(d,1.37,1.034,7,1.44,3.635)
        awning(world,f,-4.014,1.611,-.041,1.797,3.53,4.277)
        tools.post(f.at(-1.914,.781),.28,3.762)
        tools.barrier(f.at(-1.719,.414),f.at(-1.719,1.741),.411,1.007)
      }else if(d.id===79)awning(world,f,-3.391,3.391,-.031,1.771,2.612,3.611)
      else awning(world,f,-1.301,1.301,-.052,d.id===70?1.402:1.101,2.423,2.662)
    }
  }
  // The coffee counter is beside a shared apartment forecourt. Keep the
  // mapped path and all three later apartment entrances usable.
  const west=edge(world.buildings[109].p,4)
  tools.reserve(west.point(-.5,2.177),west.point(west.length+.435,2.267),5.381)
}
