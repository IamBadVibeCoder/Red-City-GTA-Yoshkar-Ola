import {centre70,curve70,line70,portico70} from '../geo/onar70.js'
import {course} from './grade-bands52.js'
import {Wall} from './masonry.js'
import {panel} from './retail-base.js'
import {caption,doors,flank,venueWall} from './venue-parts.js'

const white=0xe7e2d5,ice=0xa7cfe0,shade=0x838981,base=0x747a7c
function cast(w,x,y,d,n){
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)*.5)*.298
    if(!w.detail){w.rect(white,u,y+.345,d,.131,.69);continue}
    w.cylinder(white,u,y,d,.078,.199,.043,5)
    w.cylinder(white,u,y+.198,d,.044,.396,.103,6)
    w.cylinder(white,u,y+.592,d,.103,.105,.047,6)
  }
}
function balcony(w,x,width){
  w.box(white,x,4.158,.233,width,.148,.513)
  w.box(shade,x,4.068,.219,width,.067,.468)
  w.box(white,x,4.959,.393,width,.118,.176)
  for(const k of [-1,1])w.box(white,x+k*(width*.5-.085),4.562,.389,.166,.81,.165)
  cast(w,x,4.211,.395,Math.floor((width-.21)/.298))
}
function light(w,x,upper,wide=false){
  const u=wide?2:1.524,h=upper?1.886:2.262,y=upper?5.934:2.118
  if(upper){
    w.rect(white,x,4.564,.044,u+.263,.784)
    w.rect(0x93afbc,x,4.564,.051,u-.024,.533)
  }else if(w.detail){
    w.rect(white,x,3.54,.034,.657,.578)
    w.rect(0xfaf0dc,x,3.589,.051,.267,.646)
  }
  w.rect(0xb7b9b3,x,y-.045,.057,u+.308,h+.304)
  w.rect(white,x,y,.071,u+.246,h+.235)
  panel(w,8+Math.round(x)%5,x,y,.081,u,h,upper?0xadbcc2:0xbfc4bf)
  w.rect(white,x,y+.445,.104,u,.075)
  w.rect(white,x,y,.108,.073,h)
  w.box(white,x,y-h*.5-.03,.091,u+.22,.071,.187)
}
function bay(w){
  const p=curve70()
  for(let j=1;j<p.length;j++){
    const [x,t]=p[j-1],[u,v]=p[j],L=Math.hypot(u-x,v-t)
    const a=flank(w,x,t,Math.atan2(v-t,u-x)),m=L*.5
    a.rect(ice,m,2.095,0,L+.006,4.188)
    a.rect(base,m,.299,.018,L+.014,.625)
    if(w.detail)for(let k=1;k<=6;k++)a.rect(0xdae1dc,m,.599+k*.506,.023,L,.025)
    if(j%2===0){
      a.rect(white,m,2.054,.031,L*.988,2.466)
      panel(a,7+j,m,2.054,.04,L*.882,2.246,0xc0caca)
      a.box(white,m,.899,.085,L,.084,.162)
    }
    a.box(white,m,4.129,.032,L+.056,.182,.234)
    a.box(shade,m,4.276,.004,L+.054,.062,.242)
    a.box(white,m,5.057,.001,L+.066,.1,.203)
    cast(a,m,4.307,.028,4)
    if(j%2)a.box(white,m,4.667,0,.224,.792,.221)
    const [A,B,C]=[a.point(0,4.22,0),a.point(L,4.22,0),w.point(5.72,4.22,-.14)]
    a.batch.quad(0x696b66,A,B,C,C)
  }
}
function portico(w){
  const x=centre70,d=line70
  for(const u of portico70){
    w.cylinder(0x979185,u,0,d,.503,.163,.503,12)
    w.cylinder(white,u,.16,d,.465,.143,.342,12)
    w.cylinder(white,u,.302,d,.333,6.455,.268,12)
    w.cylinder(white,u,6.73,d,.272,.498,.456,10)
    w.box(white,u,7.246,d,.919,.132,.919)
    if(!w.detail)continue
    for(const y of [.37,6.66,6.857])w.cylinder(white,u,y,d,.354,.068,.36,12)
    for(const k of [-1,1]){
      w.cylinder(white,u+k*.28,6.912,d+.202,.078,.274,.129,6)
      w.ring(0xe4ddca,u+k*.296,7.087,d+.44,.119,.047,8)
    }
  }
  w.box(white,x,7.604,1.39,9.46,.63,2.947)
  w.box(0xc3bbad,x,7.534,1.428,9.522,.078,3.025)
  w.box(white,x,7.932,1.466,9.812,.142,3.018)
  for(const [width,y,h,d0,c] of [[4.83,7.97,1.841,2.909,white],[3.693,8.116,1.282,2.916,ice]]){
    const top=w.point(x,y+h,d0)
    w.batch.quad(c,w.point(x-width,y,d0),w.point(x+width,y,d0),top,top)
  }
  for(const k of [-1,1]){
    const a=x+k*4.86
    w.bar(white,[a,7.98,2.917],[x,9.844,2.917],.12,6)
    w.batch.quad(0x8c9491,w.point(a,7.984,2.923),w.point(x,9.831,2.923),
      w.point(x,9.831,-.29),w.point(a,7.984,-.29))
  }
  balcony(w,x,2.021)
  doors(w,x,0,.062,1.508,2.788,white,0xcdd5d4)
  w.rect(white,x,2.504,.138,1.498,.566)
  caption(w,x,3.291,.159,2.265,.469,"Л'ЭТУАЛЬ",'#a0bfce','#141836')
}
export function onarWall70(g,b,e,i,detail,face){
  const f=new Wall(g.use('district'),e.x,e.z,e.angle)
  const w=venueWall(g,b,detail,e),L=e.length
  course(face,f,3,ice,L,b.h/2,0,b.h)
  course(face,f,3,base,L,.244,.029,.499)
  for(const [y,h,d] of [[4.026,.155,.14],[7.54,.109,.133],[7.823,.352,.242],[8.045,.144,.352]])
    w.box(white,L*.5,y,.029,L+.057,h,d)
  if(detail){
    for(let k=1;k<=6;k++){
      const y=.475+k*.506
      w.rect(0xe4e7e0,L*.5,y,.014,L,.027)
      for(let x=k%2?.409:1.237;x<L;x+=1.622)w.rect(0xe4e7e0,x,y-.249,.016,.026,.501)
    }
    w.cylinder(0x828580,.136,.04,.113,.067,7.55,.064,6)
  }
  const front=i===6
  if(i===4)bay(w)
  if(front)portico(w)
  const n=front||i===4?5:Math.floor(L/2.95)
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n
    light(w,u,true,front&&j===2)
    if(i===5||front&&j===2||i===4&&u<10||i===10&&u<9.3)continue
    light(w,u,false)
  }
  if(i===10){
    doors(w,7.23,0,.064,1.637,2.341)
    caption(w,7.23,2.652,.131,2.406,.43,'ПОТОЛКИ12.РФ','#255789','#ffffff')
  }
}
