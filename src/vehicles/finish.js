import {Vector4} from 'three'
import {paintMat,glassMat,rimMat} from './materials.js'
import {mudLevel,passTime} from './wash.js'

// Each previously driven car has an individual uniform. Geometry, the
// shader program and the procedural droplet atlas stay shared.
function coat(source,film,flow){
  const mat=source.clone()
  mat.customProgramCacheKey=()=>source.customProgramCacheKey()
  mat.onBeforeCompile=(shader,renderer)=>{
    source.onBeforeCompile.call(source,shader,renderer)
    shader.uniforms.streetFinish=film
    if(shader.uniforms.streetFlow)shader.uniforms.streetFlow=flow
  }
  return mat
}
export function vehicleFinish(data,car,wash){
  if(data.time==null||!data.finish&&car.mud==null&&!wash)return
  let f=data.finish
  if(!f){
    const film={value:new Vector4()},flow={value:0}
    const paint=coat(paintMat,film,flow),glass=coat(glassMat,film,flow),rims=coat(rimMat,film,flow)
    f=data.finish={paint,glass,film,rims,flow}
    data.wheels.material=rims
    data.roadside.material=data.body.material=paint
  }
  if(data.glass?.material===glassMat)data.glass.material=f.glass
  if(data.cabin?.glazing===glassMat)data.cabin.glazing=f.glass
  for(const u of data.swing||[])if(u?.mesh?.visible){
    for(const node of u.mesh.children){
      if(node.material===paintMat)node.material=f.paint
      if(node.material===glassMat)node.material=f.glass
    }
  }
  f.flow.value=wash?.time||0
  const mud=mudLevel(car)
  if(wash?.car===car){
    const {foam,rinse,wet}=passTime(wash)
    f.film.value.set(mud,foam,rinse,wet)
  }else f.film.value.set(mud,-30,30,0)
}
export function releaseFinish(data){
  if(!data.finish)return
  data.finish.paint.dispose()
  data.finish.glass.dispose()
  data.finish.rims.dispose()
  data.finish=null
}
