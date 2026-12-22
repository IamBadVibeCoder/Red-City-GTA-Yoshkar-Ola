import {TorusGeometry,MeshBasicMaterial,Mesh,Group} from 'three'
export function flight(graphics,g,cam){
  const f=g.drone
  if(!f){
    if(graphics.gates)graphics.gates.visible=false
    return
  }
  if(!graphics.gates){
    const group=graphics.gates=new Group()
    const ring=new TorusGeometry(4.25,.148,7,48)
    for(let i=0;i<8;i++){
      const m=new Mesh(ring,new MeshBasicMaterial({color:0xffae34,transparent:true,toneMapped:false}))
      group.add(m)
    }
    graphics.scene.add(group)
  }
  const rings=graphics.gates
  rings.visible=true
  rings.children.forEach((m,i)=>{
    const dest=f.path[i]
    m.visible=!!dest&&i>=f.index
    if(!m.visible)return
    m.material.color.setHex(i===f.index?g.blues.goldDrone?0xffbe24:0x5effea:0xff8920)
    m.material.opacity=i===f.index?.96:.44
    m.position.set(dest.x,f.altitude,dest.z)
  })
  cam.position.set(f.x,f.altitude+1.45,f.z+2.9)
  cam.up.set(f.vx*.008,1,0)
  cam.lookAt(f.x,f.altitude-1.6,f.z-17)
  cam.fov=73
}
