import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {text,css} from './press.js'
import {black,ivory,steel} from './food-display.js'
import {loungeSeat,sideFlowers} from './salon-objects.js'

const gold=0xb18345
const metals=[0x1d1b1b,0x141d2a,0x6a3641,0x50342b,0x343338,0x242124,0x404851,gold,0x182338]
const glassTints=[0x3f5155,0x4a3031,0x604538,0x292a30,0x323838]
const turn=Math.PI/2

// One mesh for all frames and sunglass lenses, with an open centre for
// clear lenses. Keep visible silhouettes, thin temples and actual bridges.
function pair(s,f,u,y,v,i,tint){
  const count=10,type=i%4,cat=type===1,rect=type===2
  const frame=metals[i%metals.length],glass=glassTints[i%5]
  const wide=type===3?.027:.031,high=rect?.019:cat?.022:.027
  const thick=type===3?.003:.0044
  const put=(a,b,c,color=frame)=>s.point(color,...f.point(u+a,y+b,v+c))
  const plane=(a,b,c,d)=>s.quad(put(...a),put(...b),put(...c),put(...d))
  const h=high+.004
  for(const side of [-1,1]){
    const x=(wide+.007)*side
    const inside=[],outside=[],lens=[]
    let middle
    if(tint)middle=put(x,h,-.001,glass)
    for(let j=0;j<count;j++){
      const theta=(j+.5)*Math.PI*2/count
      let a=Math.cos(theta),b=Math.sin(theta)
      if(rect){
        a=Math.sign(a)*Math.sqrt(Math.abs(a))
        b=Math.sign(b)*Math.sqrt(Math.abs(b))
      }
      const lift=cat?.013*Math.max(0,side*a)*Math.max(0,b):0
      outside.push(put(x+a*wide,h+b*high+lift,-a*a*.005))
      const innerX=x+a*(wide-thick),innerY=h+b*(high-thick)+lift
      inside.push(put(innerX,innerY,-a*a*.005))
      if(tint)lens.push(put(innerX,innerY,-a*a*.005,b>.45?0x8c9491:glass))
    }
    s.strip(outside,inside)
    if(tint)for(let j=0;j<count;j++)s.tri(middle,lens[j],lens[(j+1)%count])
    const a=side*(wide*2+.004),b=a-side*.009
    plane([a,h+.017,-.004],[a,h+.011,-.004],[b,h+.011,-.097],[b,h+.017,-.097])
    plane([b,h+.017,-.097],[b,h+.011,-.097],[b,.001,-.127],[b,.006,-.127])
  }
  plane([-.012,h+.009,-.005],[.012,h+.009,-.005],[.012,h+.003,-.005],[-.012,h+.003,-.005])
}

function drawer(f,p,x,y,z,width){
  f.box(ivory,x,y,z,width,.501,.441)
  for(let i=0;i<3;i++){
    const height=y-.16+i*.161
    f.box(0xf4eee3,x,height,z+.215,width-.054,.154,.039)
    f.box(black,x,height,z+.251,.173,.018,.042)
  }
  f.box(p.work,x,y+.261,z+.011,width+.031,.044,.496)
}
function collection(room,s,z,side,j){
  const p=room.profile
  const f=display(room,side*room.width/2,z,-turn*side)
  const l=2.037
  const oak=p.code==='bay'?p.work:p.accent
  drawer(f,p,0,.549,.347,l)
  f.box(0xf1eee7,0,1.559,.112,l,1.322,.121)
  f.lamp(0xece5d2,0,1.562,.175,l,1.293,.029)
  for(const a of [-1,1])f.box(oak,a*l/2,1.54,.257,.038,1.403,.225)
  for(let i=0;i<5;i++){
    const y=.981+i*.261
    f.box(oak,0,y,.289,l,.033,.212)
    if(i)f.lamp(0xffe6c6,0,y-.025,.328,l-.038,.02,.026)
    if(i===4)continue
    for(let col=0;col<9;col++){
      const x=(col-4)*.211
      const index=col+i*17+j*161+(side+1)*283
      pair(s,f,x,y+.019,.351,index,j===1||i===3||index%5===1)
    }
  }
  const section=j===1?'СОЛНЦЕЗАЩИТНЫЕ':j?'ДЕТСКИЕ ОПРАВЫ':p.code==='bay'?'BAY':'ОПРАВЫ'
  f.label('opt'+section,216,36,(c,w,h)=>{
    c.fillStyle='#efe5d6';c.fillRect(0,0,w,h)
    text(c,section,w*.5,h*.52,w*.921,'bold 24px Arial',0x272727)
  },0,2.127,.212,1.041,.157,false)
  f.box(oak,0,2.246,.258,l+.038,.044,.251)
  f.block(0,.307,l+.057,.614)
}

