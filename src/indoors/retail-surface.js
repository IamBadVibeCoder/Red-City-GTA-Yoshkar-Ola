import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Mesh,MeshLambertMaterial} from 'three'
import {shade} from './light.js'

// Petals, tissue paper and fabric folds are thin surfaces. A whole shop
// shares one vertex-coloured mesh instead of instancing every curved petal.
export function surface(room,name){
  const positions=[],colors=[],indices=[],paints=new Map()
  function point(color,x,y,z){
    if(!paints.has(color))paints.set(color,new Color(color).toArray())
    positions.push(x,y,z)
    colors.push(...paints.get(color))
    return positions.length/3-1
  }
  const tri=(a,b,c)=>indices.push(a,b,c)
  const quad=(a,b,c,d)=>indices.push(a,b,d,b,c,d)
  function strip(a,b){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(a[i],b[i],b[j],a[j])
    }
  }
  function finish(){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(positions,3))
    g.setAttribute('color',new Float32BufferAttribute(colors,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    const mat=shade(new MeshLambertMaterial({vertexColors:true,side:DoubleSide}),room.lighting)
    const mesh=new Mesh(g,mat)
    mesh.name=name
    room.scene.add(mesh)
    room.extra.push(mesh)
  }
  return {point,tri,quad,strip,finish}
}
