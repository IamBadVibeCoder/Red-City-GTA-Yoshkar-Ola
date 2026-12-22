import {Wall} from './masonry.js'
import {venueWall} from './venue-parts.js'
import {course,bays} from './grade-bands52.js'

const palette={
  mill:[12,0xa9a89f,0x848786],
  shed:[12,0x9ba5a6,0x727d83],
  hangar:[6,0xaea797,0x757675],
  store:[6,0xb6aba0,0x92908a],
  boiler:[1,0xada593,0x78776c],
  concrete:[0,0xbc7051,0x793f3b],
  garage:[1,0xc0ad8e,0x72716a],
  garden:[5,0xb6b2a8,0x777572],
  attic:[5,0xdbd3bc,0x634636]
}
export function nolkaStyle76(b,p){
  const [tile,tint,cap]=palette[b.nolkaWest76]
  return {...p,tile,tint,cap,roofTile:10,peak:b.cottageRise??b.roofHeight,hip:b.nolkaWest76==='attic'}
}

const iron=0x505555,cream=0xe0dcd2
function pane(w,u,y,width,h,frame=cream){
  w.rect(iron,u,y,.064,width+.143,h+.155)
  w.rect(frame,u,y,.079,width+.067,h+.076)
  w.rect(0x465c60,u,y,.086,width-.067,h-.082)
  const n=Math.max(2,Math.round(width/.65))
  for(let i=1;i<n;i++)w.rect(frame,u+(i/n-.5)*width,y,.099,.051,h)
  if(!w.detail)return
  w.rect(frame,u,y+.174*h,.108,width,.043)
  w.box(0xc9c5b8,u,y-h*.5-.056,.105,width+.153,.054,.226)
}

function shutter(w,u,width,height,color){
  w.rect(0x383c39,u,height*.5,.087,width+.239,height+.287)
  w.rect(color,u,height*.5,.093,width,height)
  w.rect(0x464e4b,u,height*.5,.102,.049,height)
  w.box(0x666861,u,height+.132,.152,width+.363,.105,.313)
  if(!w.detail)return
  for(let i=-1;i<=1;i+=2){
    w.box(iron,u+i*.174,1.094,.139,.157,.046,.069)
    for(const y of [.425,height-.42])w.rect(iron,u+i*(width*.5-.141),y,.096,.275,.093)
  }
  for(let y=.22;y<height;y+=.242)w.rect(0x616664,u,y,.096,width-.031,.021)
}

function administration(w,v,L,h,face,i){
  const red=0x924237
  course(face,v,0,0xc17350,L,1.685,.003,3.456)
  course(face,v,3,0xceba9e,L,(3.321+h)*.5,.004,h-3.312)
  bays(L,(u,l)=>{
    w.rect(0x76675c,u,.253,.03,l,.52)
    w.rect(red,u,3.33,.034,l,.409)
    w.box(0x75372d,u,3.525,.064,l,.108,.323)
  })
  w.rect(0xd2c7af,L*.5,h-.723,.032,L,.193)
  w.box(red,L*.5,h-.189,.061,L+.109,.397,.211)
  w.box(0x4a4741,L*.5,h+.026,.122,L+.226,.085,.41)
  const n=i===7?7:3
  for(let k=0;k<n;k++){
    const u=L*(k+.5)/n
    pane(w,u,5.07,L/n-.681,1.54,0xc2b6a2)
    if(i===7&&k===4){
      w.rect(0x6a483d,u,1.279,.055,1.739,2.567)
      w.rect(0xcfcaba,u,1.185,.071,1.472,2.383)
      w.rect(0x526266,u,1.61,.086,1.264,1.268)
      w.rect(0xcfcaba,u,1.607,.101,.063,1.391)
      w.box(red,u,2.704,.542,2.487,.146,1.12)
    }else pane(w,u,1.799,L/n-.92,1.336)
  }
  for(const u of [.139,L-.139]){
    w.rect(red,u,h*.5,.046,.209,h)
    if(w.detail)w.cylinder(0x8b7861,u,.183,.146,.058,h-.348)
  }
}

// The low attic window faces the street. The garden door is around the
// corner on the wall that already lines up with the gate.
export function atticWindow76(g,b,e,detail){
  const w=venueWall(g,b,detail,e)
  const u=e.length*.493,h=b.h,z=-1.24
  w.box(0xa38872,u,h+1.316,-3.22,3.319,2.1,3.978)
  w.box(0x65443b,u,h+2.447,-3.077,3.774,.164,4.273)
  w.rect(0xe1d6be,u,h+1.677,z+.034,2.816,1.273)
  for(const t of [-1,0,1])w.rect(0x647477,u+t*.891,h+1.68,z+.058,.822,1.099)
  w.box(0x7d695b,u,h+1.056,z+.08,3.181,.097,.192)
}

const greens=[0x69716c,0x777e70,0x6c5a50,0x825c48,0x47605b,0x6c797c]
export function nolkaWall76(g,b,e,i,detail,face){
  const w=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  const kind=b.nolkaWest76,h=b.h,L=e.length
  if(kind==='concrete'&&(i===7||i===3))return administration(w,v,L,h,face,i)
  const [tile,tint]=palette[kind]
  course(face,v,tile,tint,L,h*.5,.003,h+.02)
  bays(L,(u,l)=>{
    w.rect(0x77716b,u,.28,.022,l,.639)
    w.box(0x505655,u,h-.075,.059,l+.023,.151,.163)
  },4)
  if(L<2.77)return
  const overhead=kind==='garage'||kind==='shed'||kind==='hangar'
  const gates=kind==='garage'&&i===0?8:(
    kind==='boiler'&&i===3||kind==='mill'&&(b.id===19235?i===2||i===4:i===0)||
    kind==='shed'&&i===0||kind==='concrete'&&i===4||
    kind==='hangar'&&i===3||kind==='store'&&i===(b.id===5593?4:0)
  )?Math.max(1,Math.floor(L/14)):0
  if(gates){
    for(let n=0;n<gates;n++){
      const u=(n+.5)*L/gates
      shutter(w,u,Math.min(L/gates-.44,kind==='garage'?3.164:4.513),Math.min(4.22,h-.497),greens[(n+b.id)%greens.length])
    }
  }
  if(kind==='boiler'||kind==='mill'||kind==='concrete'){
    if(L>9&&h>4.91){
      const n=Math.floor(L/4.55)
      for(let j=0;j<n;j++){
        const u=(j+.5)*L/n
        if(gates&&kind==='boiler')continue
        pane(w,u,h-1.461,Math.min(3.094,L/n-1.38),1.147,0x9c9b8e)
      }
    }
  }
  if(overhead||L>16){
    for(const u of [.133,L-.133])w.box(0x646862,u,h*.497,.047,.135,h,.136)
    if(!gates&&L>=11){
      const n=Math.ceil(L/5.72)
      for(let k=1;k<n;k++)w.box(0x84867f,L*k/n,h*.477,.047,.109,h*.948,.136)
    }
  }
}
