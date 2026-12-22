import {display} from './retail-fixtures.js'
import {text} from './press.js'
import {sign} from './finish.js'

const pi=Math.PI,sides=[-1,1]
const blue=0x143989,cyan=0x3adeef,red=0xe62e26,ivory=0xe0e4e6,ink=0x1a1b22,steel=0x8c939b

function mic(k,x,z,y,side){
  const u=x+.204*side
  k.rod(ink,u,y+.015,z,.172,.03,.172)
  k.rod(steel,u,y+.161,z,.022,.287,.022)
  k.box(ink,u-.056*side,y+.347,z,.021,.184,.023,0,.733*side)
  k.rod(ink,u-.172*side,y+.416,z,.02,.217,.022,0,pi/2)
  k.rod(0x302a2b,u-.264*side,y+.416,z,.075,.119,.074,0,pi/2)
  k.ball(red,u-.264*side,y+.416,z,.109,.106,.112)
}
function spectrum(k,x,y,z,width,height){
  k.box(ink,x,y,z,width+.044,height+.051,.051)
  k.label('mixer',336,176,(c,W,H)=>{
    c.fillStyle='#192327';c.fillRect(0,0,W,H)
    for(let i=0;i<36;i++){
      const n=1+Math.floor(Math.abs(Math.cos(i*1.262)*Math.sin(i*.115))*11)
      for(let j=0;j<n;j++){
        c.fillStyle=j>9?'#fc5c26':j>6?'#bdd42a':'#5adb9a'
        c.fillRect(8+i*9,149-j*9,7,7)
      }
    }
    text(c,'ЭФИР     •     ЙОШКАР-ОЛА',W/2,18,W-36,'bold 17px Arial')
  },x,y,z+.03,width,height,false)
}
function controls(k,x,z,y){
  k.box(0x282935,x,y+.035,z,.816,.069,.441)
  for(let i=-5;i<6;i++){
    const u=x+i*.067
    k.box(0x0b0c11,u,y+.072,z+.04,.023,.005,.193)
    k.box(i===2?red:ivory,u,y+.087,z+.04+.066*Math.sin(i*1.763),.05,.031,.023)
    k.rod(i<0?0x4ea390:0x9b8659,u,y+.084,z-.14,.031,.042,.032)
    k.lamp(i%3?0x57b787:0xffae33,u,y+.074,z+.175,.048,.009,.031)
  }
}
function broadcastCam(room,x,z,yaw){
  const k=display(room,x,z,yaw)
  for(let i=0;i<3;i++){
    const a=pi*.667*i,u=Math.sin(a),v=Math.cos(a)
    k.rod(ink,u*.193,.61,v*.193,.051,1.203,.053,a,0,-.309)
    k.box(ink,u*.368,.047,v*.368,.087,.094,.116,a)
  }
  k.rod(steel,0,1.187,0,.108,.243,.107)
  k.box(ink,0,1.477,0,.363,.357,.439)
  k.box(0x343b46,0,1.517,.255,.538,.381,.237)
  k.box(ink,0,1.52,.371,.507,.342,.041)
  k.rod(0x324359,0,1.551,.398,.16,.063,.159,0,0,pi/2)
  k.rod(0x11232a,0,1.551,.435,.127,.024,.126,0,0,pi/2)
  k.lamp(0xf33727,0,1.729,.227,.157,.046,.078)
  spectrum(k,0,1.526,-.286,.39,.218)
  k.box(ink,.117,1.29,-.278,.036,.037,.517)
  k.block(0,.034,.801,.891)
}
function light(k,x,y,z,right){
  k.rod(ink,x,y-.411,z,.052,.824,.052)
  k.box(0x191c24,x,y-.878,z,.987,.493,.182,right?.377:-.377,0,.331)
  k.box(0xe4f6ff,x+(right?.04:-.04),y-.913,z+.094,.921,.418,.023,right?.377:-.377,0,.331,false)
}
function liveSet(room,x,z,side,tv){
  const front=display(room,x,z,-pi/2*side)
  const tint=tv?blue:room.accent
  front.rod(ink,0,.047,0,1.739,.084,1.316)
  front.rod(tint,0,.428,0,1.257,.747,.791)
  front.rod(0xf5ebdf,0,.805,0,2.658,.105,1.143)
  front.box(tint,0,.438,.375,1.67,.411,.113)
  if(tv)front.lamp(cyan,0,.439,.437,1.288,.097,.022)
  else controls(front,0,-.128,.858)
  for(const s of sides){
    const u=s*.787
    mic(front,u,-.212,.86,s)
    front.rod(ink,u,.053,-.849,.517,.077,.511)
    front.rod(steel,u,.248,-.849,.064,.378,.058)
    front.box(ink,u,.441,-.839,.49,.108,.444)
    front.box(ink,u,.774,-1.041,.492,.685,.076)
    const [px,,pz]=front.point(u,0,-.815)
    const waiting=room.waiting??=[]
    waiting.push({x:px,z:pz,variant:s<0?19:4,phase:u,speed:0,
      yaw:pi-front.yaw-.144*s,seated:.486,broadcast:s})
  }
  front.block(0,-.252,2.712,1.716)
}
function panels(room,side,tv){
  const {width:w,depth:d,height:h}=room
  const k=display(room,w*side*.5,0,-side*pi/2)
  const count=Math.floor(d/.51)
  for(let i=0;i<count;i++){
    const u=(i+.5-count/2)*.505
    const c=tv?(i%4?blue:0x111939):i%2?0x372f37:0x524749
    k.box(c,u,h*.5,.027,.497,h-.093,.054)
    if(tv&&i%3===0)k.lamp(cyan,u,h/2,.079,.049,h-.134,.024)
    else if(!tv)for(let a=-2;a<=2;a++)k.box(ink,u+a*.086,1.621,.072,.062,2.821,.043,0,0,0)
  }
  if(tv){
    k.box(0x12182b,0,1.765,.128,3.911,1.782,.095)
    k.label('tele',516,179,(c,W,H)=>{
      const base=c.createLinearGradient(0,0,W,H)
      base.addColorStop(0,'#1f40aa');base.addColorStop(1,'#0c749b')
      c.fillStyle=base;c.fillRect(0,0,W,H)
      c.fillStyle='#51d9eb';c.fillRect(6,76,W-14,4)
      c.fillStyle='#0c2761';c.fillRect(66,57,W-132,44)
      text(c,'МАРИЙ ЭЛ',W/2,82,268,'bold 37px Arial')
      text(c,'ГОРОДСКАЯ СТУДИЯ',W/2,129,284,'bold 17px Arial','#67e3f7')
    },0,1.766,.186,3.717,1.523,false)
  }else{
    spectrum(k,0,1.648,.103,2.501,1.142)
    for(const s of sides){
      k.box(0x111113,1.722*s,1.772,.156,.533,.851,.31)
      for(const j of [0,1]){
        const a=j?.24:.347
        k.rod(0x484755,1.722*s,1.569+.393*j,.313,a,.06,a,0,0,pi/2)
        k.rod(ink,1.722*s,1.57+.393*j,.353,.128,.045,.128,0,0,pi/2)
      }
    }
  }
}

