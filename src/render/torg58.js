import {plane,apron,glass,stock} from './retail-base.js'
import {retailTile} from './retail.js'
import {steps,doors,caption} from './venue-parts.js'
import {entryWalk} from './entry-walk45.js'

const ivory=0xe6e1d7,white=0xf2eee2,silver=0xb3b6b8,slate=0x5e6161,blue=0x1e4777
const metal=0x48515a,dark=0x242b2c,navy=0x213554,mist=0x88afc9,red=0xc31c24
const both=[-1,1]
const signs={
  pawn:['ЭКСПРЕСС   ЛОМБАРД','#ffe245',2.24,'#1a234b'],sofas:['БОЛЬШОЙ МЕБЕЛЬНЫЙ','#573054',8.73],
  gold:['585 ✦ ЗОЛОТОЙ','#962533',4.66],t2:['T2','#17131c',4.81],
  food:['ПРОСТАЯ ЕДА','#241d1c',4.41],mts:['МТС','#c31627',4.985],
  grass:['GRASS','#186140',4.74],phones:['ЧЕСТОР','#201f22',4.54],south:['ЗДРАВСИТИ','#2447a6',3.978]
}
function plate(w,x,y,d,width,h,text,bg,fg='#fff7e2',far=false){
  if(!w.detail&&!far)return
  w.box(metal,x,y,d-.065,width+.074,h+.082,.121)
  caption(w,x,y,d+.013,width,h,text,bg,fg)
}
function windows(w,x,y,d,width,h,n,color=0xacc4d7){
  w.rect(silver,x,y,d,width+.15,h+.167)
  glass(w,x,d+.027,width,y-h*.5,y+h*.5,n,color)
  w.rect(white,x,y+.224*h,d+.064,width,.048)
  w.box(slate,x,y-h*.5-.062,d,width+.153,.094,.221)
}

// A strip of raked panes projects over the shops. The bays lean inwards
// at the top. The central tower and the brick end walls stand vertically.
function rake(w,u,v,n){
  const step=(v-u)/n,low=4.622,top=8.938,frame=0xcac8c2
  const p=(x,t,offset=0)=>w.point(x,low+t*(top-low),1.473-1.368*t+offset)
  for(let i=0;i<n;i++){
    const a=u+i*step,c=a+step
    const mullion=i%4===0
    const width=mullion?.79:.051
    w.retail.quad(i%5===3?0xeed6aa:0xc9d2d3,p(a,0),p(c,0),p(c,1),p(a,1),retailTile(8+i%8),.942)
    w.batch.quad(frame,p(a,0,.026),p(a+width,0,.026),p(a+width,1,.026),p(a,1,.026))
  }
  for(const t of [0,.329,.647,.986])
    w.batch.quad(frame,p(u,t,.047),p(v,t,.047),p(v,t+.016,.047),p(u,t+.016,.047))
  for(const x of [u,v])w.batch.quad(ivory,p(x,0),p(x,1),w.point(x,top,0),w.point(x,low,0))
}
function arcade(w){
  const L=w.width,outer=L*.5,at=u=>u-outer
  w.rect(ivory,at(61.32),4.817,.015,L-27.72,9.578)
  const left=at(27.75),right=at(80.55)
  rake(w,left,right,32)
  w.box(0xd1cdc4,(left+right)*.5,4.047,.72,right-left,1.173,1.529)
  w.box(silver,(left+right)*.5,3.546,.776,right-left,.14,1.566)
  w.box(metal,(left+right)*.5,4.582,1.473,right-left,.083,.176)
  for(let i=0;i<8;i++){
    const x=at(32.118+i*6.463)
    w.box(0x9e9b96,x,1.762,.16,.658,3.54,.257)
    w.box(ivory,x,1.783,.283,.569,3.494,.156)
    w.box(0x64635d,x,.132,.269,.695,.264,.217)
    if(w.detail)w.box(0xffefd7,x+2.434,3.441,.621,1.536,.075,.298)
  }
  const x=at(48.64)
  w.box(0xd7d3ca,x,6.758,.968,6.38,6.497,2.059)
  w.box(slate,x,10.02,.939,6.518,.16,2.101)
  for(const y of [5.17,6.62,8.07,9.52])w.rect(0xbcb8b4,x,y,2.015,6.31,.037)
  for(const s of both)w.rect(0xbcb8b4,x+s*1.711,6.771,2.019,.042,6.342)
  w.ring(navy,x,7.931,2.114,1.808,0,4)
  w.ring(white,x,7.931,2.142,1.53,.967,4)
  w.ring(blue,x,7.931,2.167,1.21,.916,4)
  plate(w,x,5.825,2.219,6.243,1.053,'ДОМ ТОРГОВЛИ','#d8d6ca','#20355e',true)
  plate(w,x,4.942,2.151,4.639,.448,'ТОРГОВЫЙ ЦЕНТР','#244175')
  plate(w,at(42.32),4.077,1.601,5.217,.765,'для всей семьи    kari','#e1dfd5','#9d2b53',true)
  plate(w,at(54.95),4.078,1.591,5.809,.881,'Здесь отдыхают дети','#bf3751')
  plate(w,at(61.32),4.077,1.601,5.71,.812,'Галамарт','#ede4d9','#d9361f',true)
  for(let j=0;j<3;j++)
    for(const c of [83.794,90.356])windows(w,at(c),6.334+j*.747,.067,5.701,.382,5,0xe9e5d7)
  plate(w,at(87.249),3.976,.237,4.938,.692,'DNS Technopoint','#e96511')
}

