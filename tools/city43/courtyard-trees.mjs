// Make a compact patch against the deterministic forest tile. Keep all
// individually mapped trees. Run after surveying doors, paths and parking.
import {readFileSync,writeFileSync} from 'node:fs'
import {World} from '../../src/geo/index.js'
import {keepClear,forestTile,inside} from '../../src/geo/wood.js'
import {approachPath} from '../../src/geo/walk.js'
import {localCell,replaceable} from '../../src/geo/canopy43.js'
import {Fixtures} from '../../src/destruction.js'
import data from '../../public/data/world.json' with {type:'json'}
import {plantingSurveys} from '../../src/geo/canopy43.js'
import assert from 'node:assert/strict'
const w=new World(data),f=new Fixtures(w)
w.skipSurveyedCanopy=true
const {source,peaks,regions,dense=[]}=JSON.parse(readFileSync(process.argv[2]))
assert.equal(w.sourceSha256,source)
const groups=new Set(['apartments','residential','yes','house','dormitory'])
const roadBuffer=new w.layers.fixed.constructor()
const distance2=(x,z,a,b,c,d)=>{
  const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
  return (a+t*u-x)**2+(b+t*v-z)**2
}
for(const door of w.doors){
  const q=approachPath(w,door)
  if(!q)continue
  let a=door
  for(const b of q.path){
    roadBuffer.insert([a.x,a.z,b.x,b.z],a.x,a.z,b.x,b.z,2.1)
    a=b
  }
}
const nearWalk=(x,z)=>roadBuffer.at(x,z).some(p=>distance2(x,z,...p)<1.86**2)
const clear=plantingSurveys.flatMap(s=>s.clear??[]).map(([x,z,l,d,a])=>({x,z,l:l*.5,d:d*.5,c:Math.cos(a),s:Math.sin(a)}))
const cleared=(x,z)=>clear.some(q=>Math.abs((x-q.x)*q.c+(z-q.z)*q.s)<q.l&&Math.abs((z-q.z)*q.c-(x-q.x)*q.s)<q.d)
const manual=new w.layers.fixed.constructor()
for(const [,x,z,h] of plantingSurveys.flatMap(s=>s.tall))if(h>0)manual.insert({x,z},x,z,x,z,6)
const planted=(x,z,r)=>manual.at(x,z).some(p=>(x-p.x)**2+(z-p.z)**2<r*r)
const houses=new w.layers.fixed.constructor(),tiles={}
const tileId=(i,j)=>i*10000+j
for(const b of w.buildings){
  if(b.levels<2||!groups.has(b.type)||!(b.porches?.length||b.type==='apartments'))continue
  const p=b.p
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    houses.insert([p[i],p[i+1],p[j],p[j+1]],p[i],p[i+1],p[j],p[j+1],51)
  }
}
const close=(x,z,r)=>houses.at(x,z).some(l=>distance2(x,z,...l)<=r*r)
const result=(i,j)=>tiles[tileId(i,j)]??=[[],[]]
const fixed=new w.layers.fixed.constructor(),raw=[],stats={}
const save=(x,z,h,flag)=>fixed.insert({x,z,h,flag},x,z,x,z,8)
for(const [x,z] of regions){
  for(let i=x/128;i<x/128+6;i++)for(let j=z/128;j<z/128+6;j++){
    if(!houses.at(i*128+1,j*128+1).length)continue
    for(const p of forestTile(w,i,j).plants){
      const {x,z,site}=p
      if(!replaceable(p)){
        save(x,z,p.h,site)
        continue
      }
      const code=localCell(x,z)
      // Explicit photo gaps and younger plantings override the older CHM.
      // Keep street rows and natural stands outside the surveyed courtyards.
      if(cleared(x,z)||planted(x,z,4.7)||site!=='verge'&&close(x,z,40)){
        result(i,j)[0].push(code&255,code>>8)
        stats[site]=(stats[site]||0)+1
        raw.push([x,z,p.h])
      }else save(x,z,p.h,site)
    }
  }
}
function occupied(x,z,h,second){
  return fixed.at(x,z).some(q=>{
    const d=Math.min(7.5,Math.max(second?6.6:3.9,.252*(h+q.h)))
    return (q.x-x)**2+(q.z-z)**2<d*d
  })
}
const spots=(rows,second)=>rows.map(([a,b,v])=>({second,x:a+.5,z:b+.5,h:Math.min(18,v+1),i:Math.floor(a/128),j:Math.floor(b/128)}))
const grouped=spots(peaks,0).concat(spots(dense,1))
const order=(a,b)=>a.i-b.i||a.j-b.j||b.h-a.h||a.x-b.x||a.z-b.z
let passed=0
const proposed=[]
for(const p of grouped.sort(order)){
  const {x,z,h,i,j}=p
  if(!close(x,z,46)||cleared(x,z)||planted(x,z,4.9)||nearWalk(x,z))continue
  const {woods,restricted}=forestTile(w,i,j)
  if(woods.some(a=>a.type!=='grass'&&inside(a,x,z)))continue
  if(!keepClear(w,restricted,x,z,1.52)||w.riverBank?.(x,z)||w.steps(x,z))continue
  if(occupied(x,z,h))continue
  f.refresh(p)
  if(f.at(x,z,1.09))continue
  if(w.stops.some(q=>(q.x-x)**2+(q.z-z)**2<4.96**2))continue
  proposed.push(p)
  passed++
}
const used={}
for(const {x,z,h,i,j,second} of proposed.sort((a,b)=>a.second-b.second||b.h-a.h||order(a,b))){
  if(occupied(x,z,h,second))continue
  const n=tileId(i,j)
  if(used[n]>=34)continue
  const variant=Math.abs((Math.floor(x)*3917+Math.floor(z)*1123)%10)
  const kind=[0,1,2,2,1,0,1,2,2,0][variant]
  result(i,j)[1].push(Math.floor(x)-i*128,Math.floor(z)-j*128,(Math.round(h*2)<<2)+kind)
  used[n]=(used[n]||0)+1
  save(x,z,h,'canopy')
}
const encoded={}
for(const [k,v] of Object.entries(tiles)){
  encoded[k]=v.map(bytes=>Buffer.from(bytes).toString('base64'))
}
const output=JSON.stringify({source,tiles:encoded})+'\n'
console.log({tiles:Object.keys(tiles).length,removed:raw.length,stats,peaks:peaks.length,
  passed,dense:dense.length,used:Object.values(used).reduce((a,b)=>a+b,0),bytes:output.length})
if(process.argv.includes('--write'))writeFileSync(new URL('../../src/geo/canopy43.json',import.meta.url),output)
