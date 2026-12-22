// Measures building CPU time and THREE.BufferGeometry conversion only.
// The first two passes warm up V8 and cache entrance paths. No GPU or I/O.
import fs from 'node:fs'
const root=process.cwd()
const {World}=await import(root+'/src/geo/index.js')
const {District,building}=await import(root+'/src/render/buildings.js')
const w=new World(JSON.parse(fs.readFileSync('public/data/world.json')))
let bins=new Map()
for(const b of w.buildings) {
 if(b.boulevard||b.civic)continue
 const key=Math.floor(b.x/128)+','+Math.floor(b.z/128)
 if(!bins.has(key))bins.set(key,{key,buildings:[],weight:0})
 const bin=bins.get(key)
 bin.buildings.push(b)
 bin.weight+=Math.ceil((b.right-b.left+b.bottom-b.top)*b.levels/2)+b.doors.length*33
}
const runs=[...bins.values()].sort((a,b)=>b.weight-a.weight).slice(0,30)
runs.push(...[...bins.values()].sort((a,b)=>b.buildings.length-a.buildings.length).slice(0,16))
for(const [pass,detail] of [false,true,false,true].entries()){
 const data=[]
 for(const {key,buildings:bb} of runs){
 const start=performance.now(),g=new District(w)
 for(const b of bb)building(g,b,detail)
 const ready=performance.now()
 let count=0
 for(const [name,b] of g.batches) {
  count+=b.idx.length/3
  const geo=b.geometry(); geo.dispose()
 }
 const end=performance.now()
 data.push({key,n:bb.length,count,build:+(ready-start).toFixed(2),convert:+(end-ready).toFixed(2),ms:+(end-start).toFixed(2)})
 }
 const d=data.sort((a,b)=>b.ms-a.ms)
 console.log({pass,detail,samples:d.length,average:Math.round(d.reduce((a,b)=>a+b.ms,0)/data.length*100)/100,median:d[d.length>>1].ms,first:d[0],tenth:d[9],last:d.at(-1)})
}
