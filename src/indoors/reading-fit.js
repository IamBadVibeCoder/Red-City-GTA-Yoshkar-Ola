import {css,text} from './press.js'
import {display} from './retail-fixtures.js'
import {plant} from './food-display.js'

const pi=Math.PI,sides=[-1,1]
const titles=['Лесные сказки','Малая Кокшага','Вечерний свет','Звёзды','Марийский край','Во дворе','Над Волгой','Острова',
  'Наши птицы','Осенний лес','Родники','Сад','Первые шаги','Летопись города','Сказы и легенды','Города России']
const colors=[0xc7762b,0x356349,0xa23135,0xcac1b1,0x253465,0x714043,0x3a8376,0xb49b55,0xd68d55,0x5e4479,
  0x7d4830,0x395888,0xb84d2e,0xeadcbd,0x295664,0x694229,0x4c883f]
export const paper=0xfff3d9,oak=0xb87847,black=0x27232a,white=0xe6e1d3
function fill(c,k,x,y,w,h){c.fillStyle=css(k);c.fillRect(x,y,w,h)}
function tone(i){return colors[i%colors.length]}
function bind(c,w,h,index){
  let x=0
  for(let i=0;x<w;i++){
    const n=index*117+i*83
    const width=12+n%11
    const color=tone(index%3?n:Math.floor(n/3))
    fill(c,color,x,0,width,h)
    fill(c,0x403232,x,0,1,h)
    fill(c,paper,x+2,h-13,width-4,9)
    fill(c,0x695447,x+3,h-10,width-7,1)
    fill(c,0xecc17c,x+2,3,width-4,2)
    c.save()
    c.translate(x+width*.529,h*.45)
    c.rotate(-pi/2)
    text(c,titles[n%titles.length],0,0,h*.675,'bold '+Math.min(11,width-3)+'px Georgia',
      n%colors.length===13?black:paper)
    c.restore()
    x+=width
  }
}
function front(c,w,h,index){
  for(let i=0;i<5;i++){
    const n=i*43+index*17,x=i*w/5,u=w/5
    fill(c,tone(n),x,0,u,h)
    fill(c,0x26373a,x,0,3,h)
    fill(c,paper,x+6,10,u-9,24)
    text(c,titles[n%titles.length],x+u*.53,22,u-14,'bold 10px Georgia',black)
    fill(c,0x589390,x+7,h*.52,u-11,h*.4)
    for(let j=0;j<6;j++){
      const v=x+u*.17+j*u*.124
      c.fillStyle=j%2?'#a1bea3':'#184233'
      c.beginPath()
      c.moveTo(v,h*.817)
      c.lineTo(v+u*.093,h*(.45+.118*((n+j)%3)))
      c.lineTo(v+u*.156,h*.817)
      c.fill()
    }
    fill(c,paper,x+u*.347,h*.938,u*.331,h*.021)
  }
}
export function pile(k,x,y,z,n,qty=3){
  for(let j=0;j<qty;j++){
    const a=.046*Math.sin(n+j*3.3),b=y+.049*j
    k.box(tone(n+j),x,b+.025,z,.204,.048,.253,a)
    k.box(paper,x,b+.024,z,.197,.038,.256,a)
    k.box(0xc3a372,x,b+.051,z,.112,.004,.046,a)
  }
}

