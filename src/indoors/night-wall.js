import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {arch} from './food-service.js'
import {painting,both,lit,ivory,ink,oak,gold,walnut} from './inn-fit.js'
import {text,css} from './press.js'

const pi=Math.PI
const flags=[0x963c37,0x337560,0x4561a3,0xe3b845,0x68364a]
const masonry=[0x735145,0xa45b42,0x955445,0xa05e3e,0x8e5140,0x875645]
export function pillar(room,x,z){
  const k=display(room,x,z),height=room.height
  const p=room.profile,stone=p.code==='stone'
  const color=stone?0x29212a:p.code==='patrick'?0xdccec5:walnut
  if(stone){
    k.rod(color,0,height*.5,0,.481,height,.481)
    for(let i=0;i<32;i++){
      const a=i*.383
      k.box(gold,.239*Math.sin(a),.291+.115*i,.239*Math.cos(a),.15,.048,.025,a,.894)
    }
    for(const s of both)k.lamp(0xffc65b,0,2.489,.239*s,.172,.51,.077)
  }else{
    k.box(color,0,height*.5,0,.391,height,.391)
    for(let i=0;i<23;i++){
      const c=p.code==='patrick'?(i%2?0xdacfbb:0xe1dfd3):masonry[(i*5)%6]
      k.box(c,0,.182+i*.148,0,.407,.144,.406)
      for(const s of both)k.box(0xc8b7a3,s*(i%2?.089:-.081),.173+i*.148,.205*s,.007,.143,.005)
    }
  }
  for(const s of both)k.box(ink,0,height*.5+s*(height*.5-.132),0,.514,.264,.51)
  k.block(0,0,.518,.518)
}

function pub(k,room){
  const p=room.profile,d=room.depth,h=room.height
  for(let i=-1;i<=1;i++){
    const u=d*.283*i
    for(let j=0;j<2;j++)for(let q=0;q<4;q++){
      const a=(q-1.5)*.566,b=1.669+j*.695
      if(p.code==='fox'||p.mode==='irish')painting(k,u+a,b,.497,.611,(q+2*j+5*i+5)%6)
      else if(q%2===0&&j===0)painting(k,u+a+.227,1.94,.964,1.054,(q+i+2)%5)
    }
    const v=p.code==='fox'||p.mode==='irish'?1.368:1.04
    for(const s of both){
      k.box(ink,u+v*s,2.05,.182,.205,.405,.42)
      k.lamp(0xffdc9e,u+v*s,2.05,.408,.154,.33,.062)
    }
  }
  const span=Math.floor((d-1)/.573)
  k.rod(ink,0,h-.427,.89,.035,d,.035,0,pi/2)
  for(let j=0;j<span;j++){
    const u=(j-(span-1)*.5)*.569
    k.box(flags[j%5],u,h-.688,.893,.454,.504,.023,0,.091)
    k.box(j%2?gold:ivory,u,h-.676,.916,.454,.102,.018,0,.091)
    k.box(j%3?ivory:gold,u+.063,h-.686,.936,.078,.494,.015,0,.091)
  }
}

