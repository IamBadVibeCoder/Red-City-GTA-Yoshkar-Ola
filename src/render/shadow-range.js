import * as T from 'three'

// A shadow map has fewer texels per metre than the colour pass. Both passes
// share one VAO and the same skeleton. The shadow's indices can refer to a
// subset of the main vertices (walls) or a compact second silhouette (actors).
function depthRange(renderer,object,eye,light,g){
  const span=g.userData.depthRange
  if(span)g.setDrawRange(span.from,span.count)
}
function colourRange(renderer,object,eye,light,g){
  const span=g.userData.depthRange
  if(span)g.setDrawRange(0,span.full)
}
export function shadowPass(mesh){
  mesh.onBeforeShadow=depthRange
  mesh.onAfterShadow=colourRange
}

export function skinShadow(g,small){
  const first=g.attributes.position.count
  if(small.attributes.position.count+first>=65535)return
  for(const name of Object.keys(g.attributes)){
    const a=g.attributes[name],b=small.attributes[name]
    const joined=new a.array.constructor(a.array.length+a.itemSize*small.attributes.position.count)
    joined.set(a.array);if(b)joined.set(b.array,a.array.length)
    g.setAttribute(name,new T.BufferAttribute(joined,a.itemSize,a.normalized))
  }
  const main=g.index.array,other=small.index.array
  const indices=new Uint16Array(main.length+other.length)
  indices.set(main)
  for(let i=0;i<other.length;i++)indices[main.length+i]=other[i]+first
  g.setIndex(new T.BufferAttribute(indices,1))
  g.userData.depthRange={full:main.length,from:main.length,count:other.length}
  g.setDrawRange(0,main.length)
}

// DistrictBatch emits four distinct vertices per quad. Split only the index
// buffer. Each chunk has its own bounds so a window on a different street
// no longer forces a whole housing estate into both camera and shadow views.
export function facadeChunks(root,span=126){
  const work=root.children.filter(m=>m.isMesh&&m.castShadow&&!m.userData.shared&&m.geometry.index?.count>18000)
  const bounds=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3()
  for(const mesh of work){
    const src=mesh.geometry,attr=src.attributes.position,indices=src.index.array
    if(indices.length!==attr.count*1.5)continue
    const cells=new Map()
    for(let i=0;i<indices.length;i+=6){
      const k=indices[i]
      a.fromBufferAttribute(attr,k);b.fromBufferAttribute(attr,k+1)
      c.fromBufferAttribute(attr,k+2);d.fromBufferAttribute(attr,k+3)
      const key=Math.floor((a.x+c.x)*.5/span)*4096+Math.floor((a.z+c.z)*.5/span)
      let cell=cells.get(key)
      if(!cell){
        cell={box:new T.Box3(),solid:[],trim:[]}
        cells.set(key,cell)
      }
      cell.box.expandByPoint(a).expandByPoint(b).expandByPoint(c).expandByPoint(d)
      // Sum of the two oriented triangle areas, including truncated gables.
      bounds.subVectors(c,a).cross(b.sub(d))
      const list=bounds.lengthSq()>.0289?cell.solid:cell.trim
      for(let j=0;j<6;j++)list.push(indices[i+j])
    }
    mesh.removeFromParent()
    let owner=mesh.userData.ownMaterial
    for(const {box,solid,trim} of cells.values()){
      const g=new T.BufferGeometry()
      for(const [name,attribute] of Object.entries(src.attributes))g.setAttribute(name,attribute)
      const ix=new indices.constructor(solid.length+trim.length)
      ix.set(solid);ix.set(trim,solid.length)
      g.setIndex(new T.BufferAttribute(ix,1))
      g.boundingBox=box
      g.boundingSphere=box.getBoundingSphere(new T.Sphere())
      const chunk=new T.Mesh(g,mesh.material)
      chunk.castShadow=solid.length>0
      chunk.receiveShadow=mesh.receiveShadow
      if(owner){chunk.userData.ownMaterial=true;owner=false}
      g.setDrawRange(0,ix.length)
      g.userData.depthRange={full:ix.length,from:0,count:solid.length}
      shadowPass(chunk)
      root.add(chunk)
    }
  }
}