// A long shelf is broken into three groups of books with different depths
// and heights. Individual spine labels share a small print atlas.
export function casework(k,x,z,width,seed,p,rows=6,show=false){
  const step=.311
  const height=.163+step*rows
  const edge=p.case,body=p.frame
  k.box(body,x,.089,z+.188,width,.172,.349)
  k.box(body,x,height/2,z+.034,width,height,.052)
  for(const s of sides)k.box(body,x+s*(width*.5-.027),height/2,z+.171,.049,height,.341)
  for(let i=0;i<=rows;i++){
    const y=.163+i*step
    k.box(edge,x,y,z+.181,width-.031,.033,.352)
    if(i===rows)continue
    const id=seed*13+i*19
    if(show&&i%3!==0||p.art&&id%2===0){
      const cover=id%5
      const w=width-.144
      k.box(tone(id),x,y+.143,z+.201,w,.248,.041,0,0,-.091)
      k.label('covers'+cover,366,99,(c,w,h)=>front(c,w,h,cover),x,y+.143,z+.226,w,.249,true,-.091)
      // Displayed volumes are individually pulled forward between the dividers.
      for(let j=0;j<4;j++)k.box(black,x+(j-1.5)*w/5,y+.148,z+.23,.007,.256,.013,0,0,-.091)
    }else{
      const length=(width-.118)/(p.sparse?2:3)
      for(let j=0;j<(p.sparse?2:3);j++){
        const pos=x+j*length-(width-.118-length)*.5
        const n=id*41+j*23,h=.194+.014*(n%6),v=z+.281+.015*(n%4)
        if(p.sparse&&(n%7===0||n%11===1)){pile(k,pos,y+.016,z+.162,n,n%2+1);continue}
        k.box(tone(n),pos,y+h*.5+.021,v-.111,length-.003,h,.22)
        k.box(paper,pos,y+h+.021,v-.12,length-.013,.006,.185)
        const key=n%8
        k.label('bindings'+key,194,88,(c,w,h)=>bind(c,w,h,key),pos,y+h*.5+.019,v+.003,length-.003,h)
      }
    }
  }
  k.block(x,z+.192,width,.386)
}

export function workstation(k,x,z,y,p){
  k.box(black,x,y+.012,z,.269,.023,.174)
  k.box(black,x,y+.148,z,.06,.287,.058)
  k.box(black,x,y+.327,z,.55,.324,.048)
  k.label('catalog',212,133,(c,w,h)=>{
    fill(c,0xe4e7e2,0,0,w,h)
    fill(c,p.accent,0,0,w,31)
    text(c,'Электронный каталог',w*.5,17,w-17,'bold 16px Arial')
    fill(c,white,16,45,w-32,21)
    for(let i=0;i<5;i++)fill(c,0x54636e,19,75+i*9,88+i*11,3)
  },x,y+.328,z+.027,.507,.283,false)
  k.box(0x282929,x+.007,y+.017,z+.237,.399,.034,.141)
  for(let i=0;i<4;i++)k.box(0x707375,x,y+.037,z+.186+i*.031,.37,.006,.016)
  k.ball(black,x+.258,y+.033,z+.227,.071,.061,.123)
}

function chair(k,x,v,s,color){
  for(const j of sides)for(const l of sides){
    k.rod(black,x+.193*j,.225,v+.171*l,.025,.441,.026,0,-j*.074,l*.081)
  }
  k.box(color,x,.433,v,.481,.085,.446)
  for(const j of sides)k.box(black,x+.187*j,.613,v+.187*s,.029,.338,.031,0,0,.069*s)
  k.box(color,x,.803,v+.212*s,.462,.309,.077,0,0,.098*s)
  k.rod(color,x,.939,v+.231*s,.102,.456,.103,0,pi/2)
}

