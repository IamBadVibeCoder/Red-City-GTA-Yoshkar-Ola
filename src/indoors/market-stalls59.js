import {display,desk} from './retail-fixtures.js'
import {marker} from './essen-displays54.js'
import {text,print} from './press.js'

const ivory=0xefe9dc,chrome=0xabb2b2,slate=0x504949,black=0x242725,red=0xa82629
const both=[-1,1],turn=Math.PI/2
const inks=[0x2871ba,0xca3438,0xf2bd3c,0x6979ab,0xeb8686,0x227e64]
function art(index){
  return (ctx,w,h)=>{
    ctx.fillStyle=['#306eb4','#a72534','#e19839','#3c518a','#c5638a','#399073'][index]
    ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#efe4c1'
    ctx.fillRect(.048*w,.11*h,.904*w,.75*h)
    for(let i=0;i<8;i++){
      ctx.fillStyle=['#a9301d','#b3982c','#2774a4','#589446'][(i+index)%4]
      ctx.fillRect((.107+i*.092)*w,h*(i%2?.54:.438),.129*w,.243*h)
    }
    text(ctx,['Игра','Пазл','Кубики','Лото','Домино','Мозаика'][index],w/2,h*.31,w*.717,'bold 17px sans-serif','#353149')
  }
}
function rack(f,c,z,w,h,flip){
  f.box(ivory,c,h/2,z,w,h,.107)
  for(const s of both)f.box(red,c+s*(w/2-.022),h/2,z+.143,.044,h,.423)
  for(let j=0;j<6;j++){
    const y=.16+j*.359,n=Math.floor(w/.33),space=(w-.117)/n
    f.box(0xd7d8d1,c,y,z+.158,w-.032,.043,.389)
    f.box(red,c,y,z+.361,w,.046,.026)
    for(let i=0;i<n;i++){
      const u=c+(i-(n-1)/2)*space,color=(i+j+flip)%6
      const high=.226+.024*((i+2*j)%4)
      f.box(inks[color],u,y+high*.5+.023,z+.179,space-.015,high,.264)
      f.label('playBox'+color,90,68,art(color),u,y+high*.5+.024,z+.314,space-.025,high-.012)
      f.box(0xffedb5,u+.042,y,z+.378,.115,.049,.008)
    }
  }
}

export function toyStall59(r){
  const {kit:k,width:w,depth:d,zCounter:z}=r
  desk(r,ivory,red,2.38)
  marker(r,'38 ПОПУГАЕВ',0,2.263,-d/2+.116,3.588,.792,0,red,'ИГРУШКИ     •     КАНЦТОВАРЫ')
  for(const s of both){
    const row=display(r,s*(w/2-.131),0,-s*turn)
    for(let j=0;j<4;j++)rack(row,(j-1.5)*2.331,0,2.32,2.267,j+Number(s>0))
    row.block(0,.176,9.33,.49)
    const x=s*1.287
    rack(display(r,x,-1.366,0),0,0,1.097,2.267,1)
    r.block(x,-1.218,1.143,.543)
    const v=2.465
    k.box(0xb7bbb4,x,.186,v,.944,.226,1.073)
    for(let i=-2;i<=2;i++)for(const a of both){
      k.box(chrome,x+.223*i,.658,v+a*.524,.019,.862,.022)
      k.box(chrome,x+a*.451,.658,v+.257*i,.024,.862,.024)
      k.box(chrome,x,.74+.172*i,v+a*.524,.929,.024,.029)
      k.box(chrome,x+a*.451,.74+.172*i,v,.023,.028,1.063)
    }
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let p=0;p<3;p++){
      k.ball(inks[(i+j*2+p*3+9)%6],x+.285*i,.422+p*.287,v+.307*j,.295,.295,.295)
    }
    r.block(x,v,.98,1.088)
  }
  k.box(black,.623,1.047,z,.451,.067,.256)
}

function face(j){
  return (g,w,h)=>{
    g.fillStyle=['#292422','#926039','#3b3e40'][j]
    g.beginPath();g.arc(w/2,h/2,58,0,Math.PI*2);g.fill()
    g.fillStyle='#efe9dd'
    g.beginPath();g.arc(w/2,h/2,52,0,Math.PI*2);g.fill()
    for(let i=1;i<=12;i++){
      const t=i*Math.PI/6
      text(g,String(i),w/2+Math.sin(t)*41,h/2-Math.cos(t)*41,22,'bold 13px sans-serif',black)
    }
    g.strokeStyle='#1f2131'
    for(const [a,b] of [[-.972+.71*j,28],[.77+.428*j,40]]){
      g.lineWidth=b>31?2:4;g.beginPath();g.moveTo(w/2,h/2)
      g.lineTo(w/2+b*Math.sin(a),h/2-b*Math.cos(a));g.stroke()
    }
  }
}

export function counterClocks(r){
  const {width:w,depth:d,kit:k}=r
  for(const s of both){
    const u=s*(w/2-.755)
    for(let j=0;j<2;j++){
      const x=u+(j-.5)*.49
      k.box(slate,x,2.861,-d/2+.299,.455,.456,.067)
      print(r,'clockMarket'+(j+Number(s>0)),120,120,face(j+Number(s>0)),x,2.861,-d/2+.337,.442,.442)
    }
    k.box(ivory,u,1.777,-d/2+.212,1.052,1.705,.341)
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
      const x=u+(j-1.5)*.212,y=1.094+i*.236
      k.box(i%2?0xc1945b:0x502e20,x,y,-d/2+.406,.061,.194,.039)
      k.box(chrome,x,y,-d/2+.43,.103,.101,.023)
      k.box(black,x,y,-d/2+.448,.078,.081,.017)
      if(i===5)print(r,'clockMarket'+j%3,120,120,face(j%3),x,y,-d/2+.467,.084,.085)
    }
    r.block(u,-d/2+.241,1.052,.514)
  }
}
