import {World,dist} from '../src/geo/index.js'
import {targetFor} from '../src/geo/places.js'
import {trackWood} from '../src/geo/wood.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)
const checks={count:0,stairs:0,miss:[],wrong:[],stuck:[],platform:[]}
const sorted=[...w.doors].sort((a,b)=>Math.floor(a.x/384)-Math.floor(b.x/384)||a.z-b.z)
for(const d of sorted){
  if(process.argv.includes('--trees'))trackWood(w,d)
  const p=targetFor(w,{door:d,point:d,label:d.label},d)
  const r=dist(d,p),y=w.floor(p.x,p.z,0)
  checks.count++
  if(d.stairs){
    checks.stairs++
    if(Math.abs(y-d.stairs.height)>.02)checks.platform.push([d.id,y,d.stairs.height])
  }
  if(r>=2.87)checks.miss.push(d.id)
  if(w.blocked(p.x,p.z,.33,y))checks.stuck.push(d.id)
  const closer=w.near(p.x,p.z,4,'doors').find(v=>v!==d&&dist(v,p)<r&&(!v.stairs||Math.abs(y-v.stairs.height)<.3))
  if(closer)checks.wrong.push([d.id,closer.id])
}
console.log(JSON.stringify(checks))
