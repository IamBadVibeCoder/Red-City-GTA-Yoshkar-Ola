import {studioDecor76} from './eshkinina76.js'
import {display,desk} from './retail-fixtures.js'
import {text,css} from './press.js'
import {plant,black,ivory,brass,steel} from './food-display.js'
import {cabinet,directory,hanging} from './salon-objects.js'
import {barberShop} from './salon-hair.js'
import {optician} from './salon-optics.js'
import {studio} from './salon-studio.js'
import {magazine} from './salon-magazine.js'

const labels={
  beauty:'СТУДИЯ КРАСОТЫ',brow:'БРОВИ • РЕСНИЦЫ',massage:'МАССАЖНАЯ СТУДИЯ',
  clinic:'КОСМЕТОЛОГИЯ',tattoo:'ТАТУ • СТУДИЯ',optician:'САЛОН ОПТИКИ',hairdresser:'ПАРИКМАХЕРСКАЯ'
}

function lighting(room){
  const {kit:k,profile:p,height:h,depth:d,width:w}=room
  if(p.industrial){
    for(const s of [-1,1]){
      const x=s*(w/2-1.449)
      k.box(black,x,h-.178,0,.066,.059,d)
      for(let j=0;j<7;j++){
        const z=d*((j+.5)/7-.5)
        k.rod(black,x,h-.245,z,.028,.131,.028)
        k.rod(black,x+s*.041,h-.393,z,.154,.212,.154,0,.405*s)
        k.box(0xffe6be,x+s*.083,h-.493,z,.114,.019,.119,0,.405*s,0,false)
      }
      k.rod(0x383536,x*.556,h-.172,0,.281,d,.281,0,0,Math.PI/2)
      for(let j=0;j<5;j++)k.rod(0x514b44,x*.556,h-.172,(j-2)*2.035,.312,.063,.312,0,0,Math.PI/2)
    }
    for(let i=0;i<3;i++){
      const z=2.812*(i-1),y=h-.702
      for(const s of [-1,1]){
        const x=1.097*s
        k.rod(black,x,h-.372,z,.021,.713,.021)
        k.box(black,x,y,z,.073,.089,1.399)
        k.lamp(0xffefd7,x,y-.049,z,.049,.016,1.399)
        k.box(black,0,y,z+s*.659,2.184,.089,.073)
        k.lamp(0xffefd7,0,y-.049,z+s*.659,2.164,.016,.046)
      }
    }
  }else if(p.brass||p.classic){
    const y=h-.541
    for(let j=0;j<3;j++){
      const r=[.534,.707,.401][j],x=[-.52,.46,.101][j],z=room.zCounter+1.316+[.261,-.103,-.684][j]
      const drop= j*.097
      for(let i=0;i<24;i++){
        const a=i/12*Math.PI,tx=x+Math.sin(a)*r,tz=z+Math.cos(a)*r
        k.box(brass,tx,y-drop,tz,r*.263,.098,.047,a)
        k.lamp(0xffefd8,tx,y-.042-drop,tz,r*.257,.044,.069,a)
        if(i%8===0)k.rod(steel,tx,y+(h-y-drop)*.5,tz,.009,h-y+drop,.009)
      }
    }
  }
}

function slab(f,u,y,v,w,h,p){
  f.label(p.rock?'rough-stone':'marble',315,187,(c,W,H)=>{
    c.fillStyle=p.rock?'#464440':'#ede7dd';c.fillRect(0,0,W,H)
    let seed=5
    const random=()=>(seed=Math.imul(seed,69069)>>>0)/4294967296
    if(p.rock){
      c.translate(W*.483,H*.413)
      c.rotate(-.749)
      for(let x=-250;x<250;x+=25)for(let y=-268;y<280;y+=79){
        const h=65+Math.round(random()*17),yy=y+((x/25)%2?31:0)
        const g=c.createLinearGradient(x,yy,x+22,yy)
        g.addColorStop(0,'#262525');g.addColorStop(.4,['#716e69','#87857c','#b6b1a8','#d6cdb9'][Math.floor(random()*4)])
        g.addColorStop(1,'#494741')
        c.fillStyle=g
        c.fillRect(x,yy,24,h)
        c.fillStyle='#efe6d184'
        c.fillRect(x+7,yy+1,2,h-1)
      }
      return
    }
    for(let j=0;j<19;j++){
      const x=random()*W*1.29
      c.beginPath();c.moveTo(x,0)
      for(let k=1;k<=17;k++)c.lineTo(x-6*k+random()*11,H*k/17)
      c.strokeStyle=j%3?'#d8cbb627':'#65574c32';c.lineWidth=random()*2;c.stroke()
    }
  },u,y,v,w,h)
}

