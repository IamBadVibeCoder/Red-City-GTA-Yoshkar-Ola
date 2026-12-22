import * as T from 'three'
import {Batch} from '../render/mesh.js'

// Seen through the open window, a flat black loop has no visible edge.
// One shared ring, hub and three spokes follow the same rim as the palms.
// The cockpit and open door each already have their own instrument panel.
let shape,material
function wheel(){
  if(!shape){
    const b=new Batch()
    const rim=(a,v)=>{
      const r=1+.103*Math.cos(v)
      return [Math.cos(a)*r,Math.sin(a)*r,.103*Math.sin(v)]
    }
    const turn=Math.PI*2
    for(let i=0;i<20;i++)for(let j=0;j<6;j++){
      const a=i*turn/20,d=a+turn/20,u=j*turn/6,v=u+turn/6
      b.quad(j===1?0x474549:0x1d1b1b,rim(a,u),rim(d,u),rim(d,v),rim(a,v))
    }
    b.box(0x151515,0,0,-.386,.31,.31,.834)
    b.box(0x252327,0,-.065,.017,.879,.539,.262)
    b.box(0x16161a,0,-.057,.162,.797,.414,.062)
    b.box(0x9f9e9a,0,-.032,.201,.253,.086,.01)
    b.box(0x272426,0,-.61,-.028,.24,.68,.119)
    for(const s of [-1,1]){
      b.box(0x222225,s*.66,.011,-.033,.579,.201,.144)
      b.box(0x73706c,s*.65,.033,.052,.435,.048,.031)
    }
    shape=b.geometry()
    material=new T.MeshStandardMaterial({vertexColors:true,metalness:.152,roughness:.693,side:T.DoubleSide})
  }
  const mesh=new T.Mesh(shape,material)
  mesh.userData.shared=true
  return mesh
}

export function visibleWheel(data,seat){
  const column=data.viewWheel??=wheel()
  if(!column.parent)data.body.add(column)
  const [x,y,z,r,tilt,turn]=seat.wheel
  column.position.set(x,y,z)
  column.rotation.set(tilt,0,turn,'XYZ')
  column.scale.setScalar(r)
  column.visible=true
}
