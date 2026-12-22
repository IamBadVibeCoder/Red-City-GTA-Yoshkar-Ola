import {display} from './retail-fixtures.js'
import {seat,plaque} from './hardware-desk.js'

const pi=Math.PI,sides=[-1,1]
const black=0x23252a,metal=0x797f85,white=0xf9f6ec,oak=0xd1a87a
const colors=[0x963c37,0x2a5590,0x368254,0xe8c354,0x7d425c]

function speaker(f,u){
  f.box(black,u,1.541,0,.351,.642,.344)
  f.rod(black,u,.638,0,.033,1.263,.033)
  f.rod(metal,u,.388,0,.054,.047,.054)
  for(const s of [-1,0,1])f.rod(black,u+.096*s,.201,s===0?-.132:.068,.027,.441,.027,0,.48*s,s===0?.521:-.243)
  for(let i=0;i<2;i++){
    const y=1.42+.261*i,r=i?.134:.268
    f.rod(0x44464b,u,y,.183,r,.024,r,0,0,pi/2)
    f.rod(black,u,y,.203,r*.61,.042,r*.61,0,0,pi/2)
  }
  f.block(u,0,.578,.562)
}

export function conference(room){
  const {width:w,depth:d,height:h,zCounter:z}=room
  const back=display(room,0,-d/2+.781)
  speaker(back,-3.015);speaker(back,3.187)
  back.box(white,1.469,h-.357,-.587,1.188,.388,.303)
  back.box(metal,1.468,h-.444,-.429,1.004,.095,.028)
  for(let j=0;j<3;j++)back.box(white,1.477,h-.425-j*.031,-.411,.98,.013,.018)
  const easel=display(room,2.978,z+.472,-.632)
  easel.box(metal,0,1.371,0,.912,1.279,.055)
  easel.box(white,0,1.375,.036,.869,1.237,.027)
  easel.box(metal,0,1.967,.062,.885,.061,.041)
  for(let j=0;j<5;j++){
    easel.box(0x306394,-.198+.036*j,1.761-.125*j,.055,.31+.071*j,.019,.005,0,.054-.021*j)
    easel.box(colors[j],.241,1.765-.125*j,.051,.041,.046,.006)
  }
  for(const s of sides){
    easel.rod(white,s*.37,.56,0,.029,1.03,.029)
    easel.box(metal,s*.37,.092,0,.047,.036,.682)
    for(const a of sides)easel.rod(black,s*.37,.049,.297*a,.074,.032,.074,0,pi/2)
  }
  easel.block(0,.01,1.034,.747)
  const f=display(room,-1.558,z+2.059)
  f.box(black,0,.891,0,.612,.059,.468)
  f.box(white,0,.986,0,.459,.164,.312)
  f.rod(black,-.123,.982,-.165,.129,.046,.129,0,0,pi/2)
  f.rod(0xd2ecff,-.123,.982,-.191,.094,.012,.094,0,0,pi/2,false)
  f.block(0,0,.639,.492)
  for(const side of sides){
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const x=side*(1.331+j*.737),zz=-d/2+5.33+i*1.286
      seat(room,x,zz,pi,black,black)
      if(i===(side<0?0:1)&&j===1){
        ;(room.waiting??=[]).push({x,z:zz,yaw:0,speed:0,phase:1.9+side,variant:side<0?8:27,seated:.477,classmate:'seminar'})
        room.block(x,zz-.353,.476,.547)
      }
    }
    const root=display(room,side*(w*.5-.605),d*.5-1.228)
    for(let i=0;i<3;i++){
      const u=i*.142*-side
      root.box(white,u,h*.5,0,.075,h-.11,1.002)
      for(const s of sides)root.box(metal,u,h*.5,.481*s,.094,h-.116,.039)
    }
    root.block(-.142*side,0,.383,1.065)
  }
}

