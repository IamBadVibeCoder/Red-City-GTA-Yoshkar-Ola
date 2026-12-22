import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

// The two areas around the nursery have different access. A paved walk
// reaches the playground on the west. Cars can enter from the east.
export function nurseryRoad(w,vertex){
  const main=w.segments[54768]
  if(!w.sites.frontier42||main?.b.x!==-5170.7||
     w.buildings[23767]?.addr!=='улица Дмитрия Средина, 7А'||
     w.buildings[29814]?.addr!=='улица Дмитрия Средина, 9А')return
  // The unmarked pocket north of 9A has room to turn in front of the
  // garages. Join its aisle at the existing node, preserving every old ID.
  const a=main.b,b=vertex(-5146.7,-820.01)
  const r={type:'service',width:5.38,drive:true,unmarked:true,surface:'gravel',p:[a.x,a.z,b.x,b.z]}
  const len=Math.hypot(b.x-a.x,b.z-a.z)
  const s={id:w.segments.length,r,a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,freight:0}
  w.roads.push(r)
  w.segments.push(s)
  a.links.push(s)
  b.links.push(s)
  w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
  w.sites.nurseryAisle=s
}

const point=({a,dx,dz},t,d)=>[a.x+t*dx-d*dz,a.z+t*dz+d*dx]
export function nurseryParking(w){
  const s=w.sites.nurseryAisle
  if(!s)return []
  const bank=(id,along,side,t,count,finish)=>[-id,...point(along,t,side*5.935),
    Math.atan2(side*along.dz,side*along.dx),count,true,finish]
  return [
    bank(23767,w.segments[54767],-1,46.13,4,'concrete'),
    bank(23767,w.segments[54768],-1,10.73,7,'concrete'),
    bank(29814,s,-1,13.43,5,'gravel'),
    bank(29814,s,1,13.43,5,'gravel')
  ]
}

export function nurseryGround(w){
  const aisle=w.sites.nurseryAisle
  if(!aisle)return
  const p=(id,t,d)=>point(w.segments[id],t,d)
  const tar=(pts,kerbs,material='tar')=>courtApron(w,{p:pts.flat(),kerbs,material,access:false})

  // Straighten the pavement between the two photos at the end of 7A.
  // Leave the opening to the nursery clear of inappropriate kerbs.
  const e=edge(w.buildings[23767].p,0)
  const foot=(u,d)=>{const a=e.point(u,d);return [a.x,a.z]}
  tar([p(86200,60,-2.61),p(86200,62.83,-.69),p(86201,29,3.35),
    p(86201,31,2.38),foot(-5.87,1.3),foot(-3.33,1.3),p(86201,29,-2.84),
    p(86201,2.61,-2.84)],[1,2,6])
  tar([foot(-5.87,1.3),foot(-3.33,1.3),foot(-3.33,41.18),foot(-5.87,41.18)],null,'stone')

  // Painted bays and a footway between the parked cars and the fence.
  tar([p(54767,40,-4.91),p(54767,47.99,-4.91),p(83574,0,-4.01),p(83574,3.8,-4.61),
    p(54768,22.94,3.29),p(54768,22.94,-4.47),p(54768,21,-9),p(54767,40,-9)],[5,7])
  tar([p(54767,40,-9),p(54768,21,-9),p(54768,23,-10.97),p(54767,40,-10.97)],null,'stone')

  // Gravel has a different footstep, tyre load and texture. The real
  // rows have neither white lines nor the continuous concrete back kerb.
  for(const d of [-9,-3,3])tar([point(aisle,2.16,d),point(aisle,2.16,d+6),
    point(aisle,26.45,d+6),point(aisle,26.45,d)],null,'grit')
}
