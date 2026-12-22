import {courtApron} from './court-aprons.js'

// The south pocket is bounded on one side by the last green rail panel,
// on the other by the birch at the throat of the courtyard. The inner
// bays have no surveyed painted divisions. Leave the walks through.
const banks=[
  [1327,7892,13.07,-1,5,6.52],
  [1349,43337,30,-1,7,5.935],
  [1322,42468,8.5,1,4,5.935],
  [1322,42470,21,1,4,5.935],
  [1322,42470,49,1,4,5.935],
  [1322,42470,70,1,3,5.935]
]
// Keep the western parking keys and kerbs anchored to the surveyed
// pocket even when the centreline is eased away from the five steps.
const westAngle=Math.atan2(-7.5,93.9)
const westPocket={a:{x:-5331.3,z:-407.2},dx:Math.cos(westAngle),dz:Math.sin(westAngle)}
const west=[
  [1327,31076,9.4,1,2,5.935],
  [1327,42464,31.3,-1,2,5.935]
]
const mapped=w=>w.buildings[1349]?.polevaya&&w.buildings[1327]?.addr==='Полевая улица, 4'&&
  w.buildings[1322]?.addr==='Полевая улица, 5'&&w.segments[7892]?.a.x===-5238.4
export const polevayaParking=w=>positions(w,banks)
export const polevayaWest=w=>positions(w,west)
function positions(w,list){
  if(!mapped(w))return []
  return list.map(([b,id,t,side,n,d])=>{
    const {a,dx,dz}=id===31076?westPocket:w.segments[id]
    return [-b,a.x+dx*t-dz*side*d,a.z+dz*t+dx*side*d,Math.atan2(side*dz,side*dx),n,true,'unmarked']
  })
}

export function polevayaGround(w){
  if(!mapped(w))return
  const road=w.segments[7892]
  for(const id of [7891,7892,7893]){
    const s=w.segments[id]
    if(s.r.name===road.r.name)s.r={...s.r,unmarked:true}
  }
  // Move the generated lamp out of the bay mouth. The coordinates stored
  // in the old fixture key refer to its original place across the street.
  road.poleChain=[[10,6.71],[41,-4.06]]
  road.poleKeys={10:'lamp_-52480_-4227'}

  function pad(s,local,kerbs){
    const p=[],{a,dx,dz}=s===31076?westPocket:w.segments[s]
    for(let i=0;i<local.length;i+=2){
      const u=local[i],d=local[i+1]
      p.push(a.x+dx*u-dz*d,a.z+dz*u+dx*d)
    }
    courtApron(w,{p,kerbs,access:false})
  }
  // Polevaya 4: a paved lane along the wall, grass between it and the
  // street, and the original birch by the end of the white kerb.
  pad(31076,[29,-2.36,88,-2.36,92,-2.95,96,-2.95,96,2.38,
    90,3.04,30,2.48,28,1.66],[0])
  // Western apron and return on the recessed side behind the corner.
  pad(31076,[-3.14,-7.68,1.67,-7.68,2.77,-4.55,5.22,-2.36,
    29,-2.36,28,1.66,30,2.48,12.41,2.25,12.41,8.35,1.86,8.35,
    -1.38,6.37,-2.56,2.77],[1,2,3,8,9,10])
  pad(42464,[3.91,-3.19,9.91,-3.19,10.36,-5.27,19.36,-5.27,20.36,-9.6,
    26.84,-9.6,26.84,-2.53,35.27,-2.53,35.27,-10.07,39.12,-10.07,
    39.66,-3.21,39.66,2.68,3.91,2.68],[0,2,3,4,11])
  // Northern approaches to No. 3. The path at the last stairwell bends
  // into the existing footway rather than crossing the playground.
  pad(43337,[2.96,-2.53,3.54,-2.53,64.64,-2.53,65.35,-2.32,65.35,4.24,
    8.53,4.08,4.12,2.54,2.96,2.54],[[1,0,15.78],[1,36.82,60.58]])
  pad(42465,[4.17,-2.06,5.81,-4.16,25,-4.16,28.5,-4.94,36.64,-5.24,
    47.15,-3.02,47.15,3.04,39.12,2.49,8.05,2.49,6.17,4.61,4.21,4.61],[1,2])
  // No. 5: wider apron on the bend into the parking aisle, then separate
  // grass plots at the front steps and a narrow walk along the building.
  pad(42470,[-5.48,-1.37,-2.95,-3.38,4,-3.38,10,-2.53,79,-2.53,
    82,-2.3,82,2.31,76,2.63,9.3,2.63,7.94,4.11,7.94,10.98,
    5.84,12.12,-4.9,12.12,-5.65,7.5],[1,2,3,9,10])
  pad(42470,[6.31,-8.13,82.51,-8.13,82.51,-6.29,6.31,-6.29],[0])
  for(const t of [18.75,45.21,71.64])
    pad(42470,[t-1.6,-6.29,t+1.6,-6.29,t+1.6,-2.53,t-1.6,-2.53],[1,3])
}

// Cars on the shop side of Polevaya 19A stand parallel to the driveway.
// A transverse row would point cars at the shop windows and cover the
// sidewalk. Leave both corners and the two approaches clear of bumpers.
export function shopParallel(w){
  const s=w.segments[59964]
  if(s?.a.x!==-5865.1||s.b.z!==-519.3||w.buildings[23165]?.addr!=='Полевая улица, 19А')return
  const point=(u,v)=>[s.a.x+s.dx*u-s.dz*v,s.a.z+s.dz*u+s.dx*v]
  const p=[point(4.5,2.1),point(95,2.1),point(92.6,5.64),point(5.5,5.64)].flat()
  courtApron(w,{p,kerbs:[[2,1.9,24.3],[2,26.8,56.9],[2,59.45,84.6]]})
  courtApron(w,{material:'stone',p:[...point(5.5,5.64),...point(92.6,5.64),
    -5775.38,-505.12,-5857.43,-501.63]})
  for(const u of [11.33,19.37,27.41,38.52,46.56,54.6,62.64,74.18,82.22,90.26]){
    const [x,z]=point(u,4)
    const place={x,z,yaw:Math.atan2(s.dx,-s.dz),parallel:true}
    w.layers.parking.insert(place,x,z)
    w.parking.push(place)
  }
}
