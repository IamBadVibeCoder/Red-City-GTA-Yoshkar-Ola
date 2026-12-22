import {listedBranches,movePoint} from './branches.js'

// At Shumelyova 25A the narrow east face has the glazed door, the
// street-facing arch is a window. Both directories use this address.
const address='улица Шумелёва, 25А'
export function vysota(w,contains){
  // The door number follows the Pemba sheet. Do not reuse the number
  // of a different street entrance when that optional sheet is absent.
  if(w.sites.frontier42?.firstDoor==null)return
  const b=w.buildings[10453]
  if(b?.addr!==address||b.p[4]!==-8265.2||b.doors.length)return
  const [bar]=listedBranches(w,contains,[['Высота','bar','ruem-vysota',[[b.id,address,2,7.44]]]])
  if(!bar)return
  const d=b.doors[0]
  const [market]=listedBranches(w,contains,[['Центральный','convenience','ruem-central',[[b.id,address,d.id]]]])
  w.village.push(...d.tenants)
  const till={x:-8279.22,z:488.46}
  if(market&&contains(till.x,till.z,b))movePoint(w.layers.pois,market,till)
  Object.assign(b,{type:'retail',structure:'brick',vysota:true})
  const {x,z,nx,nz}=d,at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
  d.stairs={x,z,nx,nz,at,half:1.123,height:.255,start:.955,depth:1.366,count:2,porch:d}
  w.sites.courtyardSteps.push(d.stairs)
}
