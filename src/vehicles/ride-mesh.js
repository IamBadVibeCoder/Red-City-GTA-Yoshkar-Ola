import * as T from 'three'
import { Batch } from '../render/mesh.js'
import models from './bikes.json' with {type:'json'}

export { models }

export function surface(mesh){
  const b=new Batch(),{p,f}=mesh,c=new T.Color()
  for(let i=0;i<f.length;i+=4){
    c.setHex(f[i])
    const offset=b.pos.length/3
    for(let j=1;j<=3;j++){
      const n=f[i+j]*3
      b.vertex(p[n],p[n+1],p[n+2],c)
    }
    b.idx.push(offset,offset+1,offset+2)
  }
  return b.geometry()
}

const shells=[],tones=[0x202935,0xbe3725,0xd7c6a9,0x334a71]
let paint
export function helmetFor(data,vis,tint=0) {
  if(vis){
    const index=Number.isInteger(tint)&&tones[tint]?tint:0
    const helmet=shells[index]??=surface({p:models.helmet.p,f:models.helmet.f.map((a,i)=>i%4===0&&a===tones[0]?tones[index]:a)})
    if(data.helmet){
      data.helmet.geometry=helmet
      data.helmet.visible=true
      return
    }
    paint??=new T.MeshStandardMaterial({vertexColors:true,metalness:.26,roughness:.36,side:T.DoubleSide})
    const part=data.helmet=new T.Mesh(helmet,paint)
    part.userData.shared=true
    part.castShadow=part.receiveShadow=true
    data.bones.head.add(part)
  }
  if(data.helmet)data.helmet.visible=vis
}
