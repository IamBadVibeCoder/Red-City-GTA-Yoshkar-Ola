import {cappedHeight} from './foundation49.js'
import {edge} from './blocks.js'
import {indexNumberedHomes,pairPorches} from './medvedevo-homes41.js'
import {installWings} from './wings46.js'

const street='улица Героев Сталинградской Битвы, '
const house=(id,no,levels,treads,entries)=>[id,street+no,levels,treads,entries]
export const bitvyHomes=[
  house(575,'5/63',2,2,[[3,8.26,null]]),
  house(577,6,5,3,[[2,8.27,3791,2],[2,27.23,null,2],[2,43.44,3792,3],[2,58.76,3793,4]]),
  house(574,7,2,2,[[0,13.08,3790]]),
  house(576,8,5,4,[[1,5.65,null,2],[1,17.89,null,4],[1,32.89,null,3],[1,47.76,null,5]]),
  house(573,9,2,2,[[0,12.27,3789]]),
  house(512,'10А',5,4,[[2,15.43,3698,3],[2,29.92,null,4],[2,44.35,3699,4],[2,59.32,null,5],[2,73.82,3700,4]]),
  house(570,15,2,2,[[0,10.33,3787],[0,26.85,3788]]),
  house(565,17,2,2,[[0,15.86,3782]]),
  house(496,18,2,2,[[2,6.44,null,3],[2,23.67,null,2]]),
  house(382,19,2,2,[[0,8.88,null,2],[0,28.31,null,3]]),
  house(497,20,2,3,[[2,7.08,null]]),
  house(495,21,2,2,[[0,11.35,3668,2],[0,33.66,3669,3]]),
  house(498,22,2,2,[[2,6.68,3670]]),
  house(4471,23,2,2,[[0,13.46,5242]]),
  house(499,24,5,3,[[2,7.91,3671,4],[2,22.89,3672,3],[3,3.5355,null,3],[4,8.21,null,3],[4,23.18,null,5]]),
  house(493,25,2,2,[[3,6.95,null,2],[3,26.44,null,2]]),
  house(493,25,2,3,[[1,28.63,null,3],[1,10.77,null,3]]),
  house(500,26,6,4,[[3,9.64,3673,4],[3,20.78,null,3],[3,35.21,3674,4],[3,49.71,null,3],[3,62.49,3675,2]]),
  house(501,'26А',8,3,[[7,3.02,3676]]),
  house(381,27,2,2,[[0,15.23,null,2],[0,26.31,null,3]]),
  house(5743,28,2,2,[[2,11.12,null]]),
  house(481,'29А',5,2,[[2,9.71,3643],[2,23.03,null],[2,37.46,3644],[2,53.54,3645]]),
  house(480,'29Б',5,2,[[0,4.29,3642,2],[0,18.72,null,2],[0,32.6,3641,2],[0,49.77,3640,3]]),
  house(486,30,2,2,[[2,3.43,null],[2,19.57,null]]),
  house(6935,33,1,1,[[1,14.16,5582],[2,8.16,5581]]),
  house(484,34,5,3,[[2,12.64,3654,2],[2,30.42,3655,3],[2,44.29,null,3],[2,62.61,3656,4]]),
  house(483,'34А',5,4,[[2,24.2,3649,5],[2,38.71,3650,4],[2,52.11,3651,4],[2,68.8,3652,3],[2,88.3,null,3],[2,103.89,3653,4]]),
  house(485,36,5,3,[[2,13.32,3657,2],[2,29.46,3658],[2,43.96,null,3],[2,58.94,3659,4],[2,74.54,null,4],[2,87.4,3660,4]]),
  house(29906,38,5,4,[[8,4.26,7135,3],[8,18.63,null,5],[8,33.6,7136,4],[8,51.82,null,5],[8,67.34,7137,3],[8,85.61,7138,5]]),
  house(368,39,5,3,[[0,10.22,3412,4],[0,28.55,null,3],[0,42.51,3411,3],[0,59.2,3410,2]]),
  house(5983,'41А',5,2,[[2,9.08,5418,1],[2,25.78,null,2],[2,40.2,5419,2],[2,51.9,5420,3]])
]

