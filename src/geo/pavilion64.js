import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {movePoint} from './branches.js'

export const formerPavilion64=[[9244,[3200.545,-10.667,'Пивпункт','alcohol']]]
export function pavilion64(w){
  const b=w.buildings[10204],d=w.doors[9244]
  if(!w.sites.taps63||!b||b.pavilion64||d?.b!==b||d.tap63?.key!=='lib'||b.addr!=='улица Карла Либкнехта, 63Б')return
  // The straight-on photo gives the storefront at 39% of the facade. The
  // map's approximate search pin used to put the door under a side vent.
  const e=edge(b.p,2),u=4.11,inside=e.point(u,-2.36)
  movePoint(w.layers.doors,d,{...e.point(u),nx:e.nx,nz:e.nz})
  movePoint(w.layers.pois,d.tenants[0],{x:+inside.x.toFixed(3),z:+inside.z.toFixed(3)})
  Object.assign(d.tap63,{u,count:1})
  // The side threshold and its access meet the front sidewalk at the
  // corner. The road-side space is handled by the adjacent shop block.
  const side=edge(b.p,3)
  const p=[[0,0],[side.length,0],[side.length,.74],[4.083,.74],[3.261,2.1],[.617,2.1],[0,1.492]].flatMap(([u,d])=>{
    const point=side.point(u,d)
    return [point.x,point.z]
  })
  courtApron(w,{p,material:'stone',access:false})
  Object.assign(b,{type:'retail',roofShape:'flat',pavilion64:true})
}
