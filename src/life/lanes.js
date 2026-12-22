import {abs,min,max,clamp,sin,cos,atan2,point,vehicleWidth,vehicleLength,distance2} from './math.js'

// Width alone cannot tell an extra through lane from a turn pocket.
// Use only OSM sections with a known, unambiguous allocation. Keep
// single lanes, service roads and two-way 2+1 sections on the old path.
const layouts=new WeakMap()
export function carriageway(s){
  const r=s.r
  if(layouts.has(r))return layouts.get(r)
  const lanes=Number(r.lanes)
  const count=r.oneway?lanes:lanes*.5
  const w=r.width/lanes
  const profile=r.drive&&r.type!=='service'&&Number.isInteger(count)&&
    count>=2&&count<=4&&w>=2.8&&w<=4.24?
    {count,w,left:(r.oneway?-r.width:0)*.5+w*.5,right:(r.width-w)*.5}:null
  layouts.set(r,profile)
  return profile
}

// The one-way approaches to a wide junction can briefly grow to five
// or six marked lanes. Preserve each centre instead of merging every
// incoming stream onto the middle of the asphalt at that boundary.
const wide=new WeakMap()
export function paintedLanes(s){
  const r=s.r
  if(!r.oneway||r.lanes<5||r.lanes>6)return carriageway(s)
  if(wide.has(r))return wide.get(r)
  const count=Number(r.lanes),w=r.width/count
  const p=r.drive&&r.type!=='service'&&(count===5||count===6)&&w>=2.8&&w<=4.24?
    {count,w,left:(w-r.width)*.5,right:(r.width-w)*.5}:carriageway(s)
  wide.set(r,p)
  return p
}

function closest(profile,d){
  return profile.left+profile.w*clamp(Math.round((d-profile.left)/profile.w),0,profile.count-1)
}

const network=new WeakMap()

// Short OSM links often just mark a driveway, crossing or sign. Follow
// those splits while the lane count and heading agree. Only start a
// separate lane if the usable approach contains several car lengths.
function straightLength(s,profile,node){
  let d=0
  for(let i=0;i<6&&d<45;i++){
    let next=null
    const sign=s.b===node?1:-1
    for(const a of node.links){
      if(a===s||!!a.r.oneway!==!!s.r.oneway)continue
      const dir=a.a===node?1:-1
      if(a.r.oneway&&sign!==dir)continue
      if((s.dx*a.dx+s.dz*a.dz)*dir*sign<.964)continue
      if(paintedLanes(a)?.count!==profile.count)continue
      next=a
      break
    }
    if(!next)break
    d+=next.len
    s=next
    node=s.a===node?s.b:s.a
  }
  return d
}
export function runningLanes(s){
  const profile=paintedLanes(s)
  if(!profile||s.len>=45)return profile
  if(network.has(s))return network.get(s)
  const length=s.len+straightLength(s,profile,s.a)+straightLength(s,profile,s.b)
  const result=length>=45?profile:null
  network.set(s,result)
  return result
}

export function assignLane(c,s,t,dir){
  if(!c.route||c.parked||c.siren||c.bike)return
  const profile=runningLanes(s)
  if(!profile)return
  // Reuse a driver's stable preference. Lane choice must not advance
  // the random stream shared with nearby walkers and stop queues.
  const bias=c.route.freight ? .69 : clamp((c.priority??.5)+(.99-c.style)*.53,0,.999)
  const offset=profile.left+Math.floor(bias*profile.count)*profile.w
  const p=point(s,t,dir*offset)
  c.x=p.x
  c.z=p.z
  c.route.lane=offset
}

