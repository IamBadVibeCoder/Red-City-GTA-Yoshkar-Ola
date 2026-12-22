import {surface} from './retail-surface.js'
import {desk,display} from './retail-fixtures.js'
import {text,css} from './press.js'

const pi=Math.PI,both=[-1,1]
const tones=[0x1b8ed4,0xff6694,0xec3933,0x24ada6,0xffba04,0xa54dac,0x334a96,0x7fbb33]
const blue=0x1870a1,white=0xfdfbee,card=0xe6e1d9,navy=0x244061

function picture(i){
  return (g,w,h)=>{
    const tone=css(tones[(i+2)%8])
    g.fillStyle=css(white);g.fillRect(0,0,w,h)
    g.fillStyle=tone;g.fillRect(0,0,w,h*.188)
    text(g,['ПРАЗДНИК','ШАРИКИ','СЮРПРИЗ','ВЕЧЕРИНКА'][i%4],w/2,h*.103,w*.9,'bold 10px sans-serif')
    for(let j=0;j<20;j++){
      g.fillStyle=css(tones[(i+j)%8])
      g.beginPath()
      g.ellipse(6+(j*33)%(w-12),.23*h+(j*51)%(h*.62),3,4,j,0,2*pi)
      g.fill()
    }
    if(i===2||i===5){
      for(const s of [-1,0,1]){
        g.fillStyle=css(tones[(s+i+2)%8])
        g.fillRect(w*.5+s*18,h*.48,1,39)
        g.beginPath();g.ellipse(w*.5+s*18,h*.496+6*Math.abs(s),12,16,s*.229,0,pi*2);g.fill()
      }
    }else if(i===4||i===7){
      g.fillStyle=css(tones[i])
      g.fillRect(14,41,46,34)
      g.fillStyle='#ffcb1e'
      g.fillRect(31,40,9,38)
      g.fillRect(12,46,50,5)
      for(const s of both){
        g.beginPath();g.ellipse(36+s*10,37,11,6,s*-.341,0,pi*2);g.fill()
      }
    }else text(g,['УРА!','2','','4','','','7',''][i],w*.48,h*.566,w*.86,'bold 39px sans-serif',tones[(i+5)%8])
    g.fillStyle=tone;g.fillRect(0,h*.869,w,h*.131)
  }
}
function cards(f,width,offset,rows=4){
  const n=Math.floor(width/.257),step=width/n
  for(let i=0;i<rows;i++){
    const y=2.353-.397*i
    f.box(0x9ca7a9,0,y+.016,.083,width,.019,.019)
    for(let j=0;j<n;j++){
      const index=(i*n+j+offset)%8
      const x=step*(j+.5-n*.5)
      f.box(0x9d9791,x,y,.177,.019,.019,.217)
      f.box(tones[index],x,y-.158,.196,.204,.306,.163)
      f.label('party-kit'+index,74,103,picture(index),x,y-.158,.283,.195,.299)
    }
  }
}

function bay(f,width,i,centre){
  const color=centre?0xdedbc8:card
  if(centre){
    f.box(color,0,.736,.109,width,1.472,.257)
    f.block(0,.248,width,.534)
    f.box(navy,0,.104,.223,width,.207,.537)
    for(let j=0;j<3;j++){
      const y=.229+j*.404
      f.box(white,0,y,.251,width,.033,.527)
      if(i%2!==j%2){
        for(let l=0;l<4;l++){
          const x=(l-1.5)*.338
          for(let a=0;a<3;a++){
            f.rod(tones[(l+2*a+j)%8],x,y+.068+a*.111,.32,.107,.301,.107,0,0,pi/2)
            f.rod(white,x,y+.068+a*.111,.477,.047,.021,.047,0,0,pi/2)
          }
        }
        continue
      }
      for(let n=0;n<6;n++){
        const index=(3*i+j+n)%8,x=(n-2.5)*.229
        f.box(tones[index],x,y+.17,.373,.216,.337,.217)
        f.label('party-kit'+index,74,103,picture(index),x,y+.17,.488,.207,.324)
      }
    }
    f.box(white,0,1.463,.221,width,.08,.546)
    return
  }
  f.box(color,0,1.321,.037,width,2.573,.078)
  f.box(color,0,.298,.222,width,.542,.463)
  f.box(blue,0,.061,.215,width,.086,.519)
  f.block(0,.248,width,.534)
  if(i%3===2){
    for(let a=0;a<5;a++){
      const y=.58+a*.371
      f.box(white,0,y,.272,width,.042,.483)
      for(let j=0;j<4;j++){
        const x=width*((j+.5)/4-.5),tone=tones[(i+a+3*j)%8]
        if(a%2===0){
          f.flare(tone,x,y+.151,.302,.249,.259,.246)
          f.ball(white,x,y+.312,.302,.101,.101,.101)
          for(const s of both)f.ball(white,x+s*.041,y+.131,.389,.036,.034,.028)
        }else{
          f.box(tone,x,y+.112,.361,.233,.191,.19)
          f.box(white,x,y+.112,.361,.043,.194,.197)
          f.box(tones[(a+j)%8],x,y+.224,.361,.252,.063,.207)
          f.ball(white,x,y+.273,.361,.107,.079,.084)
        }
      }
    }
  }else cards(f,width,i,5)
  f.box(blue,0,2.58,.155,width,.203,.289)
  const name=['ПРАЗДНИК','ШАРЫ','КОЛПАЧКИ','СВЕЧИ','УПАКОВКА','ПОДАРКИ'][i%6]
  f.label('party-name'+name,180,35,(ctx,w,h)=>{
    ctx.fillStyle=css(blue);ctx.fillRect(0,0,w,h)
    text(ctx,name,w*.5,h*.511,w*.914,'bold 20px sans-serif')
  },0,2.569,.306,width-.075,.172)
}

