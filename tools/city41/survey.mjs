import {World} from '../../src/geo/index.js'
import {styleFor} from '../../src/render/district.js'
import {edge} from '../../src/geo/blocks.js'
import data from '../../public/data/world.json' with {type:'json'}
const w=new World(data)
const d3=v=>+v.toFixed(3)
const pos=(x,z)=>[+(47.89+x/61370).toFixed(6),+(56.634-z/111350).toFixed(6)]
function building(b){
 const {id,addr,x,z,p,levels,h,year,material,structure,type,color,roof,roofShape}=b
 const s=styleFor(b)
 const walls=Array.from({length:p.length/2},(_,i)=>{
    const a=edge(p,i);return [d3(a.length),d3(a.nx),d3(a.nz)]
 })
 const flags=Object.entries(b).filter(([k,v])=>v===true).map(([k])=>k)
 return {id,addr,x,z,geo:pos(x,z),p,levels,h,year,material,structure,type,color,roof,roofShape,
   style:[s.tile,s.tint,s.peak,s.housing,s.home,s.panel],flags,walls,spans:b.spans?.length,parts:b.parts?.length,
   porches:b.porches.map(({x,z,i,nx,nz,u,ref,estimated})=>({x,z,i,nx,nz,u,ref,estimated})),
   doors:b.doors.map(d=>d.id)}
}
function door(d){
 const {id,x,z,nx,nz,theme,label,b,porch}=d
 return {id,b:b?.id,x,z,nx,nz,geo:pos(x,z),theme,label,porch:porch?b.porches.indexOf(porch):null,
    tenants:d.tenants.map(({type,x,z,name})=>({type,x,z,name,venue:x&&z?pos(x,z):undefined}))}
}
console.log(JSON.stringify({source:w.sourceSha256,homes:w.buildings.map(building),doors:w.doors.map(door)}))
