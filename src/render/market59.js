import {plane,apron,glass,stock,body,byDoor} from './retail-base.js'
import {doors,caption} from './venue-parts.js'
import {entryWalk} from './entry-walk45.js'

const ivory=0xe6e1d7,white=0xf2eee2,silver=0xb3b6b8,slate=0x5e6161,green=0x428477
const black=0x313735,teal=0x445556,charcoal=0x313c41,blue=0x819da9
const signs={
  north:['Пятёрочка','#9e2922',4.68],bank:['Россельхозбанк','#285441',4.986],
  tea:['SHTURMAN • ШТУРМАН','#e9d8c6',3.636,'#4d181b'],bee:['билайн','#ffca11',3.779,'#222323'],
  optics:['ХРУСТАЛИК','#26473a',4.222],arcade:['ЦЕНТРАЛЬНЫЙ РЫНОК','#1e2825',4.61],
  gold:['SOKOLOV','#1e2938',4.122],food:['ПРОСТАЯ ЕДА','#694322',3.941],
  burger:['БУРГЕР КИНГ','#8f241d',5.762],mts:['МТС','#c51621',3.913],
  gesheft:['ГЕШЕФТ','#423027',4.033],dairy:['СЕМОЛ','#3b5f48',3.917],
  pawn:['акашево','#754b39',4.392],mila:['Мила Денежка','#f3ac33',3.822,'#252646']
}
const both=[-1,1]
function plate(w,x,y,d,width,h,text,bg,ink='#fff6df'){
  w.box(black,x,y,d-.049,width+.056,h+.052,.09)
  caption(w,x,y,d+.011,width,h,text,bg,ink)
}
function units(w){
  for(const d of w.b.doors){
    if(d.extra)continue
    const {key,u,i}=d.market59
    if(i!==w.id)continue
    const x=u-w.width/2
    const wide=key==='arcade'||key==='north',span=wide?3.545:1.885
    w.rect(black,x,1.269,.207,span+.16,2.538)
    doors(w,x,0,.228,span,2.462,white,0xc0cfd3,wide?4:2)
    if(w.detail){
      w.box(0x5d5c57,x,.013,.556,span+.108,.026,.655)
      w.rect(0xe4cc63,x+.473,1.353,.29,.198,.145)
    }
    const [label,bg,width,ink]=signs[key]
    plate(w,x,2.926,.341,width,.733,label,bg,ink)
    if(key==='pawn')plate(w,x+2.227,3.664,.342,4.421,.536,'ЛОМБАРД   •   РИФОР','#8a211d','#fff1a8')
    if(key==='bank')plate(w,x-5.276,2.927,.34,4.811,.733,'ВИТА   •   АПТЕКА','#c02e2b')
    if(key==='food')plate(w,x-.141,4.075,.515,3.76,.565,'2 ЭТАЖ   •   КАФЕ','#694322')
    if(w.detail&&key==='arcade')caption(w,x-2.125,2.173,.319,.488,.328,'115','#264266')
  }
}
function main(w){
  const L=w.width,h=w.b.h
  stock(w,0,.076,L,.34,3.683,-1)
  w.rect(0x141818,0,.182,.123,L,.364)
  // Wide bow window and pediment above the main entrance.
  const breaks=[0,4.072,9.614,15.137,18.417,23.857,40.602,48.414,56.417,64.122,L]
  for(let i=0;i<breaks.length;i++){
    const u=breaks[i]-L/2
    if(i+1<breaks.length){
      const width=breaks[i+1]-breaks[i],x=u+width/2
      const center=i===5
      const r=width*.437,rise=center?1.555:Math.min(1.417,width*.197)
      const base=center?10.131:9.487
      glass(w,x,.121,width-.633,4.254,base,Math.ceil(width/1.716),0xc9dcec)
      w.ring(0x6d8698,x,base-.009,.122,r,0,14,0,Math.PI,rise/r)
      w.ring(teal,x,base,.164,r+.252,r-.016,14,0,Math.PI,rise/r)
      for(const s of both)w.rect(0x343b3c,x+width*.163*s,base-1.583,.177,.066,4.95)
      w.box(0xdbdad4,x,4.06,.269,width-.533,.684,.66)
      w.box(teal,x,4.46,.311,width-.476,.113,.709)
      if(center){
        w.box(0xd5d4ce,x,h+.29,-.337,width+.388,.774,1.818)
        for(let l=-6;l<=6;l++){
          const height=.18+1.528*(1-Math.abs(l)/6)
          w.box(0xacaeaa,x+width*l/13,h+.619+height/2,-.33,width/13+.012,height,1.713)
        }
        w.box(0xe0ded8,x,3.578,.696,width-.313,.132,1.412)
        w.box(0xe5e5e3,x,3.796,.277,width-.438,.36,.594)
        if(w.detail)for(let l=-4;l<=4;l++)w.box(charcoal,x+l*1.697,11.311,.36,.239,.877,.563)
      }
    }
    const free=!byDoor(w,u,1.63),base=free?0:3.774,top=h+(i===5||i===6?.943:.285)
    w.box(0x485958,u,(top+base)/2,.202,.509,top-base,.501)
    w.box(0x394a4a,u,top+.036,.269,.752,.159,.701)
    if(free)w.box(charcoal,u,.346,.221,.662,.691,.569)
    if(w.detail){
      for(const s of both){
        if(!i&&s<0||i===breaks.length-1&&s>0)continue
        const x=u+s*.442,lower=byDoor(w,x,1.397)?3.723:0
        w.cylinder(ivory,x,lower,.211,.15,9.267-lower,.141,7)
        w.cylinder(white,x,9.231,.211,.212,.29,.137,7)
      }
    }
  }
  if(w.detail)plate(w,12.157-L/2,2.927,.297,4.591,.722,'БЫСТРОДЕНЬГИ','#1e4a77')
  const x=32.23-L/2
  for(const s of both){
    w.cylinder(black,x+10.827*s,h+.217,.13,.049,4.291,.044,6)
    w.rect(ivory,x+10.827*s+1.044,h+3.611,.181,2.098,1.316)
    for(let i=0;i<4;i++)w.rect([0x438542,0x68a947,0xf1bd3c,0xe38d22][i],x+10.827*s+1.015+(i%2-.5)*.49,
      h+3.836-(i>>1)*.471,.198,.45,.421)
  }
  units(w)
}

