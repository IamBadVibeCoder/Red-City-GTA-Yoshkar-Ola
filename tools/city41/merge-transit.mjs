// Merge independently checked geometry sets, retaining the ticket order of
// the previous release. Run vehicles-connections after every network change.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {maxRoadSpan} from '../../src/render/road-tiles.js'
const path=resolve(process.env.TRANSIT||'tools/city41/transit')
const read=file=>JSON.parse(readFileSync(file))
const write=(file,data)=>writeFileSync(file,JSON.stringify(data)+'\n')
const original=read('src/geo/termini.json')
const pads=new Map(),stops=new Map(),lines=[]
const order=['9','18К','20К','30К','21-С','14-С','127К','137-П','4-П','15К','19','136-П','319-П','110К','102-П','115К','142-П','313-П','5К']
const key=(x,z)=>x+','+z
for(const dir of ['.','west','local','ruem','ruem/regional','east','physical']){
  const file=resolve(path,dir,'aprons.json')
  if(!existsSync(file))continue
  const pack=read(file)
  assert.equal(pack.source,original.source)
  for(const pad of pack.pads||[])pads.set(key(pad.x,pad.z),pad)
  for(const row of pack.stops){
    const id=key(...row),prior=stops.get(id)
    if(prior)assert.deepEqual(row.slice(0,4),prior.slice(0,4))
    else stops.set(id,row)
  }
  if(dir==='physical')continue
  for(const line of read(resolve(path,dir,'lines.json'))){
    assert.ok(order.includes(line.ref),line.ref)
    lines.push(line)
  }
}
const physical=f=>read(resolve(path,'physical',f+'.json'))
const aliases=physical('aliases').map(({x,z,aliases})=>[x,z,...aliases])
const names=physical('titles').map(({x,z,name,route})=>[route,x,z,name])
const reroutes=['six','seven'].map(dir=>physical(dir+'/lines')[0])
const calls=physical('calls').filter(row=>![9,10].includes(row.route)).map(({route,platform})=>[route,...platform])
// The split points of overhead lines must match streamed roadChunks.
for(const line of lines)if(!line.direction){
  const source=line.path,out=[]
  for(let i=0;i<source.length;i+=2){
    const j=(i+2)%source.length,x=source[i],z=source[i+1]
    const dx=source[j]-x,dz=source[j+1]-z,len=Math.hypot(dx,dz)
    const n=len>maxRoadSpan?Math.ceil(len/128):1
    for(let k=0;k<n;k++)out.push(x+dx*k/n,z+dz*k/n)
  }
  line.path=out
}
const merges=physical('merge')
for(const [x,z,u,v,name] of merges){
  stops.delete(key(x,z))
  const marker=stops.get(key(u,v))
  if(marker)marker[4]=name
  for(const line of lines)for(const p of line.platforms){
    if((p[0]===x&&p[1]===z)||(p[0]===u&&p[1]===v))p[2]=name
  }
}
// The kerb indicators move to the boarding side. Keep the centreline
// stop and the original visit distances to preserve tickets and clocks.
for(const fix of physical('legacy-aprons').stops){
  const [ox,oz,x,z,name]=fix
  for(const a of aliases)if(a[0]===ox&&a[1]===oz){a[0]=x;a[1]=z}
  const prior=[...stops.values()].find(p=>p[2]===ox&&p[3]===oz)
  if(prior)prior.splice(2,3,x,z,name)
  else stops.set(key(ox,oz),fix)
}
const corrections=new Map([
  ['Поворот на Пекшиксола','Поворот на Пекшиксолу'],['Юго-западная','Юго-Западная'],['Детский Сад №28','Детский сад №28'],
  ['улица Л. Толстого','улица Льва Толстого'],['Семёновка (ул. Интернатская)','Семёновка (улица Интернатская)'],['д. Игнатьево','Игнатьево']
])
for(const line of [...lines,...reroutes])for(const p of line.platforms)p[2]=corrections.get(p[2])||p[2]
for(const p of stops.values())p[4]=corrections.get(p[4])||p[4]
write('src/life/reroutes41.json',reroutes)
write('src/life/calls41.json',{names,calls})
write('src/geo/stop-aliases41.json',aliases)
lines.sort((a,b)=>order.indexOf(a.ref)-order.indexOf(b.ref))
write('src/life/services41.json',lines)
write('src/geo/aprons41.json',{source:original.source,pads:[...pads.values()],stops:[...stops.values()]})
console.log({branches:lines.length,pads:pads.size,markers:stops.size})
