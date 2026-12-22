import {ruemClass70} from './ruem-class70.js'
import {arts70} from './arts70.js'
import {mainHall,courseWing} from './university49.js'
import {display} from './retail-fixtures.js'
import {plaque,files,seat,monitor,cabinet} from './hardware-desk.js'
import {plant} from './food-display.js'
import {autumn} from './graphics.js'
import {lecture} from './campus-slides.js'
import {conference,galleryClass} from './campus-event.js'
import {upright} from './music-room.js'
import {roadClass} from './open-day-drive.js'
import {fair,language} from './open-day-family.js'
import {text} from './press.js'

const pi=Math.PI,sides=[-1,1]
const black=0x262b35,white=0xf8f8f3,steel=0x48515a,silver=0xbbbdbb,oak=0xd19c63
const sticky=[0xf1a337,0xf5df79,0xc0e186,0x68bbec,0xf67b83]
const pens=[0x963c37,0x2a5590,0x368254]
function marker(f,x,y,z,color){
  f.box(white,x,y,z,.139,.016,.018)
  f.box(color,x+.067,y,z,.047,.018,.02)
}

function department(room){
  const {width:w,depth:d,profile:p,height:h,kit:k}=room
  const side=display(room,-w/2,0,pi/2)
  const count=Math.floor(d/2.721),l=(d-1.11)/count
  for(let i=0;i<count;i++){
    const u=(i-(count-1)*.5)*l,c=p.frame
    const width=l-.475,y=1.819,height=Math.min(h-1.157,2.218)
    side.box(c,u,y,.059,width,height,.118)
    autumn(room,...side.point(u,y,.122),width-.133,height-.126,i%2?1:-1,pi/2)
    side.box(c,u,y+.376,.145,width,.047,.039)
    side.box(c,u,y,.146,.06,height,.045)
    side.box(oak,u,y-height*.5,.204,width+.114,.047,.408)
    side.box(white,u,.381,.114,width-.372,.443,.161)
    for(let j=0;j<15;j++)side.box(0xdcdedc,u+(j-7)*.09,.376,.204,.044,.414,.016)
    if(i===1){
      for(const s of sides){
        const x=u+s*(width*.5-.228)
        side.rod(0x9b6951,x,.806,.238,.166,.151,.166)
        for(let b=0;b<6;b++){
          const a=b*pi/3
          side.ball(b%2?0x47754f:0x779456,x+.064*Math.sin(a),.943+.081*Math.sin(b*4),.238+.061*Math.cos(a),.096,.228,.084,0,.51*Math.sin(a),.42*Math.cos(a))
        }
      }
    }
    if(['seminar','art','music'].includes(p.mode)){
      side.box(silver,u,y+height*.5+.054,.213,width+.293,.059,.079)
      const blinds=p.mode==='seminar'
      for(const s of blinds?[0]:sides){
        const n=blinds?23:5
        for(let j=0;j<n;j++){
          const f=j-(n-1)*.5
          side.box(blinds?0xe9d8b8:p.mode==='music'&&p.code!=='music75'?0x743c2f:0x375983,u+s*(width*.5-.071)+f*.089,y+.071,.222,.103,height+.034,.023,.37)
        }
      }
    }
    side.block(u,.189,width+.117,.421)
  }
  if(p.mode==='family'||p.mode==='club')return
  const corner=display(room,0,-d/2)
  const x=w/2-1.117
  for(const s of sides){
    const l=display(room,s*x,-d/2+.033)
    cabinet(l,1.243,p.desk)
    if(s<0)files(l,-.279,.917,.22)
    else{
      l.box(0xd6d8d1,.213,1.061,.222,.489,.289,.302)
      l.box(black,.213,1.021,.39,.404,.119,.039)
      l.box(white,.213,1.003,.49,.266,.009,.221)
      l.box(white,.213,1.278,.113,.282,.271,.011,0,0,-.343)
    }
  }
  if(p.mode==='demo'){
    for(let j=0;j<14;j++){
      const u=x-.21*Math.cos(j*.996)
      corner.ball(j%3?0x2b83bd:0xc2e1f4,u,1.416+j*.118,.221+.119*Math.sin(j*1.09),.361,.359,.367)
    }
    corner.box(0x2a956f,.325,1.721,.024,w-2.512,3.43,.045)
  }
  const xRight=(w/2-.514)*(p.mode==='music'||p.code==='jack78'?-1:1)
  plant(k,xRight,.015,d/2-.928,.937)
  room.block(xRight,d/2-.928,.57,.621)
}