function emblem(room,f){
  const p=room.profile
  const w=p.industrial?2.447:p.brass?2.18:2.989
  const h=p.industrial?.561:.664, y=p.rock?2.347:2.166
  f.box(p.accent,0,y,.163,w+.052,h+.052,.123)
  const name=room.scene.name==='Оптика BAY'||room.scene.name==='Вау'?'BAY':room.scene.name
  f.label('salon-logo',394,99,(c,W,H)=>{
    c.fillStyle=p.brass?'#f3ede4':css(p.accent)
    c.fillRect(0,0,W,H)
    const ink=p.brass?0x926532:0xfff9f0
    const subtitle=p.code==='strizhinka'?'ДЕТСКИЕ СТРИЖКИ':p.industrial&&p.mode==='hairdresser'?'МУЖСКИЕ СТРИЖКИ':labels[p.mode]
    text(c,name.toLocaleUpperCase('ru'),W*.5,H*.397,W*.913,p.classic||p.brass?'bold 42px Georgia':'bold 47px Arial',ink)
    text(c,subtitle,W*.5,H*.764,W*.799,'bold 16px Arial',p.brass?ink:0xefe3c9)
  },0,y,.231,w,h,false)
  for(const s of [-1,1])f.lamp(0xffefcf,0,y+s*h*.52,.184,w+.074,.013,.046)
}

function owl(k,u,y,v,color){
  k.rod(black,u,y+.022,v,.21,.038,.212)
  k.ball(color,u,y+.173,v,.209,.287,.166)
  k.ball(color,u,y+.285,v,.221,.196,.183)
  for(const s of [-1,1]){
    k.ball(0xe4cc94,u+s*.054,y+.295,v+.081,.087,.078,.041)
    k.ball(black,u+s*.051,y+.299,v+.105,.038,.041,.013)
    k.flare(color,u+s*.068,y+.361,v,.061,.116,.067,0,-.339*s)
    k.ball(color,u+s*.082,y+.167,v,.086,.227,.121,0,.272*s)
  }
  k.flare(brass,u,y+.259,v+.102,.041,.074,.038,0,Math.PI)
}

function backdrop(room){
  const {kit:k,depth:d,width:w,height:h,profile:p,zCounter:z}=room
  const far=-d*.5
  const f=display(room,0,far)
  if(p.code==='strizhinka'){
    const palette=[0xef4e38,0x377cbe,0x65b543,0xf6c840,0xee6b9b]
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const x=s*(2.515+.203*(i%3)),y=2.027+(i%2?.13:-.09)+.291*(i%3)
      k.ball(palette[i],x,y,far+.313,.306,.381,.318)
      k.box(0xb7bbb4,x,y-.505,far+.308,.014,.706,.014)
    }
  }
  if(p.rock){
    slab(f,0,1.53,.031,3.682,3.026,p)
    for(let i=0;i<2;i++){
      const y=1.121+i*.519
      f.box(0x231e1a,0,y,.181,1.781,.048,.314)
      f.lamp(0xffdfae,0,y-.039,.218,1.679,.025,.019)
      for(let j=0;j<3;j++){
        if(j===1&&!i)continue
        owl(k,.512*(j-1),y+.024,far+.218,[0x417574,0xae834c,0x7d3120,0x755836][(i+j)%4])
      }
    }
    for(let j=0;j<9;j++)hanging(room,(j-4)*.43,3.112,far+.572,j===0||j===8?1.27:.723)
    k.box(black,0,3.092,far+.213,3.858,.193,.318)
    owl(k,.971,1.011,z,0xbd2028)
  }else if(p.brass||p.stone){
    slab(f,0,1.534,.088,3.494,2.991,p)
    for(const s of [-1,1]){
      f.lamp(0xffffeb,s*1.767,1.554,.086,.038,3.02,.049)
      f.box(0xeee7d9,s*1.822,1.554,.132,.076,3.066,.259)
    }
    f.lamp(0xffefdd,0,3.041,.079,3.578,.044,.044)
  }else if(p.station){
    k.box(p.accent,0,h-.501,far+.046,w,.174,.059)
    for(const s of [-1,1])k.box(p.accent,s*(w/2-.063),h-.501,0,.089,.174,d)
  }else if(p.rack){
    cabinet(display(room,2.766,far),p,0,0,5)
    k.box(black,-2.16,2.809,far+.188,1.1,.089,.375)
    hanging(room,-2.16,2.773,far+.237)
  }else if(p.mode==='optician'){
    f.box(p.work,0,1.329,.082,3.775,2.656,.113)
  }else{
    for(const s of [-1,1])for(let i=0;i<6;i++)f.box(p.work,(1.646+i*.073)*s,1.538,.074,.035,3.096,.111)
  }
  emblem(room,f)
  const door=display(room,-w/2+1.464,far)
  const optic=p.mode==='optician'
  directory(door,p,optic?'КАБИНЕТ':'ПЕРСОНАЛ',optic?'ОПТОМЕТРИСТА':'САЛОНА')
  if(!p.rack&&!optic&&!p.stone){
    const count=p.industrial?5:4
    cabinet(display(room,w/2-1.463,far),p,0,0,count)
  }
  if(p.industrial||p.brass)plant(k,-.993,1.013,z-.024,.597,true)
  else plant(k,.916,1.013,z-.033,.472,true)
}

