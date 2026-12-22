import {glassShader} from './window.js'
import { BufferGeometry, Float32BufferAttribute, CanvasTexture, Mesh, MeshBasicMaterial, MeshLambertMaterial, SRGBColorSpace } from 'three'
import {shade} from './light.js'

export const css=c=>typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c
export function text(ctx,words,x,y,w,font,color='#fff8e6',align='center'){
  ctx.fillStyle=css(color)
  ctx.textAlign=align
  ctx.textBaseline='middle'
  ctx.font=font
  ctx.fillText(words,x,y,w)
}

// The price tickets, labels and fixtures of a store share a small print sheet.
// Repetition reuses an atlas cell. The artwork callbacks use normal pixel units.
export function print(room,id,rw,rh,draw,x,y,z,w,h,yaw=0,lit=true,lean=0){
  if(typeof document==='undefined')return
  const types=room.prints??=new Map()
  if(!types.has(id))types.set(id,{rw,rh,draw,placements:[],lit,pane:id.startsWith('view')})
  types.get(id).placements.push({x,y,z,w,h,yaw,lean})
}

function pack(sheets,scale,size){
  let x=0,y=0,row=0
  for(const a of sheets){
    const w=a.w=Math.max(2,Math.round(a.rw*scale))
    const h=a.h=Math.max(2,Math.round(a.rh*scale))
    if(x+w+6>size){x=0;y+=row;row=0}
    a.x=x+3
    a.y=y+3
    x+=w+6
    row=Math.max(row,h+6)
    if(y+row>size)return false
  }
  return true
}

function assemble(room,sheets,lit){
  const entries=sheets.filter(a=>a.lit===lit)
  if(!entries.length)return
  const pixels=entries.reduce((a,b)=>a+(b.rw+6)*(b.rh+6),0)
  const size=pixels<153600&&entries.every(a=>a.rw<500)?512:lit&&pixels>347000?1024:768
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  let scale=1
  entries.sort((a,b)=>b.rh-a.rh)
  while(!pack(entries,scale,size))scale*=.87
  const positions=[],indices=[],uv=[],normals=[],panes=[]
  for(const a of entries){
    ctx.save()
    ctx.translate(a.x,a.y)
    ctx.scale(a.w/a.rw,a.h/a.rh)
    ctx.beginPath();ctx.rect(0,0,a.rw,a.rh);ctx.clip()
    a.draw(ctx,a.rw,a.rh)
    ctx.restore()
    // Interior UVs leave an inset of two source pixels. The white/black
    // borders in the art double as padding without copying the canvas.
    for(const {x,y,z,w,h,yaw,lean} of a.placements){
      const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(lean),v=Math.sin(lean)
      const base=positions.length/3
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
        const dx=(i-.5)*w,dy=(j-.5)*h
        positions.push(x+c*dx+s*v*dy,y+u*dy,z-s*dx+c*v*dy)
        normals.push(s*u,-v,c*u)
        panes.push(a.pane?(Math.abs(s)>.5?2:1):0)
        const dx0=Math.min(a.w*.05,2),dy0=Math.min(a.h*.05,2)
        uv.push((a.x+dx0+(a.w-2*dx0)*i)/size,1-(a.y+dy0+(a.h-2*dy0)*(1-j))/size)
      }
      indices.push(base,base+1,base+2,base,base+2,base+3)
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('normal',new Float32BufferAttribute(normals,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  const surface=lit?shade(new MeshLambertMaterial({map}),room.lighting):new MeshBasicMaterial({map})
  if(!lit&&panes.some(Boolean)){
    geometry.setAttribute('pane',new Float32BufferAttribute(panes,1))
    glassShader(room,surface)
  }
  const mesh=new Mesh(geometry,surface)
  mesh.name=lit?'Печатная продукция':'Информационные панели'
  room.scene.add(mesh)
  room.extra.push(mesh)
}

export function printAll(room){
  if(!room.prints)return
  const entries=[...room.prints.values()]
  assemble(room,entries,false)
  assemble(room,entries,true)
  room.prints.clear()
}
