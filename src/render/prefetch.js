import {pavingPlan,square} from './patriarch-paving.js'
import {restoreFacade} from './facade-data.js'
export {restoreFacade} from './facade-data.js'
import {Wall} from './masonry.js'
import {bruges,verges} from './bruges.js'
import {localSites,sources} from './landmark-source.js'

export function prepareCity(parts,world){
  const byName=new Map()
  for(const [key,build] of Object.entries(sources)){
    const p=parts.find(p=>p.build===build)
    if(p)byName.set(key,p)
  }
  const paving=parts.find(p=>p.build===square)
  const quay=parts.find(p=>p.build===bruges)
  const metrics={ready:0,errors:[],used:0,bytes:0,pending:false}
  let worker=null
  const stop=()=>{worker?.terminate();worker=null;metrics.pending=false}
  try{
    if(typeof Worker==='function'&&byName.size){
      worker=new Worker(new URL('./landmark-worker.js',import.meta.url),{type:'module'})
      metrics.pending=true
      worker.onmessage=({data:{key,payload,done,error}})=>{
        if(done){stop();return}
        if(error){metrics.errors.push(error);return}
        if(key==='paving'){
          if(!paving||paving.group)return
          paving.paving=payload
          metrics.paving=payload.length
          for(const mesh of payload)for(const a of Object.values(mesh.arrays))metrics.bytes+=a.byteLength
          return
        }
        if(key==='quay'){
          if(!quay||quay.group)return
          quay.quay=payload
          metrics.quay=payload.length
          for(const row of payload)for(const mesh of Object.values(row))
            metrics.bytes+=Object.values(mesh.arrays).reduce((sum,array)=>sum+array.byteLength,0)
          return
        }
        const p=byName.get(key)
        if(!payload||p.group)return
        p.payload=payload
        metrics.ready++
        metrics.bytes+=Object.values(payload.arrays).reduce((sum,array)=>sum+array.byteLength,0)
      }
      worker.onerror=e=>{metrics.errors.push(e.message||'worker');stop()}
      worker.postMessage({keys:[...byName.keys()],sites:localSites(world),paving:paving&&pavingPlan(world),beds:quay&&world.sites.square?verges(world):null})
    }
  }catch(error){metrics.errors.push(String(error));stop()}
  return {metrics,stop,
    attach(p,material,clocks){
      const payload=p.payload
      p.payload=null
      metrics.used++
      p.group.add(restoreFacade(payload,material))
      if(p.build===sources.gallery||p.build===sources.apostles)return p.build(null,world,p.group,clocks)
      for(const {faces,style} of payload.clocks){
        const args=faces.map(([[x,z,angle],...rest])=>[new Wall(null,x,z,angle),...rest])
        return clocks(args,style)
      }
    }
  }
}
