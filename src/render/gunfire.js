import * as T from 'three'
import {canvasTexture,clamp} from './mesh.js'

const forward=new T.Vector3(0,0,1)
const temp=new T.Object3D(),tint=new T.Color(),end=new T.Vector3()
const smokeColor=0xd4cdbe
const flashSize=[0,.51,.88,.58,0,0,.4,.66,.82]
const distance=[0,.59,.91,.84,0,0,.69,.88,1.08]
function pool(scene,geometry,mat,n){
  const mesh=new T.InstancedMesh(geometry,mat,n)
  mesh.count=0;mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.renderOrder=12
  scene.add(mesh)
  return mesh
}
function emission(){
  return canvasTexture(64,64,ctx=>{
    const f=ctx.createRadialGradient(32,32,1,32,32,31.9)
    f.addColorStop(0,'#ffffffff')
    f.addColorStop(.15,'#fffadaec')
    f.addColorStop(.28,'#ffb56a95')
    f.addColorStop(.57,'#ff80402f')
    f.addColorStop(1,'#ff330000')
    ctx.fillStyle=f;ctx.fillRect(0,0,64,64)
  },false)
}
function haze(){
  return canvasTexture(64,64,ctx=>{
    const f=ctx.createRadialGradient(32,32,1,31,34,30)
    f.addColorStop(0,'#ffffff8c')
    f.addColorStop(.6,'#ffffff48')
    f.addColorStop(1,'#ffffff00')
    ctx.fillStyle=f;ctx.fillRect(0,0,64,64)
  },false)
}
const instance=(pool,color,gain)=>{
  if(pool.count===pool.instanceMatrix.count)return
  temp.updateMatrix()
  pool.setMatrixAt(pool.count,temp.matrix)
  pool.setColorAt(pool.count++,tint.set(color).multiplyScalar(gain))
}
export class Gunfire{
  constructor(scene){
    const glow={transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}
    this.flash=pool(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({...glow,map:emission()}),20)
    this.dust=pool(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:haze(),opacity:.4}),38)
    this.line=pool(scene,new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(glow),104)
    this.groups=[this.flash,this.dust,this.line]
  }
  streak(a,b,r,gain){
    end.subVectors(b,a)
    const len=end.length()
    if(len<.002)return
    temp.position.copy(a).lerp(b,.5)
    temp.scale.set(r,r,len)
    temp.quaternion.setFromUnitVectors(forward,end.normalize())
    instance(this.line,0xffbb60,gain)
  }
  update(game,view){
    for(const pool of this.groups)pool.count=0
    for(const ray of game.effects||[]){
      const {at,shooter:n,when,impact}=ray
      const t=game.t-when
      if(t<0||t>.71)continue
      if(!ray.start){
        const mesh=view.playerModels.get(n)
        const muzzle=mesh&&view.cast.muzzle?.(mesh,new T.Vector3())
        const id=ray.weapon??=n===game.player?game.weapon:n.weapon
        const k=distance[id]||.84,yaw=n.yaw
        ray.start=muzzle||new T.Vector3(n.x+k*Math.sin(yaw)+.22*Math.cos(yaw),
          1.409+(n.y||0)+(n.ground||0)-.44*(n.crouch||0),n.z-k*Math.cos(yaw)+.22*Math.sin(yaw))
        ray.hit=new T.Vector3(at.x,at.y,at.z)
      }
      const {start,hit,weapon:id}=ray
      const fraction=clamp(1-t/.091,0,1)
      const scoped=id===8&&view.eyes&&game.aiming&&n===game.player
      if(fraction>0&&!ray.secondary){
        if(!scoped){
          temp.position.copy(start)
          temp.quaternion.copy(view.camera.quaternion)
          temp.scale.setScalar((flashSize[id]||.51)*(.7+.6*fraction))
          instance(this.flash,0xffe6c1,fraction*3.1)
        }
        if((id===3||id>=6&&id<=8||n.hostile)&&start.distanceToSquared(hit)>17){
          const a=start.clone().lerp(hit,.24+t*5)
          this.streak(a,hit,.008,fraction*.82)
        }
      }
      if(impact&&t<.29){
        for(let i=0;i<(ray.secondary?2:6);i++){
          const a=i*2.39+when
          const point=u=>new T.Vector3(hit.x+u*Math.cos(a)*2.1,hit.y+u*(1.9+i*.23)-u*u*5,hit.z+u*Math.sin(a)*2.1)
          this.streak(point(t),point(t+.017),.012,1.32*(1-t/.29))
        }
      }
      if(t>.02&&(impact||!scoped)){
        temp.quaternion.copy(view.camera.quaternion)
        temp.position.copy(impact?hit:start)
        temp.position.y+=t*.65
        temp.position.x+=t*.24
        temp.scale.setScalar((.19+t)*(1-t/.76)*(impact?1.84:.93))
        instance(this.dust,smokeColor,1)
      }
    }
    for(const mesh of this.groups){
      const scene=game.room?.scene||view.scene
      if(mesh.parent!==scene)scene.add(mesh)
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
    }
  }
}
