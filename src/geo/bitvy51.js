import grounds from './bitvy-courts51.json' with {type:'json'}
import {edge} from './blocks.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

const street='улица Героев Сталинградской Битвы, '
export const bitvyPorches51=[
  [6489,street+'24А',4,3,[[0,15.57,5576]]],
  [6353,'Московская улица, 59',2,2,[[0,24.23,null],[0,8.47,null]]]
]

const fronts=[
  [6353,'Московская улица, 59',2], [10464,'Московская улица, 57',2],
  [10524,street+'2',2], [5983,street+'41А',5],
  [25820,'Кирпичная улица, 3А',5], [24398,'Кирпичная улица, 1',2],
  [464,'бульвар Данилова, 2',5],
  [453,street+'39Б',2], [454,street+'36А',2], [491,street+'33А',2]
]

export function bitvy51(w,box){
  if(!w.sites.bitvy50||w.sites.bitvy51)return
  const first=w.doors.length
  const house=w.buildings[6353]
  if(house?.addr!=='Московская улица, 59'||house.doors.length||house.p.length!==8)return
  Object.assign(house,{type:'apartments',year:1958,levels:2,h:6.8})
  indexNumberedHomes(w,{first,profiles:bitvyPorches51},'bitvy51')
  if(w.buildings[6489]?.suburbHome!=='bitvy51')return
  const painted=[]
  for(const [id,address,levels]of fronts){
    const b=w.buildings[id]
    if(b?.addr!==address||b.levels!==levels||b.volumes)continue
    b.bitvy51=true
    painted.push(id)
  }
  const works=w.buildings[24398]
  if(works.bitvy51){
    const e=edge(works.p,3)
    works.bitvyNumber={...e.point(1.65),nx:e.nx,nz:e.nz}
  }
  const cottages=privateHomes(w)
  w.sites.bitvy51={first,painted,cottages,fences:yardFences(w)}
}

// A garage belongs to the home, so its shutters never create another
// gameplay door. Number plates are pinned to the street side.
const homes=[
  [11017,'Московская улица, 68/11',1,'brick','#a55f40','#654f48',3.24,'hipped',0,8.489,0x18443d],
  [22156,'Московская улица, 72',1,'brick','#a26a43','#804a43',3.53,'gabled',0,9.118,0x1d4838],
  [11040,'Московская улица, 70',1,'wood','#6d5447','#754741',3.31,'gabled',0,1.587,0x1d4838],
  [6442,street+'62',2,'brick','#a95439','#665752',4.24,'gabled',0,2.52],
  [1364,street+'64',1,'siding','#d0bfa1','#705a4c',3.13,'gabled',0,2.32,0x423e38],
  [23271,street+'66',1,'brick','#cab373','#5e554b',2.24,'hipped',2,1.37],
  [1395,street+'68',1,'wood','#538182','#6c463a',3.2,'gabled',0,1.64],
  [6334,'Нагорная улица, 32',2,'brick','#deb568','#825039',2.06,'hipped',0,2.94]
]
function privateHomes(w){
  const built=[]
  for(const [id,address,levels,material,color,roof,cottageRise,roofShape,i,u,fence]of homes){
    const b=w.buildings[id]
    if(b?.addr!==address||b.parts||b.doors.length||b.volumes||b.year||b.structure)continue
    Object.assign(b,{type:'house',levels,h:(levels*31+6)/10,material,color,roof,cottageRise,roofShape,bitvy51:true})
    const e=edge(b.p,i)
    b.bitvyNumber={...e.point(u),nx:e.nx,nz:e.nz}
    if(b.plot){
      const {x,z,angle}=b.plot
      if(fence)for(const p of w.layers.plotFence.around(x,z,11)){
        if(!p.origin&&p.angle===angle&&Math.hypot(p.x-x,p.z-z)<11){
          p.color=fence
          p.finish=1
        }
      }
    }
    built.push(id)
  }
  return built
}

// Reuse the game's destructible mesh and physical panels. The split runs
// in the survey leave both the marked walks and gate aprons unobstructed.
const finishes={
  454:[0xb65738,0xce9045,0x458199,0x508557],
  453:[0x5586ac],491:[0x416b49],
  6442:[0x985139,0x894327],1395:[0x284938]
}
function yardFences(w){
  const sections=[]
  for(const [house,a,b,c,d,finish] of grounds.fences){
    if(!w.buildings[house]?.bitvy51)continue
    const L=Math.hypot(c-a,d-b),n=Math.ceil(L/2.42),angle=Math.atan2(d-b,c-a)
    const tones=finishes[house]
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=a+t*(c-a),z=b+t*(d-b)
      const p={x,z,angle,width:L/n,h:1.524,kind:'picket',finish,color:tones[i%tones.length],house}
      w.layers.plotFence.insert(p,x,z,x,z,2.6)
      sections.push(p)
    }
  }
  return sections
}
