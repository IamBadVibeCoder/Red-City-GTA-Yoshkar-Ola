import {edge} from '../geo/blocks.js'
import {venueWall,glint,caption,doors,steps} from './venue-parts.js'

export const steel=0x465059,shadow=0x5d5653,glass=0x45535e,warm=0xede6de,white=0xf5f2eb

export function entryFrame(g,d,detail){
  return venueWall(g,d.b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
}
export function outerWalls(w,p,h,color,callback,top=steel,base=0){
  w.batch.horizontal(top,p,h)
  for(let i=0;i<p.p.length/2;i++){
    const a=edge(p.p,i)
    if(a.length<.05)continue
    const v=venueWall(w.g,w.b,w.detail,a)
    v.rect(color,a.length/2,(h+base)/2,.004,a.length,h-base)
    callback?.(v,a,h,i)
  }
}
export function panes(w,u,y,d,width,h,frame=white,tone=0xb6c1c7,cross=true){
  w.rect(shadow,u,y,d,width+.13,h+.167)
  w.rect(frame,u,y-.019,d+.023,width+.033,h+.042)
  if(!w.detail){
    w.rect(glass,u,y-.019,d+.048,width-.116,h-.107)
    return
  }
  glint(w,u,y-.015,d+.052,width-.132,h-.13,tone)
  if(width>.929)w.rect(frame,u+(width>1.396?.21:.067),y,d+.067,.06,h-.107)
  if(cross)w.rect(frame,u,y+h*.223,d+.081,width-.09,.06)
  w.box(frame,u,y-h*.5-.084,d+.078,width+.111,.077,.203)
}
export function equipment(w,x,y,d,width=.831){
  w.box(0xc3bbad,x,y,d+.191,width,.608,.366)
  w.rect(warm,x,y,d+.387,width-.06,.523)
  w.ring(0x888684,x-.118,y,d+.409,.231,0,9)
  w.ring(0xbdb7ab,x-.119,y,d+.426,.061,0,5)
  for(const k of [-1,1])w.box(0x696d69,x+k*width*.341,y-.336,d+.219,.07,.094,.468)
}
export function roller(w,x,y,d,width,h,depth,tone,n=7){
  const at=(i,v)=>w.point(x+(i/n-.5)*width,y+h*Math.sin(i*Math.PI/n),d+v)
  for(let i=0;i<n;i++){
    w.batch.quad(tone,at(i,0),at(i+1,0),at(i+1,depth),at(i,depth))
    w.batch.quad(shadow,at(i,depth),at(i+1,depth),w.point(x+((i+1)/n-.5)*width,y-.085,d+depth),w.point(x+(i/n-.5)*width,y-.085,d+depth))
  }
}
export function shopDoor(w,d,width,h,name,bg,ink='#fff4db',leaf=2){
  if(d.stairs)steps(w,0,d.stairs)
  const base=d.stairs?.height??0
  w.box(steel,0,base+h/2,.095,width+.209,h+.009,.193)
  doors(w,0,base,.205,width,h,white,0xadc2c8,leaf)
  w.box(shadow,0,base+h+.281,.277,width+.587,.632,.644)
  caption(w,0,base+h+.29,.619,width+.492,.518,name,bg,ink)
}
export function apron(w,left,right,back,front,color=0xe6e1d8,y=-.031){
  const a=w.point(left,0,(back+front)*.5),b=w.point(right,0,(back+front)*.5)
  w.g.use('tar').strip(color,a[0],a[2],b[0],b[2],front-back,y,6.422,.12)
}
