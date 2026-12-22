import {casework,readingDesk,issue,white,paper,black} from './reading-fit.js'
import {display} from './retail-fixtures.js'
import {displays,rug} from './reading-art.js'
import {newsstand} from './reading-stories.js'
import {plant} from './food-display.js'
import {autumn} from './graphics.js'
import {sign} from './finish.js'

const pi=Math.PI,sides=[-1,1]
function libraryWindow(room,z,i){
  const k=display(room,room.width/2,z,-pi/2),p=room.profile
  const w=2.274,h=p.arched?3.29:p.art?2.611:1.961,y=.83+h*.5
  k.box(white,0,y,.057,w+.182,h+.124,.114)
  autumn(room,...k.point(0,y,.121),w,h,1,-pi/2)
  for(const s of sides)k.box(white,.387*s,y,.13,.057,h,.053)
  k.box(white,0,y+.224,.13,w,.051,.056)
  if(p.arched){
    // A fanlight in a deep crimson pelmet.
    for(let i=0;i<34;i++){
      const a=i/33*2-1,t=.932-.901*Math.sqrt(1-a*a)
      k.box(p.blinds,a*w*.479,y+h*.5-t/2,.207,w/32,t,.128)
    }
    for(let j=0;j<20;j++){
      const t=pi*(j+.5)/20
      k.box(paper,w*.481*Math.cos(t),y+h*.5-1.071+Math.sin(t),.288,.031,.189,.057,0,t)
    }
  }else if(p.code==='fil1'){
    k.box(p.blinds,0,y+h*.362,.171,w,.62,.034)
    k.rod(white,0,y+.387,.181,.036,w+.063,.036,0,pi/2)
  }else{
    for(const s of sides)for(let j=0;j<7;j++){
      k.box(j%2===0&&p.code==='columba'?paper:p.blinds,s*(w*.5-.089*j),y,.223,
        .119,h+.174,.027,s*.607)
    }
  }
  k.box(white,0,.739,.175,w+.139,.077,.349)
  for(let j=-10;j<=10;j++)k.box(0xd0cebf,.093*j,.381,.123,.082,.518,.211)
  if(!i)plant(k,-.76,.779,.237,.766,true)
}

function deck(room){
  const p=room.profile
  const k=display(room,0,-room.depth/2)
  // Catalogues and reserve books along the back wall.
  const extent=room.width*.5-3.1,n=Math.max(1,Math.floor(extent/1.26)),step=extent/n
  for(const s of sides){
    for(let j=0;j<n;j++)
      casework(k,s*(2.412+step*(j+.5)),.073,step-.018,4+j+s*2,p,6,p.art||j===1)
  }
}
function stacks(room){
  const {width:w,depth:d,profile:p}=room
  const wing=p.wing,wide=w>=13,computer=p.computers
  const features=wing||computer
  const k=display(room,-w/2,0,pi/2),mid=d*.5-2.712
  // The left side is a children's room, workshop or a second range of stacks.
  if(p.color2)k.box(p.color2,-mid,1.633,.019,4.637,3.257,.038)
  if(wing)displays(room,-w/2,mid,pi/2)
  const count=wide?5:3
  const length=d-(features?5.51:1.568)
  const n=Math.max(2,Math.min(count,Math.floor(length/1.083)))
  const gap=Math.min(1.397,length/n)
  for(let i=0;i<n;i++)casework(k,d*.5-.614-gap*(i+.5),.104,gap-.021,i+9,p,6,i===0)
  if(computer){
    const zz=wing?-.41:mid
    const px=-w/2+(wing?2.031:.851)
    if(p.code==='columba'){
      // Small projection room and a coloured return wall.
      k.box(0xb9ddd0,-zz,1.542,1.358,3.017,3.084,.092)
      k.block(-zz,1.358,3,.114)
      sign(room,...k.point(-zz,2.079,1.425),1.83,.273,pi/2,p.accent,'Электронный каталог')
    }
    readingDesk(room,px,zz,pi/2,'computer',5)
    if(p.student)readingDesk(room,-w/2+.851,.251,pi/2,'computer',6)
  }
  if(wide){
    // Compact two-sided islands, well away from readers' chairs.
    for(const s of sides){
      const zz=-(d*.5-4.398)
      const x=s*(w*.5-3.287)
      for(const side of sides){
        const q=display(room,x,zz,side===1?0:pi)
        for(const a of sides)casework(q,.659*a,.003,1.312,17+s+2*side+a,p,4,side===1)
      }
    }
  }
}
function headphones(room){
  const k=display(room,-room.width/2+1.314,1.597,pi/2)
  k.box(0x936945,0,.589,0,1.83,1.178,.642)
  k.box(0xe4c082,0,1.19,0,1.912,.053,.693)
  for(const a of sides){
    const u=.512*a
    k.box(black,u,1.247,.088,.236,.065,.201)
    k.box(0x3371ac,u,1.282,.051,.178,.009,.074)
    k.rod(white,u,1.385,-.107,.018,.339,.019)
    for(let i=0;i<12;i++){
      const t=i*pi/11
      k.box(black,u+.109*Math.cos(t),1.426+.124*Math.sin(t),-.079,.019,.045,.031,0,t)
    }
    for(const s of sides)k.ball(black,u+.103*s,1.388,-.076,.067,.135,.108)
  }
  k.block(0,0,1.92,.767)
  sign(room,...k.point(0,2.225,-1.262),1.764,.362,pi/2,room.accent,'Говорящие книги')
}

export function readingRoom(room){
  const {width:w,depth:d,profile:p}=room
  issue(room)
  deck(room)
  stacks(room)
  const n=d>14?4:3
  for(let i=0;i<n;i++)libraryWindow(room,(d-2.094)*((i+.5)/n-.5),i)
  const x=Math.min(w*.5-1.932,3.291)
  const z=Math.min(d*.5-2.123,d*.121)
  if(w>=7.942&&d>=9){
    readingDesk(room,x,z,0,'reading',1,true)
    if(p.student){
      readingDesk(room,x-.23,z-2.466,.012,'reading',2,true)
      readingDesk(room,x-.23,z+2.724,0,'reading',3)
    }
    if(w>14){
      if(p.code==='columba'||p.art){
        readingDesk(room,x,z+3.46,0,'reading',4)
        readingDesk(room,w*.5-2.394,z,.017,'reading',5)
      }else if(p.student){
        for(let i=-1;i<=1;i++)readingDesk(room,w*.5-2.914,z+2.462*i,0,'reading',i+6)
      }
      if(p.code==='columba')rug(room)
    }
  }
  if(p.braille)headphones(room)
  if(w>8.1&&d>8.3)newsstand(room)
  const k=display(room,0,0)
  if(x+1.18<.5*w&&w>=7.941){
    plant(k,w/2-.934,0,-d/2+1.283,1.335)
    k.block(w/2-.934,-d/2+1.283,.518,.519)
  }
}