function reception(room){
  const {zCounter:z,profile:p}=room
  const f=display(room,0,z)
  const cap=p.rock?0xa49788:p.brass||p.stone?0xf9f3ea:p.work
  desk(room,p.work,cap,2.511)
  f.box(p.accent,0,.429,.381,2.461,.588,.043)
  if(p.stone||p.brass){
    slab(f,0,.427,.407,2.371,.535,p)
    f.lamp(0xfff6d5,0,.145,.408,2.43,.032,.039)
    for(const s of [-1,1])f.lamp(0xfff6d5,s*1.207,.423,.406,.022,.578,.018)
  }else{
    for(let j=0;j<29;j++)f.box(p.work,(j-14)*.084,.427,.408,.066,.557,.019)
    f.lamp(0xffd69a,0,.163,.42,2.411,.019,.026)
  }
  f.box(0x4d5659,.642,1.161,.207,.193,.297,.022,0,0,-.114)
  f.label('card',70,93,(c,w,h)=>{
    c.fillStyle='#ede3d2';c.fillRect(0,0,w,h)
    text(c,'ЗАПИСЬ',w*.5,16,w*.95,'bold 14px Arial',p.accent)
    for(let i=0;i<7;i++){
      c.fillStyle=css(i===3?p.accent:0x7b7268)
      c.fillRect(11,30+i*8,i%2?34:49,2)
    }
  },.642,1.161,.224,.165,.265,true,-.114)
}

// The red waiting sofa and the silver baubles are visible beside the
// manicure table. Keep the hanging pieces over the backrest, off the aisle.
function krasa(room){
  const k=room.kit,x=room.width*.5-.207,z=room.depth*.5-2.233
  for(let i=-5;i<=5;i++){
    const u=z+i*.195,hang=1.62-Math.abs(i)*.152
    const radius=.145+.018*((i+6)%3)
    const y=1.301+hang*.777
    const drop=room.height-y
    k.rod(steel,x,y+drop/2,u,.011,drop,.011)
    k.ball(0x9d9c9b,x,y,u,radius,radius*1.214,radius)
    k.ball(0xf6f6eb,x-radius*.427,y+radius*.187,u-.017,.038,.049,.044)
    if(i===-2||i===3||Math.abs(i)===5)k.ball(0xca294c,x,y-.234,u,.177,.196,.177)
  }
  for(const s of [-1,1])for(let i=0;i<5;i++)
    k.rod(0x9e244b,x-.23,.781+s*.075,z+(i-2)*.288,.041,.018,.041,0,Math.PI*.5)
}
export function salonRoom(room){
  const mode=room.profile.mode
  lighting(room)
  reception(room)
  backdrop(room)
  if(mode==='hairdresser')barberShop(room)
  else if(mode==='optician')optician(room)
  else studio(room)
  if(room.profile.code==='krasa69')krasa(room)
  if(room.tenant?.eshkinina76)studioDecor76(room)
  magazine(room)
}