function tower(w){
  const l=-w.width*.5,x=l+13.897
  w.rect(0x50729a,x,4.8,.019,27.792,9.6)
  for(let i=0;i<6;i++)w.rect(0xa6b6c4,l+19.2,1.67+i*.765,.049,17.219,.352)
  w.rect(0xdfdad0,l+21.72,8.047,.061,12.021,3.303)
  for(let i=0;i<3;i++){
    const y=6.396+i*3.539
    windows(w,l+2.213,y,.102,2.204,3.286,2)
    windows(w,l+9.776,y,.102,9.135,2.477,7)
    windows(w,l+21.511,y,.107,9.285,2.477,6,0xcac6bd)
  }
  for(const s of both){
    w.box(blue,l+7.553+s*3.115,2.327,.873,.587,4.711,1.781)
    w.box(0x5d84ad,l+7.553+s*3.096,2.344,1.79,.503,4.698,.121)
  }
  w.box(blue,l+7.553,4.714,.853,6.94,.229,1.913)
  w.box(0x6f94b1,l+7.553,4.565,1.73,6.981,.163,.16)
  w.box(0x2d3b48,l+7.553,2.22,.098,5.82,4.167,.178)
  plate(w,l+14.629,3.087,.413,3.298,.632,'ЛЭТУАЛЬ','#283560')
  plate(w,l+18.648,15.337,.417,17.831,1.438,'М.Видео   |   электроника','#bb251e','#fff6ec',true)
  for(let i=0;i<5;i++){
    const a=l+18.378+i*1.146
    w.cylinder(slate,a,15.81,-3.546,.061,3.288,.057,5)
    w.box(silver,a,17.814+i%2*.63,-3.419,.28,1.641,.158)
  }
  plate(w,l+1.29,2.71,.145,1.361,.479,'113','#1f477e')
}
function facade(w){
  arcade(w)
  tower(w)
  const u=x=>x-w.width*.5
  for(const d of w.b.doors){
    const q=d.torg58
    if(!q)continue
    const x=u(q.u),key=q.key,y=d.stairs?.height||0
    const main=key==='main',north=key==='north',tiny=['pawn','sofas'].includes(key)
    const span=north?5.47:tiny?2.185:main?5.367:4.963
    if(!north&&!tiny){
      stock(w,x,.116,span,.061,2.604,key==='food'?1:4)
      w.box(0x264139,x,.277,.169,span,.413,.101)
    }
    doors(w,x,y,.223,main?3.559:north?3.977:tiny?1.293:1.877,main||north?2.55:2.368,white,0xc5c9bc,main||north?4:2)
    if(main||north)glass(w,x,.24,span,2.631+y,north?4.243:3.475,6)
    if(d.stairs)steps(w,x,d.stairs)
    const sign=signs[key]
    if(sign){
      const [text,bg,width,ink]=sign
      plate(w,x-(key==='sofas'?1.5:0),key==='sofas'?3.671:2.976,.39,width,key==='sofas'?.941:.662,text,bg,ink,true)
    }
  }
}

export function torgExterior(g,b,detail){
  const top=b.parts[0]
  g.use('plain').horizontal(0x898985,b,b.h)
  g.use('plain').horizontal(0x858580,top,top.h)
  for(let i=0;i<top.p.length/2;i++){
    const w=plane(g,top,i,detail)
    w.rect(0x5377a0,0,(top.h+b.h)*.5,0,w.width,top.h-b.h)
    w.box(0xe4e1d9,0,top.h-.103,.061,w.width,.222,.153)
    if(i===4||i===5||w.width<4)continue
    for(const y of [10.331,13.486])windows(w,0,y,.048,w.width-.747,1.77,Math.ceil(w.width/1.53))
  }
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail),L=w.width
    w.rect(i===5?0x5c82a8:0xd9d3c9,0,b.h*.5,0,L,b.h)
    w.box(silver,0,b.h-.042,.023,L,.093,.149)
    if(i===6)facade(w)
    else if(L>5){
      if(i===5)for(let j=0;j<4;j++)w.rect(0xbfc4c1,0,2.778+.657*j,.034,L,.341)
      for(let j=0;j<Math.ceil(L/7.8);j++){
        const span=L/Math.ceil(L/7.8)
        windows(w,(j+.5)*span-L*.5,6.782,.135,span*.791,1.827,Math.ceil(span/1.629))
      }
    }
  }
  for(const door of b.doors){
    if(door.extra){
      const p=door.retailEntry.p,w=plane(g,b,door.id===7429?6:0,detail)
      const [x,,z]=w.point(0,0,0),u=(p.x-x)*w.cos+(p.z-z)*w.sin
      doors(w,u,0,.202,1.777,2.479)
    }
    if(detail)entryWalk(g,door,b,false)
  }
  apron(g,b,detail)
  return true
}
