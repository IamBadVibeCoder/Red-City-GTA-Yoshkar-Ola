import {fitting} from './fashion-mirror.js'
import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {text} from './press.js'
import {sign} from './finish.js'
import {steel,ivory,brass,black,plant} from './food-display.js'
import {glass,seat,cosmetics,cabinet,loungeSeat,hanging,sideFlowers} from './salon-objects.js'

const wall=Math.PI/2,red=0xb6222b

// Loose folds over a seated customer's shoulders and knees. The seam
// opens around the back of the chair, below the stylist's working hand.
function cape(room,f,v){
  const mesh=surface(room,'Пеньюар для стрижки')
  const trim=room.profile.station?red:0x958369
  const ink=room.profile.industrial?0x231f20:0x222836
  let prev
  for(const [y,u,offset,r,angle,color] of [
    [1.299,.109,-.067,.109,3.141,trim],[1.271,.131,-.065,.123,3.141,trim],
    [1.216,.291,-.042,.189,3.141,ink],[1.15,.338,-.047,.209,2.978,ink],
    [1.031,.368,-.058,.226,2.657,ink],[.837,.391,-.102,.267,2.033,ink],
    [.735,.412,-.132,.311,1.773,ink],[.655,.417,-.173,.413,1.694,ink],
    [.539,.425,-.201,.469,1.615,ink],[.369,.438,-.233,.491,1.607,ink],
    [.354,.441,-.236,.497,1.604,trim]
  ]){
    const row=[]
    for(let i=0;i<=36;i++){
      const a=angle*(i/18-1)
      const folds=Math.sin(i*2.881+.211*y)*Math.min(.016,.054*(1.304-y))
      row.push(mesh.point(color,...f.point((u+folds)*Math.sin(a),y+folds,v+offset-(r+folds)*Math.cos(a))))
      if(i&&prev)mesh.quad(prev[i-1],prev[i],row[i],row[i-1])
    }
    prev=row
  }
  mesh.finish()
}

function trolley(f,s){
  const u=s*.865,v=1.335
  for(const a of [-1,1])for(const b of [-1,1]){
    f.rod(black,u+a*.173,.052,v+b*.176,.093,.041,.093,0,0,wall)
    f.box(steel,u+a*.173,.491,v+b*.176,.021,.807,.021)
  }
  for(let j=0;j<4;j++){
    const y=.257+j*.18
    f.box(black,u,y,v,.428,.12,.421)
    f.box(steel,u,y+.028,v+.213,.171,.018,.02)
  }
  f.box(black,u,.876,v,.459,.048,.431)
  cosmetics(f,u,.901,v-.033,3,7,true)
  f.box(brass,u+.094,.917,v+.127,.183,.026,.067,0,.043)
}

export function workstation(room,z,i,{client=false,full=true}={}){
  const {width:w,profile:p}=room
  const f=display(room,-w/2,z,wall)
  const {industrial,classic,station,work,accent}=p
  const edge=industrial?black:classic?brass:station?0xf9f4ed:accent
  if(classic){
    f.box(work,0,1.431,.085,2.369,2.826,.111)
    for(const s of [-1,1])for(let i=0;i<5;i++)
      f.box(accent,s*(.743+.098*i),1.565,.163,.043,2.375,.034)
  }else if(industrial){
    for(const s of [-1,1]){
      f.box(black,s*1.058,1.589,.095,.044,3.151,.053)
      f.lamp(0xffe6bc,s*1.072,2.041,.124,.015,.971,.017)
    }
  }
  glass(f,0,1.77,.218,1.195,1.429,edge,classic)
  f.box(work,0,.944,.309,2.072,.088,.552)
  if(station||!industrial){
    f.box(work,0,.454,.286,1.97,.886,.399)
    for(const s of [-1,1]){
      f.box(edge,s*.791,1.689,.25,.375,1.573,.356)
      for(let j=0;j<4;j++){
        const y=1.03+j*.362
        f.box(work,s*.804,y+.145,.427,.317,.302,.049)
        f.box(edge,s*.791,y,.474,.374,.043,.19)
        if((s+j+i)%3!==0)cosmetics(f,s*.806,y+.023,.492,2,i+j+2,false,true)
      }
      for(let j=0;j<3;j++){
        f.box(edge,s*.735,.219+.251*j,.487,.449,.231,.031)
        f.box(steel,s*.735,.267+.251*j,.509,.191,.026,.033)
      }
    }
  }else{
    for(const s of [-1,1])for(let j=0;j<3;j++){
      f.box(black,s*.832,.913+.411*j,.292,.438,.046,.314)
      if(j)cosmetics(f,s*.84,.936+.411*j,.343,3,i+3*j,true)
    }
  }
  cosmetics(f,.366,.99,.459,3,6+i,industrial)
  f.rod(black,-.445,1.056,.474,.109,.154,.109)
  for(let j=0;j<6;j++)
    f.box(j%3?steel:brass,-.474+.012*j,1.147,.47,.011,.217+.032*(j%3),.015,0,.158-.063*j)
  f.block(0,.274,2.109,.585)
  seat(f,0,1.309,p.station||p.code==='be'?black:p.seat,full&&!client)
  if(station){
    f.box(red,0,2.722,.135,2.563,.108,.198)
    sign(room,-w/2+.254,2.558,z+1,.219,.246,wall,red,String(i))
  }
  if(full)trolley(f,i&1?-1:1)
  if(!client)return
  // Leave the stylist an arc beside the rear edge of the chair.
  const [x]=f.point(0,0,1.309)
  const u=x+.684
  cape(room,f,1.309)
  room.waiting=[{x,z,yaw:-wall,speed:0,seated:.531,variant:4,styleVisitor:true,phase:.541}]
  room.hosts=[{x:u,z,yaw:-wall,speed:0,lo:-u,hi:-u,side:-1,go:1,wait:4,variant:industrial?0:1,job:'barber',clerkName:'Мастер'}]
}

