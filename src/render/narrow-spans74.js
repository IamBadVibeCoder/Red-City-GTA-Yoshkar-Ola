import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {tileUV} from './district-textures.js'

// Narrow connecting floors found in the residential survey. Match the
// host and a particular polygon, since a building may also have much
// wider vehicle gateways, custom bridges or low annexes on other sides.
// [host, first x, first z, coordinate count, top]
export const narrowSpans74=[
  [14,-2280.2,-1925.3,12,31.64],[16,-2204,-1924.6,12,31.64],
  [20,-3803.8,18.9,8,16],[51,2318.9,-228.9,8,31.6],
  [62,682.9,-884.8,10,18],[209,2317.6,-418.4,8,31.6],
  [335,-92.4,-1644.1,10,16.1],[406,2787.8,-428,10,31.6],
  [611,77.7,903.1,16,19.2],[938,-2445.3,-1305.9,10,31.6],
  [1235,-851,-89.7,8,16.1],[3241,2076.1,-702.4,10,31.6],
  [3951,-1064.1,-525.9,8,16.1],[7586,-3173.3,-1232.6,8,31.6],
  [7810,-1126.7,-1757.5,8,19.2],[7885,1438,-31.9,8,28.5],
  [8186,-2267.2,-1245.1,14,31.6],[10497,-1123.9,-594.8,20,13],
  [12147,2161.5,-627.6,10,31.6],[12772,-3933,19.7,8,34.6],
  [13738,-521.9,-1762.2,8,16.1],[19127,1726.7,-936,14,31.6],
  [20745,-3901.3,-600.7,8,37.8],[23486,-3871.1,-788.4,8,33],
  [23571,1125.1,432.5,10,28.5],[23578,1051.9,552.5,8,27],
  [29657,-1776.3,-781.5,12,16.1],[29819,1386,-429.3,12,15],
  [29898,-1791.3,-2025.2,10,28.5],[29935,2155.6,199.4,10,31.6],
]
const joints=new Map(narrowSpans74.map(([id,...shape])=>[id,shape]))

export function narrowSpan74(g,b,span,detail,styleFor){
  const check=joints.get(b.id)
  if(!check||span.base!==3.8||span.gateway||span.silicateBridge||span.arcade59)return false
  const {p,base,h}=span
  if(p[0]!==check[0]||p[1]!==check[1]||p.length!==check[2]||h!==check[3])return false
  const profile=styleFor(b)
  if(!profile.housing||![0,1,2].includes(profile.tile))return false
  const plain=g.use('plain'),wall=g.use('district')
  const uv=tileUV(profile.tile)
  const n=Math.max(1,Math.round((h-base)*b.levels/b.h))
  plain.horizontal(profile.cap,span,h+.006)
  plain.horizontal(0xbab5ad,span,base)
  for(let i=0;i<p.length/2;i++){
    const e=edge(p,i)
    if(e.length<.002)continue
    const w=new Wall(wall,e.x,e.z,e.angle)
    const parts=Math.max(1,Math.round(e.length/3.15))
    const panelWidth=e.length/parts
    for(let j=0;j<parts;j++){
      const left=j*panelWidth,right=(j+1)*panelWidth
      for(let k=0;k<n;k++){
        const bottom=base+(h-base)*k/n,top=base+(h-base)*(k+1)/n
        wall.quad(profile.tint,w.point(left,bottom),w.point(right,bottom),
          w.point(right,top),w.point(left,top),uv,.932)
      }
    }
    if(!detail||e.length<.31)continue
    const seam=new Wall(plain,e.x,e.z,e.angle)
    seam.rect(0x918e89,e.length*.5,h-.102,.018,e.length,.204)
    seam.rect(0xaca59c,e.length*.5,base+.061,.017,e.length,.122)
    if(profile.panel)for(let k=1;k<n;k++)
      seam.rect(0x948f88,e.length*.5,base+(h-base)*k/n,.013,e.length,.039)
  }
  return true
}
