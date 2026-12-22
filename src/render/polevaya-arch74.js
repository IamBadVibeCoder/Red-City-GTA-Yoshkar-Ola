import {edge} from '../geo/blocks.js'
import {tileUV} from './district-textures.js'
import {Wall} from './masonry.js'

// Polevaya 5, between entrances 2 and 3. This is the space between
// two facing party walls, not another apartment stack. Keep the 3.80 m
// pedestrian underpass entirely open and use the masonry atlas of the two
// adjoining buildings, without the independent tiled brick shop texture.
export function polevayaJoint74(b){
  return b.addr==='Полевая улица, 5'&&b.suburbHome==='address45'&&
    b.levels===5&&b.h===16.1&&(
      b.id===1322&&b.spans?.[0]?.p[0]===-5319.1&&b.spans[0].base===3.8||
      b.id===1323&&b.p[18]===-5319&&b.p[19]===-467.7)
}

// Pale facing brick at the windows, red brick below the sills and at
// the loggias. Cut both colours from one run of the shared wall atlas,
// so the courses stay aligned even at the shortened first row over the arch.
export function polevayaCourses(w,u,width,lo,hi,pitch,light,red,loggia=false,d=0){
  const [x,y,x1,,,y1]=tileUV(1),a=u-width/2,b=u+width/2
  const bottom=hi-pitch,scale=(y1-y)/pitch
  function strip(start,end,col){
    if(end<=start)return
    const v=y+Math.max(0,start-bottom)*scale,t=y+(end-bottom)*scale
    w.batch.quad(col,w.point(a,start,d),w.point(b,start,d),w.point(b,end,d),w.point(a,end,d),
      [x,v,x1,v,x1,t,x,t],.967)
  }
  if(loggia||light===red)return strip(lo,hi,red)
  const sill=Math.max(lo,bottom+pitch*.288)
  strip(lo,sill,red)
  strip(sill,hi,light)
}

// The walls stay solid when only one half of the block is streamed.
// No residential windows, plinth mouldings or gutters inside the passage.
export function polevayaReveal74(g,e,p){
  const n=Math.ceil(e.length/3.2),width=e.length/n
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const pitch=(16.1-3.8)/4
  for(let i=0;i<n;i++){
    const u=(i+.5)*width
    polevayaCourses(w,u,width,-.036,.685,3.115,p.stone,p.stone)
    polevayaCourses(w,u,width,.685,3.8,3.115,p.tint,p.med.lower)
    for(let k=0;k<4;k++){
      const lo=3.8+k*pitch
      polevayaCourses(w,u,width,lo,lo+pitch,pitch,p.tint,p.tint)
    }
  }
}

export function polevayaArch74(g,span,p,detail){
  const {base,h}=span
  const solid=g.use('plain')
  solid.horizontal(0xb9b2a7,span,base)
  solid.horizontal(p.cap,span,h+.006)
  for(const i of [1,3]){
    const e=edge(span.p,i),u=e.length/2
    const w=new Wall(solid,e.x,e.z,e.angle)
    const brick=new Wall(g.use('district'),e.x,e.z,e.angle)
    // Align the horizontal joints with the main elevation. The lower
    // course starts at the real lintel, not at a rounded floor boundary.
    const pitch=(h-Math.min(.52,p.foundation*.579))/5
    for(let k=0;k<4;k++){
      const y0=k?h-(4-k)*pitch:base,y1=h-(3-k)*pitch
      polevayaCourses(brick,u,e.length,y0,y1,pitch,p.tint,p.med.lower)
    }
    w.rect(0xb97156,u,base+.102,.017,e.length,.203)
    w.rect(0x85807a,u,h-.075,.017,e.length,.15)
    if(detail){
      w.box(0xc4bdb2,u,base+.069,.069,e.length+.055,.137,.157)
      w.box(0x827b76,u,h-.057,.072,e.length+.112,.114,.181)
    }
  }
}
