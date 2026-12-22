import {along} from '../geo/index.js'

// Geometry is streamed by midpoint. A very long rural road would therefore
// leave its ends outside the active tiles. Partition only the render side,
// preserving the original OSM nodes, lane decisions, routes and segment IDs.
// No mapped bridge or trolleybus wire in this extract exceeds 240 metres.
export const maxRoadSpan=240
const parts=new WeakMap()
const empty=Object.freeze([])
export function roadChunks(s){
  if(s.len<=maxRoadSpan)return [s]
  let sections=parts.get(s)
  if(sections)return sections
  const n=Math.ceil(s.len/128)
  sections=[]
  let a=s.a,offset=0
  for(let i=1;i<=n;i++){
    const end=i===n?s.len:i*s.len/n
    const b=i===n?s.b:{...along(s,end),links:empty}
    sections.push({id:s.id,r:s.r,a,b,dx:s.dx,dz:s.dz,source:s,offset,len:end-offset})
    offset=end
    a=b
  }
  parts.set(s,sections)
  return sections
}

// Keep asphalt repeat and dashed markings aligned across the virtual cuts.
export function stripChunk(batch,s,tint,width,y,repeat,pad,shift){
  const half=width*.5
  const start=s.offset===0?-pad:0,end=s.len+(s.b===s.source.b?pad:0)
  const point=(u,d)=>[s.a.x+s.dx*u-s.dz*d,y,s.a.z+s.dz*u+s.dx*d]
  const l=shift-half,r=shift+half
  const v=(s.offset+start)/repeat,V=(s.offset+end)/repeat,u=width/repeat
  batch.quad(tint,point(start,l),point(start,r),point(end,r),point(end,l),[0,v,u,v,u,V,0,V])
}

export function firstDash(s,period=8.2){
  const d=Math.min(3.55,(s.source||s).len*.28)
  return s.source?d-s.offset+Math.ceil((s.offset-d)/period)*period:d
}
