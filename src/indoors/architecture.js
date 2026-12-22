import {sign} from './finish.js'
import {poster} from './graphics.js'

const ivory=0xfff6df,steel=0x51616d,ink=0x27323b,glass=0xaac5ca,wood=0x744631

export function coffee(room){
  const {kit:k,zCounter:z,desk:w}=room
  const side=Math.min(1.47,w*.32)
  if(w>2.42){
    const x=side+.054
    k.box(ink,x,1.19,z-.231,.677,.333,.352)
    k.box(0x9ca4a7,x,1.334,z-.223,.715,.15,.389)
    k.box(0x343b3e,x,1.067,z-.071,.676,.047,.27)
    for(const s of [-1,1]){
      const at=x+s*.137
      k.rod(0x4c4946,at,1.231,z-.052,.093,.081,.099)
      k.rod(ivory,at,1.133,z-.047,.097,.083,.101)
      k.rod(0x463124,at,1.177,z-.047,.089,.009,.093)
      k.box(0x2a3943,at,1.347,z-.015,.17,.073,.028)
      for(let i=0;i<3;i++)k.lamp(i===0?0x83dcaa:0xd9cfaf,at+(i-1)*.051,1.347,z+.002,.034,.027,.008)
    }
    for(let i=0;i<4;i++){
      const tx=x+(i-1.5)*.136
      k.rod(ivory,tx,1.47,z-.231,.104,.116,.104)
      k.rod(0xdac6a0,tx,1.41,z-.231,.111,.017,.111)
    }
  }
  // Narrow timber fins behind the counter separate the serving area.
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      k.box(i%2?0x623c2b:0x784c35,s*(.63+i*.177),1.043,-room.depth/2+.116,.139,1.864,.092)
    }
  }
  for(const x of [-.74,.81]){
    k.box(wood,x,1.387,-room.depth/2+.247,.7,.06,.354)
    for(let i=0;i<4;i++){
      const px=x+(i-1.5)*.132
      k.rod([0x78493d,0xc58b4f,0x32493a,0xe7d2ab][i],px,1.531,-room.depth/2+.252,.12,.246,.12)
      k.rod(0xb09d73,px,1.657,-room.depth/2+.252,.135,.024,.135)
    }
  }
}

function baskets(room){
  const {kit:k,block,accent,depth:d,width:w}=room
  if(d<9.44||w<6.93)return
  const x=w*.5-1.03,z=d*.5-1.06
  k.box(steel,x,.056,z,.61,.112,.52)
  for(let i=0;i<7;i++){
    const y=.18+.111*i
    k.box(accent,x,y,z,.51,.177,.408)
    k.box(0x2b322c,x,y+.095,z,.54,.041,.44)
    k.box(accent,x,y+.111,z,.59,.038,.49)
    for(let j=0;j<5;j++)k.box(ink,x-.194+j*.097,y+.029,z-.204,.054,.043,.012)
  }
  k.box(ink,x,.961,z,.488,.018,.393)
  for(const s of [-1,1])k.box(0x6d6761,x,.98,z+s*.158,.523,.036,.029)
  block(x,z,.63,.54)
}

function department(room){
  const {kit:k,width:w,depth:d,height:h,accent,shop}=room
  const at=-d/2
  const bank=shop.category==='bank'
  const medical=shop.category==='medical'
  const bankDoors=['Касса','Консультации','Договоры','Кредиты']
  const clinicDoors=['Осмотр','Анализы','Процедурная','Приём']
  // Side rooms remain behind their closed doors. A canopy and a luminous
  // transom give a long lobby a distinct rear wall above its furniture.
  let index=0
  for(const s of [-1,1]){
    for(let dx=4.88;dx<w/2-1.66;dx+=3.07){
      const x=dx*s
      k.box(0x78898d,x,1.158,at+.096,1.273,2.316,.171)
      k.box(bank?0x73513f:0xd7e3df,x,1.094,at+.185,1.098,2.147,.038)
      k.box(ink,x,1.551,at+.209,.86,.456,.022)
      k.lamp(glass,x,1.551,at+.226,.793,.414,.011)
      for(let i=0;i<4;i++)k.box(0xc9d8d6,x,1.383+.094*i,at+.24,.794,.019,.011)
      k.box(steel,x+.42,1.011,at+.227,.08,.203,.044)
      k.box(steel,x+.367,1.022,at+.279,.163,.026,.067)
      const n=(index++%4)
      k.box(accent,x,2.515,at+.115,1.44,.32,.225)
      sign(room,x,2.515,at+.235,1.41,.301,0,accent,(bank?bankDoors:clinicDoors)[n]+' · '+((medical?100:0)+index))
    }
    if(w>12){
      const span=(w-8)/2
      k.box(accent,s*(4+span*.5),h-.476,at+.58,span,.234,1.15)
      k.lamp(0xfff5dc,s*(4+span*.5),h-.602,at+1.05,span,.018,.085)
    }
  }
}

