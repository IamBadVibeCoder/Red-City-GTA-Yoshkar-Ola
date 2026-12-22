import {at as shore,campusAt,campusRails,campusLanterns,lanterns,rail,rails} from './east-rim.js'
import {edge} from './blocks.js'
import {clearanceTools,localFrame,entranceFrame} from './civic-square.js'

// Two low ranges on the river have a pedestrian passage *between* their
// footprints. The short top floor already has an OSM building:part with a
// 3.80 m clearance. Do not join the footprints or occupy the passage.
export function cheeseCourtIndex(world){
  const [quay,street,daisy,joy]=world.doors.slice(1844,1848)
  if(quay?.b.id!==20390||quay.b!==street?.b||quay.b!==daisy?.b||
    joy?.b.id!==20391||street.tenants[0]?.type!=='cheese')return
  const {move,steps,reserve,post,barrier}=clearanceTools(world)
  for(const b of [quay.b,joy.b]){
    b.cheeseCourt=b===quay.b?'dairy':'medical'
    b.h=8.78
    for(const s of b.spans||[])s.h=b.h
    for(const i of [1,3]){
      const f=edge(b.p,i),v=i===1?6.08:2.33
      reserve(f.point(0,v),f.point(f.length,v),v*2+.037)
    }
  }
  if(world.areas[2392]?.p[434]===953){
    world.sites.eastRim=true
    // At the MFC the last segment follows the top of the actual stair.
    // Keep its graph links, but let archiveQuay supply the visible treads.
    const flight=world.segments[69304]
    if(flight?.r.type==='steps'&&flight.a.x===967&&flight.b.x===955.5&&flight.b.z===452.5)
      flight.quaySteps=true
    for(const [a,b] of rails)barrier(shore(a,rail),shore(b,rail),.132,1.228)
    for(const u of lanterns){
      const p=shore(u,rail+.549)
      post(p,.166,5.86)
      for(const k of [-1,1])world.sites.civicLamps.push({...shore(u+k*.462,rail+.549),y:4.968,eastRim:true})
    }
    for(const [a,b] of campusRails)barrier(campusAt(a,rail),campusAt(b,rail),.132,1.228)
    for(const u of campusLanterns){
      post(campusAt(u,rail+.549),.166,5.86)
      for(const k of [-1,1])world.sites.civicLamps.push({...campusAt(u+k*.462,rail+.549),y:4.968,eastRim:true})
    }
    reserve(campusAt(18.9,14.53),campusAt(177,14.53),19.33)
    reserve(shore(.3,11.379),shore(248,11.379),13.11)
  }
  function locate(d,i,u){
    const e=edge(d.b.p,i),p=e.point(u)
    move(d,localFrame(p.x,p.z,e.angle))
  }
  // The cheese shop itself has both exits. The other occupants of the
  // river-side lobby have never been confirmed on the street side.
  locate(street,3,1.812)
  street.exitLabel='На улицу Эшкинина'
  quay.exitLabel='На набережную'
  street.alternate=quay.id
  quay.tenants.push(street.tenants[0])
  locate(daisy,1,6.192)
  locate(joy,1,17.968)
  for(const d of [quay,street,daisy,joy])d.noGlass=true
  steps(street,1.103,.447,3,1.776,2.707)
  steps(quay,1.449,.738,5,1.777,3.362)
  steps(daisy,1.351,.434,3,1.776,2.744)
  steps(joy,1.313,.388,3,1.776,2.762)
  const {at}=entranceFrame(quay)
  barrier(at(-9.24,2.176),at(-1.48,2.176),.063,1.665)
  barrier(at(-9.24,.024),at(-9.24,2.176),.063,1.665)
  post(at(-6.34,4.369),.307,1.57)
  const wall=entranceFrame(street)
  barrier(wall.at(1.753,.714),wall.at(6.376,.714),.619,.334)
}
