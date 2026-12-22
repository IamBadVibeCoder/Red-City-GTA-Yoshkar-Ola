import * as T from 'three'
import {DistrictBatch} from './district-batch.js'

// A single filtered layer per group of night-time windows. No point
// sources or extra shadows are needed on low-end GPUs.
export function litLandmark(group,build){
  const b=new DistrictBatch()
  build(b)
  if(!b.count)return
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const mesh=b.build(mat,group,false,false)
  mesh.userData.ownMaterial=true
  return minutes=>{
    const amount=Math.min(1,Math.max(0,(minutes-941)/128,(476-minutes)/94))
    mat.color.setScalar(.155+amount*1.117)
    mesh.visible=amount>.047
  }
}