function south(w){
  const L=w.width,n=11,step=L/n
  stock(w,0,.061,L,.37,4.358,1)
  w.rect(black,0,.203,.13,L,.406)
  glass(w,0,.093,L,4.017,4.893,n*3,0x8db2e9)
  w.rect(green,0,7.828,.076,L,6.35)
  w.box(ivory,0,11.366,.105,L+.086,1.169,.245)
  w.box(0x89b8a8,0,4.781,.87,L,.082,1.746)
  w.box(white,0,4.333,1.69,L,.082,.084)
  for(let j=0;j<n;j++){
    const x=(j+.5)*step-L*.5
    w.rect(0x36726d,x,7.794,.093,.027,6.295)
    w.box(charcoal,x,11.424,.264,.17,.138,.169)
    const col=x-.5*step
    if(!byDoor(w,col,1.451))w.box(ivory,col,2.31,.153,.283,4.62,.251)
    if(!w.detail)continue
    w.ring(white,x,4.34,1.687,step*.5,step*.5-.19,10,0,Math.PI,.171)
    for(let i=-4;i<=4;i++){
      const u=x+step*i/10
      const top=4.34+.481*Math.sqrt(1-(i/5)**2)
      w.bar(silver,[u,4.339,1.69],[u+step*(i%2?.054:-.054),top,1.69],.033,4)
    }
  }
  for(const x of [-14.062,22.764]){
    for(let i=0;i<3;i++){
      w.rect(white,x,5.72+i*1.444,.117,2.113,.896)
      w.rect(i===0?0x2d435f:0x858784,x,5.72+i*1.444,.127,1.961,.747)
    }
  }
  units(w)
  for(const d of w.b.doors)if(d.extra){
    const u=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
    doors(w,u,0,.232,3.611,2.579,white,blue,4)
    plate(w,u,3.017,.361,5.441,.719,'ЦЕНТРАЛЬНЫЙ РЫНОК','#1c2523')
  }
}
function wings(w){
  const L=w.width
  w.rect(0x658882,0,7.531,.065,L,6.917)
  w.rect(ivory,0,11.448,.071,L,1.117)
  const n=Math.floor(L/6.561)
  for(let j=0;j<n;j++){
    const x=(j+.5)*L/n-L/2
    w.rect(0x536e67,x+L/(2*n),7.475,.081,.037,6.826)
    glass(w,x,.094,L/n-.857,5.105,7.554,4,0xaabac8)
  }
  if(w.id===1){
    stock(w,0,.081,L,.362,3.388,4)
    w.box(white,0,3.624,.589,L,.203,1.213)
    units(w)
  }
}
function annex(g,b,detail){
  for(let i=0;i<6;i++){
    const w=plane(g,b,i,detail),L=w.width
    w.rect(0x984f40,0,b.h/2,0,L,b.h)
    w.box(0x5d5a56,0,.137,.041,L,.277,.106)
    if(i!==3&&i!==4)continue
    if(detail)for(let j=3;j<27;j++)w.rect(0x7d4638,0,j*.104,.015,L,.009)
    w.box(0xe9e5e1,0,3.334,.651,L+.013,.924,1.357)
    w.box(0x6e6c6d,0,2.906,.641,L+.036,.074,1.409)
    if(detail){
      const n=Math.ceil(L/.816)
      for(let j=0;j<n;j++)for(const a of both){
        const x=(j+.5)*L/n-L/2
        w.bar(silver,[x,2.453,1.318],[x+.5*L/n*a,2.883,1.318],.023,4)
      }
    }
    if(i===3){
      glass(w,0,.058,L-.91,.647,2.555,3)
      plate(w,0,3.37,1.378,3.297,.539,'ЙОЛА   •   МАРКЕТ','#b31824')
      continue
    }
    for(const x of [-4.713,.632]){
      stock(w,x,.044,2.373,.524,2.463,1)
      w.box(0xe9dfd5,x,.482,.065,2.445,.071,.172)
    }
    for(const d of b.doors)doors(w,d.market59.u-L/2,0,.119,1.814,2.39,slate,0xb2c0c3)
    plate(w,-4.641,3.355,1.371,2.144,.689,'ЙОЛА','#b81829')
    caption(w,-1.259,3.36,1.371,4.097,.459,'Вкус есть всегда!','#eee7e3','#ad1d2b')
    caption(w,3.639,3.476,1.372,4.518,.451,'УЛЫБКА РАДУГИ','#eee7e3','#d72781')
    for(let n=0;n<6;n++)w.rect([0xd8354b,0xf1962d,0xfada58,0x6aba63,0x4ab7df,0x734696][n],3.64+(n-2.5)*.747,3.176,1.372,.744,.123)
  }
}
export function marketExterior59(g,b,detail){
  g.use('plain').horizontal(0x969493,b,b.h)
  if(b.retailCentre==='market'){
    for(let i=0;i<4;i++){
      const w=plane(g,b,i,detail)
      body(w,b.h,0)
      if(i===2)main(w)
      else if(i===3)south(w)
      else wings(w)
    }
    apron(g,b,detail)
  }else annex(g,b,detail)
  if(detail)for(const d of b.doors)entryWalk(g,d,b,false)
}