function notes(f,u,y,v,kind){
  const spring=kind==='lecture'||kind==='lab',boards=kind==='demo'
  f.box(steel,u,y,v,2.87,1.255,.057)
  f.box(spring||boards?white:0x36554a,u,y,v+.043,2.817,1.2,.044)
  f.box(silver,u,y-.625,v+.078,2.91,.042,.126)
  pens.forEach((c,j)=>marker(f,u-.505+j*.334,y-.59,v+.104,c))
  f.label('markerboard-'+kind,464,187,(c,W,H)=>{
    c.fillStyle=spring||boards?'#eceee9':'#36554a';c.fillRect(0,0,W,H)
    const line=(u,v,s,col,font='italic 25px serif')=>text(c,s,u,v,W*.75,font,col,'left')
    const ink=spring||boards?'#273d51':'#e5e9d8'
    if(spring){
      line(21,27,'ИДЕЯ         ПРОБА         ПРОЕКТ',ink,'bold 23px Arial')
      c.fillStyle='#70828a';c.fillRect(10,47,444,2)
      c.fillRect(125,12,2,169);c.fillRect(258,12,2,169)
    }else if(boards){
      line(19,33,'Сколько рёбер у графа?',ink)
      line(24,92,'4 × 2 = 8',ink)
      line(69,142,'8 / 2 = 4',ink)
      c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(304,42,92,91)
      for(const x of [304,396])for(const y of [42,133]){
        c.fillStyle='#bc3528';c.beginPath();c.arc(x,y,7,0,pi*2);c.fill()
      }
    }else if(kind==='music'){
      line(24,36,'Пульс и ритм',ink,'italic 32px serif')
      line(41,88,'Раз    —    и    —    два    —    и',ink)
      line(41,135,'Три    —    и    —    четыре    —    и',ink)
    }else{
      line(25,36,'Моя улица осенью',ink,'italic 32px serif')
      line(41,88,'1. Как она называлась?',ink)
      line(41,135,'2. Кто тут жил?',ink)
      c.strokeStyle='#e7e5d6';c.lineWidth=2
      c.beginPath();c.moveTo(31,59);c.quadraticCurveTo(170,53,278,61);c.stroke()
    }
  },u,y,v+.069,2.795,1.186,true)
  if(spring)for(let i=0;i<18;i++){
    const x=u-1.108+i%6*.398+Math.sin(i)*.041,z=v+.084,h=y+.166-Math.floor(i/6)*.228
    f.box(sticky[i%5],x,h,z,.209,.179,.008,0,.052*Math.cos(i))
    f.box(steel,x,h+.031,z+.006,.12,.011,.003)
    f.box(steel,x-.013,h-.004,z+.006,.09,.007,.003)
  }
}

function notebook(f,x,y,z){
  f.box(0x326884,x,y+.012,z,.351,.019,.244)
  f.box(0xfffdf3,x-.016,y+.024,z,.311,.012,.231)
  f.box(0xa0a5a1,x-.024,y+.032,z,.005,.006,.234)
  for(let j=0;j<4;j++)f.box(0x929eac,x+.054,y+.031,z-.074+.024*j,.109,.002,.005)
  f.box(0xd97f3d,x+.196,y+.016,z+.014,.013,.012,.171,-.156)
}

function laptop(f,x,y,z,seed){
  f.box(silver,x,y+.014,z,.419,.024,.283)
  f.box(black,x,y+.027,z-.019,.402,.008,.163)
  for(let j=0;j<5;j++)f.box(0x505664,x,y+.031,z-.082+j*.031,.394,.004,.021)
  f.box(0x929590,x,y+.026,z+.106,.135,.004,.061)
  f.box(0x4c535b,x,y+.151,z-.162,.426,.268,.019,0,0,-.229)
  f.box(0xd9dfe0,x,y+.148,z-.175,.064,.043,.012,0,0,-.229)
  f.label('laptop-'+(seed%3),126,74,(c,W,H)=>{
    c.fillStyle='#293144';c.fillRect(0,0,W,H)
    c.fillStyle='#4e6880';c.fillRect(0,0,W,7)
    for(let i=0;i<8;i++){
      c.fillStyle=i%3?'#8fdfc5':'#e7bb78'
      c.fillRect(10+i%3*7,11+7*i,17+(i*19+seed)%63,4)
    }
  },x,y+.152,z-.15,.398,.238,false,-.229)
}

function workbench(room,x,z,row,side,occupied,width){
  const p=room.profile,lab=p.mode==='lab'||p.mode==='demo',f=display(room,x,z)
  f.box(p.desk,0,.751,0,width,.043,.769)
  f.box(silver,0,.709,0,width-.11,.044,.685)
  f.box(p.ruem70?0x69402d:p.smart?steel:oak,0,.541,-.307,width-.187,.209,.051)
  for(const s of sides){
    const u=s*(width*.5-.107)
    for(const a of sides){
      f.box(steel,u,.366,a*.302,.048,.722,.047)
      f.box(black,u,.031,a*.302,.054,.047,.057)
    }
    f.box(steel,u,.203,0,.039,.037,.611)
  }
  f.block(0,.026,width+.011,.82)
  const variants=[17,4,0,1,16,19,24,27]
  for(const s of sides){
    const u=s*width*.248,seed=row*3+13+s+side
    const person=s===occupied
    const device=lab||p.mode==='lecture'&&(person||seed%3===0)
    if(device)laptop(f,u,.774,.163,seed)
    else if(person||seed%2===1)notebook(f,u,.774,.102)
    seat(room,x+u,z+.694,pi,p.seatColors?.[(2*row+(side>0?1:0)+(s<0?2:0))%4]??p.chair??(p.smart?black:row%2?0x826149:p.accent),steel)
    if(person){
      const worker={x:x+u,z:z+.694,yaw:0,phase:row+side*.714,speed:0,seated:.477,
        variant:variants[(room.seed+row+(side<0?1:4))%variants.length],classmate:device?'type':'write'}
      ;(room.waiting??=[]).push(worker)
      f.block(u,.421,.53,.593)
    }
  }
  if(row%2){
    f.rod(white,0,.843,-.051,.095,.135,.095)
    f.rod(black,0,.915,-.051,.108,.022,.107)
    f.rod(p.accent,0,.853,-.051,.099,.063,.099)
  }
}

