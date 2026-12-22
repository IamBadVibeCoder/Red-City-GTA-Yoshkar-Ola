// Mesh generation only. No rendering, asset downloads, timers or browser.
import {performance} from 'node:perf_hooks'
import {World} from '../../src/geo/index.js'
import {District,building} from '../../src/render/buildings.js'
import {silhouette} from '../../src/render/visibility.js'
import {HorizonBatch} from '../../src/render/horizon-roofs.js'
import data from '../../public/data/world.json' with {type:'json'}

const w=new World(data)
const selected=w.buildings.filter(b=>b.sixth||b.sixthHome||b.sixthParts)
const linked=w.buildings.filter(b=>b.spans?.length)
const control=linked.map(b=>({...b,spans:null}))
const round=x=>Math.round(x*1000)/1000
function median(values){
  return round(values.sort((a,b)=>a-b)[Math.floor(values.length*.5)])
}
function horizon(buildings){
  const b=new HorizonBatch()
  const t=performance.now()
  for(const a of buildings)silhouette(b,a)
  const ms=performance.now()-t
  return {vertices:b.count+b.roofPoints,triangles:(b.idx.length+b.roofIndices)/3,ms}
}
function totals(){
  let vertices=0,triangles=0
  for(let i=0;i<w.buildings.length;i+=512){
    const t=horizon(w.buildings.slice(i,i+512))
    vertices+=t.vertices
    triangles+=t.triangles
  }
  return {blocks:w.buildings.length,vertices,triangles}
}
function profile(){
  const city=totals(),active=horizon(linked),old=horizon(control)
  const before=[],after=[]
  for(let i=0;i<60;i++){
    if(i%2===0){
      before.push(horizon(control).ms)
      after.push(horizon(linked).ms)
    }else{
      after.push(horizon(linked).ms)
      before.push(horizon(control).ms)
    }
  }
  const span={buildings:linked.length,addedVertices:active.vertices-old.vertices,
    addedTriangles:active.triangles-old.triangles,sharePct:round(100*(active.vertices-old.vertices)/city.vertices),
    medianMsWith:median(after),medianMsWithout:median(before)}
  const distance=horizon(selected)
  const render={blocks:selected.length,horizonTriangles:distance.triangles}
  for(const detail of [false,true]){
    const cost=[],tally=[]
    for(const b of selected){
      const samples=[]
      for(let i=0;i<7;i++){
        const d=new District(w),t=performance.now()
        building(d,b,detail)
        if(i>0)samples.push(performance.now()-t)
        if(i===6){
          let n=0
          for(const batch of d.batches.values())n+=batch.idx.length/3
          tally.push(n)
        }
      }
      cost.push(median(samples))
    }
    render[detail?'close':'far']={triangles:tally.reduce((a,b)=>a+b,0),maxTriangles:Math.max(...tally),
      medianMs:median(cost),slowestMedianMs:Math.max(...cost)}
  }
  return {city,span,render}
}
console.log(JSON.stringify(profile(),null,2))