// A teardrop and a thin folded star have different profiles. The radial
// seams on foil balloons are visible under the shop's white ceiling lamps.
function floating(r,mesh,x,y,z,size,color,star,baseY){
  const k=r.kit
  let before=null
  for(let j=0;j<=7;j++){
    const t=pi*j/7,points=[],n=star?10:12
    for(let i=0;i<n;i++){
      const a=i*2*pi/n+pi*.5
      const radius=size*.498*Math.sin(t)*(star?i%2?.59:1.168:1+.104*Math.cos(t))
      const u=x+radius*Math.cos(a)
      const v=star?y+radius*Math.sin(a):y+size*.552*Math.cos(t)
      const w=star?z+size*.212*Math.cos(t):z+radius*Math.sin(a)
      points.push(mesh.point(color,u,v,w))
    }
    if(before){
      if(star)mesh.strip(points,before)
      else mesh.strip(before,points)
    }
    before=points
  }
  const knot=y-size*.534
  k.box(color,x,knot,z,.046,.057,.036)
  k.box(0xeea3a3,x,(knot+baseY)/2,z,.009,knot-baseY,.012)
  k.ball(0xffe6d9,x-size*.134,y+size*.166,z+size*(star?.189:.451),size*.063,size*.132,.017,0,-.339)
}
function bouquet(r,m,x,z,y,i){
  for(let a=0;a<5;a++){
    const theta=i+a*pi*.53,size=a===4?.504:.417
    floating(r,m,x+.249*Math.cos(theta),1.827+.248*a,z+.281*Math.sin(theta),
      size,tones[(i+3*a)%8],a===4||a===2,y)
  }
}

export function partyRoom(r){
  if(r.profile.code==='balloons63')return smiles(r)
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=r
  const mesh=surface(r,'Шары и фольгированные звёзды')
  const xwall=w/2,back=-d/2
  for(const s of both){
    k.box(blue,s*(xwall-.034),h-.267,0,.079,.464,d)
    k.box(blue,0,h-.267,s*(d/2-.034),w,.464,.079)
    const span=(d-.804)/4
    for(let i=0;i<4;i++)bay(display(r,s*(xwall-.038),back+.418+(i+.5)*span,-s*pi/2),span-.031,(i+(s>0?4:0)),false)
    bay(display(r,s*2.351,back+.023),1.506,s>0?2:5,false)
    const b=s>0?1.937:1.824
    const centre=display(r,b*s,.791)
    bay(centre,1.457,s>0?1:0,true)
    bay(display(r,b*s,.736,pi),1.457,s>0?4:1,true)
    bouquet(r,mesh,s*1.69,z+.014,1.017,s<0?1:3)
    for(let i=0;i<3;i++){
      const x=s*(b-.279+i*.356),zz=.841+(i===1?.183:0)
      floating(r,mesh,x,2.29+.194*i,zz,.456,tones[(i*3+(s>0?1:4))%8],i===0,1.49)
      k.box(0x9b7133,x,1.539,zz,.092,.098,.091)
    }
  }
  desk(r,white,0xdcdcdb,3.291,true)
  const till=display(r,0,z)
  for(let i=0;i<8;i++){
    till.rod(tones[i],.733,.212+i*.091,.423,.086,1.377-i%3*.052,.086,0,pi*.5,0)
    const x=-1.349+.298*(i%4),y=i<4?.307:.693
    till.box(tones[i],x,y,.383,.253,.313,.094)
    till.label('party-kit'+i,74,103,picture(i),x,y,.434,.241,.311)
  }
  till.box(0x6896a9,.76,1.11,-.041,.366,.201,.328)
  till.box(0xfaebd8,.763,1.11,-.041,.042,.209,.335)
  till.ball(0xff7a37,.758,1.239,-.031,.163,.098,.128)
  const backwall=display(r,0,back)
  backwall.box(white,0,1.415,.056,3.148,2.642,.101)
  for(let j=0;j<4;j++){
    const y=.691+j*.393
    backwall.box(card,0,y,.256,3.126,.057,.376)
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.303,index=(j+i)%8
      backwall.box(tones[index],x,y+.177,.261,.287,.29,.26)
      backwall.label('party-kit'+index,74,103,picture(index),x,y+.177,.395,.262,.275)
    }
  }
  backwall.label('party-shop',414,74,(g,W,H)=>{
    g.fillStyle=css(white);g.fillRect(0,0,W,H)
    text(g,'Весёлая затея',W/2,H*.54,W*.963,'bold 58px sans-serif',navy)
  },0,2.534,.323,3.165,.439,false)
  for(const s of both)for(let i=0;i<7;i++){
    const zz=(i-3)*1.01
    floating(r,mesh,s*(xwall-.441),h-.581+.064*(i%2),zz,.516,tones[(i+(s<0?4:0))%8],i%3===0,h-1.11)
    k.box(0xffcc66,s*(xwall-.377),h-1.111,zz,.565,.018,.018)
  }
  mesh.finish()
}

