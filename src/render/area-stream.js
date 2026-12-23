import {BufferGeometry,BufferAttribute,Mesh,Sphere,Vector3} from 'three'
import {clipStatic} from './frustum.js'
import {schoolTexture70} from './school-track70.js'

const cut=q=>q&&({x:q.x,z:q.z,half:q.half,extent:q.extent,b:{c:q.b.c,s:q.b.s},
  apertures:q.apertures,min:q.min,left:q.left,right:q.right,max:q.max})

export function* attachAreas(mesh,materials,data,stats){
  mesh.userData.canopy=data.canopy
  for(const {name,arrays,index,center,radius} of data.meshes){
    const t=performance.now()
    const g=new BufferGeometry()
    for(const [key,[a,n]] of Object.entries(arrays))g.setAttribute(key,new BufferAttribute(a,n))
    g.setIndex(new BufferAttribute(index,1))
    g.boundingSphere=new Sphere(new Vector3().fromArray(center),radius)
    if(name==='schoolFloor')schoolTexture70(materials.schoolFloor)
    const obj=new Mesh(g,materials[name])
    obj.receiveShadow=true
    clipStatic(obj,['leaves','shrubs','spruce'].includes(name)?.83:.05)
    mesh.add(obj)
    stats.mainMs+=performance.now()-t
    yield
  }
  stats.applied++
}

export class AreaStream{
  stats={ready:false,submitted:0,applied:0,stale:0,fallback:0,errors:0,bytes:0,mainMs:0,workerMs:0,waitMs:0}
  known=new Set()
  constructor(world,avenue){
    this.world=world
    this.avenue=avenue
    if(typeof Worker!=='function')return
    try{
      const worker=this.worker=new Worker(new URL('./area-worker.js',import.meta.url),{type:'module'})
      worker.onmessage=({data})=>{
        if(data.ready){this.stats.ready=true;return}
        if(data.error){this.fail(data.error);return}
        if(this.active?.id!==data.id){this.stats.stale++;return}
        this.active.data=data
        this.stats.workerMs+=data.ms
        this.stats.waitMs+=performance.now()-this.active.start
        this.stats.bytes+=data.bytes
      }
      worker.onerror=e=>this.fail(e.message)
      worker.onmessageerror=()=>this.fail('message')
    }catch(error){this.fail(error)}
  }
  fail(error){
    this.stats.errors++
    this.stats.error=String(error)
    this.stats.ready=false
    this.worker?.terminate()
    this.worker=null
    this.active=null
  }
  input(p,far,r){
    const s=this.world.sites
    const sites={pier:!!s.pier,square:s.square?.id,schoolCourt70:!!s.schoolCourt70,
      underpasses:s.underpasses?.map(cut),moduleStair60:cut(s.moduleStair60)}
    const added=[],order=[]
    for(const a of this.world.near(p.x,p.z,r+175,'areas')){
      order.push(a.id)
      if(!this.known.has(a.id)){
        this.known.add(a.id)
        added.push({id:a.id,p:a.p,holes:a.holes,type:a.type})
      }
    }
    let boulevard
    if(this.avenue&&Math.hypot(p.x-2436,p.z+477)<r+180){
      boulevard=this.avenue()
      this.avenue=null
    }
    return {p,far,r,sites,order,added,boulevard}
  }
  request(work,p,far,r){
    if(!this.stats.ready)return
    const start=performance.now()
    try{
      const id=++this.stats.submitted
      this.active=work.ticket={id,start}
      this.worker.postMessage({id,...this.input(p,far,r)})
    }catch(error){this.fail(error)}
    this.stats.mainMs+=performance.now()-start
  }
  resolve(terrain,end){
    const work=terrain.groundWork,ticket=work.ticket
    if(ticket===this.active&&!ticket.data&&end!==Infinity&&
        performance.now()-ticket.start<650&&
        Math.hypot(terrain.focus.x-terrain.lastArea.x,terrain.focus.z-terrain.lastArea.z)<65)return false
    this.active=null
    work.ticket=null
    if(ticket.data)work.parts=attachAreas(work.mesh,terrain.material,ticket.data,this.stats)
    else this.stats.fallback++
    return true
  }
}