function synth(k,x,y,v,w,ring){
  if(ring){
    k.rod(ink,x,y,v,w,w*.018,w,0,0,pi/2)
    for(let i=0;i<24;i++){
      const a=i*pi/12
      k.box(i%2?0xe18b4d:lit,x+.457*w*Math.cos(a),y+.457*w*Math.sin(a),v+.029,.027,.118*w,.032,0,a)
    }
    return
  }
  k.box(0x15121d,x,y,v,w,w*.548,.118)
  for(let i=0;i<2;i++)k.lamp(i?0x61d2e0:0xc553ca,x,y+(i?.246:-.246)*w,v+.072,w,.027,.023)
  for(let j=-10;j<11;j++){
    const u=x+j*w*.043,y1=.027*w
    k.lamp(j%4===0?0xfdb849:0xeb78aa,u,y,v+.063,w*.028,y1*(2+10*Math.abs(Math.sin(.581*j))),.014)
  }
}
function lounge(k,room){
  const p=room.profile,h=room.height,d=room.depth
  const archway=p.mode==='arch'||p.mode==='velvet'
  for(let j=-1;j<=1;j++){
    const u=d*.289*j
    if(archway){
      k.box(0x302a31,u,1.012,.05,1.9,1.917,.081)
      arch(k,u,2.06,.124,.926,p.code==='ded'?0x756254:0xa98568,.084)
      if(!j&&p.code==='clouds'){
        synth(k,u,1.946,.223,1.779,true)
        plaque(k,u,1.946,.266,1.385,.615,'OBLAKA',0x1d1b27)
      }else{
        k.rod(0x49404c,u,2.056,.065,1.742,.074,1.746,0,0,pi/2)
        k.box(0x49404c,u,1.044,.088,1.741,2.042,.061)
      }
      for(const s of both){
        k.box(walnut,u+s*.925,1.046,.125,.089,2.069,.174)
        for(let i=0;i<4;i++)k.box(i%2?walnut:0x735340,u+s*(1.015+i*.079),h/2,.067,.046,h,.131)
      }
    }else{
      const vivid=p.mode==='game'
      for(const s of both){
        k.lamp(s>0?0x938cff:0xe05dc8,u+s*1.38,h*.5,.087,.033,h-.338,.034)
        if(vivid)k.lamp(0xffdbff,u,h*.5+s*(h*.5-.182),.087,2.773,.031,.034)
      }
      synth(k,u,2.031,.106,2.066,false)
    }
  }
}
function savanna(k,d){
  k.label('Саванна',499,212,(c,w,h)=>{
    const sunset=c.createLinearGradient(0,0,0,h)
    sunset.addColorStop(0,'#84604c');sunset.addColorStop(.51,'#ffd392');sunset.addColorStop(.91,'#b36b3f')
    c.fillStyle=sunset;c.fillRect(0,0,w,h)
    c.fillStyle='#ffeca7';c.beginPath();c.arc(.41*w,h*.516,h*.23,0,pi*2);c.fill()
    c.fillStyle='#3f2a22';c.fillRect(0,h*.808,w,h)
    c.strokeStyle='#3f2a22';c.lineCap='round'
    for(const [x,a] of [[.105,37],[.272,81],[.743,116],[.864,56]]){
      const u=x*w
      for(let j=-3;j<=3;j++){
        c.lineWidth=2+1.6*Math.abs(j)
        c.beginPath();c.moveTo(u,h*.836);c.lineTo(u+3,h*.82-a*.5);c.lineTo(u+j*.135*a,h*.82-a*.9);c.stroke()
        c.beginPath();c.ellipse(u+j*.126*a,h*.82-a*.937+j*j*2,.184*a,.088*a,.11*j,0,2*pi);c.fill()
      }
    }
  },0,2.045,.074,d*.43,1.846)
  for(const side of both)for(let i=0;i<8;i++){
    const x=side*(d*.242+i*d*.024)
    k.box(i%2?ivory:ink,x,1.996,.069,.271,1.93,.077,0,.092*side)
  }
}
function horizon(k,d,side){
  const blue=0x203b4a
  for(let j=-1;j<=1;j++){
    const u=d*.277*j
    if(j&&side<0){
      k.rod(gold,u,1.963,.107,1.083,.112,1.083,0,0,pi/2)
      k.rod(blue,u,1.963,.169,.917,.077,.917,0,0,pi/2)
      for(let i=0;i<12;i++){
        const a=i*pi/6
        k.rod(0xd0af7c,u+.494*Math.cos(a),1.963+.494*Math.sin(a),.172,.028,.021,.028,0,0,pi/2)
      }
    }else{
      k.box(ink,u,2.043,.044,2.048,1.367,.062)
      for(let i=0;i<16;i++){
        const a=i*.12-.9
        k.box(i%2?0x356280:0x377193,u+a,1.746,.086,.117,.514+.066*Math.sin(i),.028)
      }
      k.rod(0xdeb47a,u-.361,2.38,.092,.331,.017,.331,0,0,pi/2)
      k.box(oak,u,2.038,.106,.017,.899,.018)
      k.box(ivory,u+.156,2.228,.12,.199,.495,.026,0,.49)
      k.box(0xa04333,u-.158,2.143,.121,.147,.289,.016,0,-.726)
    }
  }
}

