import {desk,display} from './retail-fixtures.js'
import {text} from './press.js'

const pi=Math.PI,ink=0x14131b,plum=0x7143ac,amber=0xf2be4a,cream=0xffefcd
const black=0x090b0f,steel=0x777e8a,ruby=0xbd212d,dark=0x28232b

export function cinemaSpeakers(f,opening){
  // The two visible bass boxes sit together on the left below the screen.
  for(const u of [-4.72,-3.94]){
    f.box(black,u,.368,.491,.746,.712,.129)
    f.rod(0x303443,u,.39,.574,.512,.061,.512,0,0,pi/2)
    f.rod(0x151820,u,.39,.611,.395,.034,.395,0,0,pi/2)
    f.rod(0x42404d,u,.39,.636,.165,.028,.165,0,0,pi/2)
  }
  for(const s of [-1,1]){
    const x=(opening.width*.5+.52)*s
    f.box(0x181821,x,2.14,.271,.464,3.8,.37)
    for(let i=0;i<5;i++){
      f.box(black,x,.829+i*.627,.471,.406,.566,.059)
      f.box(steel,x,.615+i*.627,.511,.054,.03,.017)
    }
  }
}

function acoustics(a,width,green){
  a.box(dark,0,2.97,.047,width,5.942,.091)
  a.box(black,0,.252,.112,width,.49,.052)
  for(const s of [-1,1]){
    const x=width*.235*s
    a.box(black,x,2.519,.137,width*.343,1.083,.076)
    a.box(green?0x32aa53:0xcb2634,x,2.519,.191,width*.336,1.023,.051)
    a.box(black,x,4.104,.263,.485,.627,.327)
    a.rod(0x252731,x,4.104,.443,.306,.054,.306,0,0,pi/2)
    a.box(0x937244,x,3.484,.181,.126,.305,.151)
    a.lamp(0xffdd85,x,3.579,.244,.234,.231,.146)
  }
  a.box(ink,0,5.018,.133,width,.127,.097)
}

function marquee(f,id,line,bg,x,y,v,w,h,size=58,fg='#fff6e5'){
  f.label('el-'+id,512,84,(c,W,H)=>{
    c.fillStyle=bg;c.fillRect(0,0,W,H)
    text(c,line,W/2,H/2,W-26,'bold '+size+'px Arial',fg)
  },x,y,v,w,h,false)
}

function cashier(r){
  const z=r.zCounter,f=display(r,0,z)
  desk(r,plum,ink,3.74)
  f.box(plum,0,1.747,-1.815,4.38,3.481,.222)
  f.box(plum,0,2.459,.185,4.187,.62,.48)
  f.box(ink,0,3.065,.16,4.189,.612,.536)
  for(const s of [-1,1]){
    const u=s*.899
    f.box(plum,s*1.956,1.093,-.584,.299,2.186,1.994)
    f.block(s*1.956,-.584,.299,1.994)
    f.box(ink,s*1.75,1.607,.192,.062,1.17,.305)
    f.box(ink,u,2.123,.192,1.74,.083,.301)
    f.box(ink,u,1.052,.394,1.749,.072,.428)
    f.box(ink,u,2.997,.441,1.644,.746,.11)
    f.label('el-bill'+s,384,158,(c,W,H)=>{
      c.fillStyle='#192038';c.fillRect(0,0,W,H)
      c.fillStyle=s>0?'#364976':'#723547';c.fillRect(9,8,90,H-16)
      c.fillStyle='#ffecb3';c.beginPath();c.arc(36,43,13,0,pi*2);c.fill()
      for(let j=0;j<5;j++){
        c.fillStyle=j%2?'#e98b45':'#80a4c7';c.fillRect(16+j*16,94-j*8,12,43+j*8)
      }
      text(c,'СЕГОДНЯ В КИНО',237,38,245,'bold 24px Arial','#ffd061')
      text(c,r.screen.title,237,80,254,'bold 22px Arial')
      text(c,'ЗАЛ 1    •    36 СЕК',237,124,224,'18px Arial')
    },u,2.996,.504,1.571,.681,false)
    f.box(steel,u-.338,1.144,.145,.218,.048,.267)
    f.box(ink,u+.339,1.24,-.574,.457,.322,.127)
  }
  f.box(ink,0,1.582,.192,.129,1.148,.289)
  marquee(f,'name','КАССЫ','#6d3ca3',0,2.442,.431,1.667,.375,64)
}

