import {print} from './press.js'
import {register,black,steel} from './food-display.js'

// Coordinates attached to one wall. Increasing v points towards a shopper.
export function display(room,x,z,yaw=0){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const point=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v]
  const shape=key=>(color,u,y,v,w,h,d,ry=0,rz=0,rx=0,lit=true)=>
    room.kit[key](color,...point(u,y,v),w,h,d,yaw+ry,rz,rx,lit)
  const label=(id,pw,ph,draw,u,y,v,w,h,lit=true,lean=0)=>
    print(room,id,pw,ph,draw,...point(u,y,v),w,h,yaw,lit,lean)
  const block=(u,v,w,d)=>{
    const [a,,b]=point(u,0,v)
    room.block(a,b,Math.abs(c*w)+Math.abs(s*d),Math.abs(c*d)+Math.abs(s*w))
  }
  return {point,yaw,label,block,box:shape('box'),rod:shape('rod'),ball:shape('ball'),
    flare:shape('flare'),lamp:shape('lamp')}
}

export function desk(room,body,cap,width=2.28,curved=false){
  const {kit:k,zCounter:z}=room
  k.box(body,0,.49,z,width,.943,.742)
  k.box(black,0,.089,z,width,.111,.764)
  k.box(cap,0,.976,z,width+.086,.067,.83)
  if(curved){
    for(const s of [-1,1]){
      k.rod(body,s*width/2,.49,z,.731,.935,.731)
      k.rod(cap,s*width/2,.976,z,.827,.066,.827)
    }
  }else{
    k.box(cap,0,.74,z+.442,width-.026,.055,.162)
    k.box(steel,0,.735,z+.525,width-.028,.017,.007)
  }
  room.block(0,z+.045,width+(curved?.829:.106),.946)
  register(k,-.434,1.012,z-.089)
}
