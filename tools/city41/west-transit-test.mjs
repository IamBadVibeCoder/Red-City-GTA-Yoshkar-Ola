// Test the staged OSM loops without changing active route tables.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {World,dist} from '../../src/geo/index.js'
import {trackWood} from '../../src/geo/wood.js'
import {Fixtures,clearArrival} from '../../src/destruction.js'
import {moveLift} from '../../src/lift.js'
import {publicLines,readRoute,shortBody,wireAnchor} from '../../src/life/transit.js'
import {transitLength,transitWidth,busModel} from '../../src/life/transit-doors.js'
import {nearPlatform,linesAt} from '../../src/life/departures.js'
import world from '../../public/data/world.json' with {type:'json'}
const all=process.argv.includes('--all'),active=all||process.argv.includes('--world')
const branch=process.argv.find(s=>s.startsWith('--branch='))?.split('=')[1]
const folder=new URL('../../../red-city-qa/city41/transit/'+(branch?'physical/'+branch:active?'physical':process.argv.includes('--local')?'local':'west')+'/',import.meta.url)
mkdirSync(folder,{recursive:true})
const load=f=>JSON.parse(readFileSync(new URL(f+'.json',folder)))
const raw=active?JSON.parse(readFileSync(new URL('../../src/life/services41.json',import.meta.url))):load('lines')
const extra=active&&!process.argv.includes('--proposed')?{stops:[],pads:[]}:load('aprons')
if(branch)extra.stops.push(...load('../aprons').stops)
const lines=all?publicLines:raw.map(readRoute),w=new World(world,{consume:true})
const option=(key,def)=>process.argv.find(s=>s.startsWith('--'+key+'='))?.split('=')[1]||def
const step=+option('step',1),long=process.argv.includes('--long'),only=option('line',null)
const actual=process.argv.includes('--actual')
const round=n=>+n.toFixed(3)
const site=p=>({x:round(p.x),z:round(p.z)})
for(const pad of extra.pads){
  const xs=pad.p.filter((v,i)=>!(i%2)),zs=pad.p.filter((v,i)=>i%2)
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs)
  w.layers.turnPads.insert({...pad,left,right,top,bottom},left,top,right,bottom,5)
}
const f=new Fixtures(w)
let last
function refresh(p){
  if(last&&dist(last,p)<85)return
  f.refresh(p);trackWood(w,p);last=p
}
const markers=[]
for(const [,,x,z,name] of extra.stops){
  if(w.stops.some(s=>s.x===x&&s.z===z))continue
  const p={x,z,name}
  w.stops.push(p);w.layers.stops.insert(p,x,z)
  markers.push([x,z,name])
}
const reports=[]
for(const [i,l] of lines.entries()){
  if(only&&l.ref!==only)continue
  const car={variant:4,transit:true,hp:100,bus:l.bus,shortBus:actual?shortBody({},l):!long,routeNumber:l.ref,speed:5}
  const [half,r]=actual?[transitLength(car)*.5-1.06,transitWidth(car)*.5-.085]:long?[5.32,1.3]:[3.823,1.282]
  const stops=[],missing=[],failed=[],risks=[],turns=[],runs=[]
  const edge=[-half,-half/2,0,half/2,half]
  if(!all)for(const [x,z,name] of raw[i].platforms)if(!l.stops.some(s=>s.x===x&&s.z===z))missing.push([x,z,name])
  for(const stop of l.stops){
    refresh(stop)
    const p=wireAnchor(w,l,stop.at),dx=stop.x-p.x,dz=stop.z-p.z,side=dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw)
    const marker=nearPlatform({world:w},stop,[l])
    const served=!!marker&&linesAt([l],marker).some(t=>t.stop===stop)
    const player={x:stop.x,z:stop.z,ground:0}
    const open=(x,z)=>!w.blocked(x,z,.33)&&!f.at(x,z,.28)
    clearArrival({player,world:w,fixtures:f,open},true)
    const arrival=nearPlatform({world:w},player,[l])
    const landing=open(player.x,player.z)&&!!arrival&&linesAt([l],arrival).some(o=>o.stop===stop)
    const prop=f.at(player.x,player.z,.28)
    const blocked=w.blocked(stop.x,stop.z,.33)
    const d=dist(stop,p)
    const row={...site(stop),name:stop.name,at:round(stop.at),side:round(side),d:round(d),blocked,object:prop?.kind,served,
      landing,player:site(player),marker:marker&&[marker.x,marker.z,marker.name],bus:[round(p.x),round(p.z),round(p.yaw)]}
    stops.push(row)
    if(side<=2.04||d>=14||blocked||!served)failed.push(row)
    if(prop||!landing)risks.push(row)
  }
  let prev=wireAnchor(w,l,l.length-step),maxTurn=0
  const life={world:w,cars:[car],time:0}
  for(let at=0;at<l.length;at+=step){
    const p=wireAnchor(w,l,at)
    refresh(p)
    if(f.lifts.length){
      Object.assign(car,p)
      life.time=at/car.speed
      for(const lift of f.lifts)moveLift(lift,step/car.speed,life)
    }
    const rate=Math.abs(Math.atan2(Math.sin(p.yaw-prev.yaw),Math.cos(p.yaw-prev.yaw)))/step
    maxTurn=Math.max(maxTurn,rate)
    if(rate>.26)turns.push({at:round(at),...site(p),yaw:round(p.yaw),rate:round(rate)})
    prev=p
    for(const t of edge){
      const x=p.x+t*Math.sin(p.yaw),z=p.z-t*Math.cos(p.yaw)
      const fixture=f.at(x,z,r)
      const kind=fixture?.kind||(w.blocked(x,z,r,0,true)?'wall':w.clearance(x,z,r)<3.02?'ceiling':null)
      if(!kind)continue
      const last=runs.at(-1)
      if(last&&last.end+step*1.1>at&&last.kind===kind)last.end=round(at)
      else runs.push({kind,start:round(at),end:round(at),...site(p),yaw:round(p.yaw),t,object:fixture?.id})
      break
    }
  }
  const summary={ref:l.ref,model:actual?busModel(car):'probe',half,r,metres:round(l.length),calls:stops.length,missing:missing.length,blocked:failed.length,
    fixture:risks.length,contacts:runs.length,sharp:turns.length,max:round(maxTurn)}
  reports.push({summary,stops,missing,failed,risks,runs,turns})
  console.log(summary)
  if(process.argv.includes('--show')){
    for(const row of [...missing,...failed,...risks])console.log('stop',row)
    for(const q of runs.slice(0,20))console.log('hit',q.start,q.end,q.x,q.z,q.yaw,q.kind,q.object)
    for(const q of turns.sort((a,b)=>b.rate-a.rate).slice(0,8))console.log('turn',q.at,q.x,q.z,q.rate)
  }
}
const target=option('save',long?'check-long':'check')
writeFileSync(new URL(target+'.json',folder),JSON.stringify({step,long,markers,reports},null,2)+'\n')
if(process.argv.includes('--strict')&&reports.some(({summary:m})=>m.missing||m.blocked||m.fixture||m.contacts||m.sharp))process.exitCode=1
