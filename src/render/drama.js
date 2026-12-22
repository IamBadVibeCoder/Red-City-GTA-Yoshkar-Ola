import {venueWall,flank,glint,caption,doors,steps,pavement} from './venue-parts.js'

const cement=0x938b80,stone=0xbcb7ae,metal=0x605e5c,aluminium=0xd4d0c6,iron=0x3c3934
const granite=[0x4e6766,0x516862,0x667873,0x788581,0x687c7a,0x405e56,0x5c7370,0x607775]
const windowTones=[0x647783,0x899190,0x808689,0x686b72,0x697b7d]
function face(w,n,width,d,h){
  const step=width/n
  w.box(iron,0,h*.48,-.104,width,h*.963,.2)
  w.rect(cement,0,1.093,.017,width,2.184)
  w.rect(0x65594f,0,.227,.029,width,.454)
  w.box(0x89887f,0,4.538,.357,width+.416,2.007,.856)
  w.rect(metal,0,5.697,.036,width,.289)
  w.box(0x928e84,0,12.12,.784,width+2.033,.344,1.849)
  w.box(0x635f58,0,12.403,.836,width+2.479,.343,2.114)
  w.box(0xcecace,0,13.441,.774,width+2.659,1.978,2.26)
  w.box(0xaba7a0,0,14.387,.81,width+2.738,.194,2.307)
  for(let i=0;i<n;i++){
    const u=(i+.5)*step-width*.5,tint=windowTones[i%5]
    glint(w,u,8.85,.049,step-.108,6.11,tint)
    glint(w,u,2.835,.045,step-.091,1.23,0x4a4741)
    w.rect(granite[i%8],u,4.562,.797,step-.041,1.912)
    w.box(0xc3bfb9,u-step*.5,8.576,.227,.104,6.706,.56)
    w.rect(aluminium,u,6.912,.088,step,.11)
    w.rect(0x6b6761,u,10.832,.128,step,.069)
    w.box(i%3===2?0xd4d3cf:0xe1e0db,u,8.823,.568,step*.627,3.988,.091)
    if(!w.detail)continue
    for(let j=0;j<4;j++){
      w.box(j%2?granite[(i+j*3)%8]:granite[(i*j)%8],u+step*((j+.5)/4-.5),4.562,.818,step*.248,1.911,.028)
    }
    for(const k of [-1,1]){
      const x=u+step*.351*k
      w.rect(0xece6de,x,8.885,.577,.069,4.297)
      w.box(metal,x,8.928,.34,.049,4.408,.574)
    }
    w.rect(metal,u,2.83,.083,.073,1.26)
    w.rect(metal,u,11.347,.092,.032,.981)
    for(let j=0;j<6;j++)w.rect(0xbab9b5,u-step*.398,7.151+j*.64,.58,.194,.033)
    w.rect(0x979797,u,13.36,1.911,.014,1.735)
  }
  if(d){
    caption(w,0,13.353,1.925,width*.842,1.486,'Академический русский театр драмы','#b0abab','#f0dfa4')
    steps(w,0,d.stairs,true,0x8e8279)
    pavement(w,-21.6,19.5,21.6,19.5,39.14,0xddd4cb,.005)
    for(const side of [-1,1]){
      pavement(w,side*20.8,19.663,side*13.114,19.663,39.14,0xa8826e,.007)
      pavement(w,side*13.191,19.663,side*12.759,19.663,39.14,0xc0ad9a,.008)
    }
    for(let i=-1;i<=1;i++){
      const x=i*6.082
      w.box(0x292d30,x,3.239,.172,4.162,3.229,.321)
      doors(w,x,1.677,.372,3.607,2.641,0x463222,0x9b7856,3)
      w.box(0x7d7772,x,5.206,1.503,4.79,.537,3.41)
      w.rect(stone,x,5.206,3.219,4.806,.469)
    }
    for(let i=0;i<4;i++){
      const x=(i-1.5)*6.082
      w.box(0x526359,x,3.597,1.148,1.908,3.916,2.542)
      w.box(0xc4bfaa,x,5.582,1.133,2.019,.103,2.618)
      for(let j=0;j<6;j++)for(let k=0;k<3;k++){
        w.rect(granite[(j*31+k*5+i)%8],x+.622*(k-1),2.047+j*.634,2.427,.61,.618)
      }
    }
  }
}

export function drama(g,b,detail){
  const d=b.doors.find(v=>v.id===479)
  const w=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
  const width=47.94,length=71.79
  face(w,22,width,d,b.h)
  for(const s of [-1,1]){
    const left=flank(w,s*width*.5,-length*.5,-s*Math.PI/2)
    face(left,33,length,null,b.h)
    left.box(0xaaa79c,-s*16.291,7.26,1.28,13.619,14.114,.919)
    if(detail){
      for(let i=-5;i<=5;i++)left.rect(0x959182,-s*16.291+i*1.164,7.37,1.746,.028,13.277)
      for(const j of [3.69,6.03,8.653])left.rect(0x696b64,-s*16.291,j,1.762,13.43,.144)
    }
  }
  face(flank(w,0,-length,Math.PI),22,width,null,b.h)
  w.box(0x989794,0,14.331,-length*.5,width+2.645,.246,length+2.643)
  w.box(0xbabbbe,0,16.228,-length*.59,23.36,3.672,34.881)
  w.box(0xbfc1bf,0,19.824,-length*.618,20.632,5.362,21.522)
  w.box(0x8c9398,0,22.53,-length*.618,20.74,.215,21.606)
  for(const s of [-1,1]){
    const wall=flank(w,s*10.33,-length*.618,-s*Math.PI/2)
    for(const y of [19.261,21.571])wall.rect(0x878893,0,y,.034,21.453,.156)
  }
  for(const k of [-1,0,1]){
    w.rect(0x7e8185,k*1.68,20.726,-33.5,.384,2.798)
    w.box(0xe1e2de,k*1.68-.364,20.726,-33.37,.342,2.84,.506)
  }
}