// Улыбки, Машиностроителей, 77. Black shelves with bright orange edges,
// boxed number balloons, matching paper bags and round gift tubes.
function smiles(r){
  const {kit:k,width:w,depth:d,zCounter:z}=r
  const mesh=surface(r,'Шары и фольгированные звёзды'),ash=0x323132,orange=0xe59641
  for(const s of both){
    const f=display(r,s*(w/2-.133),0,-s*pi/2)
    const n=19,len=d-1.348,pitch=len/n
    f.box(ash,0,1.235,.009,len,2.453,.118)
    for(let i=0;i<5;i++){
      const y=.172+i*.449
      f.box(ash,0,y,.271,len,.048,.578)
      f.box(orange,0,y,.585,len,.059,.042)
      for(let j=0;j<n;j++){
        const u=(j-9)*pitch,c=tones[(i*3+j)%8]
        if(s<0){
          f.box(c,u,y+.211,.226,pitch-.029,.377,.237)
          const digit=(j+i)%10
          f.label('party-index'+digit,74,97,(g,W,H)=>{
            g.fillStyle='#1f2230';g.fillRect(0,0,W,H)
            text(g,String(digit),W*.5,H*.529,W*.813,'bold 81px serif',digit%2?'#fed474':'#cedae4')
          },u,y+.222,.351,pitch-.082,.324,false)
        }else if(i>2){
          f.rod(c,u,y+.19,.298,.324,.334,.324)
          f.rod(i%2?white:c,u,y+.365,.298,.343,.049,.343)
        }else{
          f.box(c,u,y+.195,.282,pitch-.064,.334,.251)
          f.label('party-kit'+((j+3*i)%8),74,103,picture((j+3*i)%8),u,y+.193,.414,pitch-.105,.303)
        }
      }
    }
    f.block(0,.31,len+.062,.713)
    for(let j=-1;j<2;j++){
      const x=s*2.138,zz=j*2.601
      floating(r,mesh,x,2.282,zz,.593,tones[(j+(s<0?5:3))%8],j!==0,.556)
      k.rod(orange,x,.282,zz,.165,.544,.165)
      r.block(x,zz,.272,.272)
    }
    bouquet(r,mesh,s*1.378,z,1.018,s>0?2:0)
    bay(display(r,s*1.741,-d/2+.088),2.289,s>0?4:6,false)
  }
  desk(r,0xdd8a34,ash,3.125)
  const front=display(r,0,z)
  front.label('smiles-counter',322,84,(g,W,H)=>{
    g.fillStyle=css(orange);g.fillRect(0,0,W,H)
    text(g,'УЛЫБКИ',W*.5,32,W*.762,'bold 46px sans-serif',white)
    text(g,'ШАРЫ   •   УПАКОВКА',W*.5,67,W*.687,'bold 17px sans-serif',ash)
  },0,.435,.409,1.876,.49,false)
  for(let i=0;i<4;i++){
    const u=.187+i*.251
    front.rod(tones[3+i],u,1.225,.024,.23,.412,.23)
    front.rod(white,u,1.441,.024,.238,.052,.238)
  }
  mesh.finish()
}
