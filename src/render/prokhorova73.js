import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'

const white=0xece9df,rail=0xbebdbc,red=0x682626

function ramp(w,r,u){
  const {start:a,depth:b,height:h,half}=r
  const x=u-half,z=u+half
  w.box(0xbab9b2,u,h*.5,a*.5,half*2,h,a)
  w.batch.quad(0xd0cec7,w.point(x,h,a),w.point(z,h,a),w.point(z,0,b),w.point(x,0,b))
  for(const q of [x,z]){
    w.bar(rail,[q,h-.024,a],[q,-.024,b],.067)
    for(const y of [.597,.753,.929])w.bar(rail,[q,h+y,a],[q,y,b],.024)
    const n=w.detail?6:3
    for(let i=0;i<=n;i++){
      const v=i/n
      w.cylinder(rail,q,h*(1-v),a+(b-a)*v,.025,.936,.025,6)
    }
  }
}

function hall(w,m,i,L,face){
  const d=w.g.world.sites.prokhorova73.gates.college
  const s=d.stairs,{u}=d.prokhorova73
  course(face,m,7,0xecdfbd,L,2.135,.011,4.285)
  if(i!==4)return
  steps(w,u-s.approach,s,false,0xb7b5af)
  ramp(w,d.prokhorova73.ramp,1.026)
  w.box(0xe4ddca,4.447,3.803,1.223,8.786,.968,2.496)
  caption(w,4.447,3.993,2.486,6.167,.433,'ВЫСШИЙ КОЛЛЕДЖ ПГТУ','#ded6c9','#453633')
  caption(w,4.447,3.556,2.486,3.932,.374,'«ПОЛИТЕХНИК»','#ded6c9','#453633')
  const h=s.height
  for(const x of [3.018,u]){
    w.box(0x463832,x,h+1.052,.085,1.062,2.126,.133)
    w.rect(0x262524,x,h+1.036,.161,1.013,2.082)
    if(w.detail){
      w.box(0x878583,x+.416,h+1.013,.191,.031,.236,.043)
      if(x===u)w.rect(0xe7dcbf,x,h+1.767,.188,.384,.172)
      w.box(white,x+(x===u?1.138:-1.138),h+1.154,.213,.283,2.357,.433)
    }
  }
  if(!w.detail)return
  for(const x of [3.948,4.943]){
    w.rect(0x8c3324,x,2.835,.067,.913,.657)
    for(let k=0;k<4;k++)w.rect(0xf1d3b8,x,2.95-k*.086,.073,k%2?.387:.653,.013)
  }
  w.rect(0xc5973d,4.83,1.942,.054,.531,.293)
  for(let k=0;k<8;k++)w.box(0x6a6259,.644+k*1.065,3.309,1.193,.053,.049,2.369)
}

function shutter(w,u,width){
  w.rect(0xb3aea5,u,1.504,.061,width,2.03)
  w.rect(0xd7d4ca,u,1.504,.089,width-.104,1.963)
  if(w.detail)for(let k=0;k<25;k++)w.rect(0xbab7ae,u,.579+k*.076,.103,width-.124,.014)
}
function pawn(w,m,i,L,face){
  const d=w.g.world.sites.prokhorova73.gates.pawn
  course(face,m,7,white,L,1.825,.009,3.68)
  course(face,m,7,0xa67b65,L,.24,.028,.487)
  if(i>1||!d)return
  if(i===1){
    shutter(w,1.462,2.334)
    w.box(red,1.333,3.181,.085,5.758,.853,.234)
    caption(w,1.587,3.165,.223,3.336,.647,'ЛОМБАРД','#712727','#ffe3a2')
    return
  }
  const {u}=d.prokhorova73
  steps(w,u,d.stairs,true,0x77372e)
  doors(w,u,d.stairs.height,.111,1.126,2.078,white,0x88969e,1)
  w.box(red,2.106,3.17,.758,3.403,.833,1.555)
  caption(w,2.107,3.163,1.547,2.779,.595,'ЛОМБАРД','#732222','#ffe4a0')
  shutter(w,.548,.934)
  if(!w.detail)return
  for(const dx of [-1.158,1.158]){
    w.box(white,u+dx,1.556,1.161,.086,2.43,.094)
    for(let k=0;k<5;k++)w.box(white,u+dx,.739,1.426+.137*k,.023,.803-k*.064,.032)
  }
  caption(w,u-.893,1.981,.136,.536,.409,'РИФОР','#a82423','#ffcf92')
  caption(w,u,1.768,.194,.509,.25,'9:00 – 20:00','#b92622','#f7f3cc')
}

export function prokhorovaWall73(g,b,e,i,detail,face){
  const m=new Wall(g.use('district'),e.x,e.z,e.angle)
  const fn=b.rifor73?pawn:hall
  fn(venueWall(g,b,detail,e),m,i,e.length,face)
}
