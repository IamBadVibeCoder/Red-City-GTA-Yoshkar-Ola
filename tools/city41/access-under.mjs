import {w,site,round,store} from './access-core.mjs'
import {PerspectiveCamera} from 'three'
import {pathToFileURL} from 'node:url'
const {Graphics}=await import('../../src/render/graphics.js')
const {Run}=await import('../../src/run.js')
const {underpassAt,passage}=await import('../../src/geo/quay-underpasses.js')
const {shoeSurface}=await import('../../src/geo/shoe-surface.js')

export function travel(settings={}){
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.life.cars=[];g.life.people=[]
  const outcomes=[],failures=[]
  let frames=0,worst=0,abrupt
  for(const q of w.sites.underpasses){
    const b=q.b
    g.fixtures.refresh(q)
    for(const dir of [-1,1])for(const offset of settings.offsets??[0,-.55,.55])
      for(const dt of settings.deltas??[1/30,1/60])for(const sprint of settings.sprints??[true,false]){
        const p=g.player
        const camera=new PerspectiveCamera(55,844/390,.03,1000),gfx=Object.assign(Object.create(Graphics.prototype),{world:w,camera})
        const at=v=>b.at(q.t+offset,v)
        const start=dir===1?q.min-.96:q.max+.96,end=dir===1?q.max+.21:q.min-.21
        const key=[b.id,q.t,dir,offset,dt,sprint],first=at(start),last=at(end)
        p.yaw=g.cameraYaw=Math.atan2(last.x-first.x,first.z-last.z)
        Object.assign(p,first,{ground:0,speed:0,y:0,swimming:false})
        g.pitch=.21
        let peak=0,bad=0,stuck=true,low=false,old
        for(let i=0;i<Math.ceil((q.max-q.min+5)/dt*.72);i++){
          const prev=p.ground
          g.t+=dt
          g.go(dt,{forward:1,sprint})
          gfx.lens(g)
          const c=camera.position
          const v=(p.z-q.z)*b.c-(p.x-q.x)*b.s
          ++frames
          const hit=w.solid(c.x,c.y,c.z)
          const here=underpassAt(w,p.x,p.z)
          const obstructed=here?.covered&&(p.ground> -2||shoeSurface(g,p,p.x,p.z)!=='stone'||!low&&i>4&&p.ground!==passage.bottom)
          if(here?.covered)low=true
          const jump=Math.abs(p.ground-prev)
          peak=Math.max(peak,jump)
          if(old&&c.distanceTo(old)>worst){worst=c.distanceTo(old);abrupt={key,v,prev,ground:p.ground,old:old.toArray(),current:c.toArray()}}
          old=c.clone()
          if(hit||obstructed||jump>.44||p.swimming){
            if(!bad)failures.push({key,frame:i,where:site(p),v:round(v),prev,ground:p.ground,hit,camera:{...site(c),y:round(c.y)},obstructed,jump,swimming:p.swimming})
            bad++
          }
          if(dir*(v-end)>=0){stuck=false;break}
        }
        const result={key,low,peak,bad,stuck,ground:p.ground,where:site(p)}
        outcomes.push(result)
        if(stuck||!low||Math.abs(p.ground)>.001)failures.push(result)
      }
  }
  return {summary:{routes:outcomes.length,frames,worst,abrupt,failures:failures.length},failures,outcomes}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const report=travel()
  store('underpasses',report)
  console.log(report.summary,report.failures.slice(0,2))
  if(report.failures.length)process.exitCode=1
}