function basin(f,p){
  f.box(p.work,0,.397,.305,1.563,.776,.53)
  f.box(0x505054,0,.812,.321,1.692,.109,.658)
  f.flare(ivory,0,.946,.568,.613,.246,.552,0,Math.PI)
  f.rod(0x9ca5a5,0,1.069,.569,.529,.014,.457)
  f.rod(0x748288,0,1.082,.577,.109,.014,.084)
  f.box(black,0,1.068,.829,.267,.065,.114)
  f.rod(steel,0,1.035,.312,.034,.391,.034)
  f.rod(steel,0,1.224,.396,.036,.204,.036,0,0,wall)
  f.rod(steel,0,1.196,.489,.048,.092,.048)
  cosmetics(f,.537,.87,.372,3,4,p.industrial)
  f.block(0,.421,1.702,.881)
  f.box(p.seat,0,.476,1.293,.625,.166,.543)
  f.box(p.seat,0,.705,.966,.54,.633,.124,0,0,-.441)
  f.box(black,0,.223,1.305,.499,.449,.514)
  for(const s of [-1,1]){
    f.box(steel,s*.322,.557,1.217,.041,.314,.048)
    f.box(black,s*.322,.724,1.232,.101,.075,.531)
  }
  f.block(0,1.169,.762,.871)
}

