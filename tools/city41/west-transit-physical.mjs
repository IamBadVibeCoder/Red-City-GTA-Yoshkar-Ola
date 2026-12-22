// Merge ITS platforms into a QA proposal only. The game keeps its own curated
// boarding positions, route numbers and timetable in separate files.
// Run from red-city with Node >=22 after downloading the public ITS schemes.
import {mkdirSync,readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs'
import {World,along,dist,inside} from '../../src/geo/index.js'
import {trackWood} from '../../src/geo/wood.js'
import {Fixtures,clearArrival} from '../../src/destruction.js'
import {publicLines as activeLines,readRoute,wireAnchor} from '../../src/life/transit.js'
import {nearPlatform,linesAt} from '../../src/life/departures.js'
import {driveable,trafficOffset} from '../../src/life/traffic.js'
import world from '../../public/data/world.json' with {type:'json'}
import termini from '../../src/geo/termini.json' with {type:'json'}
const out=new URL('../../../red-city-qa/city41/transit/physical/',import.meta.url)
const official=new URL('../../cadastre/transport/official/',out)
const files=readdirSync(official).filter(s=>s.endsWith('.json')).sort()
const read=u=>JSON.parse(readFileSync(u))
const save=(name,data)=>writeFileSync(new URL(name+'.json',out),JSON.stringify(data,null,2)+'\n')
mkdirSync(out,{recursive:true})
const q=n=>+n.toFixed(1),pos=p=>[q(p.x),q(p.z)],marker=p=>[...pos(p),p.name]
const key=p=>pos(p).join(',')
const clamp=(t,lo,hi)=>Math.max(lo,Math.min(hi,t))
const publicLines=process.argv.includes('--before')?read(new URL('before.json',out)).map(readRoute):activeLines
const compare=(a,b)=>a.localeCompare(b,'ru',{numeric:true})
const names=list=>[...new Set(list)].sort(compare)
const unit=deg=>({u:Math.sin(deg*Math.PI/180),v:-Math.cos(deg*Math.PI/180)})
const anonymous=p=>!p.name||/^остановка$/i.test(p.name)
const readable=n=>n.replace(/^ул\.\s*/i,'улица ').replace(/^д\.\s+/i,'деревня ').replace(/^мкр\.\s+/i,'микрорайон ').replace(/"([^"]+)"/g,'«$1»').replace(/№(\d)/g,'№ $1').replace(/\s+/g,' ').trim()
const simplify=n=>n.toLowerCase().replace(/ё/g,'е').replace(/(улица|бульвар|проспект|микрорайон|площадь|остановка|ул\.|мкр\.|бул\.|пр-т|пл\.)/g,'').replace(/[^а-я0-9]/g,'')
const similar=(a,b)=>{a=simplify(a);b=simplify(b);return a&&b&&(a===b||Math.min(a.length,b.length)>=5&&(a.includes(b)||b.includes(a)))}
const [lat,lon]=world.origin,[ky,kx]=world.metresPerDegree
const refs=new Map(),mainCalls=new Map()
const service=n=>n.toUpperCase().replace(/^(ТБ|А|М)-/,'').replace(/[- ]/g,'')
for(const path of files){
  const r=read(new URL(path,official))
  for(const d of r.subroutes)for(const s of d.stations){
    const x=q((s.lng-lon)*kx),z=q((lat-s.lat)*ky),name=readable(s.name)
    if(!refs.has(s.id))refs.set(s.id,{id:s.id,x,z,name,direction:s.direction,routes:[],directions:[]})
    const t=refs.get(s.id)
    if(d.isMain){
      const ref=service(r.shortName)
      if(!mainCalls.has(ref))mainCalls.set(ref,new Set())
      mainCalls.get(ref).add(s.id)
    }
    if(t.name!==name||t.x!==x||t.z!==z)throw Error('Different coordinates for ITS platform '+s.id)
    t.routes.push(r.shortName)
    if(!t.directions.includes(s.direction))t.directions.push(s.direction)
  }
}
const initial=world.stops.slice()
const sets=['','west/','local/','ruem/','east/','ruem/regional/'].map(s=>new URL('../'+s+'aprons.json',out)).filter(existsSync).map(read)
for(const set of [termini,...sets]){
  if(set.source!==world.sourceSha256)throw Error('OSM digest differs')
  for(const [a,b,x,z,name] of set.stops){
    const i=initial.findIndex(s=>s.x===a&&s.z===b)
    initial[i<0?initial.length:i]={x,z,name}
  }
}
const w=new World(world,{consume:true})
const actual=w.stops.map(key)
const unmatchedInWorld=initial.filter(s=>!actual.includes(key(s))).map(marker)
const extrasInWorld=w.stops.filter(s=>!initial.some(t=>key(s)===key(t))).map(marker)
function replaceStops(list){
  w.stops=list.slice()
  w.layers.stops=new w.layers.stops.constructor()
  for(const s of list)w.layers.stops.insert(s,s.x,s.z)
}
replaceStops(initial)
const stations=[...refs.values()].filter(s=>inside(s.x,s.z,w.bounds)).sort((a,b)=>a.id-b.id)
for(const t of stations)t.routes=names(t.routes)
function project(p,s){
  const t=clamp((p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz,0,s.len)
  const pt=along(s,t)
  const offset=(p.z-pt.z)*s.dx-(p.x-pt.x)*s.dz
  return {s,t,pt,d:dist(p,pt),offset}
}
function roads(p,limit=28){
  const dir=unit(p.direction),list=[]
  for(const s of w.near(p.x,p.z,limit,'segments')){
    if(!driveable(s))continue
    const a=project(p,s)
    if(a.d>limit)continue
    const dot=s.dx*dir.u+s.dz*dir.v,sign=dot<0&&!s.r.oneway?-1:1
    const side=sign*a.offset,alignment=dot*sign
    const lateral=side-s.r.width*.5-1.3
    const score=Math.hypot(lateral,Math.sqrt(Math.max(0,a.d*a.d-side*side)))+17*(1-alignment)+(s.r.type==='service'?1.5:0)
    list.push({...a,sign,side,alignment,score})
  }
  return list.sort((a,b)=>a.score-b.score)
}
const describe=a=>a&&({s:a.s.id,road:a.s.r.name||a.s.r.type,width:a.s.r.width,t:q(a.t),d:q(a.d),side:q(a.side),alignment:q(a.alignment),score:q(a.score)})
const selected=new Map()
const matches=new Map()
const unpaired=[]
function candidate(p,m){
  const d=dist(p,m),dir=unit(p.direction)
  const entries=linesAt(publicLines,m)
  const routes=names(entries.map(e=>e.number))
  const namesHere=names(entries.map(e=>e.stop.name))
  const namesMatch=[m.name,...namesHere].some(n=>similar(n,p.name))
  const headings=entries.map(e=>dir.u*e.axis.u+dir.v*e.axis.v)
  const r=roads({...m,direction:p.direction},18)[0]
  const angle=headings.length?Math.max(...headings):r?.alignment
  const side=r?.side
  const same=angle>.60&&(headings.length||side>=.4)
  const score=d+(same?0:angle<-.22?55:side<-.4?35:13)-(namesMatch?7:0)
  return {marker:marker(m),d:q(d),namesMatch,angle:q(angle??-1),side:q(side??0),same:!!same,routes,namesHere,score:q(score)}
}
const decisionsFile=new URL('west-transit-decisions.json',import.meta.url)
const decisions=existsSync(decisionsFile)?read(decisionsFile):{}
const status=[]
for(const p of stations){
  const nearby=initial.filter(m=>dist(m,p)<=220).map(m=>candidate(p,m)).sort((a,b)=>a.score-b.score)
  const choices=roads(p)
  const c=nearby[0]
  const choice=decisions[p.id]
  let reason='review',match
  if(Array.isArray(choice)){
    match=nearby.find(a=>a.marker[0]===choice[0]&&a.marker[1]===choice[1])
    if(!match)throw Error('No marker for reviewed ITS platform '+p.id+' '+choice)
    reason='reviewed'
  }else if(choice)reason=choice
  else if(/отстой/i.test(p.name))reason='technical'
  else if(c&&(c.d<=5||c.same&&c.d<=(c.namesMatch?45:24)||c.d<=10&&c.namesMatch&&c.angle>=-.2)){
    match=c;reason=c.namesMatch?'named':c.d<=5?'close':'side'
  }else if(!c||Math.min(...nearby.map(a=>a.d))>100)reason='missing'
  if(match){
    const k=match.marker.slice(0,2).join(',')
    if(!selected.has(k))selected.set(k,[])
    selected.get(k).push(p)
    matches.set(p.id,match)
  }else unpaired.push(p)
  status.push({...p,reason,match,road:describe(choices[0]),nearby:nearby.slice(0,4)})
}
const extras=initial.filter(s=>!selected.has(key(s))).map(s=>({marker:marker(s),served:names(linesAt(publicLines,s).map(e=>e.number)),nearby:stations.filter(t=>dist(s,t)<=245).sort((a,b)=>dist(a,s)-dist(b,s)).slice(0,3).map(t=>[t.id,t.name,q(dist(s,t))])}))
const collisions=Array.from(selected.entries()).filter(([,v])=>v.length>1).map(([k,v])=>({marker:k,ids:v.map(t=>t.id),names:v.map(t=>t.name)}))
const stats={digest:w.sourceSha256,schemes:files.length,unique:refs.size,inside:stations.length,markers:initial.length,anonymous:initial.filter(anonymous).length,unmatchedInWorld,extrasInWorld,matched:matches.size,extras:extras.length,collisions:collisions.length,byReason:Object.fromEntries(names(status.map(t=>t.reason)).map(r=>[r,status.filter(t=>t.reason===r).length]))}
save('stations',status)
save('extras',extras)
save('duplicates',collisions)
save('report',stats)
console.log(stats)

// A mapped check-in is distinct from the physical sign: one stop can stand
// for multiple lines. Never replace a measured layover or reverse the loop.
const aliases=[],renames=[],additions=[],skipped=[],newStops=[],proposed=new Map(),titles=[]
// Two adjacent pairs 670 m apart carried the same label in the OSM
// relations. ITS 678/679 and the posted М8 timetable identify Чернякова.
const verified={678:'улица Чернякова',679:'улица Чернякова'}
for(const m of initial){
  const ts=selected.get(key(m))||[]
  const serviceTitles=names(linesAt(publicLines,m).map(e=>e.stop.name).filter(n=>n&&!/^остановка$/i.test(n)))
  if(!ts.length&&!serviceTitles.length)continue
  const sources=names([...ts.map(t=>t.name),...serviceTitles,...(anonymous(m)?[]:[m.name])])
  const name=verified[ts[0]?.id]||(anonymous(m)?serviceTitles[0]||sources[0]:m.name)
  if(!name)continue
  const alt=sources.filter(n=>n.toLowerCase()!==name.toLowerCase())
  if(alt.length||anonymous(m))aliases.push({x:m.x,z:m.z,name,aliases:alt,station:ts[0]?.id??null})
  if(m.name!==name){
    renames.push([m.x,m.z,m.x,m.z,name])
    if(!anonymous(m))for(const [route,line] of publicLines.entries()){
      for(const [stop,old] of line.stops.entries())if(old.x===m.x&&old.z===m.z&&old.name!==name)
        titles.push({route,ref:line.ref,stop,x:m.x,z:m.z,old:old.name,name,station:ts[0].id})
    }
  }
  for(const t of ts)proposed.set(t.id,{x:m.x,z:m.z,name})
}
const revised=initial.map(m=>{
  const rename=renames.find(r=>r[0]===m.x&&r[1]===m.z)
  return rename?{...m,name:rename[4]}:m
})
function margin(p){
  let nearest=Infinity
  for(const s of w.near(p.x,p.z,20,'segments')){
    if(!s.r.drive)continue
    nearest=Math.min(nearest,project(p,s).d-s.r.width*.5)
  }
  return nearest
}
function stand(p,f){
  const player={...p,ground:w.floor(p.x,p.z,0)}
  const open=(x,z)=>!w.blocked(x,z,.35,player.ground)&&!f.at(x,z,.32)&&w.clearance(x,z,.35)>1.9
  clearArrival({player,world:w,fixtures:f,open},true)
  const d=dist(p,player),edge=margin(player),hit=f.at(player.x,player.z,.42)
  let steps=0
  next:for(let i=0;i<16;i++){
    const u=Math.cos(Math.PI*i/8),v=Math.sin(Math.PI*i/8)
    for(let j=.24;j<=1.21;j+=.24){
      const x=player.x+u*j,z=player.z+v*j
      if(!open(x,z)||margin({x,z})<.12)continue next
    }
    steps++
  }
  const ok=!hit&&open(player.x,player.z)&&edge>.49&&d<4&&steps>1
  return {player:pos(player),d:q(d),edge:q(edge),steps,hit:hit?.id,ok}
}
function existingTrips(p,r=35){
  const sections=[]
  for(const [route,line] of publicLines.entries()){
    for(const a of line.parts){
      if(a.right+r<p.x||a.left-r>p.x||a.top-r>p.z||a.bottom+r<p.z)continue
      for(const s of a.sections){
        const dx=p.x-s.x,dz=p.z-s.z
        const t=clamp(dx*s.u+dz*s.v,0,s.len),d=Math.hypot(dx-s.u*t,dz-s.v*t)
        if(d>r)continue
        const side=dz*s.u-dx*s.v
        sections.push({line,route,s,t,d,side,at:s.start+t})
      }
    }
  }
  return sections
}
function occupiedByTraffic(extra,p,trips){
  // Include all existing lines on either carriageway and the swept overhang
  // on curves. The large 12 m body is deliberately used even for a shuttle.
  for(const {line,s,t} of trips){
    const from=Math.max(t-21,0),to=Math.min(t+21,s.len)
    for(let a=from;a<to+.2;a+=.25){
      const b=wireAnchor(w,line,s.start+a)
      for(const k of [-5.32,-2.66,0,2.66,5.32]){
        const fixture=extra.at(b.x+Math.sin(b.yaw)*k,b.z-Math.cos(b.yaw)*k,1.3)
        if(fixture)return line.ref+' '+fixture.id
      }
    }
  }
  for(const item of extra.objects.values()){
    for(const s of w.near(item.x,item.z,18,'segments')){
      if(!driveable(s))continue
      const a=project(item,s)
      for(const sign of s.r.oneway?[1]:[1,-1]){
        const b=along(s,a.t,trafficOffset(s)*sign)
        if(extra.at(b.x,b.z,1.31))return 'car '+s.id
      }
    }
  }
}
function vanZone(g,f,p){
  const {s,sign,t}=g
  const lane=clamp(s.r.width*.5-1.77,s.r.oneway?0:1.17,4.86)
  const centre=along(s,t,lane*sign)
  const clearance=sign*((p.z-centre.z)*s.dx-(p.x-centre.x)*s.dz)
  if(clearance<2.22||dist(centre,p)>11)return null
  for(let u=-7;u<=7;u+=.25){
    const pt=along(s,t+u,lane*sign)
    if(f.at(pt.x,pt.z,1.16)||w.blocked(pt.x,pt.z,1.16,0,true)||w.clearance(pt.x,pt.z,1.16)<3.02)return null
  }
  return {centre:pos(centre),lane:q(lane),clearance:q(clearance),road:s.id,sign}
}
const specialNames={737:'улица Льва Толстого',738:'улица Льва Толстого',882:'Туруново-1',885:'Туруново-2',1566:'Орешкино',1849:'Новый (Зелёная улица)',2133:'Сады «Вишенка»'}
function candidates(p){
  const list=new Map()
  for(const a of roads(p,24).slice(0,7)){
    if(a.alignment<.68||a.s.r.bridge||a.s.r.passage)continue
    const radius=a.s.r.width*.5
    const offsets=[clamp(a.side,radius+1.25,radius+3),radius+1.65,radius+2.35,radius+3.45,radius+4.35]
    for(const shift of [0,-1.7,1.7,-3.3,3.3,-4.8,4.8,-6.5,6.5,-8.5,8.5,-11,11,-14,14,-17,17]){
      const t=a.t+shift
      if(t<0||t>a.s.len)continue
      for(const offset of offsets){
        const pt=along(a.s,t,a.sign*offset)
        const m={x:q(pt.x),z:q(pt.z),name:specialNames[p.id]||p.name.replace('(ул. ','(улица ')}
        const d=dist(m,p),score=d+.45*Math.abs(offset-radius-1.8)+a.score*.16
        if(d>21)continue
        const k=key(m)
        if(!list.has(k)||list.get(k).score>score)list.set(k,{m,g:{...a,t},d,score})
      }
    }
  }
  return [...list.values()].sort((a,b)=>a.score-b.score)
}
replaceStops(revised)
for(const p of unpaired){
  const statusRow=status.find(t=>t.id===p.id)
  if(statusRow.reason==='technical')continue
  const points=candidates(p),trips=existingTrips(p,43),failed={}
  const fail=reason=>{failed[reason]=(failed[reason]||0)+1}
  const before=new Fixtures(w)
  before.refresh(p)
  trackWood(w,p)
  for(const {m,g,d} of points){
    if(revised.some(s=>dist(s,m)<9)){fail('neighbour');continue}
    const edge=margin(m)
    if(edge<.96||w.onTurnPad(m.x,m.z,.55)){fail('road');continue}
    if(w.blocked(m.x,m.z,.64)||w.clearance(m.x,m.z,.64)<2.95||w.rail(m.x,m.z,.6)||w.submerged(m.x,m.z)){fail('solid');continue}
    if(before.at(m.x,m.z,.74)){fail('fixture');continue}
    replaceStops([...revised,m])
    const f=new Fixtures(w)
    f.refresh(p)
    const extra=new Fixtures(w)
    for(const [k,v] of f.objects)if(!before.objects.has(k))extra.objects.set(k,v)
    const sign=[...extra.objects.values()].find(o=>o.kind==='stop')
    if(!sign||dist(sign,m)>.2){fail('sign');continue}
    if([...extra.objects.values()].some(o=>before.at(o.x,o.z,.5))){fail('overlap');continue}
    const landing=stand(m,f)
    if(!landing.ok){fail('step');continue}
    const van=vanZone(g,f,m)
    if(!van){fail('van');continue}
    const blocked=occupiedByTraffic(extra,m,trips)
    if(blocked){fail(blocked);continue}
    additions.push([...pos(m),...marker(m)])
    proposed.set(p.id,m)
    revised.push(m)
    newStops.push({station:p.id,from:pos(p),marker:marker(m),moved:q(d),edge:q(edge),van,landing,objects:[...extra.objects.keys()]})
    break
  }
  replaceStops(revised)
  if(!proposed.has(p.id))skipped.push({station:p.id,marker:marker(p),road:statusRow.road,failed})
}
const physical={source:w.sourceSha256,pads:[],stops:[...additions,...renames]}
save('aprons',physical)
save('added',newStops)
save('skipped',skipped)
save('titles',titles)
Object.assign(stats,{renamed:renames.length,aliases:aliases.length,added:additions.length,skipped:skipped.length,total:revised.length})
save('report',stats)
console.log({renamed:renames.length,aliases:aliases.length,added:additions.length,skipped:skipped.length,total:revised.length})

// A pair of adjacent ITS assignments often belongs to an island with two
// dedicated boarding positions. Only coalesce confirmed same-side duplicates
// and simulate every passenger interaction before accepting a shared marker.
const mergePairs=[
  [1596,847.1,1595.9,851],
  [3409.8,-283.1,3409.5,-283.5],
  [8195.7,-5409.6,8196.3,-5409.3],
  [9175.7,-6384.9,9178.8,-6382.1],
  [-2274.8,1259,-2274.5,1259.3],
  [5870.9,-3194.3,5870.2,-3195.5],
  [5954,-3259.8,5953.8,-3260.1],
]
const merge=[],mergeCheck=[]
function get(list,x,z){return list.find(m=>m.x===x&&m.z===z)}
function checkStation(s,lines,marker=s){
  const f=new Fixtures(w)
  f.refresh(marker)
  trackWood(w,marker)
  const landing=stand(marker,f)
  const life={world:w}
  const [x,z]=landing.player
  const destination=nearPlatform(life,{x,z},lines)
  const served=!!destination&&linesAt(lines,destination).some(e=>e.stop===s)
  return {landing,served,nearby:destination&&pos(destination)}
}
for(const [a,b,x,z] of mergePairs){
  const old=get(revised,a,b),keep=get(revised,x,z)
  if(!old||!keep)continue
  const next=revised.filter(m=>m!==old)
  replaceStops(next)
  const participants=publicLines.flatMap((l,route)=>l.stops.filter(s=>dist(s,old)<.15||dist(s,keep)<.15).map(s=>({l,route,s})))
  const checks=participants.map(({l,route,s})=>{
    const verified=checkStation(s,publicLines,keep)
    const raw=checkStation(s,publicLines)
    return {route,ref:l.ref,stop:marker(s),...verified,raw}
  })
  const ok=checks.length&&checks.every(t=>t.served&&t.landing.ok&&t.raw.served&&t.raw.landing.ok)
  mergeCheck.push({from:marker(old),to:marker(keep),checks,ok})
  if(ok){
    merge.push([a,b,...marker(keep)])
    revised.splice(revised.indexOf(old),1)
    for(const [id,m] of proposed)if(m.x===a&&m.z===b)proposed.set(id,keep)
  }
  replaceStops(revised)
}
save('merge',merge)
save('merge-check',mergeCheck)
for(const [a,b,x,z,name] of merge){
  const old=get(aliases,a,b),keep=get(aliases,x,z)
  const synonyms=names([...(old?.aliases||[]),...(keep?.aliases||[]),old?.name,get(initial,a,b)?.name].filter(n=>n&&n.toLowerCase()!==name.toLowerCase()))
  if(old)aliases.splice(aliases.indexOf(old),1)
  if(keep)keep.aliases=synonyms
  else if(old||synonyms.length)aliases.push({x,z,name,aliases:synonyms,station:old?.station||selected.get(key({x,z}))?.[0]?.id})
}
save('aliases',aliases)
function around(line,t){return ((t%line.length)+line.length)%line.length}
function gap(line,u,v){
  const d=Math.abs(around(line,u)-around(line,v))
  return Math.min(d,line.length-d)
}
const candidatesByLine=[],rejectedCalls=[]
for(const t of stations){
  const m=proposed.get(t.id)
  if(!m)continue
  const heading=unit(t.direction)
  const trips=existingTrips(m,18)
  for(const [route,line] of publicLines.entries()){
    if(!mainCalls.get(service(line.ref))?.has(t.id))continue
    if(line.stops.some(s=>dist(s,m)<6.5||dist(s,m)<115&&similar(s.name,m.name)))continue
    const available=trips.filter(k=>k.route===route)
    if(!available.length)continue
    const appropriate=available.filter(k=>k.side>=1.9&&k.side<14&&k.s.u*heading.u+k.s.v*heading.v>.66)
    appropriate.sort((a,b)=>a.d-b.d)
    if(!appropriate.length)continue
    const site=appropriate[0]
    const after=line.stops.findLastIndex(s=>s.at<site.at)
    const i=after<0?line.stops.length-1:after
    const before=line.stops[i],next=line.stops[(i+1)%line.stops.length]
    const prevGap=gap(line,site.at,before.at),nextGap=gap(line,site.at,next.at)
    const row={route,ref:line.ref,after:i,at:+site.at.toFixed(3),station:t.id,platform:[...marker(m),+site.at.toFixed(3)]}
    const detail={...row,its:t.name,before:before.name,prevGap:q(prevGap),next:next.name,nextGap:q(nextGap),side:q(site.side),d:q(site.d)}
    if(Math.min(prevGap,nextGap)<90||site.d>14)rejectedCalls.push(detail)
    else candidatesByLine.push(detail)
  }
}
save('potential',candidatesByLine)
save('excluded',rejectedCalls)
console.log({merge:merge.length,candidates:candidatesByLine.length,excluded:rejectedCalls.length})
const calls=[],callsCheck=[],deferred=[]
const accepted=candidatesByLine.filter(p=>{
  const reason=p.ref==='7-П'?'route replacement':p.station===2098?'boarding bay by destination':p.station===1541?'same current stop 184 m later':null
  if(reason)deferred.push({...p,reason})
  return !reason
})
for(const [route,line] of publicLines.entries()){
  const items=accepted.filter(p=>p.route===route)
  if(!items.length)continue
  const platforms=line.stops.map(s=>[...marker(s),s.at]).concat(items.map(t=>t.platform))
  const rebuilt=readRoute({ref:line.ref,direction:line.direction,path:line.sections.flatMap(p=>[p.x,p.z]),platforms})
  const lines=publicLines.slice()
  lines[route]=rebuilt
  for(const item of items){
    const {ref,after,at,station,platform}=item
    const s=rebuilt.stops.find(s=>Math.abs(s.at-at)<.02&&s.x===platform[0]&&s.z===platform[1])
    if(!s){deferred.push({...item,reason:'displaced'});continue}
    const check=checkStation(s,lines)
    const car=wireAnchor(w,rebuilt,s.at),d=dist(car,s),side=(s.x-car.x)*Math.cos(car.yaw)+(s.z-car.z)*Math.sin(car.yaw)
    const f=new Fixtures(w),runs=[]
    f.refresh(s)
    for(let i=-240;i<=240;i++){
      const p=wireAnchor(w,rebuilt,s.at+i*.125)
      for(const k of [-5.32,-3.823,-2.66,-1.9115,0,1.9115,2.66,3.823,5.32]){
        const x=p.x+Math.sin(p.yaw)*k,z=p.z-Math.cos(p.yaw)*k
        const obstacle=f.at(x,z,1.3)?.id||(w.blocked(x,z,1.3,0,true)?'wall':w.clearance(x,z,1.3)<3.02?'ceiling':null)
        if(obstacle){if(!runs.includes(obstacle))runs.push(obstacle);break}
      }
    }
    const ok=check.landing.ok&&check.served&&side>2.04&&d<14&&!runs.length&&rebuilt.stops.length===platforms.length
    callsCheck.push({...item,check,d:q(d),side:q(side),runs,ok})
    if(ok)calls.push({route,ref,after,at,station,platform})
    else deferred.push({...item,reason:'collision or passenger interaction'})
  }
}
save('calls',calls)
save('calls-check',callsCheck)
save('deferred',deferred)
const pairs=[]
for(const [i,p] of initial.entries())for(const t of initial.slice(i+1)){
  if(dist(t,p)>16)continue
  const removed=merge.some(([x,z])=>x===t.x&&z===t.z||x===p.x&&z===p.z)
  const ids=[p,t].map(m=>selected.get(key(m))?.map(s=>s.id)||[])
  const note=removed?'merge':p.name.toLowerCase().includes('автовокзал')?'different bays':ids.every(a=>a.length)?'separate ITS places':'check OSM'
  pairs.push({from:marker(p),to:marker(t),distance:q(dist(p,t)),ids,note})
}
save('duplicates',pairs)
Object.assign(stats,{titles:titles.length,aliases:aliases.length,merge:merge.length,afterMerge:revised.length,calls:calls.length,deferred:deferred.length})
save('report',stats)
console.log({titles:titles.length,aliases:aliases.length,merge:merge.length,afterMerge:revised.length,calls:calls.length,deferred:deferred.length})