// Current Pushkina dining room. All panels are flush with the wall,
// leaving the seats and the aisle in the same positions as a saved visit.
function zebraCafe(k,d,side){
  if(side<0){
    for(let i=-1;i<=1;i++){
      const x=i*d*.306,w=d*.263
      k.box(0x57524b,x,2.113,.069,w+.223,2.007,.061)
      k.box(0xbab5b2,x,2.128,.104,w,1.827,.045)
      for(let j=-9;j<=9;j++)k.box(0xece7df,x+w*j/19,2.121,.148,.029,1.884,.036)
      for(const m of both)k.box(0xf6f1e8,x+m*w*.47,2.12,.154,.106,1.878,.03)
    }
  }else{
    k.box(0x23442b,0,2.149,.058,d-.321,2.053,.052)
    for(let j=-23;j<=23;j++)k.box(0x9a5c32,j*(d-.614)/46,2.14,.097,.097,2.063,.054)
    for(let i=-1;i<=1;i++){
      const x=i*d*.316
      for(const dir of both)k.box(ink,x+dir*.965,1.945,.135,.067,2.278,.113)
      for(let j=0;j<4;j++){
        const y=1.177+j*.533
        k.box(ink,x,y,.164,2,.046,.138)
        if(j===3)continue
        for(const m of both){
          const u=x+m*.514
          k.rod(ivory,u,y+.105,.166,.149,.174,.149)
          k.ball(j===1?0x699a41:0x41663c,u,y+.273,.166,.204,.212,.167)
        }
      }
    }
  }
}

export function sides(room,side){
  const h=room.height,d=room.depth,w=room.width,p=room.profile
  const k=display(room,side*w/2,0,-side*pi/2)
  k.box(0x442d28,0,.587,.04,d,1.006,.08)
  k.box(oak,0,1.108,.071,d,.053,.142)
  k.box(ink,0,h-.217,.166,d,.351,.336)
  k.lamp(p.neon?p.accent:lit,0,h-.381,.297,d-.359,.028,.054)
  for(let j=-8;j<=8;j++)k.box(ink,d*j/17,.613,.083,.061,.984,.046)
  if(p.mode==='marine')horizon(k,d,side)
  else if(p.zebra77)zebraCafe(k,d,side)
  else if(p.code==='zebra')savanna(k,d)
  else if(p.code==='tokio'){
    for(let j=-1;j<=1;j++)for(let i=0;i<4;i++)k.box(i<2?ivory:0x9e2c29,j*3.14,1.339+i*.408,.086,2.866,.091,.122)
  }else if(p.neon)lounge(k,room)
  else pub(k,room)
}
export function instruments(room){
  const f=display(room,room.width*.5-.322,0,-pi*.5)
  f.box(0x2d2322,0,.1,.888,4.632,.199,1.817)
  f.block(0,.888,4.632,1.863)
  f.box(0x522325,0,1.981,.04,4.818,2.521,.081)
  f.label('Гастроли',474,176,(c,w,h)=>{
    c.fillStyle='#cfb58f';c.fillRect(0,0,w,h)
    c.strokeStyle='#4b2f27';c.lineWidth=4
    for(let i=0;i<9;i++){
      const x=12+24*i
      c.fillStyle=css(i%2?0x553826:0x7d503a)
      c.fillRect(x,h*.302-(i%3)*7,23,h*.386)
    }
    for(const x of [49,131]){
      c.fillStyle='#342926';c.beginPath();c.arc(x,133,18,0,pi*2);c.fill()
      c.fillStyle='#bb984e';c.beginPath();c.arc(x,133,9,0,pi*2);c.fill()
    }
    c.fillStyle='#a33d32';c.fillRect(16,87,144,36);c.fillRect(42,56,71,34)
    c.fillStyle='#c1e0e0';c.fillRect(46,62,56,22)
    text(c,'ЖИВОЙ',342,61,237,'bold 54px Arial',ink)
    text(c,'ЗВУК',342,118,237,'bold 54px Arial',ink)
  },0,2.196,.094,4.322,1.606)
  const red=0x813428,steel=0xc2bbb3
  for(const s of both){
    f.box(ink,s*1.887,.962,.641,.562,1.428,.533)
    for(const y of [.738,1.354])f.rod(0x453e41,s*1.887,y,.919,.439,.054,.439,0,0,pi/2)
    const x=s*.631
    f.rod(steel,x,.562,.651,.036,.739,.036)
    f.rod(red,x,.931,.695,.33,.301,.33)
    f.rod(steel,x,1.081,.695,.35,.024,.35)
    f.rod(steel,x*1.64,.907,.653,.03,1.413,.03)
    f.rod(gold,x*1.64,1.61,.653,.603,.029,.603,0,.089)
    f.rod(walnut,x*1.64,1.648,.653,.068,.074,.068)
  }
  f.rod(ink,0,.678,1.101,.76,.612,.769,0,0,pi/2)
  f.rod(ivory,0,.678,1.418,.727,.034,.727,0,0,pi/2)
  f.rod(ink,0,.678,1.439,.183,.027,.183,0,0,pi/2)
}
