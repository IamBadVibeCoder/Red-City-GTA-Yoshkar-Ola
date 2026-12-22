import {Raycaster} from 'three'
export function scan(scene,cam,mats,x,y,w,h){
  const r=new Raycaster()
  r.setFromCamera({x:(x+.5)/w*2-1,y:1-(y+.5)/h*2},cam)
  const list=[]
  scene.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||mesh.material.transparent)return
    for(const {point,distance} of r.intersectObject(mesh,false)){
      const name=Object.entries(mats).find(([,v])=>v===mesh.material)?.[0]
      list.push({pos:point.toArray().map(a=>Math.round(a*100)/100),distance:Math.round(distance),type:name||mesh.parent.name||mesh.material.name||mesh.material.type})
    }
  })
  return list.sort((a,b)=>a.distance-b.distance).slice(0,4)
}
