import {print,text} from './press.js'
import {sign} from './finish.js'

// The two public showrooms have different counters and finishes. All
// interactive positions, overall layout and shop dimensions are invented.
const chalk=0xe6e1d8,tin=0xb3ada1,plum=0x33262b,buck=0xba9243,coal=0x28272a
const rose=0xd6ac8a
export function jewelFinish(door,t){
  if(t.type!=='jewelry'||t.name!=='585 Золотой')return
  const square=door.id===341
  if(!square&&door.id!==347)return
  const jewel=square?'soviet':'may'
  return {jewel,code:'showroom-'+jewel,w:square?7.34:6.62,d:square?8.23:7.7,h:3.34,
    color:0xf2f1e9,accent:square?plum:0xba231f,tiles:square?0xc2b7a3:0xa79d89,
    ceiling:0xf0f0ec,rib:0xadaba3,wood:false}
}

function relief(ctx,w,h){
  ctx.fillStyle='#cecac0';ctx.fillRect(0,0,w,h)
  for(let i=-1;i<6;i++)for(let j=-1;j<3;j++){
    ctx.save()
    ctx.translate((i+(j%2)*.5)*82,j*74)
    for(let k=0;k<8;k++){
      ctx.rotate(Math.PI/4)
      ctx.fillStyle='#b9b5ae'
      ctx.beginPath();ctx.ellipse(3,19,4.7,17,.19,0,Math.PI*2);ctx.fill()
      ctx.fillStyle='#e2ded1'
      ctx.beginPath();ctx.ellipse(1,18,4,16,.21,0,Math.PI*2);ctx.fill()
    }
    ctx.restore()
  }
}
function poster(white){
  return (ctx,w,h)=>{
    const g=ctx.createRadialGradient(w*.62,h*.45,5,w*.55,h*.4,w*.91)
    g.addColorStop(0,white?'#fffdf9':'#bf2a34')
    g.addColorStop(1,white?'#d4c6be':'#460b17')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
    const ink=white?'#3b2927':'#fff4dd'
    const ring=(x,y,r,a)=>{
      ctx.save()
      ctx.translate(x,y);ctx.rotate(a)
      const gradient=ctx.createLinearGradient(-r,0,r,0)
      for(const [u,c] of [[0,'#88502e'],[.28,'#ffeece'],[.36,'#dbc193'],[.74,'#9b6749'],[.93,'#fff2e6'],[1,'#b67c53']])gradient.addColorStop(u,c)
      ctx.strokeStyle=gradient;ctx.lineWidth=r*.134
      ctx.beginPath();ctx.ellipse(0,0,r,r*.75,0,0,2*Math.PI);ctx.stroke()
      for(let j=0;j<13;j++){
        const a=(j-6)*.155
        ctx.fillStyle=j%3?'#fffdf4':'#cce2e5'
        ctx.beginPath();ctx.arc(Math.sin(a)*r,-Math.cos(a)*r*.749,r*.067,0,2*Math.PI);ctx.fill()
      }
      ctx.restore()
    }
    ring(w*.382,h*.43,w*.232,-.72)
    ring(w*.613,h*.482,w*.208,.65)
    text(ctx,'О С Е Н Ь',w*.5,h*.115,w*.8,'600 19px Arial',ink)
    text(ctx,'Листопад',w*.5,h*.813,w*.86,'italic 38px Georgia',ink)
    text(ctx,'К О Л Л Е К Ц И Я',w*.5,h*.927,w*.8,'600 11px Arial',ink)
  }
}

function plinth(r,x,z,w,d,yaw=0){
  const k=r.kit,old=r.profile.jewel==='soviet',s=Math.sin(yaw),c=Math.cos(yaw)
  const slab=(color,u,y,v,width,h,depth)=>k.box(color,x+u*c+v*s,y,z-u*s+v*c,width,h,depth,yaw)
  if(old){
    slab(0xb39f7b,0,.053,0,w-.057,.106,d-.036)
    slab(0xcfcac0,0,.374,0,w-.018,.578,d-.018)
    for(const dir of [-1,1]){
      const e=(d*.5-.007)*dir
      print(r,'brocade',328,148,relief,x+s*e,.365,z+c*e,w-.025,.525,yaw+(dir<0?Math.PI:0))
    }
    slab(chalk,0,.638,0,w,.016,d)
  }else{
    for(const dir of [-1,1])slab(chalk,dir*(w/2-.133),.25,0,.236,.5,d-.057)
    slab(chalk,0,.494,0,w,.275,d-.011)
    for(let i=0;i<3;i++){
      const u=(i-1)*w/3
      slab(0xece9e3,u,.49,d*.5,w/3-.009,.251,.021)
      slab(tin,u,.548,d*.5+.02,.11,.015,.022)
    }
  }
  slab(r.accent,0,.72,0,w,.164,d)
  slab(0xece8de,0,.81,0,w,.024,d)
  for(const a of [-1,1]){
    for(const side of [-1,1])slab(0x697577,a*(w*.5-.01),1,side*(d*.5-.008),.014,.388,.013)
    slab(0x879391,a*(w*.5-.01),1.187,0,.014,.012,d)
    slab(0x748185,0,1.187,a*(d*.5-.008),w,.012,.014)
    k.lamp(0xfaf8ed,x+s*a*(d*.5-.008),1.167,z+c*a*(d*.5-.008),w-.015,.013,.012,yaw)
  }
  slab(0x79878a,0,1.036,-d*.483,.009,.29,.012)
  slab(0x79878a,0,1.036,d*.483,.009,.29,.012)
  slab(0x848386,0,1.19,0,.009,.012,d)
}

