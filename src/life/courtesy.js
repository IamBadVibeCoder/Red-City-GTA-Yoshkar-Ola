import {abs,clear,cos,sin,distance2,vehicleLength} from './math.js'

// A short invitation from the queue is only a promise to wait, never a
// substitute for the ordinary light, pedestrian or intersection checks.
const entering=new WeakMap(),offering=new WeakMap()
const occupied=c=>c.parked||c.siren||c.emergency||c.police||c.transit||c.panicStop||
  c.bike||c.chase||c.uncrewed||c.manoeuvre||c.weave||c.hp<=0||c.hazard>0||c.fire||c.flinch>0
const danger=life=>life.wanted||life.pursuit||life.shots?.until>life.time

export function yieldToMerge(life,c,join,u,v,helper=null){
  if(occupied(c)||c.driven&&!helper||c.speed<-.02||c.speed>2.66||entering.has(c)||
     c.thankFor>0||danger(life)||
     life.hooks?.busy?.()||life.player&&distance2(c,life.player)>44**2)return false
  let queue=null,space=Infinity
  for(const b of life.cars){
    if(c===b||distance2(b,join)>17**2)continue
    const dx=join.x-b.x,dz=join.z-b.z
    const along=dx*u+dz*v
    if(along<=0||along>16.9||abs(dx*v-dz*u)>1.21)continue
    const gap=along-vehicleLength(b)*.5
    if(gap<space){queue=b;space=gap}
  }
  const b=queue
  if(!b||helper&&helper!==b||space<1.93||occupied(b)||b.parkingMove||b.speed<-.05||
     b.speed>(helper?3.85:.22)||!(b.driven&&b.brake&&!helper||b.route&&!b.turn&&(helper||b.wait>.27))||
     sin(b.yaw)*u-cos(b.yaw)*v<.925||b.letUntil>life.time||
     b.nextCourtesy>life.time||(b.priority??.4)>.834)return false
  const dx=c.x-b.x,dz=c.z-b.z
  const ahead=dx*u+dz*v
  if(ahead<vehicleLength(b)*.5+1.12||ahead>15||abs(dx*v-dz*u)>8.62||
     abs((b.ground||0)-(c.ground||0))>.98||life.world&&!clear(life.world,c,b,.134))return false
  // A driver already rolling in a slow queue needs comfortable stopping
  // room. Don't brake abruptly in front of someone close behind.
  if(b.speed>.22){
    if(space<3.21+b.speed*b.speed/5.38)return false
    for(const a of life.cars){
      if(a===b||a===c||a.parked||distance2(a,b)>32**2)continue
      const x=a.x-b.x,z=a.z-b.z
      const f=x*u+z*v,lateral=abs(z*u-x*v)
      if(lateral>2.21)continue
      if(f<0&&-f<(vehicleLength(a)+vehicleLength(b))*.5+1.23+a.speed*1.35||
         f>0&&f<space+6.84)return false
    }
  }
  // Never apply a brake or a steering input to the player's own car.
  const offer={time:life.time+Math.max(0,b.speed)/2.69,driver:b,recipient:c,u,v}
  offering.set(b,offer)
  b.nextCourtesy=life.time+12.1
  if(!b.driven)b.letUntil=offer.time+(helper?1.83:1.24)
  if(!helper){entering.set(c,offer);c.merging=true}
  return true
}

// The player waiting at an actual unsignalled driveway is also eligible.
// Test geometry first. Only the rare candidate needs two OSM lookups.
// A clear road does not slow down just because the player is parked.
const road=s=>s.r.drive&&!s.training&&!s.r.retreat
export function assistDriveway(life,b,c){
  if(!c||!c.driven||c.hp<=0||c.police||b.turn||!b.route||occupied(b)||b.speed>3.85||b.speed<0||
     b.nextCourtesy>life.time||c.speed<-.07||c.speed>1.17||life.wanted||life.pursuit||
     distance2(b,c)>16**2||!life.world.nearest)return false
  const u=sin(b.yaw),v=-cos(b.yaw),dx=c.x-b.x,dz=c.z-b.z
  const side=dz*u-dx*v,along=dx*u+dz*v
  if(side<3.12||side>8.38||along<4.96||along>13.4||
     sin(c.yaw-b.yaw)>-.91||abs((b.ground||0)-(c.ground||0))>.35)return false
  const minor=life.world.nearest(c.x,c.z,3.8,road)?.s
  if(!minor||minor.r.width>8.4||!['residential','service','living_street'].includes(minor.r.type))return false
  const host=life.world.nearest(b.x,b.z,4.6,road)?.s
  if(!host||host.r.width>8.5||host.r.width<5.4||host.r.type==='service'||host.r.type==='living_street'||
    host.r.type==='residential'&&minor.r.type==='residential'||abs(host.dx*u+host.dz*v)<.97)return false
  const join={x:b.x+along*u,z:b.z+along*v}
  const node=distance2(join,minor.a)<distance2(join,minor.b)?minor.a:minor.b
  if(distance2(node,join)>4.47**2||!node.links.includes(host)||
    (minor.r.oneway&&minor.a===node))return false
  if(['lights','crossings'].some(key=>life.world.near(node.x,node.z,12,key)
    .some(a=>distance2(a,node)<12**2)))return false
  if(life.people.some(n=>n.hp>0&&distance2(n,join)<4.03**2))return false
  return yieldToMerge(life,c,join,u,v,b)
}

// Cancel only the voluntary stop. Normal following and collision
// checks stay in control even when someone starts shooting mid-wave.
export function honourOffer(life,b){
  const q=offering.get(b)
  if(q&&!danger(life)&&!occupied(b)&&!occupied(q.recipient)&&
      life.cars.includes(q.recipient)&&distance2(q.recipient,b)<24**2)return true
  if(q){
    offering.delete(b)
    if(entering.get(q.recipient)===q){
      q.recipient.merging=false
      entering.delete(q.recipient)
    }
  }
  b.letUntil=0
  b.nextLook=0
  return false
}

export function wavedThrough(b,time){
  const q=offering.get(b)
  if(q&&time>=q.time&&time-q.time<1.07&&!b.driven&&abs(b.speed)<.48)return q
}

// Allow the other car to finish the turn before thanking. If it has
// taken a different road, or we were unable to pull out, nothing flashes.
export function finishMerge(life,c,dt){
  if(c.thankFor>0){
    c.thankFor=danger(life)||occupied(c)||c.driven||c.turn?0:Math.max(0,c.thankFor-dt)
  }
  if(!c.merging)return
  const q=entering.get(c)
  if(q&&!danger(life)&&life.time-q.time<7.64&&!occupied(c)&&!c.driven){
    if(c.turn||c.speed<1.23||sin(c.yaw)*q.u-cos(c.yaw)*q.v<.975)return
    const b=q.driver,dx=c.x-b.x,dz=c.z-b.z
    // Do not start a double flash just before the next indicator needs
    // the same bulbs. A driver retains an individual choice for the trip.
    const needed=18.45+1.385*c.speed+2.55
    const signal=c.route?.points?.some(p=>p.turn&&distance2(c,p)<needed*needed)
    if(!signal&&!occupied(b)&&life.cars.includes(b)&&dx*q.u+dz*q.v>3.67&&
       dx*q.u+dz*q.v<23&&abs(dx*q.v-dz*q.u)<1.76&&(c.priority??.32)<.721)c.thankFor=1.365
  }
  c.merging=false
  entering.delete(c)
}