export function readingDesk(room,x,z,yaw,kind,row,occupied=false){
  const p=room.profile,k=display(room,x,z,yaw)
  const computer=kind==='computer'
  const color=p.desk,n=computer?2:p.student?1:2
  const w=n===2?2.176:1.425,d=computer?.776:.943
  const half=w*.5,seatZ=d*.5+.28
  const narrow=p.student||computer
  for(const s of sides){
    if(narrow){
      for(const j of sides)k.box(0x8e8f8e,s*(half-.084),.382,j*(d*.5-.082),.048,.749,.054)
      k.box(color,s*(half-.087),.646,0,.045,.112,d-.111)
    }else k.box(color,s*(half-.088),.362,0,.056,.724,d-.093)
  }
  if(computer||p.student)k.box(color,0,.551,-d/2+.088,w-.101,.333,.032)
  k.box(color,0,.751,0,w,.065,d)
  k.box(0x613b29,0,.743,d*.5,w,.019,.008)
  const chairHue=computer?(p.student?black:0xab3233):p.chair
  for(let i=0;i<n;i++){
    const u=(i-.5*(n-1))*1.033
    if(computer){
      workstation(k,u,-.113,.786,p)
      k.box(black,u+.341,.327,-.121,.163,.496,.423)
    }else{
      if(p.braille){
        k.box(paper,u,.824,-.041,.407,.082,.351)
        for(let l=0;l<9;l++)for(let a=0;a<8;a++)if((a+l*7)%4!==2)
          k.ball(0xc6b89a,u+(a-3.5)*.032,.866,-.063+(l-4)*.024,.008,.006,.009)
      }else{
        k.box(paper,u,.789,-.15,.283,.01,.24)
        for(let l=0;l<8;l++)k.box(0x987875,u,.795,-.179+l*.017,.184,.003,.004)
      }
      k.rod(i?0x236c9e:0x9c202a,u+.208,.799,-.211,.014,.134,.015,0,.148,pi/2)
      if(!occupied||i===0)pile(k,u-.297,.788,.081,23*row+5*i+2,i?2:3)
    }
    for(const s of sides){
      if(narrow&&s<0)continue
      chair(k,u,s*seatZ,s,chairHue)
      if(!occupied||i===0&&n>1)continue
      const [rx,,rz]=k.point(u,0,s*(seatZ-.034))
      const waiting=room.waiting??=[]
      const variants=p.student?[5,24]:p.braille?[26,29]:p.code==='columba'?[11,4]:[0,25]
      if(waiting.length<2)waiting.push({variant:variants[waiting.length],x:rx,z:rz,
        yaw:s===1?-yaw:pi-yaw,seated:.471,reader:true,speed:0,phase:row+2*s,readerSide:s})
    }
  }
  if(narrow)k.block(0,.27,w+.035,1.43)
  else k.block(0,0,w+.035,seatZ*2+.57)
}

export function issue(room){
  const {profile:p,zCounter:z,width:w}=room
  const k=display(room,0,z)
  const len=Math.min(4.151,w*.438),half=len/2
  k.box(0x453832,0,.092,0,len-.12,.171,.651)
  k.box(p.counter,0,.55,0,len,.823,.732)
  for(const s of sides){
    k.rod(p.counter,s*half,.564,0,.719,.84,.708)
    k.rod(p.trim,s*half,.985,0,.84,.067,.841)
  }
  k.box(p.trim,0,.985,0,len,.067,.838)
  for(const y of [.224,.477,.742,.901])k.box(black,0,y,.371,len,.011,.014)
  k.box(paper,.201,1.024,-.311,.331,.013,.234)
  k.block(0,0,len+.808,.864)
  const staff=display(room,-.689,z,pi)
  workstation(staff,0,-.052,1.022,p)
  pile(k,.822,1.025,.103,3,3)
  pile(k,1.098,1.025,.077,5,4)
  if(half>1.49)plant(k,-half+.124,1.021,-.021,.705,true)
  const rear=display(room,0,-room.depth/2)
  rear.box(p.accent,0,2.351,.072,4.244,.794,.137)
  rear.label('library',486,101,(c,W,H)=>{
    fill(c,p.accent,0,0,W,H)
    text(c,p.title,W/2,36,W-15,'bold 31px Georgia')
    text(c,p.mode==='archive'?'ЧИТАЛЬНЫЙ ЗАЛ':'ВОЗВРАТ     •     ВЫДАЧА',W/2,78,W-32,'bold 18px Arial','#ffe7ad')
  },0,2.351,.146,4.126,.767,false)
  for(const s of sides){
    const u=s*(half-.22)
    rear.box(p.frame,u,1.137,.237,.911,1.967,.403)
    for(let i=0;i<7;i++)for(let j=-1;j<2;j++){
      const y=.371+i*.249,a=u+j*.291
      rear.box(p.case,a,y,.461,.273,.226,.041)
      rear.box(black,a,y-.041,.488,.128,.029,.016)
      rear.box(paper,a,y+.059,.488,.112,.051,.011)
    }
    rear.block(u,.237,.956,.481)
  }
}