function welcome(room){
  const {profile:p,zCounter:z}=room
  const f=display(room,0,z)
  f.box(p.desk,0,.986,0,2.34,.067,.864)
  f.box(p.mode==='seminar'?0x885735:p.accent,0,.549,.316,2.258,.796,.045)
  for(const s of sides){
    f.box(p.desk,s*1.107,.5,0,.051,.966,.743)
    f.box(black,s*1.107,.031,0,.059,.062,.741)
  }
  f.block(0,0,2.341,.872)
  const labels={seminar:'ВСТРЕЧА ПРЕДПРИНИМАТЕЛЕЙ',drive:'УЧЕБНЫЙ КЛАСС',family:'ДЕНЬ ОТКРЫТЫХ ДВЕРЕЙ',club:'ТВОРЧЕСКАЯ ВСТРЕЧА',language:'РАЗГОВОРНЫЙ КЛУБ'}
  plaque(f,0,.571,.343,2.004,.492,room.scene.name,p.accent,labels[p.mode]||'ОТКРЫТАЯ ЛЕКЦИЯ')
  monitor(f,.801,1.025,.007)
  notebook(f,.274,1.023,-.219)
  for(let j=0;j<5;j++)f.box(j===4?p.accent:white,-.826,1.037+.018*j,.064,.369,.017,.217,.022*j)
}

export function campusRoom(room){
  if(room.profile.atrium)return mainHall(room)
  const {width:w,depth:d,zCounter:z,profile:p}=room
  const driving=p.mode==='drive'
  if(driving&&(w<8.5||d<9.44)){
    welcome(room)
    roadClass(room,true)
    return
  }
  department(room)
  welcome(room)
  if(p.code==='music75')return arts70(room,workbench)
  if(p.mode==='family'||p.mode==='club'){
    room.hosts=[{x:-1.71,z:z+1.656,yaw:-pi-.192,variant:p.mode==='club'?16:17,job:'presenter',speed:0}]
    for(const s of sides)workbench(room,s*2.519,1.462,0,s,-s,1.768)
    fair(room)
    return
  }
  const front=-d/2
  const art=p.mode==='art'||p.mode==='exhibition',business=p.mode==='seminar'
  const music=p.mode==='music'
  lecture(room,-1.153,front+.124,business?'rhythm':art?'lookout':music?'sound':'routes')
  const wall=display(room,0,front)
  if(p.code==='spring-a'||p.code==='spring-b'){
    const u=w/2-.569
    wall.box(white,u,1.738,.033,.084,.331,.056)
    wall.box(0xc23222,u,1.682,.063,.012,.164,.009)
    for(let i=0;i<13;i++)wall.box(black,u+.021,1.612+.021*i,.063,.014,.003,.003)
  }
  room.hosts=[{x:business?1.379:driving?1.641:1.946,z:z+1.746,yaw:-pi+.298,variant:p.smart?9:24,job:'presenter',speed:0}]
  if(business){
    plaque(wall,1.677,1.936,.097,1.889,.653,'СЕМИНАР',p.accent,'ЙОШКАР-ОЛА')
    conference(room)
    return
  }
  if(!driving&&p.mode!=='language')notes(wall,2.009,1.91,.146,p.mode)
  const rowCount=Math.max(2,Math.min(4,Math.floor((d-5.06)/1.811)))
  const width=Math.min(2.404,w*.5-2.101)
  for(let i=0;i<rowCount;i++){
    const zz=front+5.23+1.771*i
    for(const side of sides){
      const x=side*(1.243+width*.5)
      const occupied=(i===0&&side<0||i===1&&side===1)?-side:0
      workbench(room,x,zz,i,side,occupied,width)
    }
  }
  if(driving){roadClass(room,false);return}
  if(p.mode==='language'){language(room);return}
  if(art){galleryClass(room);return}
  if(music){upright(room);return}
  if(p.wing)return courseWing(room)
  const right=display(room,w/2,1.641,-pi/2)
  if(p.ruem70)ruemClass70(room,right)
  else notes(right,0,1.645,.155,p.mode)
  for(const side of sides){
    const f=display(room,w/2,-d*.185+side*.603,-pi/2)
    cabinet(f,1.12,p.desk)
    for(const u of [-.237,.236])files(f,u,.917,.211)
  }
}
