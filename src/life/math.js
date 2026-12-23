import {transitLength,transitWidth} from './transit-doors.js'
import {heavyFor} from '../vehicles/heavy-spec.js'
import {commuter,imported} from '../vehicles/chassis.js'
export const { sin, cos, abs, atan2, sqrt, min, max, PI, hypot } = Math
export const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v
export const distance2 = (p, q) => (p.x - q.x) ** 2 + (p.z - q.z) ** 2
export const gap = (p, q) => sqrt(distance2(p, q))
export const yawTo = (p, q) => atan2(q.x - p.x, p.z - q.z)
export const angle = rad => atan2(sin(rad), cos(rad))
export const point = (s, t, right = 0) => ({
  x: s.a.x + t * s.dx - right * s.dz,
  z: s.a.z + t * s.dz + right * s.dx,
})
const lengths=[4.42,3.84,4.93,4.49,12]
export const vehicleLength = c => c.bike ? 2.12 : c.variant===4?transitLength(c):(c.model&&(heavyFor(c)||commuter(c)||imported(c))?.length)||lengths[c.variant]||4.42
export const vehicleWidth = c => c.bike ? .79 : (c.model&&(heavyFor(c)||commuter(c)||imported(c))?.width)||(c.variant===4?transitWidth(c):c.variant===2?1.95:1.81)
export const reserved = c => c.driven || c.owned

// A departing fare can stay scripted until a short conversation ends.
// Keep the actor out of ambient AI and targeting but in the collision list.
// The motorcycle simulation has its own list that excludes its rider.
export function streetBodies(life) {
  const {meeting,people,rivals}=life
  if(rivals?.length){
    const count=people.length+(meeting?1:0)+rivals.length
    const saved=life.streetContacts
    if(saved?.time===life.time&&saved.rivals===rivals&&saved.people===people&&
        saved.meeting===meeting&&saved.bodies.length===count)return saved.bodies
    const bodies=people.concat(rivals)
    if(meeting)bodies.push(meeting.person)
    life.streetContacts={time:life.time,rivals,people,meeting,bodies}
    return bodies
  }
  if(!meeting)return people
  if(meeting.checked!==life.time||meeting.source!==people||meeting.contacts.length!==people.length+1){
    meeting.checked=life.time
    meeting.source=people
    meeting.contacts=people.concat(meeting.person)
  }
  return meeting.contacts
}

// The map is a set of arbitrary building footprints. Test intermediate
// points, including a midpoint on short segments like narrow alley walls.
export function clear(world, p, q, radius = 0.17) {
  const y=p.ground||0,dy=(q.ground||0)-y
  if(abs(dy)>2.35)return false
  const count = max(2, Math.ceil(gap(p, q) / 1.2))
  const dx = (q.x - p.x) / count, dz = (q.z - p.z) / count
  for (let i = 1; i < count; i++)
    if (world.blocked(p.x + dx * i, p.z + dz * i, radius,y+dy*i/count)) return false
  return true
}
// Compare the actual levels at a rail underpass. Being 6 m above the
// terrain does not separate a driver and a walker on the same deck.
export function atVehicleLevel(p,car){
  const y=(p.ground||0)-(car.ground||0)
  return !p.swimming&&y<=2.65&&y>=-1.94
}
export function insideCar(p, car, pad = 0) {
  const x = p.x - car.x, z = p.z - car.z
  // Reject distant cars before loading the variant and height. The bus
  // envelope bounds all three existing horizontal tests for every pad.
  const d=x*x+z*z
  if(d>(6.27+abs(pad)*1.41)**2)return false
  if (d > ((car.variant === 4 ? 6.27 : car.variant===2&&car.model?4.07:2.73) + pad*1.41) ** 2) return false
  if(p.ground!=null?!atVehicleLevel(p,car):p.swimming)return false
  const ux = sin(car.yaw), uz = -cos(car.yaw)
  return abs(x * ux + z * uz) < vehicleLength(car) * 0.5 + pad &&
    abs(z * ux - x * uz) < vehicleWidth(car) * 0.5 + pad
}
