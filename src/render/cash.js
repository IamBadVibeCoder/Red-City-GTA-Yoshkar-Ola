import * as T from 'three'
import {canvasTexture} from './mesh.js'

// Fictional local currency. The lower strip of the atlas is the edge
// of the paper stack. All bundles share the same texture and draw call.
function banknotes(){
  return canvasTexture(384,256,c=>{
    c.fillStyle='#cee1b8';c.fillRect(0,0,384,256)
    c.fillStyle='#337054';c.fillRect(6,6,372,179)
    c.fillStyle='#b8d5a5';c.fillRect(14,14,356,163)
    c.strokeStyle='#528364';c.lineWidth=1.6
    for(let i=0;i<32;i++){
      c.beginPath()
      c.ellipse(111,94,83,44,.12*i,0,2*Math.PI)
      c.stroke()
    }
    c.fillStyle='#20634c'
    c.fillRect(231,126,100,6)
    for(const x of [242,278,314]){
      c.fillRect(x-9,78,18,49)
      c.beginPath();c.moveTo(x,42);c.lineTo(x-15,80);c.lineTo(x+15,80);c.fill()
    }
    c.fillStyle='#18402b';c.textAlign='center'
    c.font='900 100px sans-serif';c.fillText('₽',106,131)
    c.font='bold 17px sans-serif';c.fillText('РЕД СИТИ',283,159)
    c.fillStyle='#dedbbc';c.fillRect(0,192,384,64)
    for(let y=194;y<=252;y+=4){
      c.fillStyle=y%3?'#648261':'#426047'
      c.fillRect(0,y,384,1.8)
    }
    c.fillStyle='#fcf1d8';c.fillRect(165,0,54,256)
    c.fillStyle='#b16b43';c.fillRect(169,0,4,256);c.fillRect(211,0,4,256)
  },false)
}
function sign(){
  return canvasTexture(96,96,c=>{
    c.beginPath();c.arc(48,48,44,0,Math.PI*2)
    c.fillStyle='#0c3329df';c.fill()
    c.strokeStyle='#9af2b9';c.lineWidth=4;c.stroke()
    c.fillStyle='#d5ffe2';c.font='bold 65px sans-serif';c.textAlign='center';c.fillText('₽',48,71)
  },false)
}
function pool(root,geo,mat){
  const m=new T.InstancedMesh(geo,mat,48)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=false;m.count=0
  root.add(m)
  return m
}
const at=new T.Object3D()
export class CashBundles{
  constructor(root,base,fade){
    const stack=new T.BoxGeometry(1,1,1)
    const {uv,normal}=stack.attributes
    for(let i=0;i<uv.count;i++){
      const v=uv.getY(i)
      uv.setY(i,normal.getY(i)>.9?.264+v*.721:.012+v*.222)
    }
    this.notes=pool(root,stack,new T.MeshStandardMaterial({map:banknotes(),emissive:0x172b14,roughness:.88}))
    this.spots=pool(root,base,new T.MeshBasicMaterial({map:fade,transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,color:0x7affaf,opacity:.49}))
    this.labels=pool(root,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:sign(),toneMapped:false,
      transparent:true,alphaTest:.1,depthWrite:false}))
  }
  update(g,camera){
    const {notes,spots,labels}=this,p=g.player
    let n=0
    for(const d of g.cashDrops||[]){
      if(n===notes.instanceMatrix.count)break
      if(d.room!=g.room||d.end<=g.t)continue
      const range=Math.hypot(p.x-d.x,p.z-d.z,(p.ground||0)-d.ground)
      if(range>32)continue
      const h=d.amount>=2000?.093:d.amount>=500?.066:.044
      const pulse=Math.sin(g.t*3.4+d.x)
      at.rotation.set(0,d.yaw,0)
      at.position.set(d.x,d.ground+.036+h*.5,d.z)
      at.scale.set(.308,h,.154);at.updateMatrix()
      notes.setMatrixAt(n,at.matrix)
      at.position.y=d.ground+.031
      at.scale.setScalar(.78+pulse*.057);at.updateMatrix()
      spots.setMatrixAt(n,at.matrix)
      at.quaternion.copy(camera.quaternion)
      at.position.y=d.ground+.475+pulse*.032
      at.scale.setScalar(Math.min(.48,.239+range*.014));at.updateMatrix()
      labels.setMatrixAt(n++,at.matrix)
    }
    for(const m of [notes,spots,labels]){
      m.count=n
      if(n)m.instanceMatrix.needsUpdate=true
    }
  }
}