function scene(c,W,H,theme){
  const paint=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const dot=(color,x,y,w,h,ang=0)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,ang,0,2*pi);c.fill()
  }
  const warm=theme%2===0
  paint(warm?'#dedcb7':'#a2c2d4',0,0,W,H)
  if(theme>2){
    paint('#745345',0,126,W,69)
    dot('#533d38',113,159,79,12)
    dot('#a08a6d',126,107,37,48)
    paint('#735749',106,49,41,38)
    dot('#97764b',126,49,21,5)
    dot('#38281f',126,49,17,3)
    dot('#e1c686',106,101,6,26,.22)
    for(let i=0;i<4;i++){
      const x=51+i*35,y=144+i%2*13
      dot(i%2?'#b32c20':'#dfa035',x,y,21,18)
      dot('#5b7135',x+5,y-21,13,5,-.4)
      dot('#fff8d5',x-11,y-6,4,7,.6)
    }
    return
  }
  dot(warm?'#dca74e':'#f3e4be',61+theme*58,61,24,24)
  for(let i=0;i<18;i++){
    const x=14*i,y=83+13*Math.sin(i+theme)
    paint(i%2?'#b78063':'#966249',x,y,13,33)
    paint('#455868',x-1,y-4,15,5)
    for(let j=0;j<4;j++)paint(j===1?'#eed39f':'#e6b089',x+3+j%2*6,y+4+10*(j>>1),3,6)
    if(i===8){
      paint('#6e787f',x+3,y-32,9,38)
      paint('#3c464c',x+6,y-51,3,29)
    }
  }
  paint('#729196',0,102,W,81)
  for(let i=0;i<71;i++)paint(i%3?'#aab4ae':'#ccaa77',121+111*Math.cos(413*i),111+(i*17%63),15,1)
  paint('#3b424d',0,167,W,14)
  for(let i=0;i<48;i++){
    const x=33+51*Math.cos(i*13.623)
    dot(['#bc6729','#d58d2d','#743f29','#ab5225','#e7ad45'][i%5],x,57+57*Math.sin(i*2),6+(i%7),12,i)
  }
}
function picture(f,u,y,v,w,number){
  const h=w*.75
  f.box(0x886141,u,y,v,w+.092,h+.095,.06)
  f.box(white,u,y,v+.034,w+.047,h+.047,.016)
  f.label('campus-art-'+number,240,180,(c,W,H)=>scene(c,W,H,number),u,y,v+.044,w,h)
}

function easel(f,seed){
  f.box(oak,0,1.006,0,.069,1.903,.056)
  for(const s of sides)f.box(oak,.182*s,.611,0,.044,1.234,.061,0,.19*s)
  f.box(oak,0,.487,-.209,.057,1.063,.054,0,0,.426)
  f.box(oak,0,.783,.038,.961,.056,.164)
  picture(f,0,1.177,.061,.877,seed)
  f.block(0,-.153,1.042,.618)
}

function paints(f){
  f.box(white,0,.791,-.122,.421,.042,.192)
  for(let i=0;i<5;i++){
    const x=(i-2)*.076
    f.rod(colors[i],x,.853,-.116,.061,.09,.061)
    f.rod(white,x,.904,-.116,.072,.022,.072)
    f.box(white,x,.854,-.084,.033,.036,.005)
  }
  f.rod(0x788c94,0,.874,.168,.113,.2,.113)
  for(let i=0;i<4;i++){
    const dx=.038*(i-1.5)
    f.rod(oak,dx*.578,1.022,.167,.011,.244,.011,0,-dx*3.1)
    f.rod(metal,dx,1.154,.167,.014,.035,.014,0,-dx*3.1)
    f.ball(colors[i],dx*1.16,1.201,.164,.02,.067,.017,0,-dx*3.1)
  }
}

export function galleryClass(room){
  const {width:w,depth:d}=room
  const wing=room.profile.mode==='exhibition'
  const f=display(room,w/2-.066,-.213,-pi/2)
  for(let i=0;i<5;i++)picture(f,(i-2)*1.466,1.821,.031,1.169,i)
  for(const s of sides){
    const u=s*(w/2-1.237)
    easel(display(room,u,-d/2+3.516,-s*.631),s<0?1:3)
    if(!wing){
      for(let j=0;j<Math.floor((d-5.06)/1.811);j++)paints(display(room,s*2.445,-d/2+5.23+1.771*j))
    }
  }
  if(wing){
    const f=display(room,w/2-1.862,d/2-1.414,pi)
    plaque(f,0,1.79,0,1.811,.324,'ОСЕННИЕ КРАСКИ',0x773535)
    for(let j=0;j<2;j++)f.box(oak,.747*(2*j-1),.978,0,.07,1.937,.077)
    f.block(0,0,1.913,.247)
  }
}
