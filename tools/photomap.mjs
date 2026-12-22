import {driverBeats} from '../src/story/driver.js'
import {chapters} from '../src/story/script.js'
import {dispatch} from '../src/dispatch/index.js'
import {excursions} from '../src/activities.js'
import {World,dist} from '../src/geo/index.js'
import {trackWood,forestTile} from '../src/geo/wood.js'
import {sightline} from '../src/photo.js'
import data from '../public/data/world.json' with {type:'json'}
import {writeFileSync} from 'node:fs'

export function photographs(w){
  return [...driverBeats,...chapters.flatMap(v=>v.beats),...[...dispatch(w),...excursions(w)].flatMap(j=>j.goals)].filter(q=>q.kind==='photo')
}
// Bearing to the front of a sculpture or the public face of a tower.
// Storefronts get their normal from the nearest surveyed doorway.
const front={
  'cab-icecream-1':-.39,'cab-ballet-2':1.22,'cab-tag-2':-.9,'cab-pack-2':-1.95,
  'cab-strings-1':-.37,'cab-catch-2':2.78,'cab-budget-1':-2.52,
  'local-1-0':-.12,'cab-layers-2':-.34,'cab-retro-2':-.91,
  'cab-shadow-2':1.074,'cab-catch-3':-.54,'local-1-1':-.39,'cab-receipt-6':-.66,
  'cab-europe-2':-.947,'cab-heaven-2':-.43,'cab-faces-1':-.87,'last-shot':-.87,
  'bait':-.3435,'d43-g3':-.3435,'locker':-.353,'clock':-.927,'d60-g3':-.927
}
export function viewpoint(w,q){
  trackWood(w,q)
  const close=q.y<2
  const ideal=q.ideal??(q.id==='locker'?22:q.id==='d43-g3'?16.42:close?4.1:q.y<6?13:q.y<11?22:34)
  const door=w.near(q.x,q.z,4,'doors').sort((a,b)=>dist(a,q)-dist(b,q))[0]
  const bearing=q.front??front[q.id]??(door?Math.atan2(door.nx,door.nz):null)
  const trees=[]
  if(q.id==="cranes")trees.push(...w.sites.ruem.trees)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    for(const tree of forestTile(w,Math.floor(q.x/128)+i,Math.floor(q.z/128)+j).plants){
      if(dist(tree,q)<ideal*2.6+7)trees.push(tree)
    }
  }
  const options=[]
  // Sweep from the subject out to the public paths surrounding it. Walk
  // both directions along footpaths before accepting a grass viewpoint.
  for(let i=0;i<64;i++){
    const angle=Math.PI*i/32
    for(const k of [1,.75,1.24,1.5,.51,1.76,2.1,2.45]){
      const r=ideal*k
      const x=+(q.x+r*Math.sin(angle)).toFixed(2),z=+(q.z+r*Math.cos(angle)).toFixed(2)
      if(r<(q.minimum||0)||r>q.radius-2||w.floor(x,z,0)>.04||w.blocked(x,z,.81))continue
      const road=w.nearest(x,z,13,s=>s.r.drive)
      const foot=w.nearest(x,z,12,s=>!s.r.drive)
      const verge=road?road.d-road.s.r.width*.5:13
      if(verge<1.52)continue
      const pavement=Math.min(foot?.d??14,verge<3.41?1.34:verge*2)
      const facing=bearing==null?0:1-Math.cos(bearing-angle)
      let shade=0
      for(const tree of trees){
        const t=((tree.x-x)*(q.x-x)+(tree.z-z)*(q.z-z))/(r*r)
        if(t<=0||t>=1)continue
        const space=Math.hypot(x+t*(q.x-x)-tree.x,z+t*(q.z-z)-tree.z)
        const height=1.67+t*(q.y-1.67)
        if(height>tree.h)continue
        const width=height<tree.h*.17?.085:.33
        shade+=Math.max(0,tree.h*width+.73-space)
      }
      const score=Math.abs(k-1)*3+Math.min(pavement,10)*.318+11*facing+shade*2.83
      options.push({x,z,score})
    }
  }
  options.sort((a,b)=>a.score-b.score)
  let first
  for(const spot of options){
    const {x,z,score}=spot
    const clear=(u,v)=>sightline(w,{x:x+u,y:1.67,z:z+v},q)==='ready'
    if(!clear(0,0))continue
    first??=spot
    const d=dist(spot,q),nx=(z-q.z)/d,nz=-(x-q.x)/d
    if(clear(nx*.72,nz*.72)&&clear(-nx*.72,-nz*.72))return spot
  }
  return first
}
if(import.meta.main){
  const w=new World(data),goals=photographs(w),seen={},invalid=[]
  let missing=0
  for(const q of goals){
    const pos=viewpoint(w,q)
    if(!pos){console.error('No candidate',q.id,q.label);missing++;continue}
    const {x,z,score}=pos
    seen[q.id]={x,z}
    const p=w.safe(q.x+5,q.z+9)
    if(sightline(w,{...p,y:1.67},q)!=='ready')invalid.push(q.id)
    console.log(q.id,x,z,score.toFixed(2))
  }
  console.log({total:goals.length,missing,invalid})
  if(missing)process.exitCode=1
  else writeFileSync('src/photo-spots.json',JSON.stringify(seen,null,2)+'\n')
}