function displayTable(room,s,x,z,side){
  const p=room.profile
  const f=display(room,x,z,-side*turn)
  const size=1.896
  for(const k of [-1,1]){
    drawer(f,p,k*.467,.501,0,.931)
    for(const a of [-1,1])f.box(black,k*.864,.134,a*.232,.034,.271,.034)
    f.box(p.work,k*.938,.872,0,.038,.16,.617)
    f.box(p.work,0,.866,k*.305,size,.174,.02)
    f.box(0xa6c3ca,0,.969,k*.305,size,.019,.02)
    f.box(0xae9a7e,0,.816,k*.142,size,.031,.286)
    for(let i=0;i<9;i++){
      const u=(i-4)*.193
      pair(s,f,u,.84,k*.149+.052,i+117+(side+1)*13+(k+1)*17,i%3===0)
      f.box(ivory,u+.098,.855,k*.141,.011,.089,.279)
    }
  }
  f.box(0xbdd5da,0,.971,0,.027,.014,.61)
  for(let i=0;i<3;i++)f.box(0xd7e3de,-.516+.472*i,.977,0,.021,.007,.625,.334)
  f.block(0,0,size+.011,.659)
}
function consultation(room,s){
  const {kit:k,width:w,depth:d,profile:p}=room
  const x=w/2-1.397,z=d/2-1.755
  k.rod(black,x,.061,z,.67,.085,.67)
  k.rod(p.work,x,.531,z,.152,.956,.152)
  k.rod(p.work,x,1.021,z,1.143,.112,1.143)
  k.rod(0xfff3db,x,1.084,z,1.091,.021,1.091)
  const f=display(room,x,z,-1.917)
  f.rod(steel,0,1.111,0,.194,.033,.194)
  f.rod(black,0,1.265,0,.031,.286,.031)
  f.rod(black,0,1.49,0,.269,.026,.27,0,0,turn)
  for(const a of [-1,1])f.rod(0xc0caca,0,1.49,a*.016,.241,.006,.241,0,0,turn)
  pair(s,f,.243,1.101,.317,9,true)
  pair(s,f,-.232,1.101,.211,11,false)
  f.block(0,0,1.131,1.131)
  const tx=x+.361,tz=z+.121
  k.flare(0xdb940f,tx,1.213,tz,.214,.249,.214)
  for(let i=0;i<11;i++){
    const a=2.399*i,rx=Math.sin(a),rz=Math.cos(a),r=.053+i*.011
    k.ball(i%3?0x587241:0x77994c,tx+r*rx,1.494+i*.019,tz+r*rz,.072,.476,.037,a,0,.219+i*.045)
    if(i%2)k.ball(i%3?0xffc234:0xe9a015,tx+r*rx,1.693+i*.019,tz+r*rz,.082,.062,.083)
  }
  for(const a of [-1,1]){
    const sx=x+.277,sz=z+.859*a
    for(const i of [-1,1])for(const j of [-1,1])
      k.box(black,sx+i*.172,.344,sz+j*.155,.021,.668,.021,0,-.077*i,.066*j)
    k.box(p.seat,sx,.684,sz,.427,.088,.412)
    k.box(p.seat,sx,.854,sz+a*.186,.425,.354,.085,0,0,a*.129)
    room.block(sx,sz,.486,.486)
  }
}
function chart(room,x){
  const f=display(room,x,-room.depth/2)
  f.box(room.profile.accent,0,1.526,.127,1.529,1.882,.173)
  f.label('chart',225,304,(c,w,h)=>{
    c.fillStyle='#fffbf2';c.fillRect(0,0,w,h)
    const letters=['Ш Б','М Н К','Ы М Б Ш','Б К Ы М Н','И Н Ш М К','Ш Ы И Н К Б','К Н Ш Б М Ы И','Б К Ш М Н Ы И']
    let y=14
    letters.forEach((s,i)=>{
      const size=[57,43,35,27,19,15,12,10][i]
      text(c,s,w/2,y+size*.519,w*.87,'bold '+size+'px Arial',black)
      y+=size+9
    })
    for(let i=0;i<2;i++){
      c.fillStyle=css(i?0x97433d:0x276649)
      c.fillRect(16,h-49+i*17,w-32,3)
    }
  },0,1.538,.222,1.345,1.714,false)
  f.block(0,.081,1.547,.236)
}
export function optician(room){
  const s=surface(room,'Солнцезащитные очки и оправы')
  const {width:w,depth:d}=room
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)collection(room,s,-d*.5+1.314+2.118*j,side,j)
    if(w>7.47)displayTable(room,s,side*(w/2-2.053),-.627,side)
  }
  consultation(room,s)
  chart(room,w/2-1.694)
  loungeSeat(room,-w/2+.577,d*.5-1.625,-1)
  sideFlowers(room,-1.68,d/2-.762)
  s.finish()
}
