import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,MultiplyBlending} from 'three'

// Soft contact ellipses for raised shelves, landings and small artifacts.
// One batch per room. These never sample an extra shadow map.
export function contacts(room){
  const vertices=[],colors=[],indices=[]
  function spot(x,y,z,w,d,opacity=.39,yaw=0){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const n=14,a=vertices.length/3,shade=1-opacity
    vertices.push(x,y+.005,z)
    colors.push(shade,shade,shade)
    for(let i=0;i<n;i++){
      const u=Math.cos(Math.PI*2*i/n)*w*.5,v=Math.sin(Math.PI*2*i/n)*d*.5
      for(const size of [.61,1]){
        vertices.push(x+size*(c*u+s*v),y+.005,z+size*(c*v-s*u))
        const f=size===1?1:1-.71*opacity
        colors.push(f,f,f)
      }
      const b=a+2*i+1,j=a+2*((i+1)%n)+1
      indices.push(a,j,b,b,j,b+1,j,j+1,b+1)
    }
  }
  function finish(){
    if(!vertices.length)return
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(vertices,3))
    g.setAttribute('color',new Float32BufferAttribute(colors,3))
    g.setIndex(indices)
    const m=new MeshBasicMaterial({vertexColors:true,blending:MultiplyBlending,premultipliedAlpha:true,transparent:true,depthWrite:false})
    const mesh=new Mesh(g,m)
    mesh.name='Тени мелких предметов'
    room.scene.add(mesh)
    room.extra.push(mesh)
  }
  return {spot,finish}
}
