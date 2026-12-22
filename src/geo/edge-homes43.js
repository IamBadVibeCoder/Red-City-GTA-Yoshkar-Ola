import {indexNumberedHomes,pairPorches} from './medvedevo-homes41.js'
import {edgeCottages} from './edge-cottages43.js'
import {edge} from './blocks.js'
import {clearanceTools} from './civic-square.js'
import {listedBranches} from './branches.js'
import survey from './edge-homes43.json' with {type:'json'}

// The west wing of Polevaya 4 turns away from the straight driveway.
// Preserve the three old door IDs in their original order.
export function polevayaFour(w){
  indexNumberedHomes(w,survey.polevaya,'edge43')
}

// Numerals 1–3 and 6 on Geroev 8A have rear doors as well. The other
// four entrances stop in their own section of the L-shaped building.
function pair(b){
  const eight=b.id===30254
  for(const d of b.doors){
    const p=d.porch
    if(p?.suburb!=='edge43')continue
    const n=p.stairNo
    if(n>(eight?6:8)){
      p.stairNo=eight?n-6:n===12?6:n-8
      p.side='street'
    }else if(eight||n<=3||n===6)p.side='court'
  }
  pairPorches(b)
}

// The lane faces living rooms and balconies at 45, 47, 49 and 51.
// Wrap the residential approach around an end wall to reach the rear.
function rearWalk(w,b){
  const spans=w.sites.nolka75?.main
  const road=spans?spans[b.id===19002?3:b.id===19001?2:1]:w.segments[60684]
  if(!spans&&(road?.a.x!==886.8||road.b.z!==5171))return
  const d=b.doors.find(d=>d.porch?.suburb==='edge43')
  const e=edge(b.p,d.porch.i)
  const corner=e.point(e.length+3.15,3.04)
  const t=(corner.x-road.a.x)*road.dx+(corner.z-road.a.z)*road.dz
  const end={x:road.a.x+road.dx*t-road.dz*4.09,z:road.a.z+road.dz*t+road.dx*4.09}
  const path=[e.point(d.porch.u,.956),e.point(d.porch.u,3.04),corner,end]
  d.measuredWalk={path,road,depth:.956}
  for(let i=1;i<path.length;i++)clearanceTools(w).reserve(path[i-1],path[i],1.53)
}

// The section heights in OSM use 3.1 m per storey, without the height of
// the plinth. Keep the existing exterior polygon for pedestrians and cars.
// Each portion gets a local roof, complete walls and only its own entrances.
export function sections(b,box,contains){
  if(!b.parts?.length)return
  let parts=b.parts
  if(b.id===29813){
    // Sredina 11 has only the lower twelve-storey part explicitly mapped.
    // The corner tower fills the rest of the 14-storey parent footprint.
    const p=[...b.p.slice(0,4),...b.parts[0].p.slice(2,4),...b.p.slice(8)]
    parts=[...parts,{p,h:b.h}]
  }
  // The one-storey Magnit frontage of Pobedy 1 already has a custom cutout.
  const volumes=b.volumes||parts.map(({p,h})=>{
    const levels=Math.round(h/3.1)
    return {...b,...box(p),p,h:levels===b.levels?b.h:(levels*31+5)/10,
      levels,roofShape:'flat',parts:[],doors:[],porches:[]}
  })
  b.wingHeights=Math.min(...volumes.map(v=>v.h))
  for(const part of volumes){
    Object.assign(part,box(part.p))
    if(part.type==='apartments')part.suburbHome='edge43'
    const seams=part.party={}
    for(let i=0;i<part.p.length/2;i++){
      const e=edge(part.p,i)
      const point=e.point(e.length/2,.12)
      const other=volumes.find(q=>q!==part&&contains(point.x,point.z,q))
      if(other)seams[i]=other.h
    }
  }
  if(b.volumes)return
  for(const d of b.doors){
    const a=d.porch||d
    let best=null,dist=.16
    for(const part of volumes)for(let i=0;i<part.p.length/2;i++){
      const e=edge(part.p,i)
      if(e.nx*a.nx+e.nz*a.nz<.96)continue
      const u=(a.x-e.x)*e.nz-(a.z-e.z)*e.nx
      const p=e.point(Math.max(0,Math.min(e.length,u)))
      const r=Math.hypot(a.x-p.x,a.z-p.z)
      if(r<dist){best=part;dist=r}
    }
    if(!best)continue
    best.doors.push(d)
    if(d.porch){
      best.porches.push(d.porch)
      d.lobbyFloors=best.levels
    }
  }
  b.volumes=volumes
}

export function edgeHomes(w,contains,box){
  w.nolkaForestry=[]
  indexNumberedHomes(w,survey,'edge43')
  for(const [id]of survey.profiles){
    const b=w.buildings[id]
    if(b?.suburbHome!=='edge43')continue
    if(id===30254||id===30253)pair(b)
    if(id>=23166){
      b.structure??='panel'
      sections(b,box,contains)
      continue
    }
    b.type='apartments'
    b.structure='brick'
    if(id===18967){
      b.roofShape='hipped'
      continue
    }
    b.levels=2
    b.h=6.8
    b.roofShape='flat'
    rearWalk(w,b)
  }
  if(w.buildings[30254]?.suburbHome!=='edge43')return
  edgeCottages(w)
  const forest=w.buildings[18995]
  if(forest?.addr==='улица Нолька, 43'&&forest.levels===3&&!forest.doors.length){
    Object.assign(forest,{type:'office',material:'brick',levels:2,h:6.8,roofShape:'gabled',color:'#d2c8ae',roof:'#aca79d'})
    w.nolkaForestry=listedBranches(w,contains,[['Учебно-опытный лесхоз ПГТУ','office','nolka43',[[18995,forest.addr,2,14.4]]]])
  }
}
