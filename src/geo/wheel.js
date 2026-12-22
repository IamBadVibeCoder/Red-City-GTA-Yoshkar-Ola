// OSM 1388158311, long axis measured between the short edges of b30262.
// Local u follows the rim northwards, d looks out towards the river.
export const wheel={
  x:27.4,z:-187.75,angle:Math.atan2(-31.7,6.65),
  count:18,radius:16.19,axle:22.45,drop:2.28
}
export const wheelTicket={
  x:39.08,z:-190.2,label:'Колесо обозрения',price:350,radius:3.3,duration:72
}
const c=Math.cos(wheel.angle),s=Math.sin(wheel.angle)
const interval=wheelTicket.duration/wheel.count
export function wheelPoint(u,d){
  return {x:wheel.x+u*c-d*s,z:wheel.z+u*s+d*c}
}
export function localWheel(x,z){
  const u=x-wheel.x,v=z-wheel.z
  return {u:c*u+s*v,d:-s*u+c*v}
}
export function wheelPass(seconds){
  const next=Math.ceil(seconds/interval),start=next*interval
  return {index:next%wheel.count,start,end:start+wheelTicket.duration}
}
export function wheelAngle(seconds,index=0){
  return Math.PI*2*((seconds%wheelTicket.duration)/wheelTicket.duration-index/wheel.count)
}
export function wheelSeat(pass,seconds){
  const a=wheelAngle(seconds,pass.index)
  const p=wheelPoint(Math.sin(a)*wheel.radius,0)
  return {...p,y:wheel.axle-Math.cos(a)*wheel.radius-wheel.drop,
    yaw:wheel.angle+Math.PI,progress:Math.min(1,Math.max(0,
      (seconds-pass.start)/wheelTicket.duration))}
}

export function wheelClearance(x,z){
  if(Math.abs(x-wheel.x)>45||Math.abs(z-wheel.z)>27)return false
  const p=localWheel(x,z)
  return Math.abs(p.u)<21&&p.d>-10&&p.d<17||Math.abs(p.u)<7.8&&p.d>=17&&p.d<39.4
}
export const wheelLamps=[[-3.72,12.77],[7.54,12.77]]
export function wheelHit(x,z,radius,ray=0){
  if(Math.abs(x-wheel.x)>23+radius||Math.abs(z-wheel.z)>24+radius)return false
  const {u,d}=localWheel(x,z),a=Math.abs(u),b=Math.abs(d)
  if(ray<3.86)for(const [x,z] of wheelLamps)if((x-u)**2+(z-d)**2<(.13+radius)**2)return true
  if(ray<=4.05&&a<6.45+radius&&b<5.85+radius)return true
  if(ray<=3.35&&Math.abs(u-4.8)<1.45+radius&&Math.abs(d-8.6)<1.05+radius)return true
  if(a<1.6+radius&&d>=5.74-radius&&d<=11.41+radius&&ray<1.14+(11.41-d)*.713)return true
  if(ray<=.86&&Math.abs(a-10.31)<.87+radius&&Math.abs(b-5.3)<.91+radius)return true
  if(ray<=22.45){
    const t=ray/wheel.axle
    if(Math.abs(a-10.31*(1-t))<.38+radius&&Math.abs(b-(5.3-2.89*t))<.38+radius)return true
  }
  return ray>21.86&&ray<23.16&&a<1.16+radius&&b<2.84+radius
}
