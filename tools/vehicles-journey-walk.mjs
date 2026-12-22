// Follow each walking prompt through the actual streamed fixtures, checking
// movement one axis at a time like the player. Does not simulate other
// moving people or vehicles. Use vehicles-journey.mjs for the complete trip.
import {World}from '../src/geo/index.js'
import {Life}from '../src/life/index.js'
import data from '../public/data/world.json'with{type:'json'}
import {connections,journeys}from '../src/life/connections.js'
import {beginTrip,tickJourney,cancelTrip}from '../src/life/journey.js'
import {Fixtures}from '../src/destruction.js'
import {targetFor}from '../src/geo/places.js'
import {trackWood}from '../src/geo/wood.js'
import {gap}from '../src/life/math.js'
const w=new World(data)
const f=new Fixtures(w),fixture=(x,z,r)=>f.at(x,z,r)
const l=new Life(w,{fixture})
const graph=connections(l)
const d=pos=>Math.min(...graph.places.map(q=>gap(q.wait,pos)))
const starts=[[1064,-302],[-5338,84],[2436.35,-477.43],[1228.05,-46.8],[5180,-2283],[0,0],[0,-1430],[2000,1810]]
const entries=w.doors.filter(q=>q.tenants.length&&d(q)<590&&!q.b.wheel&&!q.b.home&&!q.stairs)
const summary={tried:0,planned:0,legs:0,ok:0,steps:0,repairs:0,distance:0}
const count=process.argv.includes('--extended')?152:32
const passes=process.argv.includes('--extended')?[10,-8]:[10]
function follow(plan,index,marker){
 const section=plan.legs[index]
 const p=l.player={...section.path[0],speed:3.85}
 f.refresh(p);trackWood(w,p)
 let previous={...p}
 const pin={...marker}
 const t0=performance.now()
 beginTrip(l,plan,pin,p,index)
 let max=performance.now()-t0,stuck=0,distance=0,steps=0,repairs=0,last=l.journey.walkBase
 const end=section.path.at(-1),first=index===0
 for(let k=0;k<section.distance*13+390;k++){
   if(gap(p,end)<(first?1.63:3.81)||l.requested&&first)return {ok:true,steps,distance:~~distance,max:+max.toFixed(2),repairs}
   if(gap(p,previous)>32){f.refresh(p);trackWood(w,p);previous={...p}}
   const t=l.journey,target=t.path?.[1]
   if(!target)break
   const dist=gap(p,target),advance=Math.min(.128,dist)/(dist||1)
   const x=p.x+(target.x-p.x)*advance,z=p.z+(target.z-p.z)*advance
   const origin={x:p.x,z:p.z}
   const clear=(x,z)=>!w.blocked(x,z,.33)&&!fixture(x,z,.28)
   if(clear(x,p.z))p.x=x
   if(clear(p.x,z))p.z=z
   const moved=gap(origin,p)
   stuck=moved<.006?stuck+1:0
   distance+=moved
   l.time+=1/30
   const ts=performance.now()
   tickJourney(l,p,pin)
   max=Math.max(max,performance.now()-ts)
   if(last!==t.walkBase&&!last.includes(t.walkBase[0]))repairs++
   last=t.walkBase
   steps++
   if(stuck>55)break
 }
 const target=l.journey.path?.[1]
 return {ok:false,steps,distance:~~distance,max:+max.toFixed(2),repairs,at:[p.x,p.z],to:target,remaining:gap(p,end)}
}
for(const stride of passes)for(let i=0;i<count;i++){
 const door=entries[(entries.length*8+stride*i+11)%entries.length], [x,z]=starts[i%starts.length]
 const p=w.safe(x,z,.44)
 f.refresh(p);trackWood(w,p)
 l.player=p
 const end=targetFor(w,{point:door,door,b:door.b,label:door.tenants[0].name},p)
 if(gap(p,end)<1e3||d(p)>735)continue
 const stamp=performance.now(),plans=journeys(l,p,end),elapsed=performance.now()-stamp
 const row={x,z,end:[end.x,end.z],door:door.id,d:~~gap(p,end),nearest:~~d(end),n:plans.length,ms:Math.round(elapsed)}
 const plan=plans[0]
 summary.tried++
 if(plan){
  summary.planned++
  row.fare=plan.fare;row.walk=~~plan.walking;row.after=~~plan.legs.at(-1).distance
  row.first=follow(plan,0,end)
  row.last=follow(plan,plan.legs.length-1,end)
  for(const leg of [row.first,row.last]){
    summary.legs++;summary.ok+=+leg.ok
    for(const key of ['steps','distance','repairs'])summary[key]+=leg[key]
  }
  cancelTrip(l)
 }
 if(process.argv.includes('--all')||!plan||!row.first.ok||!row.last.ok)console.log(JSON.stringify(row))
}
console.log(JSON.stringify({summary}))
if(summary.ok!==summary.legs)process.exitCode=1
