import * as T from 'three'
import {shadowPass} from './shadow-range.js'

export function packFacade(g){
  if(!g.boundingBox)g.computeBoundingBox()
  const bounds=[...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()]
  const arrays={index:g.index.array.slice()}
  for(const [name,attr] of Object.entries(g.attributes))arrays[name]=attr.array.slice()
  return {bounds,arrays,depthRange:g.userData.depthRange}
}

export function restoreFacade(payload,material,cast=true){
  const {bounds,arrays,depthRange}=payload
  const g=new T.BufferGeometry()
  for(const [name,data] of Object.entries(arrays)){
    if(name==='index')g.setIndex(new T.BufferAttribute(data,1))
    else g.setAttribute(name,new T.BufferAttribute(data,name==='uv'?2:3,name==='color'||name==='normal'))
  }
  g.boundingBox=new T.Box3(new T.Vector3().fromArray(bounds,0),new T.Vector3().fromArray(bounds,3))
  g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
  const o=new T.Mesh(g,material)
  o.castShadow=cast;o.receiveShadow=true
  if(depthRange){g.userData.depthRange=depthRange;shadowPass(o)}
  return o
}
