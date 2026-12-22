import {clamp} from '../life/math.js'

// The fleet glass mesh is immutable, even when two cabs share a colour.
// A winding pane only needs a local copy for the duration of a stop.
// Return the source before applying a damage mask, swapping the camera
// or disposing the car. A broken pane never returns when the visit ends.
export function resetPane(data,free=false){
  const pane=data.pane
  if(!pane)return
  if(data.glass.geometry===pane.copy)data.glass.geometry=pane.source
  if(free){
    pane.copy.dispose()
    data.pane=null
  }
}

function edgeVertices(geometry,window){
  if(window.start!=null)return [window.start+2,window.start+3]
  // Truck glazing includes per-impact shards. Its vertex ranges depend
  // on the damage of other panes, so locate each corner in this copy.
  const pos=geometry.attributes.position
  return window.corners.slice(2).map(([x,y,z])=>{
    for(let i=0;i<pos.count;i++){
      if(Math.abs(x-pos.getX(i))<.0001&&Math.abs(y-pos.getY(i))<.0001&&Math.abs(z-pos.getZ(i))<.0001)return i
    }
    return -1
  })
}

export function lowerPane(data,car,dt){
  if(!data.glass||car.transit)return
  const side=car.inspectorSide||0
  let pane=data.pane
  const key=pane?.key??(side===1?1:0)
  const open=side===(key===1?1:-1)&&!car.fire&&Math.abs(car.speed||0)<1.9
  if(!pane&&!open)return
  const source=data.glass.geometry
  if(car.glassOut&1<<key||data.swing?.[key]?.mesh.visible||car.hp<=0){
    resetPane(data,true)
    return
  }
  if(!pane||source!==pane.source){
    const previous=pane?.amount??0
    if(pane)resetPane(data,true)
    const window=data.detailed.userData.windows.find(p=>p.bit===key)
    if(!window)return
    const indices=edgeVertices(source,window)
    if(indices.includes(-1))return
    pane=data.pane={key,source,copy:source.clone(),indices,amount:previous,corners:window.corners}
  }
  pane.amount=clamp(pane.amount+dt*(open?2.36:-1.72),0,1)
  if(!open&&!pane.amount){
    resetPane(data,true)
    return
  }
  data.glass.geometry=pane.copy
  if(pane.previous===pane.amount)return
  pane.previous=pane.amount
  const t=pane.amount*pane.amount*(3-2*pane.amount)*.949
  const pos=pane.copy.attributes.position
  for(let i=0;i<2;i++){
    const a=pane.corners[2+i],b=pane.corners[1-i]
    pos.setXYZ(pane.indices[i],a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t)
  }
  pos.needsUpdate=true
}
