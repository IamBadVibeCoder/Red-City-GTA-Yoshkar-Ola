
// The south-facing porch fronts of number 11 have a lawn and pavement.
// Move the existing service lane into the photographed asphalt loop,
// keeping both vehicle and footway ends attached at their original node.
export const lesnayaTurn71=[
  [[6215,12304],-8596.9,352.3,-8599.81,366.94],
  [[6215],-8563.5,355,-8570.74,368.96],
  [[6215],-8560.9,357.8,-8568.41,371.54]
]

const point=(s,t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]
const spaces=[
  [16931,40001,14.64,6.37,5],
  [16931,40003,21.21,6.38,4],
  [16931,40003,36.16,6.38,6],
  [16933,47097,10.48,-6.37,2],
  [16933,47098,28.51,-6.37,6],
  [16933,47098,47.02,-6.37,7],
  [16933,47098,58.64,-6.37,1],
  [16932,47100,83.5,-5.935,4]
]
export function lesnayaParking71(w){
  if(!w.sites.mosolova71||w.sites.lesnayaBays71||w.segments[40001].a.z!==366.94)return []
  const site=w.sites.lesnayaBays71={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  for(const [house,id,t,d,n]of spaces){
    const s=w.segments[id],side=Math.sign(d),yaw=Math.atan2(s.dz*side,s.dx*side)
    out.push([-house,...point(s,t,d),yaw,n,true,'unmarked',.62])
    site.groups.push({house,id,t,d,n})
    site.count+=n
  }
  return out
}
