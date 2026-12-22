// Original patterns painted into the room's existing print atlas. The same
// tile is reused on every chair, beam bay and table that carries the motif.
import {display} from './retail-fixtures.js'
const pi=Math.PI
const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
function oval(g,c,x,y,a,b,angle=0){
  g.beginPath()
  g.ellipse(x,y,a,b,angle,0,2*pi)
  g.fillStyle=c
  g.fill()
}
function diamond(g,c,x,y,size){
  g.save()
  g.translate(x,y)
  g.rotate(pi/4)
  fill(g,c,-size/2,-size/2,size,size)
  g.restore()
}
const random=i=>.5+.5*Math.sin(i*107.117+Math.cos(i*.172)*91.37)

export function brick(f,u,y,v,w,h,pub=false){
  f.label('brick·'+pub,440,340,(g,W,H)=>{
    fill(g,pub?'#c19878':'#caa38e',0,0,W,H)
    const tones=pub?['#703d2c','#84462f','#8a4c30','#704332','#8f5135']:
      ['#b26242','#994836','#ac5742','#98412b','#b8553d']
    for(let i=0;i<20;i++)for(let j=-1;j<8;j++){
      const left=(j+(i%2)*.5)*55,top=i*17
      fill(g,tones[Math.floor(random(i*8+j)*5)],left+.6,top+.8,53.8,15.4)
      fill(g,'#240f0e44',left+1,top+.8,53,1.9)
      for(let n=0;n<12;n++)
        fill(g,n%2?'#da9a552b':'#1f0e0a29',left+random(i*n+54*j)*50,top+random(j*n-i*17)*13,3,1.2)
    }
  },u,y,v,w,h)
}

export function pebbles(f,u,y,v,w,h){
  f.label('blueWave',736,92,(g,W,H)=>{
    fill(g,'#1c1c19',0,0,W,H)
    for(let i=0;i<14;i++)for(let j=0;j<93;j++){
      const x=(j+(i%2)*.5)*8,Y=i*7
      const t=Y-44-13*Math.sin(.033*x)-7*Math.sin(.054*x)
      const n=random(i*94+j)
      const c=Math.abs(t)<10?n>.5?'#92feff':'#46d8fe':
        Math.abs(t)<16?n>.5?'#2a9ef2':'#007edb':
          Math.abs(t)<21?'#244fa3':n>.7?'#8f8276':n>.4?'#665b53':'#564d43'
      oval(g,c,x,Y,4.2,3.8,n*2)
      oval(g,'#ffffff3a',x+1,Y-1,2.4,.7,-.26)
    }
    for(let i=0;i<W;i+=11)fill(g,'#0e11158a',i,0,1.1,H)
    for(let i=0;i<H;i+=11)fill(g,'#0e11158a',0,i,W,1.1)
  },u,y,v,w,h,false)
}

// The mall is behind glass, not a second playable exterior. Avoid fake
// business names and retain the mesh mullions in front of the shopfronts.
export function arcade(f,u,w){
  f.label('mallGlass',366,230,(g,W,H)=>{
    fill(g,'#dad8cd',0,0,W,H)
    for(let x=0;x<W;x+=31){
      fill(g,'#30363a',x,0,1,33)
      fill(g,'#ffffdf',x+5,7,18,3)
    }
    for(let y=3;y<33;y+=8)fill(g,'#353432',0,y,W,1)
    for(let i=0;i<3;i++){
      const x=i*122
      fill(g,['#585048','#bb723d','#48696a'][i],x,46,118,22)
      fill(g,'#fff6b8',x+18,56,62,4)
      fill(g,'#625f5a',x,68,118,83)
      for(let j=0;j<14;j++){
        fill(g,'#fcf9e3',x+8*j,72,5,4)
        fill(g,['#edbd8a','#c4724b','#a1b3b0','#706c61'][j%4],x+8*j,94+5*(j%3),8,42)
      }
      fill(g,'#e1f4ef59',x,68,118,83)
      for(let j=0;j<4;j++)fill(g,'#5e5e52',x+39*j,68,2,83)
      fill(g,'#86837a',x,151,118,6)
    }
    for(let t=0;t<3;t++)fill(g,'#fafbf054',0,169+27*t,W,5)
    for(let x=0;x<W;x+=5)fill(g,'#22242175',x,0,.8,H)
    for(let y=0;y<H;y+=5)fill(g,'#22242175',0,y,W,.8)
  },u,1.67,.074,w,2.81,false)
}

