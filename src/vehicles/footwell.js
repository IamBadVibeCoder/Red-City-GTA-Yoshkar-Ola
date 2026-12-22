import {footLevel} from './seat-frame.js'

// Eight panels and the carpet, batched into the near body. The side lining
// tapers in past the wheel arches without crossing either row of seats.
// Keep the openings on the same longitudinal planes as the bonnet and
// parcel shelf. Only the high-detail cockpit replaces this geometry.
export function footwell(b,eye,model,w,belt,start,end,large=false){
  const floor=footLevel(eye,model,large)
  const half=Math.min(w-.064,large?.697:.624)
  const edge=belt-.087
  const side=0x302f2f,lower=0x25262a
  const p=(s,z,h=floor,u=half)=>[s*u,h,z]
  b.quad(0x191b1d,p(-1,start),p(-1,end),p(1,end),p(1,start))
  for(const s of [-1,1]){
    b.quad(lower,p(s,start),p(s,end),p(s,end,edge),p(s,start,edge))
    b.quad(side,p(s,start,edge),p(s,end,edge),p(s,end,belt,w),p(s,start,belt,w))
  }
  for(const z of [start,end]){
    b.quad(lower,p(-1,z),p(1,z),p(1,z,edge),p(-1,z,edge))
    b.quad(side,p(-1,z,edge),p(1,z,edge),p(1,z,belt,w),p(-1,z,belt,w))
  }
}
