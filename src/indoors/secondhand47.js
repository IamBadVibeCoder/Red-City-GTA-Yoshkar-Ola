import {display,desk} from './retail-fixtures.js'
import {glass,closeGlass} from './food-cases.js'
import {rect} from './food-print.js'
import {css} from './press.js'

const wood=0x875035,cream=0xeed3a8,ink=0x463831,gold=0xd6ac60
const red=0x8d1d1b,steel=0xa9a69a
const pair=[-1,1],pi=Math.PI,half=pi/2

function badges(f,x,w){
  f.box(wood,x,1.657,.107,w,1.657,.133)
  f.label('collectibles47',318,316,(g,W,H)=>{
    rect(g,red,0,0,W,H)
    for(let i=0;i<16;i++)for(let j=0;j<15;j++){
      const n=(j*7+3*i)%9,x=i*19.4+13,y=14+j*20.55
      const color=[ink,red,cream,0x255e95,0x295a49,0x873f22,0xe0b146,0xdb6619,0xc0c7ca][n]
      if(n%2){
        rect(g,0xe3c699,x-8,y-7,16,14)
        rect(g,color,x-7,y-6,14,12)
      }else{
        g.fillStyle=css(gold);g.beginPath();g.arc(x,y,9,0,2*pi);g.fill()
        g.fillStyle=css(color);g.beginPath();g.arc(x,y,7,0,2*pi);g.fill()
      }
      rect(g,n===2?ink:gold,x-4,y-2,9,2)
      rect(g,n===2?ink:cream,x-3,y+1,6,2)
    }
  },x,1.657,.179,w-.071,1.601)
}

// Wall telephone, vitrines of glassware, badges and bookcases visible
// in the shop's photographs. These are objects built in local space.
function telephone(f){
  f.box(steel,0,1.613,.131,.41,.536,.169)
  f.box(ink,-.246,1.614,.161,.064,.328,.074)
  f.rod(ink,0,1.686,.234,.163,.032,.163,0,0,half)
  f.rod(steel,0,1.686,.262,.111,.032,.111,0,0,half)
  for(const s of pair)f.rod(ink,-.233,1.608+s*.161,.16,.137,.064,.137,0,0,half)
  for(let i=0;i<10;i++){
    const a=pi*.2*i
    f.rod(ink,.041*Math.cos(a),1.686+.041*Math.sin(a),.281,.016,.009,.016,0,0,half)
  }
  for(let i=0;i<3;i++)f.box(ink,0,1.466+.02*i,.226,.194,.009,.012)
}
function antiques(room,f,x,w){
  f.box(wood,x,1.175,.072,w,2.264,.083)
  f.box(wood,x,.239,.244,w,.397,.48)
  f.block(x,.242,w+.04,.509)
  for(const s of pair)f.box(wood,x+s*w/2,1.175,.238,.053,2.266,.461)
  for(let j=0;j<=4;j++){
    const y=.445+.454*j
    f.box(wood,x,y,.245,w,.054,.482)
    if(j===4)break
    for(let i=-2;i<=2;i++){
      const u=x+i*w*.185
      if((j+i)%2){
        f.rod(0x9eb0b6,u,y+.049,.281,.188,.041,.19)
        f.rod(0xc4d6db,u,y+.15,.281,.084,.173,.086)
        f.ball(0xb9c6c8,u,y+.243,.281,.231,.264,.216)
        f.rod(0xe6e7dc,u,y+.338,.281,.181,.045,.182)
      }else{
        f.rod(cream,u,y+.052,.279,.283,.039,.282)
        f.rod(j%2?0xdedacc:0xf5ecdf,u,y+.143,.279,.176,.144,.175)
        f.rod(gold,u,y+.214,.279,.173,.014,.175)
        f.rod(ink,u,y+.219,.279,.144,.012,.144)
        f.box(cream,u+.101,y+.141,.279,.085,.027,.049)
      }
    }
  }
  glass(room,[[x-w/2,.447],[x+w/2,.447],[x+w/2,2.256],[x-w/2,2.256]].map(([u,y])=>f.point(u,y,.497)))
}
export function secondHand47(room,shelves,title){
  const {width:w,depth:d,height:h}=room,style='second61'
  const rear=display(room,0,-d/2+.102),left=display(room,-w/2+.038,.18,half),right=display(room,w/2-.038,.177,-half)
  shelves(room,rear,w-1.128,4,style)
  title(rear,0,h-.426,.371,3.57,'КОМИССИОННАЯ ЛАВКА',red)
  const wall=display(room,-w/2+.054,.815,half)
  shelves(room,wall,d-3.731,21,style)
  telephone(display(room,-w/2+.091,-d/2+2.031,half))
  title(left,-.819,2.756,.329,2.371,'Букинист',wood)
  badges(right,-.441,1.621)
  badges(right,1.265,1.621)
  antiques(room,right,-2.405,2.164)
  closeGlass(room)
  title(right,.379,2.758,.224,2.319,'Коллекции',red)
  desk(room,wood,ink,2.267)
  const counter=display(room,0,room.zCounter)
  for(let i=0;i<4;i++){
    counter.box(i%2?red:wood,.611,1.034+i*.058,.049,.427,.054,.292,-i*.046)
    counter.box(cream,.611,1.035+i*.058,.062,.41,.039,.283,-i*.046)
  }
}