export function broadcast(room){
  const tv=room.profile.mode==='television',z=room.zCounter
  const {width:w,depth:d,height:h,accent}=room
  const k=display(room,0,z)
  const len=tv?4.186:2.796
  k.box(ink,0,.489,0,len,.953,.716)
  k.box(ivory,0,.969,0,len+.226,.101,.911)
  k.box(accent,0,.515,.363,len-.049,.639,.106)
  k.lamp(tv?cyan:0xf7cd80,0,.571,.424,len-.273,.043,.039)
  mic(k,.733,-.243,1.014,1)
  controls(k,-.631,.042,1.025)
  k.block(0,0,len+.216,.882)
  const back=display(room,0,-d/2)
  back.box(0x0e1831,0,1.581,.069,w-.26,3.157,.139)
  back.box(accent,0,2.394,.16,3.762,.841,.187)
  sign(room,0,2.392,-d/2+.259,3.663,.764,0,accent,room.scene.name)
  for(const s of sides){
    back.lamp(tv?cyan:red,2.128*s,1.572,.211,.164,2.89,.063)
    panels(room,s,tv)
    if(tv)light(k,s*2.652,h,1.324,s<0)
  }
  k.box(0x481e22,0,.741,.423,1.319,.231,.043)
  sign(room,0,.741,z+.452,1.291,.209,0,0xad1119,'В ЭФИРЕ')
  liveSet(room,-w/2+1.583,.821,-1,tv)
  if(tv){
    broadcastCam(room,-1.672,1.649,-pi*.56)
    broadcastCam(room,2.211,-.872,-pi*.39)
  }
  const rack=display(room,w/2-.498,.639,-pi/2)
  rack.box(ink,0,.479,0,2.878,.933,.739)
  rack.box(0xcbc8c0,0,.99,0,2.946,.069,.854)
  rack.block(0,.017,2.963,.844)
  for(const s of sides){
    spectrum(rack,s*.621,1.319,0,.728,.398)
    rack.box(steel,s*.621,1.094,0,.11,.217,.117)
    controls(rack,s*.637,.192,1.023)
  }
  for(const s of sides){
    const row=display(room,s*2.536,d/2-.18,pi)
    row.box(ink,0,1.638,0,.818,2.416,.222)
    for(let j=0;j<11;j++){
      row.box(0x343941,0,.661+j*.186,.146,.729,.158,.085)
      row.lamp(j%2?0xf9ac64:0x68d49b,.189,.658+j*.186,.207,.175,.038,.019)
    }
    row.block(0,.044,.877,.482)
  }
}