function pole(room,x,z){
  const k=room.kit
  k.rod(black,x,2.117,z,.192,.832,.192)
  for(const s of [-1,1]){
    k.ball(black,x,2.118+.418*s,z,.235,.223,.235)
    k.rod(steel,x,2.118+.356*s,z,.206,.041,.206)
    k.box(black,x+.201,2.118+.392*s,z,.322,.041,.033)
  }
  // Facets are painted as a continuous spiral instead of stacked rings.
  const n=14,a=2*Math.PI/n
  for(let j=0;j<n;j++){
    const q=j*a,r=Math.sin(q)*.101,t=Math.cos(q)*.101
    for(let i=0;i<9;i++){
      const color=[ivory,0x2d56af,ivory,red][(i+Math.floor(j*4/n))%4]
      k.box(color,x+r,1.815+i*.075,z+t,.049,.079,.011,q,-.398)
    }
  }
}
function divider(room){
  const {x,z}=room.mirror,p=room.profile
  const f=display(room,x,z,-wall)
  // The pane is held by a rail and two posts, with a matching display
  // panel on the reverse side rather than a bare black rectangle.
  const cap=room.height-.041
  f.box(p.work,0,2.573,-.141,2.209,.258,.167)
  const title='ПОДБОР ОБРАЗА'
  sign(room,x+.052,2.564,z,1.976,.219,-wall,p.accent,title)
  for(const s of [-1,1]){
    f.box(p.accent,s*1.044,(cap+2.691)*.5,-.118,.062,cap-2.691,.062)
    f.lamp(0xffe6be,s*1.093,1.831,-.218,.026,1.346,.02)
  }
  const back=display(room,x+.219,z,wall)
  back.box(p.work,0,1.229,.029,2.101,2.298,.062)
  for(const a of [-1,0,1]){
    const q=.646*a
    back.box(black,q,1.672,.083,.614,.816,.027)
    back.label('barber-portrait'+a,139,184,(c,W,H)=>{
      c.fillStyle=['#a08f79','#beae94','#817977'][a+1]
      c.fillRect(0,0,W,H)
      c.fillStyle='#eee4d0'
      c.beginPath();c.arc(W*.49,H*.432,57,0,Math.PI*2);c.fill()
      c.fillStyle='#2a2827'
      c.beginPath()
      c.moveTo(5,184);c.lineTo(32,150);c.lineTo(51,142);c.lineTo(48,117)
      c.lineTo(37,95);c.bezierCurveTo(13,11,97,5,104,61);c.lineTo(111,93)
      c.lineTo(117,104);c.lineTo(108,105);c.lineTo(101,123);c.lineTo(79,127)
      c.lineTo(79,143);c.lineTo(114,158);c.lineTo(128,184);c.fill()
      if(a>0){
        c.beginPath();c.arc(49,54,24,0,Math.PI*2);c.fill()
        c.beginPath();c.arc(83,48,31,0,Math.PI*2);c.fill()
      }
      if(a<0){
        c.beginPath();c.moveTo(76,99);c.lineTo(107,112);c.lineTo(95,142);c.lineTo(72,119);c.fill()
      }
      if(a===1){
        c.beginPath();c.arc(29,91,21,0,Math.PI*2);c.fill()
      }
      c.fillStyle='#e2d5b5'
      c.fillRect(28,172,W-56,2)
    },q,1.672,.101,.578,.769)
  }
  back.box(p.accent,0,.703,.087,1.976,.732,.062)
  back.block(0,.067,2.104,.126)
  for(let i=0;i<15;i++)back.box(p.work,(i-7)*.127,.707,.123,.082,.708,.012)
}
function terminal(room,x,z){
  const f=display(room,x,z,-wall)
  f.box(black,0,.055,0,.779,.106,.535)
  f.box(ivory,0,.789,0,.611,1.493,.425)
  f.box(red,0,.275,.216,.531,.199,.025)
  f.box(black,0,1.272,.226,.516,.613,.042)
  f.label('salon-ticket',156,190,(c,w,h)=>{
    c.fillStyle='#fffbef';c.fillRect(0,0,w,h)
    text(c,'ЭЛЕКТРОННАЯ',w/2,23,w*.84,'bold 17px Arial',black)
    text(c,'ОЧЕРЕДЬ',w/2,48,w*.91,'bold 20px Arial',black)
    text(c,'№ 04',w/2,101,w*.81,'bold 35px Arial',red)
    c.fillStyle='#be2c37';c.fillRect(17,136,w-34,33)
    text(c,'ТАЛОН',w/2,153,w*.74,'bold 16px Arial')
  },0,1.272,.25,.464,.546,false)
  f.box(black,0,.831,.235,.244,.056,.076)
  f.box(ivory,0,.801,.307,.136,.013,.133,0,0,.408)
  f.block(0,.017,.799,.601)
}
export function barberShop(room){
  const {width:w,depth:d,profile:p}=room
  const far=-d*.5
  const z=p.station?.067:.318
  const spacing=Math.min(2.686,(d-2.243)/3)
  workstation(room,z,2,{client:true})
  if(p.compact){
    fitting(room)
    divider(room)
    loungeSeat(room,w/2-.493,d/2-1.153,1,false)
    return
  }
  workstation(room,z-spacing,1)
  if(d>9.2)workstation(room,z+spacing,3)
  fitting(room)
  divider(room)
  const edge=w*.5
  const sink=display(room,edge,far+1.238,-wall)
  if(w>8.34||p.code==='baron53')basin(sink,p)
  else cabinet(sink,p,0)
  if(p.station)terminal(room,edge-.334,.347)
  else cabinet(display(room,edge,.161,-wall),p,0,0,4)
  // Beside the door, where the waiting customer can see a free seat.
  loungeSeat(room,edge-.493,d*.5-2.058)
  if(p.industrial){
    pole(room,edge-.383,d*.5-.622)
    for(const i of [-1,0,1]){
      room.kit.box(black,-edge+.188,3.076,z+i*spacing,.375,.148,.968)
      hanging(room,-edge+.369,3.056,z+i*spacing)
    }
    plant(room.kit,edge-1.534,.021,d*.5-.669,1.463)
    room.block(edge-1.534,d*.5-.669,.429,.435)
  }else sideFlowers(room,edge-.674,d*.5-.614)
}
