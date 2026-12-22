// The shared bend of the dirt track and the footpath stays at the same
// distance from №38. Neither road is extended across the other.
export const pavlenkoBends66=[
  [[18201],3365.1,238.5,3364.635,238.153],
  [[18201,18225],3349.8,259,3349.335,258.653],

  // Set back the three-point junction at the end of each garage aisle.
  [[5243,15930],2559.2,410,2559.589,410.145],
  [[5242,15930],2566.5,389.4,2566.734,389.487],
  [[5182,17555],2584.4,375.2,2584.601,374.657],
  [[5182,5185],2607,383.4,2607.244,382.696],
  [[5182,5186],2626,390.3,2626.243,389.596],
  [[5182,5187],2646.1,397.6,2645.917,396.841],
  [[5182,5184],2663.3,403.8,2664.423,403.515],
  [[6794,6795],3081.8,444.4,3081.77,444.648],
  [[6794,6796],3101.4,446.8,3101.369,447.048],

  // Retain the same junctions at the short returns in the other yards.
  [[10242],2597.1,-85.4,2596.561,-85.613],
  [[16906],2773.6,50.9,2773.1,51.62],
  [[5183],2724.5,159.8,2725.2,160.051],
  [[5184],2703.1,287.6,2703.529,287.209],
  [[18438],2801.5,403.1,2801.785,402.596],
  [[6931,6932],2917.1,-242.7,2916.956,-242.496],
  [[6931],2956,-218,2957.027,-218.305],

  // Both paths end at a registered shop or station threshold. End the navigation line one step before its wall.
  [[17547],2595.7,-16.9,2595.148,-17.109],
  [[17430],3238.3,-155.1,3238.687,-154.659]
]

// OSM 1553550214 shares two collinear nodes with row 116574341. The
// import simplified both long eaves to one line, enclosing the path.
// Retain the garage address and its original bounds for spatial queries.
export function garageGap66(w,box){
  const b=w.buildings[6512],s=w.segments[91426]
  if(b?.type!=='garages'||b.doors.length||b.volumes||b.p.length!==12||
      b.p[0]!==3241.8||b.p[11]!==405.6||s?.a.x!==3153.4||s.b.z!==412.2)return
  const p=b.p
  function section(ring){
    return {...b,...box(ring),p:ring,roofShape:'flat'}
  }
  // 1.5 m footpath, slightly flared at the change of direction on the north side.
  const west=section([3152.50,404.65,...p.slice(4),3151.85,412.095])
  const east=section([...p.slice(0,4),3154.15,404.88,3153.35,412.305])
  b.groundWings=b.volumes=[west,east]
  b.wingHeights=b.h
}

// Walk around the three stop poles, handrails and street signs. Original
// ends are kept on both sides, including the two adjacent shop links.
export const walkBends66={
  60947:[[9],[12,-.79],[15,-.79],[18]],
  62617:[[10],[13,.82],[16,.82],[19]],
  9971:[[2],[5,1.08],[7.5,1.08],[11]],
  36550:[[2.14,-.88],[3.86,-.88],[7]],
  89441:[[1.2,-.77],[2.05,-.77]],
  89442:[[8],[11.28,-.85],[12.72,-.85]],
  84467:[[7],[10,.72],[13,.72],[16]],
  87407:[[26],[29,.72],[33,.72],[36]],
  91634:[[19],[22,.72],[27,.72],[30]]
}
export function deferWalk66(w,s,index,rules=walkBends66,key='pending66'){
  const turns=rules[s.id]
  if(!turns)return false
  const path=turns.map(([u,d=0])=>[s.a.x+s.dx*u-s.dz*d,s.a.z+s.dz*u+s.dx*d])
  const batch=w[key]??=[]
  batch.push({s,index,rule:[null,...path,null]})
  return true
}
export function finishWalk66(w,vertex,finish,key='pending66'){
  if(!w[key])return
  w.pendingWalks=w[key]
  delete w[key]
  finish(w,vertex)
}
