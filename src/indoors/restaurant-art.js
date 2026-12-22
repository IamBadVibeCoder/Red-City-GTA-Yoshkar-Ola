import {text,css} from './press.js'
import {localMenu} from './refreshment.js'
import {display} from './retail-fixtures.js'
const dark='#34211e',paper='#f7eacb',gold='#e5b34d',red='#af3921'
const fill=(g,c,x,y,w,h)=>{g.fillStyle=css(c);g.fillRect(x,y,w,h)}
function oval(g,c,x,y,a,b=a,rot=0){
  g.fillStyle=c
  g.beginPath()
  g.ellipse(x,y,a,b,rot,0,Math.PI*2)
  g.fill()
}
function polygon(g,c,...p){
  g.beginPath()
  for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.closePath()
  g.fillStyle=c
  g.fill()
}

export function marker(f,name,background,x,y,z,w,h,fg=paper){
  f.label('type·'+name+background,416,Math.max(64,Math.min(176,416*h/w|0)),(g,W,H)=>{
    fill(g,background,0,0,W,H)
    fill(g,fg,7,6,W-14,2)
    text(g,name,W*.5,H*.525,W*.916,'700 '+Math.round(H*.56)+'px Georgia',fg)
    fill(g,fg,7,H-8,W-14,2)
  },x,y,z,w,h,false)
}

// The backlit board and the order UI quote the same fictional prices.
export function board(r,f,x,y,z,w,h,vertical=false){
  const menu=localMenu({room:r,tenant:r.tenant})
  const accent=r.profile.accent
  f.label('order'+r.tenant.name+vertical,vertical?252:416,vertical?338:234,(g,W,H)=>{
    fill(g,'#1b2525',0,0,W,H)
    fill(g,accent,0,0,W,H*.235)
    text(g,vertical?'Выберите блюдо':r.tenant.name,W*.5,H*.12,W*.931,'800 29px Arial',paper)
    for(let i=0;i<menu.length;i++){
      const m=menu[i],Y=H*(.335+i*.176)
      if(i%2)fill(g,'#253231',0,Y-H*.085,W,H*.17)
      const n=vertical?21:24
      text(g,m.title,12,Y,W*.66,'600 '+n+'px Arial',paper,'left')
      text(g,m.price+' ₽',W-12,Y,W*.23,'bold '+n+'px Arial',gold,'right')
    }
  },x,y,z,w,h,false)
}

function still(g,mode,n){
  fill(g,['#efbe71','#de8b53','#9f543e','#4e726c'][n%4],0,0,360,240)
  oval(g,'#805539',187,157,127,68)
  oval(g,paper,183,146,127,67)
  if(mode==='fast'||mode==='chick'){
    oval(g,'#b05829',183,144,91,36)
    oval(g,'#da842d',183,133,91,32)
    oval(g,'#5e3118',183,114,93,33)
    polygon(g,'#f3b126',95,100,169,74,271,102,181,137)
    for(let i=0;i<9;i++)oval(g,'#668b44',107+18*i,99+Math.sin(i*1.65)*5,29,14)
    oval(g,red,169,92,76,21)
    oval(g,'#d9813b',182,74,94,41)
    oval(g,'#eda44c',183,68,88,36)
    for(let i=0;i<27;i++)oval(g,paper,179+Math.sin(9*i)*67,64+Math.cos(i*1.351)*22,6,2,i*.78)
  }else if(mode==='sub'){
    g.translate(180,120);g.rotate(-.295)
    for(const [c,v] of [['#a5572b',25],['#cb5434',9],['#77a536',-6],['#e1a245',-26]]){
      fill(g,c,-109,v-18,218,36);oval(g,c,-109,v,23,18);oval(g,c,109,v,23,18)
    }
    for(let i=0;i<5;i++)oval(g,paper,-68+i*36,-30,4,13,.83)
  }else if(mode==='pizza'||mode==='fusion'&&n===0){
    oval(g,'#c16431',183,126,126,69)
    oval(g,'#d78d39',183,118,126,66)
    oval(g,'#f6cb74',183,118,112,59)
    for(let i=0;i<16;i++)oval(g,i%3?red:'#9c6a45',183+Math.sin(i*2.39)*(96-i*4),112+Math.cos(i*2.39)*(49-i*2),18,10)
  }else if(mode==='sushi'||mode==='fusion'){
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const x=117+i*61+j*12,y=88+j*52
      fill(g,'#222a21',x-28,y,56,41)
      oval(g,'#222a21',x,y+41,28,12)
      oval(g,'#222a21',x,y,28,16)
      oval(g,'white',x,y,26,13)
      oval(g,i===1?'#83a54f':'#eb7749',x,y,17,8)
    }
  }else if(mode==='stand'||mode==='deep'){
    oval(g,'white',238,104,50,43);oval(g,'#ce8347',238,104,38,28)
    oval(g,paper,170,123,83,56)
    fill(g,paper,87,75,166,45)
    oval(g,'white',170,75,83,52)
    oval(g,'#aa602f',170,75,74,45)
    for(let i=0;i<6;i++)for(const s of [-1,1])oval(g,paper,170+s*(21-i*3),56+7*i,20-1.6*i,4.2,s*.32)
  }else{
    oval(g,'#f2dfb6',179,122,109,57)
    for(let i=0;i<29;i++)oval(g,[red,'#51753f',gold,'#914321',paper][i%5],
      180+87*Math.sin(i*3.682),112+42*Math.cos(i*2.61),17,10,i*.389)
  }
}