export function kilim(f,u,y,v,w,h,top=false){
  f.label('wovenRunner',120,304,(g,W,H)=>{
    fill(g,'#822b24',0,0,W,H)
    for(let x=0;x<2;x++){
      const a=6+x*108
      fill(g,'#342c30',a-5,0,10,H)
      for(let i=0;i<23;i++)diamond(g,'#e5c597',a,i*14,6)
      fill(g,'#ffdea4',14+90*x,0,2,H)
    }
    for(let i=0;i<6;i++){
      const b=i*59
      for(const [size,col] of [[47,'#d7a47e'],[41,'#282e33'],[34,'#c99464'],[30,'#993e33'],[16,'#f1ddaf'],[9,'#43241f']])
        diamond(g,col,60,b,size)
      for(const a of [26,94]){
        diamond(g,'#d6a858',a,b+29.5,12)
        diamond(g,'#552822',a,b+29.5,6)
      }
    }
    for(let i=0;i<H;i+=3)fill(g,'#421e2432',0,i,W,1)
  },u,y,v,w,h,true,top?-pi/2:0)
}

export function seatPrint(r,house,x,y,z,s){
  const f=display(r,x,z,s===1?0:pi)
  f.label('seat·'+house,120,128,(g,W,H)=>{
    fill(g,'#e8dfc7',0,0,W,H)
    if(house==='terrace'){
      for(let i=0;i<8;i++)for(let j=0;j<6;j++){
        g.save()
        g.translate(24*j,i*21)
        g.rotate(j%2?-pi/5:pi/5)
        fill(g,i%2?'#74902c':'#a2b258',-17,-5,34,10)
        g.restore()
      }
    }else if(house==='chester'){
      for(let i=0;i<45;i++){
        const a=random(i*2)*W,b=random(i*2+1)*H
        oval(g,i%2?'#81865d':'#4a6353',a-5,b+5,3,10,.64*i)
        for(let l=0;l<5;l++)oval(g,['#bc6456','#764252','#cd914b'][i%3],
          a+4*Math.sin(l*1.257),b+4*Math.cos(l*1.257),4,2,l*1.257)
      }
    }else{
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        diamond(g,'#23242a',i*40,j*42,26)
        diamond(g,'#ece8df',i*40,j*42,15)
        diamond(g,'#23242a',i*40,j*42,7)
      }
    }
  },0,y,.048,.449,.405,true,.136)
}

export function expression(f,u,i){
  f.box(0x302529,u,1.963,.097,1.038,1.08,.044)
  f.label('abstract·'+i,174,180,(g,W,H)=>{
    const paints=['#224f5e','#f59c2b','#df432e','#708a32','#d78bac','#f5e3a8','#259da9']
    fill(g,paints[i],0,0,W,H)
    for(let j=0;j<42;j++){
      const x=random(j*3+i)*W,y=random(j*5-i)*H
      oval(g,paints[(j+i*3)%7],x,y,4+random(2*j-i)*32,7+random(j)*38,j*2.39)
    }
    for(let j=0;j<160;j++)oval(g,j%2?'#fff5b9aa':'#10292e88',random(j+i)*W,random(4*j+i)*H,1.6,random(j)*6,2.39*j)
  },u,1.963,.122,.976,1.019,false)
}

export function match(f,u,y,v){
  f.box(0x12171e,u,y,v,1.58,.924,.073)
  f.label('football',240,132,(g,W,H)=>{
    for(let i=0;i<12;i++)fill(g,i%2?'#5c9542':'#57913e',20*i,0,20,H)
    g.lineWidth=1.5
    g.strokeStyle='#c2dfb6'
    g.strokeRect(4,4,W-8,H-8)
    g.strokeRect(4,33,26,66)
    g.strokeRect(W-30,33,26,66)
    g.beginPath()
    g.arc(120,66,21,0,pi*2);g.stroke()
    fill(g,'#c2dfb6',120,4,1.5,H-8)
    for(let j=0;j<22;j++){
      const x=8+(j%2?108:0)+random(j+1)*96,b=12+random(j*1.73)*104
      oval(g,'#24272577',x+2,b+6,3,1.5)
      fill(g,j%2?'#e6402d':'#ffffff',x-1.6,b,3.4,4)
      fill(g,'#231e16',x-1,b-2,2,2)
    }
    fill(g,'#0d213d',6,7,44,12)
    g.fillStyle='#fffded'
    g.font='bold 11px sans-serif'
    g.fillText('1  –  0',14,17)
  },u,y,v+.041,1.51,.85,false)
}
