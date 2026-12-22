import * as T from 'three'
import {CashBundles} from './cash.js'
import {dropGeometry} from './people.js'
import {trajectory} from '../throwables.js'
import {canvasTexture} from './mesh.js'

function box(root,w,h,d,x,y,z,color){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
  m.position.set(x,y,z);root.add(m)
}
function ammoBox(){
  const m=new T.Group()
  box(m,.151,.117,.235,0,.066,0,0x444433)
  box(m,.159,.027,.246,0,.134,0,0x73724b)
  box(m,.162,.024,.064,0,.122,0,0xe1b356)
  box(m,.112,.006,.062,0,.149,.046,0xe5cc9d)
  return m
}
function disc(){
  return canvasTexture(64,64,ctx=>{
    const f=ctx.createRadialGradient(32,32,1,32,32,31.9)
    f.addColorStop(0,'#ffffffff')
    f.addColorStop(.24,'#ffffffcd')
    f.addColorStop(.71,'#ffffff46')
    f.addColorStop(1,'#ffffff00')
    ctx.fillStyle=f;ctx.fillRect(0,0,64,64)
  },false)
}
const gold=0xffc15c,ivory=0xffedd6
const temp=new T.Object3D(),tint=new T.Color()
function createPool(root,geometry,material,count){
  const m=new T.InstancedMesh(geometry,material,count)
  m.count=0;m.frustumCulled=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(m)
  return m
}
function instance(m,x,y,z,size,color,stretch=1){
  if(m.count>=m.instanceMatrix.count)return
  temp.position.set(x,y,z);temp.scale.set(size,size*stretch,size)
  temp.updateMatrix()
  m.setMatrixAt(m.count,temp.matrix)
  m.setColorAt(m.count++,tint.set(color))
}
export class FieldItems{
  constructor(){
    const root=this.root=new T.Group()
    this.steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,emissive:0x15120c})
    this.rounds=ammoBox()
    this.items=[]
    this.ball=[]
    this.fade=disc()
    this.halo=new T.MeshBasicMaterial({map:this.fade,transparent:true,opacity:.36,blending:T.AdditiveBlending,depthWrite:false,color:gold})
    this.base=new T.PlaneGeometry(1.13,1.13).rotateX(-Math.PI/2)
    this.ring=new T.RingGeometry(.42,.443,44).rotateX(-Math.PI/2)
    this.rim=new T.MeshBasicMaterial({transparent:true,opacity:.7,depthWrite:false,color:gold})
    this.dots=createPool(root,new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({toneMapped:false}),76)
    this.smoke=createPool(root,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,map:this.fade,depthWrite:false,opacity:.62}),36)
    this.smoke.renderOrder=7
    this.flash=createPool(root,this.smoke.geometry,new T.MeshBasicMaterial({transparent:true,map:this.fade,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),24)
    this.flash.renderOrder=8
  }
  item(index){
    const root=new T.Group()
    const gun=new T.Mesh(dropGeometry(1),this.steel)
    gun.rotation.z=Math.PI/2
    gun.position.y=.065
    const box=this.rounds.clone()
    const glow=new T.Mesh(this.base,this.halo),rim=new T.Mesh(this.ring,this.rim)
    glow.position.y=.026;rim.position.y=.034
    root.add(gun,box,glow,rim)
    this.root.add(root)
    return this.items[index]={root,gun,box,rim}
  }
  update(g,camera){
    if(g.cashDrops?.length)this.cash??=new CashBundles(this.root,this.base,this.fade)
    this.cash?.update(g,camera)
    let count=0
    const {player:p,t}=g
    for(const d of g.drops||[]){
      if(g.room!=d.room||Math.hypot(p.x-d.x,p.z-d.z)>44)continue
      const {root,gun,box,rim}=this.items[count]||this.item(count)
      count++
      root.position.set(d.x,d.ground+.014,d.z)
      root.rotation.y=d.yaw
      root.visible=true
      box.visible=g.owned[d.id]&&d.id!==9
      gun.visible=!box.visible
      if(gun.visible)gun.geometry=dropGeometry(d.id)
      rim.scale.setScalar(.91+.075*Math.sin(t*3.1+d.x))
    }
    for(let i=count;i<this.items.length;i++)this.items[i].root.visible=false
    const {dots,smoke,flash}=this
    dots.count=smoke.count=flash.count=0
    temp.quaternion.identity()
    if(!g.room&&g.weapon===9&&g.aiming&&g.clip[9]&&!p.car&&!p.passenger&&!p.ragdoll&&!p.swimming&&!g.dialogue&&!g.photo){
      if(!this.path||this.user!==p||Math.abs(this.time-t)>.094||Math.abs(this.yaw-g.cameraYaw)+Math.abs(this.pitch-g.pitch)>.017){
        this.path=trajectory(g)
        this.time=t;this.user=p;this.yaw=g.cameraYaw;this.pitch=g.pitch
      }
      const end=this.path.at(-1),unsafe=Math.hypot(p.x-end.x,p.z-end.z)<7.6
      for(const d of this.path)instance(dots,d.x,d.y,d.z,d===end?.14:.042,unsafe?0xff542f:d===end?gold:ivory)
    }
    count=0
    if(!g.room)for(const d of g.missiles){
      let m=this.ball[count++]
      if(!m){
        m=new T.Mesh(dropGeometry(9),this.steel)
        this.root.add(m);this.ball.push(m)
      }
      m.visible=true
      m.position.set(d.x,d.y,d.z)
      m.rotation.x=d.age*.54
      instance(dots,d.x,d.y+.107,d.z,.052,0xf74517)
    }
    for(let i=count;i<this.ball.length;i++)this.ball[i].visible=false
    temp.quaternion.copy(camera.quaternion)
    if(!g.room)for(const b of g.blasts){
      const a=t-b.start,h=b.y+.32
      if(!b.wet&&a<.32){
        const scale=Math.sin(Math.PI*(a+.028)/.35)
        instance(flash,b.x,h+a,b.z,9*scale,0xff781e)
        instance(flash,b.x,h+a,b.z,4.2*scale,0xffefd4)
      }
      for(let i=0;i<16;i++){
        const x=Math.sin(2.4*i),z=Math.cos(2.4*i),rise=(i%5)*.49+1
        const k=1-Math.exp(-a*3.6),reach=k*(1.1+(i%3)*.51)
        if(a<.61)instance(dots,b.x+x*reach*1.9,h+a*(rise*2.7-a*10),b.z+z*reach*1.9,.065*(1-a/.61),b.wet?ivory:gold,2)
        const size=(1.34+.3*(i%4))*k*Math.min(1,(1.16-a)*2.5)
        instance(smoke,b.x+x*reach,h+a*rise,b.z+z*reach,size,b.wet?0x9ca7ab:i%2?0x60574c:0x393631)
      }
    }
    for(const m of [dots,flash,smoke])if(m.count){
      m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
    }
  }
}
