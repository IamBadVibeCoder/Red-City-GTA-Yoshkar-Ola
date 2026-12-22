// Bake the terrain perforations offline so panning across the river on mobile
// does not require polygon boolean operations. world.json remains unmodified.
import {difference,setPrecision} from 'polyclip-ts'
import {readFileSync,writeFileSync} from 'node:fs'
import {topOfBank} from '../src/geo/foreshore.js'
import {raisedBasin} from '../src/geo/basin.js'
import {slope} from '../src/geo/quay.js'
function carve(poly,...cuts){
  try{return difference(poly,...cuts)}
  catch(e){
    if(!e.message.includes('output ring'))throw e
    // OSM decimetres and the offset rim may represent a shared vertex
    // at slightly different floating point values.
    try{
      setPrecision(.00001)
      const result=difference(poly,...cuts)
      console.log('Rejoined ring at 0.01 mm',poly[0][0])
      return result
    }finally{setPrecision()}
  }
}
const data=JSON.parse(readFileSync('public/data/world.json'))
const ring=p=>{const a=[];for(let i=0;i<p.length;i+=2)a.push([p[i],p[i+1]]);return a}
const shape=a=>[ring(a.p),...(a.holes||[]).map(ring)]
const flat=p=>p.slice(0,-1).flat().map(x=>Math.round(x*1000)/1000)
const restore=geom=>geom.map(([r,...holes])=>({p:flat(r),holes:holes.map(flat)}))
function bounds(poly){
 const r=poly[0]
 const xs=r.map(p=>p[0]),zs=r.map(p=>p[1])
 return [Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]
}
function near(a,b){return a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3]}
// The clipper can rotate or reverse a ring without changing its shape.
// A hole can also expand while the outer contour stays exactly the same.
function sameRing(a,b){
 if(a.length!==b.length)return false
 const n=a.length
 for(let i=0;i<n;i+=2){
   if(a[0]!==b[i]||a[1]!==b[i+1])continue
   for(const dir of [1,-1]){
     let j=2
     for(;j<n;j+=2){
       const k=(i+dir*j+n)%n
       if(a[j]!==b[k]||a[j+1]!==b[k+1])break
     }
     if(j===n)return true
   }
 }
 return false
}
function unchanged(a,res){
 if(res.length!==1||!sameRing(a.p,res[0].p))return false
 const holes=a.holes||[],cut=res[0].holes
 return holes.length===cut.length&&holes.every(r=>cut.some(s=>sameRing(r,s)))
}
const layer=data.areas.flatMap((a,id)=>a.type==='water'&&!raisedBasin(a)?[topOfBank(a,id)]:[])
const cuts=layer.concat([shape(slope)]).map(p=>({p,b:bounds(p)}))
const ground={},trim={}
const step=512
for(const {b} of cuts)for(let i=Math.floor(b[0]/step);i<=Math.floor(b[2]/step);i++)for(let j=Math.floor(b[1]/step);j<=Math.floor(b[3]/step);j++){
 const key=i+':'+j
 if(key in ground)continue
 const x=i*step,z=j*step
 const tile=[[[x,z],[x+step,z],[x+step,z+step],[x,z+step]]]
 const clip=cuts.filter(o=>near(o.b,bounds(tile))).map(o=>o.p)
 const result=restore(carve(tile,...clip))
 if(result.length===1&&result[0].p.length===8&&!result[0].holes.length&&result[0].p.every((v,k)=>(k%2?v===z||v===z+step:v===x||v===x+step)))continue
 ground[key]=result
}
for(const a of data.areas){
 if(a.type==='water')continue
 const p=shape(a),b=bounds(p)
 const clip=cuts.filter(o=>near(o.b,b)).map(o=>o.p)
 if(!clip.length)continue
 const res=restore(carve(p,...clip))
 if(!unchanged(a,res))trim[a.p.slice(0,4).join('/')]=res
}
const json=JSON.stringify({step,ground,trim})
writeFileSync(process.argv[2]||'src/geo/banks.json',json)
console.log(Object.keys(ground).length,'coastal cells', Object.keys(trim).length,'clipped',json.length,'bytes')
