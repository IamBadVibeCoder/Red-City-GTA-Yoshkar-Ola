import {edge} from '../geo/blocks.js'
import {tileUV} from './district-textures.js'
import {retailTile} from './retail.js'
import {venueWall} from './venue-parts.js'
import {residenceSeed} from './home-lights.js'

export const ivory=0xefe9d9,cream=0xfff6df,stone=0xbeb39b,lead=0x5c6468,iron=0x383633
export const bronze=0x404039,brass=0xc09354,teak=0x67452e,shade=0x665342,oak=0x402c22

// Layered masks use the game's street atlases. Reuse tile indices for
// near/far geometry so that the illuminated rooms stay in the same windows.
export function face(w,c,u,y,d,width,h,tile=3,occlusion=.87,seed=0){
  const a=u-width/2,b=u+width/2,z=y-h/2,t=y+h/2
  w.g.use('district').quad(c,w.point(a,z,d),w.point(b,z,d),w.point(b,t,d),w.point(a,t,d),tileUV(tile,seed),occlusion)
}
export function side(g,b,detail,p,i){
  const e=edge(p,i)
  return Object.assign(venueWall(g,b,detail,e),{edge:e,len:e.length})
}
// Use the schedule in the district atlas for lit workspaces and retain the
// reflective film on other bays. The two levels of detail share the same
// plan. Adjacent panes in one 5 m wide room therefore light up together.
export function officeGlass(w,tile,u,y,d,width,h,tint,ao=.81){
  const key=residenceSeed(w.b.id,Math.round(w.angle*17),Math.floor(u/5.15),Math.floor(y/2.814))
  if(key%5<3){
    const pane=[20,21,23,24,25,26,29][key%7]
    face(w,tint,u,y,d,width,h,pane,ao,key)
  }else{
    const a=u-width/2,b=u+width/2,z=y-h/2,t=y+h/2
    w.retail.quad(tint,w.point(a,z,d),w.point(b,z,d),w.point(b,t,d),w.point(a,t,d),retailTile(tile),ao)
  }
}
// A small neutral patch of the retail atlas. The existing emissive shader
// increases its brightness at dusk without a separate light or draw call.
export const lampCell=[.311,.062,.313,.062,.313,.064,.311,.064]
export function soffitLamp(w,u,y,d,width,reach,tone=0xffe6bc){
  const a=u-width*.5,b=u+width*.5,m=d-reach*.5,n=d+reach*.5
  w.retail.quad(tone,w.point(a,y,m),w.point(b,y,m),w.point(b,y,n),w.point(a,y,n),lampCell)
}
export function band(w,y,h,c,d=.16){
  w.box(c,w.len*.5,y,d*.25,w.len+.022,h,d)
}

export function sash(w,u,y,d,width,h,i=0,tint=0xbec5ce,slim=false){
  const a=u-width*.5,b=u+width*.5,l=y-h*.5,t=y+h*.5
  const tile=8+(Math.abs(i)%8)
  w.rect(iron,u,y,d,width+.153,h+.166)
  w.retail.quad(tint,w.point(a,l,d+.024),w.point(b,l,d+.024),
    w.point(b,t,d+.024),w.point(a,t,d+.024),retailTile(tile),.913)
  const frame=slim?0xa9a79a:ivory
  if(!w.detail)return
  w.rect(frame,u,y,d+.046,.069,h+.011)
  w.rect(frame,u,y+h*.223,d+.049,width,.063)
  w.rect(cream,u,l-.059,d+.065,width+.291,.137)
  if(slim)return
  for(const k of [-1,1])w.rect(frame,u+k*(width/2+.102),y,d+.057,.107,h+.175)
  w.box(stone,u,l-.139,d+.067,width+.341,.094,.224)
}

export function timber(w,u,y,d,width,h,n=2){
  w.rect(shade,u,y+h*.5,d,width+.34,h+.238)
  for(const k of [-1,1])w.box(teak,u+k*(width*.5+.068),y+h*.5,d+.084,.144,h+.121,.169)
  w.box(oak,u,y+h+.094,d+.091,width+.323,.213,.187)
  const step=width/n
  for(let i=0;i<n;i++){
    const x=u+(i+.5-n*.5)*step
    w.rect(oak,x,y+h*.501,d+.078,step-.018,h)
    w.rect(0x5c686b,x,y+h*.607,d+.089,step*.718,h*.561)
    if(!w.detail)continue
    w.rect(teak,x,y+h*.175,d+.12,step*.732,h*.184)
    w.rect(0x513224,x,y+h*.175,d+.131,step*.568,h*.127)
    w.box(brass,x+(i%2?-.387:.387)*step,y+.996,d+.15,.051,.391,.099)
    w.rect(brass,x,y+.082,d+.127,step-.047,.126)
  }
}

// Keep individual courses legible on the long walls of the city centre.
export function cladding(w,c,u,y,d,width,h,tile=3,occlusion=.87,seed=0){
  if(seed||![0,3,7,11,12].includes(tile))return face(w,c,u,y,d,width,h,tile,occlusion,seed)
  const n=Math.max(1,Math.ceil(width/6.449)),m=Math.max(1,Math.ceil(h/5.413))
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    face(w,c,u+((i+.5)/n-.5)*width,y+((j+.5)/m-.5)*h,d,width/n,h/m,tile,occlusion)
}
