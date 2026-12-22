import {edge} from './blocks.js'

// Centres of display rows relative to the OSM frontage, including a
// passage in line with each door. On Kokshaysky the row backs up against
// the footway. Elsewhere the car noses face out towards the parking aisle.
// All rows come after previously saved bays.
const plan=[
  [10163,3,7.794,10.175,5,0,.02488],
  [10163,3,37.825,10.913,12,0,.02488],
  [10163,3,69.16,11.683,5,0,.02488],
  [10186,1,11.116,11.094,5,1],
  [10186,1,29.52,10.949,4,1],
  [28931,3,9.03,7.684,6,1,-.0113],
  [28931,3,35.04,7.391,7,1,-.0113],
  [28930,3,6.99,7.387,4,1],
  [28930,3,21.811,7.245,4,1],
  [13550,1,18.897,4.156,10,1,.0137],
  [5242,0,20.851,6.421,7,1],
  [5242,3,6.096,4.023,3,1],
  [5242,3,21.997,4.023,3,1],
  [5759,2,16.744,4.132,5,1],
  [2655,10,17.216,6.3,5,1]
]
export function displayBays(w){
  if(w.doors[1268]?.b.id!==10163)return []
  return plan.map(([id,i,u,v,count,reverse,angle=0])=>{
    const f=edge(w.buildings[id].p,i)
    const p=f.point(u,v)
    return [-id,p.x,p.z,f.angle+angle+(reverse?Math.PI:0),count,true]
  })
}