function clearGap(life,c,s,dir,to,from,distance){
  const u=s.dx*dir,v=s.dz*dir
  const ahead=vehicleLength(c)*.5,width=vehicleWidth(c)*.5
  const duration=distance/max(c.speed,5)
  for(const other of life.cars){
    if(c===other||distance2(c,other)>(distance+34)**2)continue
    const x=other.x-c.x,z=other.z-c.z,lead=x*u+z*v
    if(lead< -29||lead>distance+14)continue
    const side=z*u-x*v+from
    const near=width+vehicleWidth(other)*.5+.47
    if(side<min(from,to)-near||side>max(from,to)+near)continue
    const align=sin(other.yaw)*u-cos(other.yaw)*v
    const travel=(other.speed||0)*align
    const spacing=ahead+vehicleLength(other)*.5+2.35
    const projected=lead+(travel-max(5,c.speed))*min(duration,2.7)
    if(lead<=0){
      if(max(lead,projected)>-spacing-max(0,travel)*.46)return false
    }else if(min(lead,projected)<spacing+c.speed*.38)return false
  }
  return true
}

function shift(life,c,route,from,to,defaultLimit){
  const {s,dir}=route
  if(c.weave||c.manoeuvre||c.route.freight===2)return false
  const u=dir*s.dx,v=dir*s.dz
  const running=sin(c.yaw)*u-cos(c.yaw)*v
  const t=(c.x-s.a.x)*s.dx+(c.z-s.a.z)*s.dz
  const remain=dir>0?s.len-t:t
  const distance=abs(to-from)
  const length=max(16,3.14*distance+3.1,c.speed*1.72)
  const depth=length+max(4,c.speed*.55)
  if(running<.935||remain<depth+12||!clearGap(life,c,s,dir,to,from,depth))return false
  const control=depth-length
  const indicate=Math.sign(to-from)
  for(let i=0;i<=5;i++){
    const f=i/5,lat=from+(to-from)*f*f*(3-2*f)
    const p=point(s,t+dir*(control+f*length),dir*lat)
    const k=(to-from)*6*f*(1-f)/length
    p.signal=indicate
    p.limit=min(defaultLimit,13.8)
    p.yaw=atan2(u-v*k,-v-u*k)
    route.points.push(p)
  }
  return true
}

// Prepare an approach before constructing the turn spline. Preserve a
// lane through OSM node splits and use the nearest lane after a merge.
export function lanesFor(life,c,route,exit,turn,defaultIn,defaultOut){
  if(c.bike)return null
  const {s,dir}=route,next=exit.s
  const current=runningLanes(s),out=runningLanes(next)
  if(!current&&!out)return null
  const side=((c.z-s.a.z)*s.dx-(c.x-s.a.x)*s.dz)*dir
  let entry=current?route.lane??closest(current,side):dir*defaultIn
  let missed=false
  if(current&&turn){
    const target=turn<0?current.left:current.right
    if(abs(entry-target)>.65){
      if(shift(life,c,route,entry,target,route.cap))entry=target
      else missed=true
    }
  }
  let leave=out?turn<0?out.left:turn>0?out.right:closest(out,entry):exit.dir*defaultOut
  // Where a two-lane arm joins two lanes of a divided highway, nearest
  // alone maps both drivers to the leftmost lane. Match the ordinal.
  const pair=current?.count===2&&out?.count===2&&s.r.oneway&&!next.r.oneway&&exit.dot>.964&&
    s.len>=45&&next.len>=45&&s.r.name&&s.r.name===next.r.name&&next.r.width>=12&&
    !route.freight&&!c.transit&&!s.r.fitted&&!next.r.fitted&&!s.r.river&&!next.r.river
  if(pair)leave=entry<0?out.left:out.right
  // At the abutment the avenue can widen by a fraction of a metre.
  // Don't steer a wide body into the guardrail on the last span.
  // Resume the full lane width beyond the bridge.
  if(s.r.river&&current&&out&&!turn&&abs(leave-entry)<.83&&abs(leave)>abs(entry))
    leave=entry
  route.lane=out?leave:null
  return {entry:entry*dir,leave:leave*exit.dir,missed,pair}
}
