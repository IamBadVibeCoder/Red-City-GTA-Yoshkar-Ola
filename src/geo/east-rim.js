// OSM 2392. The straight section past MFC, the dairy and the archives
// carries a slab facing, a walk and a balustrade above the waterline.
const start={x:953,z:447.4},end={x:1088.6,z:239.6}
const dx=end.x-start.x,dz=end.z-start.z
export const length=Math.hypot(dx,dz),angle=Math.atan2(dz,dx)
export const rim=5.014,rail=rim+.334
export const at=(u,d)=>({x:start.x+(dx*u-dz*d)/length,z:start.z+(dz*u+dx*d)/length})
export function hardened(j,pieces){
  // At the southwest corner join the two bevels before the steps.
  const u=j?length*j/pieces:-2.832
  const p=at(u,rim)
  return {x:start.x+dx*j/pieces,z:start.z+dz*j/pieces,u:p.x,v:p.z,style:1}
}
export const rails=[[13.44,116.2],[123.8,231.38]]
export const flights=[[1.267,13.414],[116.227,123.773],[231.406,243.895]]
export const lanterns=[15.94,36.64,57.34,78.04,98.74,113.71,126.44,147.14,167.84,188.54,209.24,228.89]
export const letterLine='КРАСОТА ЖИВЁТ ВНУТРИ'
export const letterBegin=113.344

// Around the MFC corner the retaining wall turns with the next OSM edge.
export const campusAngle=Math.atan2(58,160.4)
const x=Math.cos(campusAngle),z=Math.sin(campusAngle)
export const campusAt=(u,d)=>({x:792.6+x*u-z*d,z:389.4+z*u+x*d})
export const campusRails=[[20.317,108.411],[119.161,151.437]]
export const campusLanterns=[21.77,42.84,63.91,84.98,105.967,121.32,140.78]
export function campusBank(j,pieces){
  const u=Math.hypot(160.4,58)*j/pieces
  const p=campusAt(u,rim)
  return {...campusAt(u,0),u:p.x,v:p.z,style:1}
}