function wallLine(r,side){
  const {kit:k,width:w,depth:d}=r
  const may=r.profile.jewel==='may',x=side*(w*.5-.052),z=-.36
  const yaw=-side*Math.PI/2
  const span=Math.min(3.83,d*.46)
  const a=span/3
  const back=may&&side===1
  const Q=(u,y,v,w,h,l,c)=>k.box(c,x-v*side,y,z+u,l,h,w)
  Q(0,.098,.172,span,.17,.354,tin)
  Q(0,.463,.187,span,.618,.374,chalk)
  Q(0,.762,.22,span,.136,.448,r.accent)
  Q(0,1.443,.042,span,1.265,.08,0xf5f2eb)
  Q(0,2.073,.16,span,.04,.32,0xcac8c0)
  for(let n=0;n<3;n++){
    const u=a*(n-1)
    Q(u,.484,.379,a-.016,.44,.015,0xe1dfd7)
    Q(u,.635,.393,.11,.023,.014,tin)
    for(let j=0;j<3;j++){
      const y=.86+j*.37
      Q(u,y,.176,a-.015,.035,.311,chalk)
      Q(u,y+.031,.192,a-.028,.012,.268,0xded7c6)
      k.lamp(0xfff8ec,x-side*.21,y+.329,z+u,.103,.015,a-.05)
      for(let m=-2;m<=2;m++){
        const v=u+m*a*.184
        Q(v,y+.077,.193,.173,.066,.213,j===1?0xd4c0af:0xe9e3da)
        if((m+n+j)%3===0){
          Q(v,y+.143,.14,.133,.123,.062,chalk)
          for(const s of [-1,1])k.rod(buck,x-side*.183,y+.168,z+v+s*.029,.024,.044,.024)
        }else{
          k.rod((m+n+j)%2?rose:buck,x-side*.23,y+.124,z+v,.082,.021,.082)
          k.rod(0xe6e1d8,x-side*.23,y+.135,z+v,.057,.006,.057)
        }
        Q(v+.05,y+.106,.302,.048,.024,.006,0xfffcf8)
      }
    }
  }
  for(const u of [-1.5,-.5,.5,1.5])Q(a*u,1.444,.157,.021,1.254,.258,tin)
  if(back){
    Q(0,2.593,.055,span,1.015,.071,tin)
    print(r,'collection-white',408,232,poster(true),x-side*.094,2.595,z,span-.065,.973,yaw)
  }else{
    Q(0,2.57,.056,span*.864,.778,.078,tin)
    sign(r,x-side*.1,2.57,z,span*.852,.744,yaw,0x97262a,may?'Серебро':'Тёплое золото','Осенняя коллекция')
  }
  r.block(x-side*.199,z,.513,span)
}

export function jewelDesk(r,len){
  const {kit:k,width:w,depth:d,zCounter:z}=r
  const back=-d*.5
  const width=Math.max(2.42,len+.12)
  r.block(0,z,width,.87)
  plinth(r,0,z,width,.81)
  for(let i=0;i<5;i++){
    const x=(i-2)*.397
    k.box(0xe4ddca,x,.866,z,.373,.068,.51,0,0,.113)
    for(let n=-2;n<=2;n++){
      const u=x+n*.063
      k.box(n%2?rose:buck,u,.901,z,.014,.013,.356,0,0,.113)
      k.ball(n%2?tin:buck,u,.897,z+.149,.043,.039,.043)
    }
  }
  k.box(coal,-.782,1.204,z-.064,.383,.024,.223)
  k.box(tin,-.782,1.316,z-.064,.073,.23,.048)
  k.box(0xe6e1d8,-.782,1.489,z-.083,.517,.319,.051,0,0,-.17)
  k.box(tin,-.782,1.467,z-.048,.134,.043,.015)
  k.box(0x28272a,.768,1.241,z+.21,.131,.086,.206,0,0,-.234)
  k.lamp(0x93d1c5,.768,1.288,z+.171,.102,.016,.079)
  for(const s of [-1,1]){
    wallLine(r,s)
    const x=(w/2-.903)*s
    k.box(tin,x,1.644,back+.05,.985,1.513,.061)
    print(r,'collection-garnet',256,384,poster(false),x,1.644,back+.084,.928,1.454,0,false)
  }
  k.box(0x9f252b,0,2.284,back+.081,3.407,.595,.157)
  sign(r,0,2.284,back+.163,3.348,.538,0,0xb62029,r.scene.name)
}

export function jewelBase(r,x,z,side){
  plinth(r,x,z,1.533,.786,-side*Math.PI/2)
  const k=r.kit
  for(let i=0;i<3;i++){
    const Z=z+(i-1)*.405
    k.box(0xdcd3c0,x,.833,Z,.655,.029,.392)
    k.box(0xf5ebdf,x,.852,Z,.628,.014,.361)
    k.box(tin,x+.191*side,.879,Z,.026,.057,.367)
  }
}
