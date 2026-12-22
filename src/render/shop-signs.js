import {tileUV} from './district-textures.js'
import {panel,label} from './retail-base.js'

export const white=0xe8e5df,green=0x218852,coal=0x282f34,iron=0x454147,berry=0x503e50
export function faced(w,c,tile,x,y,d,width,h,ao=.876){
  const u=x-width*.5,v=x+width*.5,a=y-h*.5,b=y+h*.5
  w.g.use('district').quad(c,w.point(u,a,d),w.point(v,a,d),w.point(v,b,d),w.point(u,b,d),tileUV(tile),ao)
}
export function cladding(w,lo,hi,a,b,c,k=0,d=.112){
  const n=Math.max(1,Math.round((hi-lo)/3.128)),step=(hi-lo)/n
  for(let i=0;i<n;i++)
    faced(w,c,k,lo+(i+.5)*step,(a+b)*.5,d,step+.009,b-a)
}
export function awning(w,x,y,d,width,colour){
  const top=u=>y+.237*(1-(2*u/width)**2)
  const n=w.detail?6:3
  for(let i=0;i<n;i++){
    const a=width*(i/n-.5),b=width*((i+1)/n-.5)
    w.batch.quad(colour,w.point(x+a,top(a),.154),w.point(x+a,top(a),d),w.point(x+b,top(b),d),w.point(x+b,top(b),.154))
    for(const v of [.219,d*.586,d])
      w.bar(coal,[x+a,top(a),v],[x+b,top(b),v],.043,4)
  }
  for(const k of [-1,1]){
    const u=x+k*width*.497
    w.bar(coal,[u,y-.027,.142],[u,y-.027,d],.037)
    w.bar(coal,[u,y-.683,.178],[u,y-.043,d*.757],.039)
    w.box(coal,u,y-.527,.196,.059,1.108,.088)
  }
}
export function steelDoor(w,h,width,tone){
  const y=h+1.068
  w.box(coal,0,y,.181,width+.134,2.185,.173)
  w.rect(tone,0,y,.281,width,2.092)
  w.rect(iron,width*.231,y,.295,.018,2.061)
  w.box(white,width*.194,y,.352,.027,.508,.054)
  if(w.detail){
    w.box(0xdac6af,0,h+2.291,.262,.248,.082,.154)
    w.rect(0xa28647,width*.331,h+1.395,.299,.082,.083)
    w.rect(0x263e79,width*.329,h+1.261,.299,.078,.147)
  }
}

// The outer face stops just short of the breakable glass at 0.327 m.
export function lobby(w,theme=0,width=1.929,h=2.394,color=white,floor=.109){
  const half=width*.5
  w.box(coal,0,h*.5,.144,width+.147,h+.103,.227)
  w.rect(color,0,(h+floor)*.5,.272,width,h-floor)
  for(const k of [-1,1]){
    panel(w,16+theme,k*half*.5,(h+floor+.162)*.5,.284,half-.125,h-floor-.359,0xcbc8c0)
    w.rect(color,k*half*.5,h-.447,.296,half,.042)
    if(w.detail){
      w.box(coal,k*.116,1.203,.313,.021,.467,.039)
      w.box(color,k*.116,1.214,.346,.019,.424,.028)
    }
  }
  w.box(0x958a79,0,floor*.46,.436,width+.618,floor,.922)
  w.box(0x403836,0,floor+.015,.548,width*.798,.026,.478)
}
export function transom(w,u,d,width,bottom,top,theme=0,frame=white,n=2){
  const h=top-bottom,mid=(top+bottom)*.5
  w.rect(iron,u,mid,d,width+.143,h+.148)
  w.rect(frame,u,mid,d+.012,width+.076,h+.069)
  panel(w,16+theme,u,mid,d+.027,width-.107,h-.129)
  if(!w.detail)return
  for(let i=1;i<n;i++)w.rect(frame,u+width*(i/n-.5),mid,d+.049,.057,h)
  w.rect(frame,u,top-h*.231,d+.052,width,.06)
  w.box(frame,u,bottom-.055,d+.022,width+.207,.073,.214)
}

export function header(w,u,y,d,width,h,text,bg,trim=white){
  w.box(trim,u,y,d-.082,width+.111,h+.099,.127)
  label(w,u,y,d,width,h,text,bg,true)
}
