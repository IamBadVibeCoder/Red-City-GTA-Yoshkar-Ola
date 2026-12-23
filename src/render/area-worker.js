import {buildAreas} from './area-task.js'
const cache=new Map()
self.onmessage=({data:request})=>{
  try{
    const {data,buffers}=buildAreas(cache,request)
    self.postMessage(data,buffers)
  }catch(error){self.postMessage({id:request.id,error:String(error)})}
}
self.postMessage({ready:true})
