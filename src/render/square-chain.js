import * as T from 'three'
import {Batch} from './mesh.js'
import {band,fadeMaterial} from './visibility.js'

const iron=0x333333,edge=0x504f4c
const shape=new T.Object3D(),axis=new T.Vector3()

// One draw for the shared posts and a second one for the sagging chains.
// When a link snaps, a post still held by its neighbour stays in place.
function ironwork(links){
  const b=new Batch()
  if(links){
    const y=x=>.431+1.376*x*x
    for(let i=0;i<8;i++){
      const a=i/8-.5,d=a+.125,v=y(a),w=y(d)
      b.quad(iron,[a,v-.018,0],[d,w-.018,0],[d,w+.018,0],[a,v+.018,0])
      b.quad(i%2?edge:iron,[a,v,-.014],[d,w,-.014],[d,w,.014],[a,v,.014])
    }
  }else{
    b.cylinder(iron,0,.015,0,.168,.204,.077,5)
    b.cylinder(iron,0,.204,0,.076,.502,.061,5)
    b.cylinder(edge,0,.699,0,.091,.108,.107,5)
    b.cylinder(iron,0,.805,0,.107,.079,0,5)
  }
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  fadeMaterial(material,band(152,207))
  return new T.InstancedMesh(b.geometry(),material,96)
}
function matrix(m){
  shape.updateMatrix()
  m.setMatrixAt(m.count++,shape.matrix)
}
export class SquareChain{
  constructor(scene){this.scene=scene}
  update(f){
    const fence=f.world.sites?.academic?.fence
    if(!fence||!f.focus)return
    if(this.last===f.focus&&this.hit===f.chainDamage&&this.until<=f.clock)return
    this.last=f.focus
    this.hit=f.chainDamage
    this.until=0
    const {x,z}=f.focus
    if((x-29)**2+(z-359)**2>302**2){
      if(this.posts)this.posts.visible=this.links.visible=false
      return
    }
    if(!this.posts){
      this.posts=ironwork(false)
      this.links=ironwork(true)
      this.scene.add(this.posts,this.links)
    }
    const {posts,links}=this
    posts.count=links.count=0
    for(const o of fence.panels){
      shape.position.set(o.x,0,o.z)
      shape.scale.set(o.width,1,1)
      shape.rotation.set(0,-o.angle,0)
      if(f.history.get(o.id)===0){
        const hit=f.objects.get(o.id)
        const t=hit?.fallen>0?Math.max(0,f.clock-hit.fallen):1
        if(t<.49)this.until=f.clock+.55
        shape.scale.y=Math.max(.083,1-7.9*t*t)
        shape.position.y=.016
      }
      matrix(links)
    }
    shape.scale.set(1,1,1)
    for(const p of fence.posts){
      shape.position.set(p.x,0,p.z)
      shape.rotation.set(0,0,0)
      if(p.links.every(id=>f.history.get(id)===0)){
        let last
        for(const id of p.links){
          const h=f.objects.get(id)
          if(h&&(!last||h.fallen>last.fallen))last=h
        }
        const t=last?.fallen>0?Math.max(0,f.clock-last.fallen):1,angle=last?.direction||0
        if(t<.62)this.until=f.clock+.67
        shape.rotateOnWorldAxis(axis.set(Math.cos(angle),0,-Math.sin(angle)),Math.min(1.548,t*t*4.74))
        shape.position.y=.106
      }
      matrix(posts)
    }
    for(const m of [posts,links]){
      m.visible=true
      m.instanceMatrix.needsUpdate=true
      m.computeBoundingSphere()
    }
  }
}