function cinemaBar(r){
  const z=r.zCounter,x=5.232,f=display(r,x,z)
  f.box(ruby,0,1.58,-1.795,5.539,3.146,.23)
  f.box(ink,0,2.776,-.383,5.536,.612,1.838)
  marquee(f,'bar','К И Н О Б А Р','#fff0c8',0,2.739,.541,5.387,.474,49,'#432518')
  f.box(0xa32a20,0,.495,0,5.34,.982,.769)
  f.box(ink,0,1.007,0,5.457,.093,.891)
  f.block(0,.026,5.45,.931)
  for(let i=0;i<7;i++)f.box(i%2?0xb33e24:0xed8a3d,0,.083+.124*i,.402,5.285,.051,.041)
  // Striped cups stand beside the illuminated popcorn warmer.
  f.box(0x82311e,-1.825,1.123,-.015,1.24,.148,.614)
  f.box(ruby,-1.825,1.994,-.015,1.237,.173,.612)
  for(const s of [-1,1])for(const t of [-1,1])
    f.box(steel,-1.825+s*.584,1.558,-.015+t*.27,.043,.811,.041)
  f.lamp(cream,-1.825,1.884,-.021,1.146,.031,.438)
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const u=-2.271+i*.131
    f.box((i+j)%3?amber:cream,u,1.236+j*.076,.106+(i%2)*.032,.148,.166,.196,0,(j-i)*.202)
  }
  for(let i=0;i<5;i++){
    const u=-.953+i*.218
    f.rod(ruby,u,1.183,.074,.177,.257,.177)
    f.rod(cream,u,1.184,.074,.18,.073,.18)
    f.rod(cream,u,1.326,.074,.189,.035,.189)
  }
  f.box(ink,1.519,1.518,-.029,1.862,1.006,.508)
  for(let j=0;j<3;j++){
    const y=1.09+j*.306
    f.lamp(cream,1.517,y,.257,1.778,.034,.054)
    for(let i=0;i<10;i++){
      const u=.763+.167*i
      f.rod([0x743c26,0x71a1b5,0xeb993d][(i+j)%3],u,y+.149,.195,.112,.227,.112)
      f.rod([ruby,cream,0xe68c47][(i+j)%3],u,y+.157,.195,.118,.089,.118)
    }
  }
  const station={x:x-.218,z:z+1.013,ground:0,station:'screen',menu:'cinemaEL',seller:r.tenant,
    prompt:'Кинобар · Попкорн и напитки',read(g){g.ui.counter(station);return ''}}
  ;(r.objects??=[]).push(station)
}

function entrance(r){
  const k=r.kit,z=r.depth/2
  // The door stays on the centre line for players returning to an old screening.
  k.box(0x302d36,0,3.535,(z+6.66)/2,r.width,.125,z-6.66)
  k.box(0x252631,0,.013,0,r.width-.058,.022,13.145)
  for(const s of [-1,1]){
    const f=display(r,s*5.932,6.998)
    f.box(plum,0,1.63,.011,7.976,3.224,.181)
    f.box(ink,0,2.553,.138,6.368,.633,.124)
    marquee(f,'foyer'+s,s<0?'ЗАЛ 1    •    ВХОД     →':'←     КАССЫ    И    БАР',
      '#231d33',0,2.556,.208,5.384,.578,48)
    f.box(0x322238,0,.241,.598,5.686,.448,.901)
    f.box(0x972248,0,.689,.292,5.632,.972,.326)
    f.block(0,.549,5.762,1.119)
    for(let i=0;i<6;i++)f.box(0xbf3250,(i-2.5)*.918,.472,.731,.897,.164,.775)
    for(const a of [-1,1])f.box(0x862536,a*2.821,.626,.556,.183,.504,1.022)
    const b=display(r,s*6.211,z-.162,pi)
    for(let i=-1;i<=1;i++){
      const u=i*1.692
      b.box(ink,u,1.776,0,1.499,2.183,.118)
      b.label('el-poster'+i,195,286,(c,W,H)=>{
        c.fillStyle=['#22415c','#632e54','#4a3463'][i+1];c.fillRect(0,0,W,H)
        c.fillStyle='#ffdc8d';c.beginPath();c.arc(61,56,31,0,Math.PI*2);c.fill()
        for(let j=0;j<7;j++){
          c.fillStyle=j%2?'#241627':'#251f36';c.fillRect(j*31,115-j%4*11,34,101)
          c.fillStyle='#ffce6b';for(let a=0;a<3;a++)c.fillRect(j*31+8,126+a*22,9,10)
        }
        c.fillStyle='#110e18';c.fillRect(0,182,W,104)
        text(c,'СИНЕМА ЭЛ',W/2,209,W-14,'bold 16px Arial','#ffd45d')
        text(c,r.screen.title,W/2,249,W-11,'bold 18px Arial')
      },u,1.776,.068,1.349,2.05,false)
    }
  }
  for(let i=-4;i<=4;i++)k.lamp(cream,i*2.091,3.433,9.035,1.325,.071,.271)
}

export function cinemaHall(r){
  const {width:w,depth:d,height:h,kit:k}=r
  const gap=1.764,half=w/2,divider=-6.66,span=half-gap
  // Leave the full-height middle aisle clear between the screen and box office.
  for(const s of [-1,1]){
    const x=(gap+span/2)*s
    const a=display(r,x,divider)
    a.box(ink,0,h/2,-.091,span,h,.182)
    a.block(0,-.091,span,.182)
    acoustics(a,span,false)
    a.box(0x6a305c,0,1.7,-.196,span,3.4,.022)
    a.lamp(cream,-s*(span/2-.224),.114,-.218,.401,.047,.044)
    acoustics(display(r,x,6.661,pi),span,true)
    r.block(x,6.708,span,.214)
    k.box(0x212024,x,h/2,6.82,span,h,.158)
  }
  const depth=d/2+divider
  k.box(0x181620,0,3.524,-d/2+depth/2,w,.148,depth)
  k.box(0x362b3b,0,.012,-d/2+depth/2,w,.022,depth)
  for(let i=-4;i<=4;i++)k.lamp(cream,i*2.087,3.43,divider-1.446,1.27,.047,.238)
  const front=display(r,0,divider)
  front.box(black,0,3.67,-.013,2*gap,1.173,.126)
  marquee(front,'cinema','КИНОТЕАТР    Синема Эл','#160f24',0,3.63,.068,3.436,.708,47)
  entrance(r)
  cashier(r)
  r.hosts=[{x:1.291,z:r.zCounter+1.694,job:'presenter',variant:17,yaw:-2.012,speed:0}]
  cinemaBar(r)
}
