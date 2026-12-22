import {preparePaving} from './patriarch-paving.js'
import {prepareQuay} from './bruges.js'
import {prepareLandmark,shorelineSources} from './landmark-source.js'

self.onmessage=({data:{keys,sites,beds,paving}})=>{
  function prepare(key){
    try{
      const payload=prepareLandmark(key,sites)
      self.postMessage({key,payload},payload?Object.values(payload.arrays).map(a=>a.buffer):[])
    }catch(error){
      self.postMessage({key,error:String(error)})
    }
  }
  for(const key of keys)if(!shorelineSources[key])prepare(key)
  if(paving){
    try{
      const payload=preparePaving(paving)
      const buffers=payload.flatMap(mesh=>Object.values(mesh.arrays).map(a=>a.buffer))
      self.postMessage({key:'paving',payload},buffers)
    }catch(error){self.postMessage({key:'paving',error:String(error)})}
  }
  if(beds){
    try{
      const payload=prepareQuay(beds)
      const buffers=payload.flatMap(row=>Object.values(row).flatMap(mesh=>Object.values(mesh.arrays).map(a=>a.buffer)))
      self.postMessage({key:'quay',payload},buffers)
    }catch(error){self.postMessage({key:'quay',error:String(error)})}
  }
  for(const key of keys)if(shorelineSources[key])prepare(key)
  self.postMessage({done:true})
}
