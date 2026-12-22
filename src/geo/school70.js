import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {courtApron} from './court-aprons.js'

// In the older street export the cul-de-sac crossed the south gym.
// Keep both segment IDs and take the lane round the new wall.
export const schoolLane=[
  [[6208],-8380.5,327.9,-8380.698,331.355],
  [[6208],-8224.9,336.8,-8225.098,340.255]
]
// The old service axis is a convenient stationary frame for the January
// 2025 extension. u is eastward, v northward. The school to the southeast
// (b8934) and the kindergarten north of the fence are separate buildings.
export const schoolAngle=Math.atan2(8.9,155.6)
const c=Math.cos(schoolAngle),s=Math.sin(schoolAngle)
export const schoolPoint=(u,v)=>({x:-8380.5+c*u+s*v,z:327.9+s*u-c*v})
function polygon(points){
  return points.flatMap(([u,v])=>{
    const {x,z}=schoolPoint(u,v)
    return [x,z]
  })
}
const walls=[
  [34.48,.91],[67.56,.91],[67.56,20.72],[66.58,20.72],[66.58,42.96],[67.61,42.96],
  [67.61,84.8],[119.77,84.8],[119.77,82.48],[123.72,82.48],[123.72,69.19],
  [152.11,69.19],[152.11,107.66],[130.13,107.66],[130.13,102.59],[123.36,102.59],
  [123.36,100.51],[48.76,100.51],[48.76,75.44],[52.6,75.44],[52.6,45.68],
  [45.46,45.68],[45.46,43.32],[40.48,43.32],[40.48,20.72],[34.48,20.72]
]
// The public address marker is near the south end of this wall. The
// yellow entrance on the photograph fills the 19.8 m end of the wing.
// Place the old door before its steps, shelter and posts are generated.
export function schoolDoor70(w,d){
  if(w.segments[39984]?.a.z!==schoolLane[0][4]||d.id!==7488||d.b.id!==8934)return
  const side=edge(polygon(walls),1)
  d.oldSchool70={x:d.x,z:d.z}
  movePoint(w.layers.doors,d,{...side.point(side.length/2),nx:side.nx,nz:side.nz})
}

export function school70(w,box){
  const old=w.buildings[8934],lane=w.segments[39984]
  if(!w.sites.molodyozhnaya68||w.sites.ruemSchool70||old?.addr!=='улица Шумелёва, 14'||
    !old.doors[0]?.oldSchool70||lane?.a.z!==schoolLane[0][4]||lane.b.z!==schoolLane[1][4])return
  const p=polygon(walls)
  const b={id:w.buildings.length,p,...box(p),doors:[],porches:[],estimated:true,
    type:'school',addr:old.addr,color:'#e4e1d3',roof:'#555c62',roofShape:'flat',
    h:11.42,levels:3,school70:true}
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  const site=w.sites.ruemSchool70={wing:b,school:old,front:old.doors[0],pads:[]}
  b.schoolCampus=old.id
  site.bin={...schoolPoint(110.87,11.46),kind:'bin',angle:schoolAngle+Math.PI*.5}
  const d=site.front
  old.doors.splice(old.doors.indexOf(d),1)
  b.doors.push(d)
  d.b=b
  const [t]=d.tenants
  movePoint(w.layers.pois,t,{building:b.id,x:d.x-2.7*d.nx,z:d.z-2.7*d.nz})

  // Continuous paved gaps on the west and north of the older block,
  // with an island within the delivery loop and a paved portal at 7488.
  function pad(points,material='tar',holes){
    site.pads.push(courtApron(w,{p:polygon(points),material,holes:holes?.map(polygon)}))
  }
  pad([[29.14,-1.03],[72.94,-1.03],[72.94,.91],[29.14,.91]],'stone')
  pad([[67.61,.91],[75.12,.91],[75.12,19.1],[67.61,19.1]],'stone')
  pad([[67.61,19.1],[107.5,19.1],[107.5,14.18],
    [75.12,14.18],[75.12,1.22],[111.98,1.22],[111.98,14.61],[128.91,14.61],
    [128.91,1.22],[133.41,1.22],[133.41,12.77],[151.71,12.77],
    [151.71,1.22],[156.86,1.22],[156.86,109.6],[152.49,109.6],
    [152.49,68.66],[123.08,68.66],[123.08,82.11],[119.08,82.11],
    [119.08,84.29],[68.07,84.29],[68.07,42.62],[67.12,42.62],[67.12,21.08],[67.61,21.08]],
    'tar',[
      [[73.21,19.64],[108.4,19.64],[108.4,15.25],[132.36,15.25],[132.36,51.25],
       [154.01,51.25],[154.01,62.76],[92.67,62.76],[92.67,51.51],[121.01,51.51],
       [121.01,35.18],[73.21,35.18]],
      [[74,35.77],[120.38,35.77],[120.38,50.79],[93.08,50.79],[93.08,37.98],[74,37.98]]])
  pad([[14.5,40.86],[33.1,40.86],[33.1,109.43],[40.1,118.66],
    [17.02,118.66],[20.82,109.42],[20.82,45.31],[14.5,45.31]],'tar',[
      [[25.33,51.39],[26.74,49.12],[28.51,49.12],[29.58,51.39],[29.58,94.34],
       [28.45,96.04],[26.64,96.04],[25.33,94.34]]])
  pad([[29.14,.91],[34.1,.91],[34.1,21.16],[40.07,21.16],[40.07,43.57],
    [45.02,43.57],[45.02,46.13],[52.21,46.13],[52.21,75.03],[48.38,75.03],
    [48.38,100.91],[123.02,100.91],[123.02,103.05],[129.77,103.05],[129.77,108.21],
    [152.49,108.21],[152.49,109.6],[125.69,109.6],[125.69,105.14],[45.5,105.14],
    [45.5,73.07],[49.74,73.07],[49.74,48.76],[37.16,48.76],[37.16,35.85],
    [33.1,35.85],[33.1,18.42],[29.14,18.42]],'stone')
}

