import { clamp } from '../life/math.js'

// Windshield-local coordinates work for both the steep bus screen and
// the swept-back glass of a hatchback. Four quads share the lamp mesh.
function sweep(start,corners,s,put) {
  const [a,b,c,d]=corners
  const theta=.144+1.317*s, dx=Math.cos(theta), dy=Math.sin(theta)
  const xScale=b[0]-a[0], yScale=Math.hypot(d[1]-a[1],d[2]-a[2])
  const reach=Math.min(xScale*.432,yScale*.879)
  let index=start
  for (const pivot of [.075,.544]) {
    const point=(t,width)=>{
      const u=pivot+(dx*t*reach-dy*width)/xScale
      const v=.069+(dy*t*reach+dx*width)/yScale
      const left=a[0]+(d[0]-a[0])*v
      const right=b[0]+(c[0]-b[0])*v
      put(index++,left+u*(right-left),a[1]+(d[1]-a[1])*v+.012,a[2]+(d[2]-a[2])*v-.022)
    }
    point(0,-.008)
    point(.64,-.008)
    point(.64,.008)
    point(0,.008)
    point(.29,-.014)
    point(1,-.014)
    point(1,.014)
    point(.29,.014)
  }
}

export function fitWipers(batch,detailed){
  const front=detailed.userData.windows?.find(p=>p.bit===4)
  if(!front)return null
  const start=batch.pos.length/3, points=[]
  sweep(start,front.corners,0,(_,x,y,z)=>points.push([x,y,z]))
  for(let i=0;i<points.length;i+=4)batch.quad(0x171b1c,points[i],points[i+1],points[i+2],points[i+3])
  return {start,corners:front.corners,phase:0,value:0}
}

export function updateWipers(lamps,car,dt){
  const w=lamps.wipers
  if(!w)return
  const wet=car.hp>0&&!car.parked&&!(car.glassOut&16)&&car.rain>.06
  if(!wet&&w.phase<=0&&w.value===0){w.phase=0;return}
  // A light shower calls for intermittent sweeps. Give each driver
  // a slightly different motor speed and a repeatable pause setting.
  const rain=clamp(car.rain,0,1)
  const driver=car.priority??.5
  const rate=wet?(.75+.46*rain)*(.927+.146*driver):1.55
  w.phase+=dt*rate
  if(w.phase>=1){
    const idle=clamp((.55-rain)*2,0,1)
    w.phase=wet?w.phase%1-idle*(.84+driver*1.76):0
  }else if(!wet&&w.phase<0)w.phase=0
  const value=w.phase<=0?0:(1-Math.cos(w.phase*2*Math.PI))*.5
  if(w.value===value)return
  const pos=lamps.geometry.attributes.position
  sweep(w.start,w.corners,value,(i,x,y,z)=>pos.setXYZ(i,x,y,z))
  pos.needsUpdate=true
  w.value=value
}

// A short expanding plume for each rear wheel. One draw together with
// the pools of headlight spill and the tyre contact patches.
export function fitSpray(b,alpha,w,span){
  const plumes=[]
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const start=alpha.length
    const base=side*(w-.11),z=span*.5
    b.quad(0xd0d5d5,[base,0,z],[base,.2,z],[base,.2,z+.5],[base,0,z+.5])
    alpha.push(0,0,0,0)
    plumes.push({start,side,base,z,delay:i*.2+(side<0?.075:0)})
  }
  return plumes
}

export function updateSpray(pools,c,time,night){
  const active=clamp((c.speed-5)*.064,0,1)*clamp((c.rain-.143)*1.34,0,1)
  if(!active&&!pools.spraying)return
  pools.spraying=!!active
  const {attr,spray}=pools, pos=pools.mesh.geometry.attributes.position
  for(const {start,side,base,z,delay} of spray) {
    const t=(time*2.88+delay)%1
    const x=base+side*(.053+t*.344)
    const y=.066+Math.sin(Math.PI*t)*(.105+.236*active)
    const along=z+.215+t*(.81+1.559*active)
    const w=.083+t*(.352+active*.148),h=.086+t*.205
    const depth=.162+t*.222
    pos.setXYZ(start,x-w,y-h,along+depth)
    pos.setXYZ(start+1,x+w,y-h,along-depth)
    pos.setXYZ(start+2,x+w,y+h,along)
    pos.setXYZ(start+3,x-w,y+h,along+2*depth)
    const opacity=(1-t)*active*(.272-.165*night)
    for(let i=start;i<start+4;i++)attr.setW(i,opacity)
  }
  pos.needsUpdate=true
  attr.needsUpdate=true
}
