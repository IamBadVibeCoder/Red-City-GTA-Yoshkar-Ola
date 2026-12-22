// Offline geometry probes. Mark the *actual* obstruction using the same game
// predicates as the renderer and movement, rather than a second GIS outline.
import {registerHooks} from 'node:module'
import {writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import data from '../../public/data/world.json' with {type:'json'}

// Expose read-only handles to private simulation helpers inside this process.
// Leave production exports and the files on disk intact. Requires Node 22.15+.
const probes=new Map([
  ['geo/index','touches,projection,separation'],
  ['life/traffic','laneAt,planTurn'],
  ['vehicles/handling','contact']
].map(([p,names])=>[new URL('../../src/'+p+'.js',import.meta.url).href,names]))
const hook=registerHooks({load(url,ctx,next){
  const mod=next(url,ctx)
  if(!probes.has(url))return mod
  let source=mod.source.toString()
  if(url.endsWith('/life/traffic.js')){
    // Let nextPoint itself decide when to plan the next curve. Selecting
    // the outgoing edge by hand in advance can skip nearly coincident OSM
    // nodes and let a follower turn down a different street.
    const name='function branch(life, segment, dir, freight=0) {'
    if(!source.includes(name))throw Error('Update the traffic probe to the current branch signature')
    source=source.replace(name,name+'\n  if(life.probeBranch)return life.probeBranch(segment,dir)')
  }
  return {...mod,source:source+'\nexport {'+probes.get(url)+'}\n'}
}})
const {World,touches,projection,separation,along,dist}=await import('../../src/geo/index.js')
const {trackWood}=await import('../../src/geo/wood.js')
const {Fixtures}=await import('../../src/destruction.js')
const {laneAt,planTurn,driveable}=await import('../../src/life/traffic.js')
const {contact}=await import('../../src/vehicles/handling.js')
hook.deregister()
export {along,dist,contact,laneAt,planTurn,driveable}
export const w=new World(data,{consume:true}),fixtures=new Fixtures(w)
const player={ground:0}
const game={player,fixtures,world:w,life:{cars:[]}}
let checkOpen
export async function walkers(){
  const {Run}=await import('../../src/run.js')
  checkOpen=Run.prototype.open
}
export const folder=resolve(process.env.ACCESS_OUT||'../red-city-qa/city41/access')
export function store(name,content){
  mkdirSync(folder,{recursive:true})
  writeFileSync(resolve(folder,name+'.json'),JSON.stringify(content,null,2)+'\n')
}
export const round=n=>+n.toFixed(3)
export const site=({x,z})=>({x:round(x),z:round(z)})
const cell=({x,z})=>Math.floor(x/128)*10000+Math.floor(z/128)
export const tiled=(a,b)=>cell(a)-cell(b)
let woodTile=NaN
export function stream(p){
  const key=cell(p)
  if(woodTile===key)return
  woodTile=key
  const centre={x:Math.floor(p.x/128)*128+64,z:Math.floor(p.z/128)*128+64}
  fixtures.refresh(centre)
  trackWood(w,centre)
}
export function cause(p,r=.33,vehicle=false,ground=0){
  const {x,z}=p
  if(w.trunks?.hit(x,z,r,ground))return {kind:'trunk'}
  if(vehicle&&w.steps(x,z))return {kind:'stairs'}
  for(const b of w.layers.buildings.at(x,z)){
    if(!b.wheel&&!b.beachTower&&(!b.openShelter||b.doors.length)&&touches(x,z,r,b))
      return {kind:'wall',building:b.id,name:b.addr||b.name}
  }
  for(const o of w.layers.fixed.at(x,z)){
    const gap=o.s?separation(x,z,o.s,projection(x,z,o.s)):(x-o.x)**2+(z-o.z)**2
    if(gap<(r+o.r)**2)return {kind:o.thinRail?'rail':o.s?'fence':'post',...site(o.s?o.s.a:o)}
  }
  if(w.wet(x,z,r))return {kind:'water'}
  if(w.structural(x,z,r,ground,vehicle))return {kind:'structure'}
  const prop=fixtures.at(x,z,vehicle?r:.28)
  if(prop)return {kind:prop.kind,object:prop.id,...site(prop)}
  const level=w.floor(x,z,ground)
  if(Math.abs(level-ground)>.44)return {kind:'rise',to:round(level)}
  return {kind:'terrain'}
}
export function open({x,z},ground=0){
  player.ground=ground
  return checkOpen.call(game,x,z)
}
export function headroom(p,ground=0,r=.28){
  return w.clearance(p.x,p.z,r,ground)-ground
}
export function location(p){
  let nearest=Infinity,label
  for(const b of w.layers.buildings.around(p.x,p.z,55)){
    if(!b.addr&&!b.name)continue
    const d=Math.hypot(Math.max(0,b.left-p.x,p.x-b.right),Math.max(0,b.top-p.z,p.z-b.bottom))
    if(d>=nearest)continue
    label=b.addr||b.name
    nearest=d
  }
  return label||w.location(p.x,p.z).street
}
export function counts(rows,read=r=>r.hit.kind){
  const n={}
  for(const row of rows){const key=read(row);n[key]=(n[key]||0)+1}
  return Object.fromEntries(Object.entries(n).sort((a,b)=>b[1]-a[1]))
}
