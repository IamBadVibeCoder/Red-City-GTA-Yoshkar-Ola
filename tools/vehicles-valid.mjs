// Reversible OSM routes and conservative parking exits, measured on the loaded map.
// Optional output path is a diagnostic file. Nothing is loaded by the game.
import {World,along,dist} from '../src/geo/index.js'
import {writeFileSync} from 'node:fs'
import {Life} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {aisleAt,clearPath,parkingPath} from '../src/life/parking-path.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)
import stops from '../src/cab-stops.json' with {type:'json'}
const s=w.nearest(2435,-481).s
function field(start,back,pass=()=>true,reverse=true){
 const nodes=[start],reach=new Set(nodes)
 for(let i=0;i<nodes.length;i++){
  const n=nodes[i]
  for(const s of n.links){
   if(!s.r.drive||s.r.oneway&&!(reverse&&s.r.retreat)&&n===(back?s.a:s.b)||!pass(s))continue
   const other=s.a===n?s.b:s.a
   if(reach.has(other))continue
   nodes.push(other); reach.add(other)
  }
 }
 return reach
}
const out=field(s.a,false),home=field(s.a,true)
const main=w.segments.filter(s=>s.r.drive&&w.network.component[s.a.id]===w.network.main)
const hard=new Set(),soft=new Map()
for(const s of main){
 const start=Math.min(s.len*.5,1.35)
 const count=Math.ceil(Math.max(.01,s.len-2*start)/1.9)
 for(let i=0;i<=count;i++){
   const t=start+(s.len-2*start)*i/count,p=along(s,t)
   if(!w.blocked(p.x,p.z,.98,0,true))continue
   let clear=false
   off: for(let d=.42;d<=s.r.width*.5-.8;d+=.42)for(const k of [-1,1]){
    const q=along(s,t,k*d)
    if(!w.blocked(q.x,q.z,.98,0,true)){clear=true;break off}
   }
   if(!soft.has(s))soft.set(s,p)
   if(!clear){hard.add(s);soft.set(s,p);break}
 }
}
const out2=field(s.a,false,s=>!hard.has(s)),home2=field(s.a,true,s=>!hard.has(s))
const topo=s=>out.has(s.a)&&home.has(s.b)
const safe=s=>!hard.has(s)&&out2.has(s.a)&&home2.has(s.b)
const bad=main.filter(s=>!topo(s)),blocked=main.filter(s=>!safe(s)&&topo(s)),other=main.filter(s=>safe(s)&&soft.has(s))
const json=s=>[s.id,s.r.name||s.r.type,s.r.width,s.r.oneway||false,...Object.values(soft.get(s)||along(s,s.len*.5)).slice(0,2).map(v=>+v.toFixed(2)),+s.len.toFixed(2)]
const count=list=>[list.length,Math.round(list.reduce((t,s)=>t+s.len,0)),list.filter(s=>s.r.name).length]
console.log({main:count(main),bad:count(bad),blocked:count(blocked),hard:count([...hard]),other:count(other),safe:count(main.filter(safe)),safeWide:count(main.filter(s=>safe(s)&&s.r.width>=5.3))})

const choices=stops.map((p,id)=>({p,id,s:w.nearest(p.x,p.z).s})).filter(c=>!safe(c.s))
console.log('cab unreachable',choices.slice(0,12).map(c=>[c.id,c.p.name,c.s.id]))
const preview={valid:main.filter(safe).map(s=>s.id),onlyOne:bad.map(json),blocked:blocked.map(json),pinches:Array.from(hard).map(json),offset:other.map(json)}
const forwardOnly=field(s.a,true,undefined,false)
preview.retreat=main.filter(s=>safe(s)&&!forwardOnly.has(s.b)).map(json)
console.log('reverse out',preview.retreat.map(r=>r[0]))

// Distinguish real spurs from a broken one-way loop near a junction.
const fragments=new Set(bad)
const pockets=[]
for(const seed of fragments){
 const q=[seed]
 fragments.delete(seed)
 for(let i=0;i<q.length;i++)for(const n of [q[i].a,q[i].b])for(const s of n.links){
   if(fragments.delete(s))q.push(s)
 }
 const nearest=q.reduce((best,s)=>Math.hypot(s.a.x,s.a.z)<Math.hypot(best.a.x,best.a.z)?s:best)
 pockets.push({metres:Math.round(q.reduce((sum,s)=>sum+s.len,0)),nearest:json(nearest),
    enter:out.has(nearest.a),exit:home.has(nearest.b),segments:q.map(s=>s.id)})
}
preview.pockets=pockets
console.log('one-way pockets',pockets.length,'within 5km',pockets.filter(c=>Math.hypot(...c.nearest.slice(4,6))<5000).length)
// Validate both the footprint of a sedan and its turn into a nearby
// through lane. Assume all neighbouring bays are occupied. Excluding
// open apron manoeuvres makes this a deliberately strict shortlist.
const f=new Fixtures(w)
const life=new Life(w,{fixture:(x,z,r)=>f.at(x,z,r)})
life.player={hidden:true}
const parking=preview.parking=[]
let aisle=0,candidate=0
for(const [id,bay] of w.parking.entries()){
 const hit=aisleAt(w,bay)
 if(!hit||!safe(hit.s))continue
 aisle++
 const c={variant:0,cab:true,...bay}
 life.cars=w.near(bay.x,bay.z,24,'parking').filter(b=>b!==bay&&dist(bay,b)<24).map(b=>({...b,variant:0}))
 f.refresh(bay)
 const directions=[]
 for(const dir of [1,-1]){
   const join=parkingPath(bay,hit,dir)
   if(!join)continue
   candidate++
   if(clearPath(life,c,join.path))directions.push(dir)
 }
 if(directions.length)parking.push([id,hit.s.id,+bay.x.toFixed(2),+bay.z.toFixed(2),...directions])
}
console.log({bays:w.parking.length,aisle,candidate,clear:parking.length,aisles:new Set(parking.map(row=>row[1])).size})
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(preview)+'\n')