export const schoolOval={angle:-1.49021,x:-8189.9,z:263.28,length:120.74,depth:44.25,basket:37.19,field:-6.48}
const {angle:pitchAngle}=schoolOval
const trackPoint=u=>[schoolOval.x+u*Math.cos(pitchAngle),schoolOval.z+u*Math.sin(pitchAngle)]
// The neighbouring kindergarten shares the northern drive. Keep the
// two covered verandas on its side of the road, facing the door.
export const ruemField={
  rows:[
    ['field',...trackPoint(schoolOval.field),pitchAngle,60,31.42,1790,0,1],
    ['veranda',-8281.49,155.72,-3.079416,10.22,4.65,-2,0,0],
    ['veranda',-8256.46,157.28,-3.079416,6.43,4.65,-2,0,1]
  ],
  paths:[
    [-8280.85,158.11,-8282.41,158.01,-8284.09,185.48,-8282.51,185.59],
    [-8255.83,159.67,-8257.39,159.57,-8259.07,187.17,-8257.56,187.28]
  ],
  benches:[[...polygon([[110.93,9.79]]),schoolAngle+Math.PI*.5]],beds:[],rails:[]
}
export function schoolPitch(world,p){
  if(p.kind==='court'){
    // Preserve the original basketball asset number in the northern bay.
    const [x,z]=trackPoint(schoolOval.basket)
    p.x=x
    p.z=z
    p.ang=pitchAngle+Math.PI*.5
    p.c=Math.cos(p.ang)
    p.s=Math.sin(p.ang)
    p.width=26.42
    p.depth=14.16
    p.style=1
    p.schoolBasket=true
    world.sites.schoolCourt70=p
  }else if(p.kind==='field')p.ruemTrack=true
}

const ca=Math.cos(pitchAngle),sa=Math.sin(pitchAngle)
export function schoolHardCourt(w,x,z,r=0){
  if(x<-8217-r||x>-8163+r||z<201-r||z>326+r||!w.sites?.schoolCourt70)return false
  const dx=x-schoolOval.x,dz=z-schoolOval.z,a=dx*ca+dz*sa,b=dz*ca-dx*sa
  if(Math.abs(a-schoolOval.basket)<7.935+r&&Math.abs(b)<14.47+r)return true
  const R=Math.hypot(Math.max(0,Math.abs(a)-37.42),b)
  return R>=18.34-r&&R<=21.86+r
}
