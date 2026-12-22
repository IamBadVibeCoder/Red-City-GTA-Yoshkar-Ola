import {sign} from './finish.js'
import {autumn} from './graphics.js'
import {desk,display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {curtain} from './inn-fabric.js'
import {arch} from './food-service.js'
import {bottle,espresso} from './food-display.js'
import {diningTable,bistro} from './inn-table.js'
import {painting,pendant,pot,both,ink,ivory,gold,oak,walnut,lit} from './inn-fit.js'

const pi=Math.PI

function shelves(room,x,z){
  const k=display(room,x,z),p=room.profile
  const fine=p.code==='revizor-cafe'||p.code==='club'
  const color=fine?walnut:ink
  const shelves=p.code==='lemon'?2:3
  const width=1.617
  k.box(color,0,1.327,.146,width,2.647,.242)
  k.box(0x392822,0,1.611,.281,width-.143,1.751,.038)
  for(const s of both)k.box(color,s*(width/2-.053),1.661,.358,.102,1.937,.461)
  for(let i=0;i<shelves;i++){
    const y=1.066+i*.46
    k.box(fine?oak:gold,0,y,.399,width-.107,.053,.384)
    k.lamp(lit,0,y-.031,.552,width-.213,.017,.041)
    for(let j=0;j<7;j++){
      const u=(j-3)*.199
      if(p.code==='trattoria'&&i<2){
        k.rod(j%2?0xe8a446:0xf9cd73,u,y+.139,.439,.163,.223,.171)
        k.rod(ivory,u,y+.137,.439,.166,.081,.172)
      }else if(p.code==='lemon'&&i===0){
        k.ball(j%3?0xffcc48:0xd9a127,u,y+.122,.437,.149,.143,.163)
        k.ball(0x668332,u+.057,y+.182,.426,.037,.106,.063,0,.59)
      }else bottle(k,u,y+.027,.399,i+j+(x>0?4:0))
    }
  }
  k.block(0,.302,width,.603)
}

function pizza(k,x,y,z){
  k.rod(walnut,x,y+.021,z,.409,.048,.409)
  k.rod(0xe5a556,x,y+.056,z,.361,.035,.361)
  k.rod(0xf4cb74,x,y+.079,z,.322,.016,.322)
  for(let i=0;i<8;i++){
    const a=pi*.25*i
    k.rod(0xb93822,x+Math.sin(a)*.11,y+.095,z+Math.cos(a)*.115,.063,.021,.063)
    k.ball(0x4e772d,x+Math.sin(a)*.068,y+.101,z+Math.cos(a)*.069,.028,.021,.071,a+.4)
  }
}

function bar(room){
  const {profile:p,width:w,depth:d,height:h,zCounter:z}=room
  const club=p.code==='club',lemon=p.code==='lemon',tr=p.code==='trattoria'
  const width=w>10?4.168:club?3.346:2.856
  const color=club?walnut:lemon?0xd4a365:tr?0xac7a51:ink
  const a=display(room,0,z)
  desk(room,color,club?ink:tr?0xf3e7d4:oak,width)
  for(const s of both){
    shelves(room,s*Math.min(w/2-1.026,3.319),-d/2)
    pendant(a,s*(width/2+(club||lemon?.366:-.49)),h,-.106,club?'brass':lemon?'cane':'crystal',.942)
  }
  const span=Math.min(width+.143,w-4.1)
  room.kit.box(color,0,2.386,-d/2+.116,span,.856,.21)
  sign(room,0,2.386,-d/2+.227,span-.075,.754,0,club?0x30303a:p.accent,room.scene.name)
  const n=Math.floor(width/.117)
  for(let i=0;i<n;i++)a.box(i%2?color:color+0x100b03,((i+.5)/n-.5)*(width-.077),.452,.39,.093,.554,.044)
  a.lamp(0xffc475,0,.149,.409,width-.05,.033,.039)
  if(lemon||tr)espresso(a,width/2-.447,1.013,-.106,p.accent)
  else{
    a.box(walnut,width*.315,1.035,-.071,.596,.039,.41)
    for(let i=0;i<3;i++)bottle(a,width*.315+(i-1)*.142,1.061,-.133,i+4)
    for(let i=0;i<4;i++)a.rod(0xc3b091,width*.315+(i-1.5)*.11,1.109,.061,.084,.093,.084)
  }
  if(tr)pizza(a,-1.546,1.013,.026)
  else if(lemon){
    a.flare(0xf3cf88,-1.064,1.101,.027,.384,.172,.39,0,pi)
    for(let i=0;i<7;i++){
      const r=.094*(i/6)
      a.ball(0xeec73a,-1.064+Math.cos(i*2.9)*r,1.232-r,.027+Math.sin(i*2.9)*r,.113,.11,.118)
    }
  }else{
    a.rod(gold,-1.191,1.141,.053,.173,.276,.173)
    for(let i=0;i<9;i++){
      const u=Math.sin(i*2.399),v=Math.cos(i*2.399),height=.416+.048*(i%3)
      a.rod(0x44633c,-1.191+u*.061,1.36,.053+v*.061,.018,height,.018,0,-u*.376,v*.376)
      a.ball(i%4?ivory:0xb94642,-1.191+u*.146,1.35+height*.48,.053+.146*v,.157,.088,.131)
    }
  }
}

function wall(room,s){
  const {profile:p,width:w,depth:d,height:h}=room
  const k=display(room,s*w/2,0,-s*pi/2)
  const upper=h-.373
  if(p.code==='club'){
    for(let i=-4;i<=4;i++){
      const x=i*1.23
      k.box(walnut,x,h/2,.045,1.213,h-.12,.084)
      k.box(0x372520,x,1.68,.112,1.137,2.819,.068)
      k.rod(gold,x,1.68,.149,.03,2.79,.029)
      if(i%3===0)painting(k,x,1.848,.898,1.191,3+i+3,.227)
    }
  }else if(p.code==='revizor-cafe'){
    for(let i=-3;i<=3;i++){
      const u=i*2.245
      k.box(walnut,u,1.753,.071,2.231,3.389,.127)
      k.box(0xa78870,u,1.486,.151,1.963,2.552,.044)
      // Glazed arch with a gilded border.
      k.rod(0x869493,u,2.158,.205,1.586,.044,1.593,0,0,pi/2)
      k.box(0x869493,u,1.413,.209,1.556,1.541,.039)
      arch(k,u,2.137,.278,.802,gold,.099)
      for(const j of both)k.box(gold,u+.801*j,1.349,.279,.072,1.612,.071)
      k.box(0xd4b68f,u,.494,.259,1.879,.172,.118)
      k.box(0x9ca7a1,u+.21,1.696,.232,.17,1.436,.012,0,-.293)
    }
  }else if(p.code==='lemon'){
    for(let i=-2;i<3;i++){
      const x=i*2.238
      const isWindow=s===1
      k.box(isWindow?ink:0xd4b3a5,x,1.641,.037,2.233,3.183,.074)
      if(isWindow){
        autumn(room,...k.point(x,1.668,.091),2.16,2.944,i&1?-1:1,-pi/2)
        k.box(ink,x,2.66,.123,2.179,.053,.04)
        curtain(room.fabric,k,ivory,x-.899,1.67,.624,2.938,true,.069)
      }else{
        for(let j=0;j<14;j++)k.box(0xbb8d7a,x,1.09+j*.076,.091,2.235,.066,.042)
        if(i%2===0)painting(k,x,1.684,.89,.953,3+i,.206)
      }
    }
  }else if(p.code==='trattoria'){
    for(let i=-2;i<=2;i++){
      const x=i*2.578
      k.box(0x958579,x,1.941,.058,2.573,3.864,.123)
      k.box(0xe6d6c3,x,1.916,.129,2.349,3.64,.079)
      k.box(0x59716c,x,.366,.215,2.376,.665,.134)
      k.box(0x2d4644,x,1.511,.192,1.875,1.576,.063)
      k.box(0x9aaca7,x,1.512,.236,1.702,1.444,.059)
      k.box(0xc7c8b3,x-.223,1.487,.27,.112,1.301,.014,0,-.537)
      k.lamp(lit,x,.759,.236,2.212,.025,.048)
    }
  }else{
    const panel=(c,W,H)=>{
      c.fillStyle='#a98255';c.fillRect(0,0,W,H)
      c.lineWidth=2.3
      for(let j=0;j<13;j++){
        c.save();c.translate((j*193)%W,(j*83)%H);c.rotate(j*1.72)
        c.fillStyle=j%3?'#1f493c':'#4c5c3c'
        c.beginPath();c.ellipse(0,0,24,66,0,0,pi*2);c.fill()
        c.strokeStyle='#c2a266';c.beginPath();c.moveTo(0,73);c.lineTo(0,-64);c.stroke()
        for(let i=0;i<8;i++)for(const r of both){
          c.beginPath();c.moveTo(0,i*12-33);c.lineTo((i<2?11:21)*r,i*12-48);c.stroke()
        }
        c.restore()
      }
    }
    for(let i=-3;i<=3;i++){
      k.box(ink,i*2.024,1.832,.047,2.022,3.522,.109)
      k.label('palms',237,272,panel,i*2.024,1.93,.106,1.901,2.847)
      k.lamp(0xd9a873,i*2.024,.449,.141,1.892,.024,.021)
    }
  }
  k.box(ink,0,upper,.134,d-.132,.192,.28)
}

export function lounge(room){
  const {profile:p,kit:k,width:w,depth:d,height:h}=room
  room.fabric=surface(room,'Скатерти, стулья и драпировки')
  room.waiting=[]
  bar(room)
  const x=w*.5,club=p.code==='club',lemon=p.code==='lemon',rev=p.code==='revizor-cafe'
  const count=club||lemon?2:3
  const rear=-d/2+4.998,front=d/2-2.861
  for(const s of both){
    wall(room,s)
    for(let i=0;i<count;i++){
      const z=rear+(front-rear)*i/(count-1)
      diningTable(room,s*(x-(lemon?1.392:club?1.618:rev?2.048:2.977)),z,i,s)
      if(x>6||rev){
        if(!rev||i!==1)pot(room,s*(x-.861),z-.211,x<6)
        if(p.code==='trattoria')pendant(k,s*(x-2.962),h,z,'cane',1.096)
      }
    }
    if(x>6){
      for(const j of [.25,.75])bistro(room,s*1.831,rear+(front-rear)*j,j)
      const z=rear+(front-rear)*.5
      pendant(k,s*1.831,h,z-1.568,'brass',.894)
      pendant(k,s*1.831,h,z+1.568,'brass',.894)
    }
    if(lemon)pot(room,s*(x-.947),(rear+front)/2,true)
    if(x>6||lemon)pot(room,s*(x-(lemon?.882:1.403)),rear-1.969)
    const drape=display(room,0,d*.5-.338,pi)
    if(!club)curtain(room.fabric,drape,rev?0x6e3327:lemon?ivory:p.code==='trattoria'?0xeac88b:0x524033,
      s*(w*.5-.837),h*.452,1.329,h*.866,lemon||rev)
  }
  if(club){
    const y=h-.127
    for(let i=-5;i<=5;i++)k.box(walnut,i*.857,y,0,.102,.164,d)
    for(const s of both)pot(room,s*(x-.934),.751,true)
  }
  if(rev){
    const tile=(c,W,H)=>{
      c.fillStyle='#c9ac85'
      c.fillRect(0,0,W,H)
      c.save();c.translate(W/2,H/2)
      for(let j=0;j<4;j++){
        c.fillStyle='#e2d0b1'
        c.beginPath();c.ellipse(0,29,17,28,0,0,2*pi);c.fill()
        c.strokeStyle='#876343';c.lineWidth=7
        c.beginPath();c.arc(-27,-27,28,0,2*pi);c.stroke()
        c.fillStyle='#654533'
        c.beginPath();c.arc(-53,-53,13,0,pi*2);c.fill()
        c.rotate(pi/2)
      }
      c.restore()
    }
    const a=display(room,0,0),nx=13,nz=22
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      a.label('old-floor',106,106,tile,w*((i+.5)/nx-.5),.004,d*((j+.5)/nz-.5),w/nx-.008,d/nz-.008,true,-pi/2)
    }
    const n=10
    for(let i=0;i<n;i++){
      const z=(i+.5)*d/n-d/2
      k.box(0xb89262,0,h-.101,z,w,.189,.078)
      for(let j=-2;j<=2;j++){
        k.box(0xe3caa3,j*1.913,h-.075,z-.862,1.82,.122,1.676)
        k.box(0xf0dcba,j*1.913,h-.116,z-.862,1.636,.083,1.408)
      }
    }
  }
  room.fabric.finish()
}