// The two wings of no. 24 share one diagonal stairwell. Its wall should
// face NW, halfway between the directions of the two straight runs.
function corner24(b){
  const front=edge(b.p,2),side=edge(b.p,3)
  const a=front.point(front.length-5),c=side.point(5)
  b.p=[...b.p.slice(0,6),a.x,a.z,c.x,c.z,...b.p.slice(8)]
}

function wings38(b,box){
  if(b.parts?.length!==3||b.p.length!==24||b.parts[0].p.length!==8)return
  // The roof eaves have 20–30 cm of overhang. Both ends of the five
  // storey section follow the facade for wall and collision geometry.
  const parts=b.parts
  b.parts=[{...parts[0],p:[...b.p.slice(22),...b.p.slice(16,22)]},...parts.slice(1)]
  const ok=installWings(b,box,[29906,16.1,3359.5,1175.5,[
    [15.5,[],[-2,8,9,10]],
    [6.2,[],[1,2,-3,6,7,-1,11,0]],
    [3.1,[],[3,4,5,-2]]
  ]])
  b.parts=parts
  return ok
}

export function bitvy50(w,box){
  if(!w.sites.hillside49||w.sites.bitvy50)return
  const corner=w.buildings[499]
  if(corner?.addr!==street+24||corner.p.length!==12)return
  const first=w.doors.length
  corner24(corner)
  for(const [id,no,year]of [[575,'5/63',1960],[497,20,1958],[5743,28,1950]]){
    const b=w.buildings[id]
    if(b?.addr===street+no&&b.levels===1)Object.assign(b,{type:'apartments',year,levels:2,h:6.8})
  }
  indexNumberedHomes(w,{first,profiles:bitvyHomes},'bitvy50')
  if(w.doors.length===first)return
  for(const [id,,levels]of bitvyHomes){
    const b=w.buildings[id]
    if(levels===2&&id!==5743||id===576)b.structure??='brick'
    if(b.plot)b.plot.home=false
    if(levels>=2)b.type='apartments'
  }
  const both=w.buildings[493]
  for(const p of both.porches)p.side=p.i===3?'street':'court'
  pairPorches(both)
  const five=w.buildings[575]
  if(!five.otherAddress)five.otherAddress=street+5
  const stepped=w.buildings[29906]
  if(wings38(stepped,box))sections38(stepped,box)
  w.sites.bitvy50={first,count:w.doors.length-first}
}

// The high slab at 38 drops by more than five metres along the street.
// Its six roof terraces share a footprint, but each follows one stair.
function sections38(b,box){
  const [slab,wing,porch]=b.volumes
  const stairs=slab.doors.slice().sort((a,b)=>a.porch.u-b.porch.u)
  if(stairs.length!==6)return
  const a=edge(slab.p,1),c=edge(slab.p,3),out=[]
  const cuts=[0,...stairs.slice(1).map((d,j)=>(d.porch.u+stairs[j].porch.u)*.5),a.length]
  for(const [j,d]of stairs.entries()){
    const low=cuts[j],high=cuts[j+1]
    const rear=u=>c.point(c.length*(1-u/a.length))
    const p=[rear(low),a.point(low),a.point(high),rear(high)].flatMap(o=>[o.x,o.z])
    const party={0:j?slab.h:wing.h}
    out.push({...slab,...box(p),p,party,doors:[d],porches:[d.porch],terrace38:j+1,stairCentre:d.porch.u-low})
  }
  b.volumes=[...out,wing,porch]
  let limit=b.h
  for(const v of out)for(let k=0;k<v.p.length;k+=2){
    limit=Math.max(limit,cappedHeight(v,v.p[k],v.p[k+1]))
  }
  b.ridgeLimit=limit+.01
}
