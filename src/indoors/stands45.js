import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,InstancedMesh,MeshLambertMaterial,Object3D} from 'three'
import {display} from './retail-fixtures.js'
import {pi,white,chrome} from './sport-floor.js'

// Folded seat, back and metal post share one six-triangle mesh. Continuous
// risers carry collision and stairs, so 2,500 seats never need 2,500 bodies.
function seats(r,count){
  const vertices=[]
  function quad(a,b,c,d){vertices.push(...a,...b,...c,...c,...d,...a)}
  quad([-.222,.398,-.2],[-.222,.42,.224],[.222,.42,.224],[.222,.398,-.2])
  quad([-.222,.398,-.2],[.222,.398,-.2],[.202,.852,-.293],[-.202,.852,-.293])
  quad([-.05,0,0],[.05,0,0],[.05,.41,0],[-.05,.41,0])
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geometry.computeVertexNormals()
  const chairs=new InstancedMesh(geometry,new MeshLambertMaterial({side:DoubleSide}),count)
  chairs.name='Трибуны · '+count
  r.scene.add(chairs)
  r.extra.push(chairs)
  return chairs
}
export function spectators(r){
  const ice=r.profile.code==='ice45'
  const rows=ice?10:6,n=10,blocks=ice?5:6,total=(blocks*4+(ice?5:0))*n*rows
  const chairs=seats(r,total),m=new Object3D()
  let idx=0
  r.waiting=[]
  function tier(f,first,nSections,watch){
    const run=.771,gap=.883,size=n*.481,span=size+gap
    const width=nSections*span-gap
    f.block(first+width/2,-run*rows/2,width,run*rows+.23)
    for(let j=0;j<rows;j++){
      const v=-run*(j+.5),rise=(rows>6?.366:.338)*j
      if(j)f.box(0xc4c5c6,first+width/2,rise*.5,v,width,rise,run)
      for(let section=0;section<nSections;section++){
        const start=first+section*span
        for(let i=0;i<n;i++){
          const u=start+(i+.5)*.481
          const color=ice?j===4||j===5?0xf2f2ef:0x154d97:0x224b9d
          m.position.set(...f.point(u,rise,v))
          m.rotation.y=f.yaw
          m.updateMatrix()
          chairs.setMatrixAt(idx,m.matrix)
          chairs.setColorAt(idx++,new Color(color))
          if(watch&&j===0&&section===2&&[3,6].includes(i)){
            const [x,,z]=f.point(u,0,v)
            r.waiting.push({x,z,variant:i===3?4:11,yaw:f.yaw,
              seated:.419,speed:0,phase:.75*i,cheer:true})
          }
        }
        if(section<nSections-1){
          const u=start+size+gap*.5
          f.box(0x92979e,u,rise+.079,v-.191,gap-.059,.154,.383)
          f.box(white,u,rise+.159,v-.022,gap-.062,.022,.04)
        }
      }
    }
    for(let i=0;i<=12;i++)f.box(chrome,first+i*width/12,.518,.032,.039,1.036,.039)
    f.box(chrome,first+width/2,1.045,.032,width,.054,.052)
  }
  for(const s of [-1,1]){
    const f=display(r,0,s*(ice?17.43:47.607),s>0?pi:0)
    tier(f,3.988,blocks,s===-1)
    tier(f,-3.988-blocks*5.693+.883,blocks,false)
  }
  if(ice)tier(display(r,-32.484,0,pi/2),-13.791,5,false)
}
