import * as T from 'three'
import {contactDrops} from '../vehicles/wires.js'
const axis=new T.Vector3(0,1,0)

// Low-poly, gently sagging cross-spans above the trolleybus cables.
// Rebuild at streaming boundaries and on damage, never on a camera turn.
export class CrossWires{
  constructor(scene){
    const geometry=new T.CylinderGeometry(.017,.017,1,5,1,true)
    this.mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color:0x303334}),384)
    this.mesh.count=0
    this.mesh.visible=false
    scene.add(this.mesh)
  }
  update(fixtures){
    if(fixtures.changed===this.serial&&fixtures===this.source)return
    this.serial=fixtures.changed
    this.source=fixtures
    const m=this.mesh
    m.count=0
    const starts=new Map()
    const a=new T.Vector3(),b=new T.Vector3(),line=new T.Vector3(),pose=new T.Object3D()
    const strand=(width=1)=>{
      line.subVectors(b,a)
      pose.position.lerpVectors(a,b,.5)
      pose.scale.set(width,line.length()+.01,width)
      pose.quaternion.setFromUnitVectors(axis,line.normalize())
      pose.updateMatrix()
      m.setMatrixAt(m.count++,pose.matrix)
    }
    let poles
    const heights=new Float64Array(11)
    for(const o of fixtures.objects.values()){
      if(o.vergePole&&o.hp>0){
        poles??=new Map()
        poles.set(o.vergePole,o)
      }
      if(!o.crossWire||o.hp<=0)continue
      const prior=starts.get(o.crossWire)
      if(!prior){starts.set(o.crossWire,o);continue}
      const deck=fixtures.world.sites.roadBridges[o.bridgeLamp]
      for(let j=0;j<=10;j++){
        const u=j/10,x=prior.x+(o.x-prior.x)*u,z=prior.z+(o.z-prior.z)*u
        b.set(x,deck.height(x,z)+5.43+1.01*Math.pow(2*u-1,4),z)
        heights[j]=b.y
        if(j)strand()
        a.copy(b)
      }
      // Match the polygonal sag above and the two running wires in
      // each direction below. Removal of either post removes all four.
      for(const q of contactDrops(fixtures.world,prior,o)){
        const t=q.t*10,i=Math.floor(t)
        const y=heights[i]+(heights[i+1]-heights[i])*(t-i)
        a.set(q.x,y,q.z)
        b.set(q.x,q.y,q.z)
        strand(1.32)
      }
    }
    // Distribution wires are visual only. Connect consecutive live
    // supports. A knocked-down or unloaded pole leaves a real gap.
    if(poles)for(const [id,p] of poles){
      const q=poles.get(id+Math.sign(id))
      if(!q||m.count+20>m.instanceMatrix.count)continue
      const sag=Math.hypot(q.x-p.x,q.z-p.z)*.013
      for(const side of [-.253,.253])for(const h of [6.73,7.33]){
        for(let i=0;i<=5;i++){
          const t=i*.2
          b.set((p.x-p.sin*side)*(1-t)+(q.x-q.sin*side)*t,h-4*sag*t*(1-t),
            (p.z+p.cos*side)*(1-t)+(q.z+q.cos*side)*t)
          if(i)strand(.82)
          a.copy(b)
        }
      }
    }
    m.visible=m.count>0
    if(m.visible){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}
  }
}
