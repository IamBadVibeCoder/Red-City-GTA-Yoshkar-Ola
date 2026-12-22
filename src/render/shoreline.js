export { corridor, halfWidth, lamps, bank, railing, railSpans, waterline, arcFoot, arcRail, slope } from '../geo/quay.js'

// Coordinates in the same lamp-local frame as the ironwork and glass.
export const lanternHeads=[-1,1].map(side=>({x:side*.39,y:6.62+side*.17,z:side*.19}))
export function lampGlows(p){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  return lanternHeads.map(({x,y,z})=>({x:p.x+x*c-z*s,y,z:p.z+x*s+z*c}))
}