function gallery(room){
  const {kit:k,width:w,depth:d,height:h,block}=room
  if(h<4.4)return
  const width=Math.min(w*.57,19)
  for(const s of [-1,1]){
    const x=s*(width*.5+1.52)
    if(Math.abs(x)>w/2-.4)continue
    for(const z of [-d*.5+.6,d*.5-.55]){
      k.rod(0xe4dfd4,x,h*.5,z,.704,h,.704)
      k.rod(steel,x,.22,z,.763,.44,.763)
      k.rod(0xa6aeb2,x,h-.43,z,.826,.86,.826)
      k.rod(0xd5b87d,x,h-.723,z,.869,.124,.869)
      block(x,z,.81,.81)
    }
    const px=s*(w/2-.756)
    for(let z=-d*.5+1;z<d*.5;z+=2.56){
      k.box(ink,px-s*.309,h-.522,z,.091,.578,.052)
      k.box(0x384759,s*(w/2-.203),h-1.416,z,.213,1.156,1.981)
      k.lamp(0x87a9ac,s*(w/2-.317),h-1.416,z,.017,1.039,1.797)
    }
  }
  if(w>12&&d>=15&&h>=5.4){
    // Light bridge between the mezzanines, high above the central aisle.
    const z=-d*.244
    k.box(0x88979a,0,h-1.51,z,w,.299,1.911)
    k.box(0x3f515e,0,h-1.39,z+.967,w,.236,.071)
    k.lamp(0xffdfae,0,h-1.561,z+1.012,w,.052,.04)
    for(let x=-w*.5;x<w*.5-.87;x+=1.17){
      k.box(0x536273,x,h-.974,z+.942,.072,.69,.08)
      k.box(0x80999c,x+.585,h-1.041,z+.936,1.136,.518,.057)
    }
    k.box(ink,0,h-.644,z+.94,w,.058,.081)
    for(let j=0;j<3;j++){
      const x=(j-1)*2.46
      k.box(0x2b3944,x,h-1.849,z+1.034,1.81,1.276,.091)
      poster(room,x,h-1.854,z+1.086,1.73,1.168,0,j%2)
    }
  }
}

export function fittings(room){
  const cat=room.shop.category
  if(['cafe','bar','bakery'].includes(cat))coffee(room)
  if(cat==='grocery'||cat==='produce')baskets(room)
  if(cat==='medical'||cat==='bank')department(room)
  if(cat==='mall')gallery(room)
}

export function consultation(room,x,z,w,i){
  const {kit:k,shop,accent}=room
  if(shop.category==='bank'){
    k.box(0xafc3c0,x,.591,z-.323,w,1.184,.057)
    k.box(steel,x,.384,z,w-.051,.76,.477)
    k.box(ivory,x,.816,z,w,.095,.597)
    k.box(ink,x+.167,.944,z,.074,.214,.081)
    k.box(ink,x+.167,1.162,z,.613,.353,.066)
    k.lamp(0x638795,x+.167,1.164,z+.041,.577,.306,.009)
    k.box(steel,x+.167,.889,z+.167,.439,.051,.126)
    for(const s of [-1,1])k.box(steel,x+s*w*.482,.614,z,.049,1.197,.76)
    const tx=x-w*.27
    k.box(accent,tx,.952,z,.276,.165,.112)
    for(let j=0;j<4;j++)k.box(0xe5d8b8,tx,.944+j*.021,z-.027*j,.221,.243,.018,0,0,-.099)
    return
  }
  if(i%3===0){
    // Mobile examination couch, folded blanket and adjustable examination lamp.
    const len=Math.min(2.07,w-.22)
    for(const s of [-1,1])for(const q of [-1,1]){
      const tx=x+s*(len*.5-.116),tz=z+q*.272
      k.rod(ink,tx,.092,tz,.178,.068,.178,0,Math.PI*.5)
      k.box(steel,tx,.336,tz,.048,.571,.048)
    }
    k.box(steel,x,.587,z,len,.078,.759)
    k.box(0x6ca3a0,x,.698,z,len,.158,.792)
    k.box(0xe4e2d3,x,.83,z,len-.175,.089,.677)
    k.box(ivory,x-len*.327,.925,z,.408,.107,.622,0,-.132)
    k.rod(steel,x+len*.38,1.007,z-.443,.041,1.861,.041)
    k.box(steel,x+len*.38,1.917,z-.168,.065,.044,.598)
    k.flare(0x9aa8a6,x+len*.38,1.833,z+.064,.331,.164,.331)
    k.rod(0xfffceb,x+len*.38,1.743,z+.064,.297,.018,.297,0,0,0,false)
  }else if(i%3===1){
    const width=Math.min(1.047,w*.87)
    k.box(0xf1eee6,x,.836,z,width,1.662,.62)
    for(const s of [-1,1]){
      k.box(0x718580,x+s*width*.456,.846,z+.309,.04,1.523,.067)
      k.box(0x72a59b,x+s*width*.207,.489,z+.299,width*.4,.916,.073)
    }
    k.box(ink,x,1.313,z+.303,width*.86,.571,.081)
    k.lamp(0x6d8b8b,x,1.313,z+.35,width*.764,.504,.011)
    k.rod(glass,x,.283,z+.369,.036,.224,.036)
    if(w>2.1){
      const tx=x+w*.322
      k.box(0xdbdad2,tx,.527,z,.391,1.025,.413)
      k.rod(0x71a1b5,tx,1.244,z,.316,.456,.316)
      k.rod(0x41879c,tx,1.478,z,.286,.041,.286)
      k.box(ink,tx,.788,z+.204,.23,.27,.057)
      k.ball(0x529cce,tx,.875,z+.267,.05,.077,.057)
    }
  }else{
    k.box(0xd9e4e6,x,.978,z,w,1.633,.13)
    for(let j=0;j<10;j++)
      k.box(j%2?0x729e9a:0x86afa9,x+w*((j+.5)/10-.5),.981,z+.073,w*.1,1.615,.065)
    for(const s of [-1,1]){
      k.rod(steel,x+s*w*.497,.953,z,.042,1.868,.042)
      k.box(steel,x+s*w*.497,.056,z,.055,.092,.744)
    }
  }
}
