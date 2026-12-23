import {clipInstances} from './frustum.js'
import {changedSlot} from './instance-changes.js'
import * as T from 'three'
import {bodyGeometry} from '../vehicles/body.js'
import {distant} from '../vehicles/fleet.js'
import {fadeMaterial,band} from './visibility.js'

const view=new T.Matrix4(),tone=new T.Color()
function create(c,mid,material){
  const build=color=>mid?bodyGeometry(c.variant,color,true,false,false,c.model):distant(c.variant,color,false,c.model)
  const main=build(0),steel=build(0xc8c8c8)
  const dark=main.attributes.color,light=steel.attributes.color
  const diff=new Float32Array(dark.count*3)
  const grey=tone.set(0xc8c8c8).r
  for(let i=0;i<diff.length;i++)diff[i]=(light.array[i]-dark.array[i])/grey
  main.setAttribute('rcPaint',new T.BufferAttribute(diff,3))
  steel.dispose()
  const batch=new T.InstancedMesh(main,material,256)
  batch.parkedSlots=[]
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  batch.receiveShadow=true
  batch.count=0
  clipInstances(batch)
  return batch
}

// List each chassis at most once per LOD. Paint differs per instance, glass,
// tyres, grilles and other trim preserve their own material colours.
export class Parked {
  constructor(scene){
    const material=this.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    material.onBeforeCompile=shader=>{
      shader.vertexShader='attribute vec3 rcPaint;\n'+shader.vertexShader.replace(
        '#include <color_vertex>','#include <color_vertex>\n vColor.xyz=color.xyz+rcPaint*instanceColor.xyz;')
    }
    material.customProgramCacheKey=()=>'stationaryPaint'
    fadeMaterial(material,this.range=band(98,126))
    this.scene=scene
    this.batches=new Map()
  }
  prepare(parking,player,q,active){
    const far=[126,172,226][q]
    this.range.value.set(far*.77,far)
    for(const batch of this.batches.values())batch.count=0
    if(parking){
      for(const c of parking.items.values()){
        const d=(c.x-player.x)**2+(c.z-player.z)**2
        if(d>far**2)continue
        const local=d<[12,16,19][q]**2||c.hp<100&&d<66**2
        if(local){active(c,d,true);continue}
        const mid=d<[43,64,78][q]**2
        const key=(c.model||c.variant)+(mid?'M':'D')
        let b=this.batches.get(key)
        if(!b){
          b=create(c,mid,this.material)
          this.batches.set(key,b)
          this.scene.add(b)
        }
        if(b.count>=b.instanceMatrix.count)continue
        // Slot order still follows the live parking map. An arrival, damage
        // or a change of LOD can move an unchanged car to a different slot.
        const i=b.count++,slot=b.parkedSlots[i]??={}
        if(slot.x!==c.x||slot.z!==c.z||slot.yaw!==c.yaw){
          slot.x=c.x;slot.z=c.z;slot.yaw=c.yaw
          view.makeRotationY(-c.yaw).setPosition(c.x,.015,c.z)
          b.setMatrixAt(i,view)
          changedSlot(b.instanceMatrix,i)
        }
        if(slot.paint!==c.color||typeof c.color!=='number'){
          slot.paint=c.color
          b.setColorAt(i,tone.set(c.color))
          changedSlot(b.instanceColor,i)
        }
        if(d<80**2)active(c,d,false)
      }
    }
    for(const b of this.batches.values())b.visible=b.count>0
  }
}
