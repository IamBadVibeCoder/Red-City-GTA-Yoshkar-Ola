import {streetTexture} from './textures.js'
import * as T from 'three'

// Bake the authored tile patterns once in tools/town-textures.js. Readbacks
// from accelerated canvases here would stall a moving camera at cell borders.
const tiles=new Map()
function tile(kind){
  if(typeof document==='undefined')return null
  if(!tiles.has(kind)){
    const tex=streetTexture('town-'+kind)
    tex.colorSpace=T.SRGBColorSpace
    if(kind!=='glazing')tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.anisotropy=4
    tiles.set(kind,tex)
  }
  return tiles.get(kind)
}
export function preloadTown(){
  for(const name of ['brick','stone','paving','garden','glazing'])tile(name)
}
export function wallMaterial(kind){
  const bd=kind==='brick'
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    map:tile(kind),specular:bd?0x0d0b09:0x171513,shininess:bd?8:15})
  mat.color.setScalar(bd?1.38:1.052)
  return mat
}

export function projectSurface(mesh,size=4.46,onlyMasonry=false){
  const g=mesh.geometry
  const {uv,position:p,normal:n,color:c}=g.attributes
  for(let i=0;i<p.count;i++){
    if(onlyMasonry){
      const r=c.getX(i),v=c.getY(i),b=c.getZ(i)
      const pale=onlyMasonry==='clock'&&r>.69&&r<.88&&v>.35&&v<.48&&b>.14&&b<.22
      if(!pale&&(r<.121||r>.92||r<v*2.7||b<.012)){uv.setXY(i,2/768,1-2/768);continue}
    }
    const horizontal=Math.abs(n.getY(i))>.69
    const u=horizontal?p.getX(i):Math.abs(n.getX(i))>Math.abs(n.getZ(i))?p.getZ(i):p.getX(i)
    uv.setXY(i,u/size,horizontal?p.getZ(i)/size:p.getY(i)/size)
  }
  uv.needsUpdate=true
}

export function castIron(){
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x676863,shininess:34})
  mat.userData.skySurface='iron'
  return mat
}

// A small atlas of individually drawn windows. Each opening is bounded by
// masonry, deep reveals, a wood frame and glazing. Arches use real circular
// voussoirs, while the top row also includes pointed Gothic lights.
export function windowMaterial(){
  const mat=new T.MeshPhongMaterial({map:tile('glazing'),alphaTest:.47,vertexColors:true,
    specular:0x21201c,shininess:19,side:T.DoubleSide})
  mat.userData.skySurface='heritage'
  return mat
}
export function garden(){
  return new T.MeshLambertMaterial({vertexColors:true,map:tile('garden'),side:T.DoubleSide})
}
