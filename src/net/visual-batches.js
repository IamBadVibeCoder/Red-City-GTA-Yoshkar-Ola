import {InstancedMesh,DynamicDrawUsage} from 'three'
import {uploadActive} from '../render/instance-changes.js'

// Use the same geometry, material and depth flags as the original mesh.
// Individual skinned actors, occupied cabins and moving wheels stay separate.
// Only allocate an instanced draw after finding two matching rigid parts.
export class RigidGroups {
  constructor(parent){
    this.parent=parent
    this.groups=new Map()
  }
  begin(){
    for(const entry of this.groups.values()){
      if(entry.group){
        entry.group.visible=false
        entry.group.count=0
      }
      entry.first=null
    }
  }
  add(part,holder=part){
    const key=part.geometry.id*2+Number(part.castShadow)
    let e=this.groups.get(key)
    if(!e){e={};this.groups.set(key,e)}
    if(!e.first){
      e.first=holder
      return
    }
    let mesh=e.group
    if(!mesh){
      mesh=e.group=new InstancedMesh(part.geometry,part.material,64)
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      mesh.frustumCulled=false // Source actors have already been culled.
      mesh.castShadow=part.castShadow
      mesh.receiveShadow=part.receiveShadow
      mesh.count=0
      this.parent.add(mesh)
    }
    if(!mesh.count)this.append(mesh,e.first)
    this.append(mesh,holder)
  }
  append(mesh,holder){
    holder.updateWorldMatrix(true,false)
    mesh.setMatrixAt(mesh.count++,holder.matrixWorld)
    holder.visible=false
  }
  finish(){
    for(const {group} of this.groups.values())if(group?.count){
      group.visible=true
      uploadActive(group)
    }
  }
  dispose(){
    for(const {group} of this.groups.values())if(group){
      group.removeFromParent()
      group.dispose()
    }
    this.groups.clear()
  }
}
