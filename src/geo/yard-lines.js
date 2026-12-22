import yard from './yard-lines.json' with {type:'json'}
import {plotTint} from './plots.js'

// Distant plots stay encoded. A typical view intersects 20-40 tiles. Cache
// individual panels for physics near the player and query the runs for LOD.
const bins=new Map(),empty=[]
const byte=(s,i)=>s.charCodeAt(i)|s.charCodeAt(i+1)<<8
const signed=(s,i)=>byte(s,i)<<16>>16
const xy=(ix,iz)=>ix*65536+iz
export function yardTile(ix,iz){
  const k=xy(ix,iz)
  if(!yard.tiles[k])return empty
  if(bins.has(k))return bins.get(k)
  const data=atob(yard.tiles[k]),rows=[]
  for(let i=0;i<data.length;i+=10){
    const x=ix*128+byte(data,i)*.01,z=iz*128+byte(data,i+2)*.01
    const dx=signed(data,i+4)*.001,dz=signed(data,i+6)*.001
    const tag=data.charCodeAt(i+8),n=tag>>2,origin=tag&3
    // Lesnaya 6 has two openings in its red metal frontage. Replace
    // only the inferred row crossing both the stair and the carport.
    if(ix===-66&&iz===1&&origin===2&&n===11&&x===-8419.23&&Math.round(z*100)===18892)continue
    // At Molodyozhnaya 29/29A the fence is beside the lane, with two
    // gates. An inferred second row crossed both paths inside the yard.
    if(ix===-66&&iz===5&&origin===2&&n===9&&x===-8415.93&&z===762.07)continue
    // 63B on Karla Libknekhta is a retail pavilion. These three inferred
    // plot edges enclose the shop and cross its open access apron.
    if(iz===-1&&(
      ix===24&&origin===3&&n===7&&Math.round(x*100)===319898&&Math.round(z*100)===-453||
      ix===25&&origin===1&&n===6&&Math.round(x*100)===322102&&Math.round(z*100)===-549||
      ix===25&&origin===2&&n===7&&Math.round(x*100)===320904&&Math.round(z*100)===-1778))continue
    // Two automatic runs cross the side and back of the open pavilion
    // at Shumelyova 22A. Keep the rear line of the larger shop next door.
    if(ix===-65&&iz===3&&(
      origin===1&&x===-8317.42&&z===489.38&&n===4||
      origin===2&&x===-8304.56&&z===492.82&&n===6))continue
    // Shumelyova 25A in Ruem is a public shop. Exclude only the two
    // inferred side fences of the former residential plot. Retain the
    // rear boundary and all mapped fences on this tile.
    if(ix===-65&&iz===3&&(
      origin===2&&x===-8261.76&&z===486.82&&n===7||
      origin===3&&x===-8286.1&&z===483.29&&n===9))continue
    // Nolka 45 and 49 are two-storey apartments with common drives,
    // not enclosed individual plots. Drop only the six inferred runs.
    if(ix===7&&iz===40&&(
      origin===1&&n===8&&(x===939.21&&z===5155.05||x===1008.35&&z===5176.44)||
      origin===2&&(n===7&&x===944.63&&z===5139.28||n===10&&x===1018.7&&z===5156.37)||
      origin===3&&(n===7&&x===922.79&&z===5135.92||n===10&&x===990.73&&z===5150.72)))continue
    // Lebedeva 57Б, the same shop apron extends to both corners.
    // These are the short inferred returns, not surveyed barriers.
    if(ix===21&&iz===9&&n===6&&(
      origin===2&&x===2792.35&&z===1168.67||
      origin===3&&x===2813.75&&z===1176.77))continue
    // Uraeva 6/1. All three inferred sides of the putative residential
    // plot cross real shop forecourts. None is a mapped OSM fence.
    if(iz===-5&&(
      ix===18&&origin===1&&n===8&&x===2425.74&&z===-595.08||
      ix===19&&origin===2&&n===3&&x===2432.81&&z===-587.47||
      ix===19&&origin===3&&n===12&&x===2461.08&&z===-605.2))continue
    // Bitvy 5/63 is an apartment house. Remove only the inferred
    // side line across the courtyard entrance visible on the survey.
    if(ix===28&&iz===2&&origin===2&&x===3648.49&&z===377.48&&n===7)continue
    // Bitvy 20 shares its street verge with nos. 18 and 22. These
    // inferred pickets on the two sides used to end beside the footway.
    if(ix===27&&iz===5&&(
      origin===2&&x===3488.74&&z===652.56&&n===3||
      origin===3&&(x===3485.3&&z===677.91&&n===3||x===3464.52&&z===675.09&&n===7)))continue
    // Nolka 2B. The inferred short runs bisected the garden. The
    // observed perimeter and street gate are installed in nolkaNorth77.
    if(ix===0&&iz===33&&(
      origin===1&&n===6&&x===5.51&&z===4286.73||
      origin===2&&n===8&&x===18.13&&z===4300.98||
      origin===3&&n===10&&x===32.69&&z===4290.94))continue
    const owner=data.charCodeAt(i+9)
    const width=Math.hypot(dx,dz),angle=Math.atan2(dz,dx)
    const meta={angle,width,h:1.53,kind:'picket',color:plotTint(owner),finish:owner%3,origin}
    // The frontage of Bitvy 78 is open in front of the garage.
    // Three inferred panels ran through its driveway.
    if(ix===26&&iz===12&&origin===2&&x===3356.39&&z===1630.55&&n===10){
      rows.push({...meta,x:x+3*dx,z:z+3*dz,dx,dz,n:n-3,panels:null})
      continue
    }
    // Meditsinskaya 9Б. The bakery and playground share a public
    // forecourt. The inferred north edge crosses the low play barrier.
    if(ix===35&&iz===-6&&origin===2&&x===4599.5&&z===-749.09&&n===8)continue
    // Retain the panels on no. 11 beyond the bend in the driveway.
    if(ix===36&&iz===-6&&origin===1&&x===4617.87&&z===-745.08&&n===6){
      rows.push({...meta,x:x+4*dx,z:z+4*dz,dx,dz,n:n-4,panels:null})
      continue
    }
    const row={...meta,x,z,dx,dz,n,panels:null}
    rows.push(row)
  }
  if(bins.size>=80)bins.delete(bins.keys().next().value)
  bins.set(k,rows)
  return rows
}
export function splitRow(row){
  if(row.panels)return row.panels
  const {x,z,dx,dz,n,angle,width,h,kind,color,finish,origin}=row
  return row.panels=Array.from({length:n},(_,i)=>({
    x:x+dx*i,z:z+dz*i,angle,width,h,kind,color,finish,origin
  }))
}
function queryYards(x,z,r,visit){
  // A local straight section has up to 12 panels. Mapped boundaries
  // longer than this are split by the baker at 12 panels as well.
  const pad=r+28,radius2=r*r
  for(let i=Math.floor((x-pad)/128);i<=Math.floor((x+pad)/128);i++)
    for(let j=Math.floor((z-pad)/128);j<=Math.floor((z+pad)/128);j++)
      for(const row of yardTile(i,j)){
        const u=x-row.x,v=z-row.z,t=Math.max(0,Math.min(row.n-1,(u*row.dx+v*row.dz)/(row.width*row.width)))
        if((u-t*row.dx)**2+(v-t*row.dz)**2<=radius2)visit(row)
      }
}
export function indexYards(world){
  const frontage=world.layers.plotFence
  if(!frontage||!world.sourceSha256||world.sourceSha256!==yard.source)return
  const append=(a,x,z,r)=>{
    queryYards(x,z,r,row=>{
      for(const p of splitRow(row))if((x-p.x)**2+(z-p.z)**2<=r*r)a.push(p)
    })
    return a
  }
  world.layers.plotFence={
    frontage,queryYards,
    at:(x,z)=>append(frontage.at(x,z).slice(),x,z,3.8),
    around:(x,z,r)=>append(frontage.around(x,z,r),x,z,r)
  }
}
