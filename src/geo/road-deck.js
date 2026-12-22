// The northern superstructure of the Central bridge has a documented
// R=2870 m vertical curve. The other radii and crossfalls are estimates.
const curves={92:2870,2618:2300,117:3140}
export const deckSkin=.021
export function roadProfile(b,ways){
  const {id,length:L}=b
  b.ways=ways
  b.radius=curves[id]
  const west=(L-104.9)*.729
  b.joints=id===92?[west,west+31.4,west+73.5,west+104.9]:[0,L*.273,L*.5,L*.727,L]
  b.median=id===117?null:id===92?-8.254:-8.103
  b.gap=id===92?1.8:0
  b.outer=id===117?[-4.292,4.237]:id===92?[-24.08,5.523]:[-22.148,4.754]
  const edge=b.outer
  const factor=.5/b.radius
  // The longitudinal datum is the low drainage line, not the crown.
  // Ease 2 m into each approach. Fade in the 17 per mille crossfall
  // and raised sidewalks over 26 m so there is no lip at an OSM join.
  b.deck=(t,v=0)=>{
    if(t<=0||t>=L||v<b.left-.166||v>b.right+.166)return 0
    const d=t<L*.5?t:L-t
    const a=d<2?d*d*(1-d*.25):d
    const u=d<26?d/26:1
    const w=Math.min(v-edge[0],edge[1]-v)
    const slope=w>=0?.017*w:Math.min(-w*.4,.106)
    return a*(L-a)*factor+slope*u*u*(3-2*u)
  }
  b.height=(x,z)=>{
    const a=x-b.x0,d=z-b.z0
    return b.deck(a*b.c+d*b.s,d*b.c-a*b.s)
  }
  return b
}
// A lookup in the broad phase covers the complete wheelbase of a bus
// before its centre crosses an abutment. No allocations on normal roads.
import {viaductDeck} from './rail-heights.js'
export function roadDeck(w,x,z,ground,yaw){
  if(x<486||x>1388||z< -1222||z>663||z> -448&&z<553||z> -1089&&z< -569)
    return w.sites.viaducts?viaductDeck(x,z,ground,yaw):null
  const list=w.sites.roadBridges
  if(!list)return null
  const b=z>0?list[92]:z< -850?list[117]:list[2618]
  if(!b)return null
  const a=x-b.x0,d=z-b.z0,t=a*b.c+d*b.s,v=d*b.c-a*b.s
  return t>=-8&&t<=b.length+8&&v>=b.left-1.6&&v<=b.right+1.6?b:null
}
