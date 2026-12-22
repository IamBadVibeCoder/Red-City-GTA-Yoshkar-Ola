import {clearanceTools,localFrame} from './civic-square.js'
import {edge} from './blocks.js'

// Side elevation, metres from the north-west door to the platform deck.
// The path has to turn once more to avoid the bench and platform railing.
export const kuyarWalk=[[6.579,1.41],[-1.85,1.41],[-2.235,-18.747],[-4.412,-29.112]]

// The station OSM nodes are on the tracks, not on the entrance. At Kuyar
// a door associated with this node had landed on a neighbouring shop.
export function smallStations(w){
  const k=w.doors[1582],shop=w.doors[1583],b=w.buildings[13715]
  if(k?.tenants[0]?.name!=='Куяр'||shop?.b!==k.b||b?.p[0]!==5947.1)return
  const {move,reserve}=clearanceTools(w)
  const t=k.tenants[0]
  shop.tenants.push(...k.tenants.splice(1))
  k.b.doors=k.b.doors.filter(d=>d!==k)
  k.b=b
  t.building=b.id
  b.doors.push(k)
  // Photograph 105300: round window faces the rails. Public entrance
  // is under the lean-to canopy on the north-west (shorter) elevation.
  const e=edge(b.p,4),p=e.point(kuyarWalk[0][0])
  move(k,localFrame(p.x,p.z,e.angle))
  for(const [id,index,h,roofHeight] of [[1582,13715,4.32,2.447],[1695,14816,4.11,3.456],[632,1313,4.124,2.685]]){
    const d=w.doors[id]
    if(d?.b?.id!==index)continue
    Object.assign(d.b,{smallStation:id,h,roofHeight})
    d.noGlass=true
    const a=localFrame(d.x,d.z,Math.atan2(-d.nx,d.nz))
    reserve(a.at(0,.01),a.at(0,9),6.35)
  }
}
