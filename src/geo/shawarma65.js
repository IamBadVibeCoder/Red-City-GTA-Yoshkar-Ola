import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {localFrame,clearanceTools,awning} from './civic-square.js'

// Facing the street, just past the low end of the ramp at No. 63.
// The till is in the trailer. The supermarket keeps its own entrances.
export function shawarma65(w,box){
  const site=w.sites.liebRow64?.main.b
  if(!site||w.sites.shawarma65)return
  const side=edge(site.p,8),q=side.point(20.5,3.12)
  const frame=localFrame(q.x,q.z,side.angle)
  const p=[[-2.52,0],[2.52,0],[2.52,-2.43],[-2.52,-2.43]].flatMap(([u,d])=>{
    const point=frame.at(u,d)
    return [point.x,point.z]
  })
  const b={id:w.buildings.length,type:'kiosk',p,...box(p),h:2.68,levels:1,doors:[],porches:[],
    estimated:true,foodTruck:true,shawarma65:frame,addr:site.addr}
  const t={...frame.at(0,-.96),name:'Шаурмичная',type:'fast_food',source:'shawarma65',
    building:b.id,estimated:true,addr:b.addr}
  const d={id:w.doors.length,b,tenants:[t],foodTruck:true,noGlass:true,estimated:true,
    x:frame.x,z:frame.z,nx:-frame.s,nz:frame.c,shawarma65:true}
  b.doors.push(d)
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  w.doors.push(d)
  w.layers.doors.insert(d,d.x,d.z)
  w.pois.push(t)
  w.layers.pois.insert(t,t.x,t.z)
  if(w.coverage){
    w.coverage.entrances++
    w.coverage.named++
    w.coverage.listed++
  }
  const {reserve,barrier,post}=clearanceTools(w)
  reserve(frame.at(-2.66,1.02),frame.at(2.66,1.02),2.22)
  barrier(frame.at(-.94,.214),frame.at(.94,.214),.044,1.056)
  awning(w,frame,-.98,.98,.014,.963,2.184,2.271)
  const near=localFrame(side.x,side.z,side.angle)
  b.front65=near
  const fence=u=>near.at(u,9.19-u*.0155)
  b.rails65=[[.68,17.19],[19.68,56.9]]
  for(const [a,c] of b.rails65)barrier(fence(a),fence(c),.046,.906)
  b.baySign=near.at(10.73,14.67)
  post(b.baySign,.041,2.224)
  // Two worn tracks from the parking strip meet at the central break.
  for(const line of [
    [[17.72,9.01],[18.58,9],[17.31,15.51],[16.4,15.53]],
    [[18.71,9],[19.6,8.99],[25.14,15.32],[24.07,15.34]],
    [[-.93,9.24],[.24,9.22],[5.97,15.61],[4.62,15.62]]
  ])courtApron(w,{material:'grit',p:line.flatMap(([u,d])=>{
    const v=near.at(u,d)
    return [v.x,v.z]
  })})
  w.sites.shawarma65=d
}

// Two asphalt bays separated by the verge under the traction wires.
// The signed space opposite the supermarket entrance stays available.
export function liebParking65(w){
  const s=w.segments[1929]
  if(!w.sites.cherryBays||s?.a.x!==3138||s.b.z!==-25.2||w.sites.liebParking65)return
  const site=w.sites.liebParking65={first:w.parking.length,count:4,pads:[]}
  const at=(t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]
  for(const [a,b] of [[7.31,20.44],[24.06,62.63]]){
    const p=[...at(a,3.23),...at(a+1.54,7.23),...at(b-1.54,7.23),...at(b,3.23)]
    const kerbs=a>20?[0,[1,0,22],[1,24.8,32.4],2]:[0,1,2]
    site.pads.push(courtApron(w,{p,kerbs}))
  }
  for(const t of [14.3,29.52,37.87,46.22]){
    const [x,z]=at(t,5.32)
    const p={x,z,yaw:Math.atan2(s.dx,-s.dz),parallel:true,occupancy:.72}
    w.parking.push(p)
    w.layers.parking.insert(p,x,z)
  }
  // Old saves reference the original pole keys. Leave all wire supports
  // on the verge, not in the two cut-outs.
  s.poleChain=[[8.15,8.52],[41,8.74],[72,4.16]]
  s.poleKeys={8.15:'lamp_31472_388',41:'lamp_31654_137'}
}