function sheep(g,i,x,y,s=1){
  g.save()
  g.translate(x,y)
  g.scale(s*(i%2?1:-1),s)
  const c=i%4?paper:'#25211e'
  for(const a of [-1,1])fill(g,c,a*54,12,10,57)
  for(let t=0;t<14;t++)oval(g,c,68*Math.sin(t*.449),38*Math.cos(t*.449),25)
  oval(g,c,0,0,71,48)
  oval(g,i%4?dark:paper,-74,-22,27,41,-.321)
  for(const d of [-1,1]){
    oval(g,c,-74+10*d,-25,4)
    oval(g,'#b89b72',-79+26*d,-51,9,19,.741*d)
  }
  g.restore()
}

// Original wall illustrations. The buildings and the hills are drawn at
// print time into the venue atlas; no street photographs or web textures.
function scene(g,motif,n){
  if(motif==='plum'){
    fill(g,'#262322',0,0,360,240)
    if(n){g.translate(360,0);g.scale(-1,1)}
    for(let i=0;i<3;i++){
      g.beginPath();g.moveTo(-2,12+i*25)
      g.bezierCurveTo(102,88,281,51+i*19,224+i*82,243)
      g.lineTo(174+i*68,243);g.bezierCurveTo(294,77,31,-13+i*19,-2,99+i*23)
      g.closePath()
      g.fillStyle=paper;g.fill()
    }
    oval(g,'#b4312b',18,257,153);oval(g,paper,18,257,139)
    g.lineWidth=1.5;g.strokeStyle='#c9a878'
    for(let i=0;i<19;i++){g.beginPath();g.moveTo(18,255);g.lineTo(18+139*Math.sin(i*.091),255-139*Math.cos(i*.091));g.stroke()}
    for(const [u,v,size] of [[54,126,17],[83,166,10],[263,38,19],[323,68,31],[164,17,14]]){
      for(let j=0;j<5;j++){
        const x=u+size*Math.sin(j*1.257),y=v+size*Math.cos(j*1.257)
        oval(g,paper,x,y,size*.776);oval(g,red,x,y,size*.667)
      }
      oval(g,gold,u,v,size*.506)
    }
  }else if(motif==='flock'){
    fill(g,'#683a24',0,0,360,240)
    for(let i=0;i<24;i++)fill(g,i%3?'#7b462b':'#8c5734',i*15,0,14,240)
    for(let i=0;i<3;i++)sheep(g,i+n+1,60+i*119,154-(i%2)*77,.59)
  }else if(motif==='bamboo'){
    fill(g,'#eed0a6',0,0,360,240)
    oval(g,'#b75832',232,75,53)
    for(let i=0;i<10;i++){
      const x=34+i*29,d=i%3*34-31,c=i%3?'#4c6437':'#859350'
      for(let j=0;j<5;j++){
        const a=x+d*(j-1)/5,y=239-j*51
        polygon(g,c,a,y,a+6,y,a+6+d/5,y-50,a+d/5,y-50)
        oval(g,c,a+16,y-32,29,4,-.79)
        oval(g,c,a-21,y-20,28,5,.36)
      }
    }
  }else if(motif==='pilot'){
    fill(g,'#214658',0,0,360,240)
    oval(g,gold,183,111,85)
    for(let i=0;i<9;i++)oval(g,i%2?dark:'#313e43',174+55*Math.cos(i*.713),111+54*Math.sin(i*.713),43,19,i*.713)
    for(let i=0;i<9;i++)oval(g,i%2?red:'#ea7638',174+49*Math.cos(i*.713),111+46*Math.sin(i*.713),18,11,i*.713)
  }else if(motif==='plate'){
    fill(g,dark,0,0,360,240);oval(g,paper,180,120,112)
    oval(g,'#365775',180,120,95);oval(g,'#bd976b',180,120,86)
    for(let i=0;i<24;i++)oval(g,'#365775',180+103*Math.cos(i*.262),120+103*Math.sin(i*.262),5.72)
    sheep(g,n+1,180,120,.72)
  }else{
    const city=motif==='city',shade=n%2?'#8b4a2d':'#2e5b5e'
    fill(g,city?'#ecb79a':'#d6dbcd',0,0,360,240)
    oval(g,paper,245-n*47,72,48)
    if(city){
      for(let i=0;i<16;i++){
        const y=43+56*Math.sin(91*i)**2
        fill(g,'#606363',i*25,y,29,191)
        for(let l=0;l<4;l++)fill(g,paper,i*25+6,y+9+l*23,8,11)
      }
    }else{
      polygon(g,'#6d897c',0,27,96,129,183,12,262,83,308,22,360,89,360,240,0,240)
      polygon(g,paper,133,81,183,12,226,57,191,42,183,57,169,53)
    }
    polygon(g,shade,0,88,77,136,188,153,287,125,360,95,360,240,0,240)
    for(let i=0;i<9;i++){
      const x=26+i*38,y=118+Math.sin(i*.441)*44
      fill(g,'#d69962',x,y,37,44)
      polygon(g,'#a53626',x-5,y+5,x+15,y-21,x+41,y+5)
      fill(g,dark,x+9,y+8,7,20);fill(g,dark,x+21,y+8,7,20)
    }
    fill(g,'#87512b',80,56,37,112)
    polygon(g,paper,117,56,139,70,139,162,117,168)
    polygon(g,dark,76,66,103,23,143,72)
    for(let i=0;i<3;i++)fill(g,dark,93,78+25*i,9,12)
    polygon(g,'#342f28',0,104,71,145,112,190,360,213,360,240,0,240)
    for(let i=0;i<50;i++)oval(g,i%4?shade:'#ad622b',7*i,234-47*Math.cos(i*.094)**2,19,6,-.17)
  }
}
export function runner(r){
  const f=display(r,0,.346)
  const len=r.depth-4.194,houses=r.profile
  const n=Math.max(2,Math.ceil(len/1.53))
  const red=houses.house==='silk'?'#21524b':houses.house==='chateau'?'#895f30':'#952922'
  for(let i=0;i<n;i++){
    f.label('woven path',192,192,(g,W,H)=>{
      fill(g,red,0,0,W,H)
      for(const s of [-1,1]){
        fill(g,paper,95+94*s,0,3,H)
        fill(g,gold,95+72*s,0,2,H)
        for(let l=0;l<=5;l++){
          const x=95+82*s,y=l*38+8
          polygon(g,paper,x-6,y,x,y-9,x+6,y,x,y+9)
        }
      }
      for(let j=0;j<2;j++){
        const x=95,y=49+j*96
        polygon(g,'#422c24',x-39,y,x,y-46,x+39,y,x,y+46)
        polygon(g,gold,x-29,y,x,y-37,x+29,y,x,y+37)
        polygon(g,red,x-21,y,x,y-29,x+21,y,x,y+29)
        for(const s of [-1,1])for(const a of [-1,1])oval(g,gold,x+46*s,y+21*a,4,11,s*a*.452)
      }
    },0,.007,len*((i+.5)/n-.5),1.652,len/n+.002,true,-Math.PI/2)
  }
}
export function picture(f,motif,x,y,v,w,h,index=0,border=0x613a1e){
  f.box(border,x,y,v,w+.12,h+.12,.071)
  f.label('art·'+motif+index,360,240,g=>{
    if(motif.slice(0,5)==='dish-')still(g,motif.slice(5),index)
    else scene(g,motif,index)
  },x,y,v+.037,w,h)
}

export function courtRibbon(r,x,y,z,radius,h){
  const count=40
  const gap=r.height-y-h*.5
  const width=2*Math.tan(Math.PI/count)*radius
  for(let i=0;i<count;i++){
    const a=2*Math.PI*i/count
    const f=display(r,x+Math.sin(a)*radius,z+Math.cos(a)*radius,a)
    f.box(0xbd164e,0,y,0,width+.014,h,.107)
    f.box(0x9d133b,0,y,.057,width*.815,h*.589,.007)
    for(const s of [-1,1]){
      f.lamp(0xff97ac,0,y+s*h*.432,.056,width,.018,.018)
    }
    if(i%5===0)f.box(0x8c7977,0,r.height-gap*.5,0,.029,gap,.024)
  }
}
