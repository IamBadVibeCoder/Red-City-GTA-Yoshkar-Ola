import {display,desk} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {bottle,plant} from './food-display.js'
import {cushion} from './inn-fabric.js'
import {both,walnut,ink,oak,gold,ivory,lit} from './inn-fit.js'

const pi=Math.PI
const metal=0x93806e
function rack(f,x,hot){
  f.box(ink,x,1.391,.12,1.513,2.733,.228)
  for(const s of both)f.box(walnut,x+.721*s,1.392,.193,.089,2.769,.438)
  for(let i=0;i<3;i++){
    const y=1+i*.509
    f.box(oak,x,y,.281,1.47,.049,.309)
    f.lamp(hot,x,y+.409,.334,1.349,.029,.028)
    for(let j=0;j<6;j++){
      const u=x+(j-2.5)*.216
      if(i===2&&j%3===0){
        f.rod(metal,u,y+.141,.307,.136,.227,.136)
        f.rod(0xe8c468,u,y+.161,.307,.139,.11,.139)
      }else bottle(f,u,y+.024,.288,j+i)
    }
  }
  f.block(x,.196,1.528,.432)
}
function taps(k,z,x){
  k.rod(ink,x,1.024,z,.28,.021,.28)
  k.rod(gold,x,1.254,z,.072,.494,.072)
  k.rod(gold,x,1.431,z,.064,.412,.064,0,pi/2)
  for(const sign of both){
    const u=x+.141*sign
    k.rod(metal,u,1.379,z-.041,.049,.168,.049,0,0,pi/2)
    k.rod(metal,u,1.32,z-.111,.031,.12,.031)
    k.rod(ink,u,1.459,z,.026,.186,.026)
    k.rod(ivory,u,1.57,z,.1,.049,.1,0,0,pi/2)
    k.rod(walnut,u,1.57,z+.026,.081,.008,.081,0,0,pi/2)
  }
}
function lamp(k,h,n){
  k.rod(ink,0,(h+2.35)*.5,0,.019,h-2.35,.019)
  if(n==='loft'){
    k.flare(ink,0,2.417,0,.619,.319,.619)
    k.lamp(lit,0,2.253,0,.406,.022,.411)
  }else if(n==='zebra'){
    k.ball(0xffefd7,0,2.354,0,.359,.359,.359)
    k.lamp(0xfff4df,0,2.257,0,.215,.196,.215)
  }else{
    k.rod(gold,0,2.487,0,.071,.105,.071)
    k.flare(ink,0,2.433,0,.354,.167,.354)
    k.rod(gold,0,2.352,0,.366,.022,.366)
    k.lamp(lit,0,2.311,0,.112,.098,.113)
  }
}

export function bar(room){
  const p=room.profile,club=!!p.bpm,wood=p.neon?0x34273c:walnut,w=room.width
  const k=room.kit,z=room.zCounter
  const f=display(room,0,-room.depth/2)
  const span=Math.min(w*.568,5.673)
  const edge=p.mode==='sushi'?0xcb5237:p.neon?p.accent:gold
  const lamp=p.neon?p.accent:lit
  desk(room,wood,p.neon?ink:oak,span)
  f.box(wood,0,.923,.145,span,.938,.292)
  f.block(0,.15,span,.32)
  for(const s of both)rack(f,s*Math.min(2.121,span*.433),lamp)
  if(p.code==='moon'){
    for(let i=0;i<31;i++){
      const count=3+Math.round(4.5*Math.cos(i*.579)**2)
      for(let j=0;j<count;j++)k.lamp(j>5?0xff4163:j>3?0xffce36:0x42d19e,(i-15)*.166,.164+j*.069,z+.379,.148,.053,.011)
    }
  }else for(const s of both)k.lamp(lamp,0,.435+s*.217,z+.373,span-.115,.021,.014)
  const plateWidth=Math.min(2.48,span*.866-1.621)
  plaque(f,0,1.869,.1,plateWidth,1.111,room.scene.name,wood,
    p.code==='bulldog'?'БУРГЕРЫ   •   ПИЦЦА':club?'ТАНЦПОЛ  →':p.mode==='bowl'?'БОУЛИНГ  →':p.mode==='sushi'?'РОЛЛЫ  •  СУШИ':'МОРС   •   160 ₽')
  for(const sign of both)f.lamp(lamp,0,1.865+sign*.561,.136,plateWidth,.033,.031)
  if(p.mode==='sushi'){
    for(let i=0;i<9;i++){
      const u=.544+i*.141
      k.box(ivory,u,1.053,z,.116,.084,.144)
      k.box(i%2?0xef7442:0xb89c65,u,1.097,z,.133,.029,.155)
    }
  }else taps(k,z,.812)
  for(let i=0;i<4;i++){
    const x=-span*.5+.242+i*.105
    k.rod(0x9ca7a9,x,1.083,z+.162,.083,.144,.083)
    k.rod(0x6d674c,x,1.155,z+.162,.071,.011,.071)
  }
  k.rod(metal,0,1.029,z+.226,.118,.035,.118)
  k.rod(0x9e3432,0,1.114,z+.226,.094,.145,.094)
  for(let j=-1;j<2;j++)k.rod(ivory,j*.027,1.183,z+.226,.009,.155,.009,0,-j*.197)
  for(const s of both){
    const x=s*(span*.5-.27)
    k.rod(ink,x,.251,z+.896,.075,.53,.075)
    k.rod(metal,x,.032,z+.896,.513,.053,.513)
    k.rod(metal,x,.285,z+.896,.335,.021,.335)
    k.rod(p.chair,x,.568,z+.896,.422,.112,.422)
    room.block(x,z+.896,.477,.477)
  }
  for(const s of both)k.box(edge,s*span*.487,.422,z+.381,.038,.617,.022)
  k.lamp(lamp,0,2.842,-room.depth/2+.247,span,.028,.147)
}
function booth(room,k,color,accent,width){
  const p=room.profile,m=room.fabric
  k.box(ink,0,.215,0,width-.026,.348,.602)
  cushion(m,k,color,0,.401,0,width,.19,.602)
  cushion(m,k,color,0,.714,-.296,width,.753,.2,-.12)
  if(p.zebra77)for(const dir of both)cushion(m,k,accent,dir*.413,.718,-.121,.394,.408,.161,-.209)
  if(p.code==='ded'||p.mode==='velvet')cushion(m,k,p.code==='ded'?0xab1828:accent,.426,.653,-.1,.419,.406,.133,-.242)
  if(p.mode==='irish'||p.mode==='rock'||p.code==='bulldog'){
    for(let i=-3;i<=3;i++)for(let j=0;j<2;j++)k.ball(0x3c2a22,.179*i+.074*j,.674+.198*j,-.179-.024*j,.042,.044,.037)
  }else if(p.code==='loft'||p.code==='soda'){
    for(let i=-5;i<=5;i++){
      const shade=p.code==='loft'?[0x486873,0x60303d,0xc0ad7b][(i+5)%3]:0x9c8b74
      k.box(shade,i*.113,.738,-.188,.04,.529,.022,0,0,-.116)
    }
  }else if(p.code==='stone'){
    for(let i=-3;i<=3;i++)k.box(gold,i*.163,.789,-.192,.119,.119,.014,0,.786,-.126)
  }
}
function wicker(room,k,c){
  for(const s of both)for(const d of both)k.rod(0xc29d71,.215*s,.219,d*.208,.029,.418,.029,0,.094*s,-.104*d)
  cushion(room.fabric,k,c,0,.423,0,.517,.142,.483)
  for(let i=-5;i<=5;i++)k.rod(0xf7ecc9,i*.047,.653,-.276,.021,.449,.021,0,.019*i,-.126)
  for(let i=0;i<4;i++)k.rod(0xede2c5,0,.622+.076*i,-.279-.009*i,.031,.53,.031,0,pi/2)
}

// Both people use the measured table edge and seat height to reach the
// cup. Their table is intentionally free of extra static glasses.
export function eating(room,x,z,busy,style=0){
  const p=room.profile,k=display(room,x,z),d=.697,width=1.316
  const c=p.chair,night=p.neon
  const light=p.mode==='wicker',black=0x211e21
  const timber=p.zebra77?0xb1835c:night?0x39263a:p.code==='patrick'?0x33564b:p.mode==='rock'?0xaf7b4f:0x70442b
  for(const s of both){
    const chair=display(room,x,z+s*d,s>0?pi:0)
    if(light&&style%2===0)wicker(room,chair,c)
    else booth(room,chair,c,p.accent,width)
    k.rod(black,.358*s,.361,0,.066,.691,.066)
    k.rod(black,.358*s,.021,0,.383,.041,.383)
    if(busy)room.waiting.push({
      variant:s===1?10:17,x,z:z+s*d,yaw:s===1?0:pi,seated:.481,speed:0,phase:s>0?2.36:1.291,
      table:{snack:true,side:s,height:.774,distance:d}
    })
    if(p.mode==='sushi'){
      k.box(black,0,.792,s*.223,.423,.031,.226)
      for(let i=-1;i<=1;i++){
        k.rod(0x213a31,i*.117,.844,s*.223,.099,.075,.099)
        k.rod(ivory,i*.117,.884,s*.223,.085,.008,.085)
        k.rod(i===1?0xe58142:0x627832,i*.117,.89,s*.223,.04,.008,.04)
      }
      for(let i=0;i<2;i++)k.box(0xd7b982,i*.023+.272,.787,s*.223,.012,.014,.235,-.131)
    }
    if(!busy){
      k.rod(0xd5c2a4,s*.183,.786,s*.221,.158,.018,.158)
      k.rod(metal,s*.183,.862,s*.221,.089,.129,.089)
      k.rod(0x932632,s*.183,.868,s*.221,.094,.103,.094)
      k.rod(0x50211d,s*.183,.924,s*.221,.084,.012,.084)
    }
  }
  k.box(timber,0,.729,0,width,.09,.781)
  k.box(night?p.accent:gold,0,.711,0,width+.008,.017,.788)
  if(p.code==='loft'){
    k.box(0x2d9395,0,.827,0,.237,.105,.162)
    k.box(ivory,0,.889,0,.188,.053,.088)
  }else if(p.mode==='sushi'){
    k.rod(0x242222,-.382,.845,0,.073,.15,.073)
    k.rod(0x87262d,-.382,.944,0,.052,.054,.052)
  }else if(p.mode==='bowl'){
    for(let i=0;i<3;i++)k.box(i%2?ivory:0x28738b,.41,.806+i*.04,0,.201,.039,.266,i*.2)
  }else{
    k.rod(0xd8af67,.399,.878,0,.124,.208,.124)
    for(let j=-1;j<=1;j++){
      k.rod(0x627042,.399+.031*j,.997,0,.014,.223,.014,0,-.32*j)
      k.ball(p.neon?ivory:0xbd4546,.399+.063*j,1.102,0,.089,.094,.089)
    }
  }
  k.block(0,0,width+.057,d*2+.793)
  lamp(k,room.height,p.code)
}
export function sideTables(room,side){
  const p=room.profile,w=room.width
  const spread=Math.min(room.depth*.281,3.664)
  const x=side*(w*.5-1.275)
  for(let i=-1;i<=1;i++){
    if(i===-1&&room.depth<10.833)continue
    eating(room,x,.539+spread*i,side===-1&&i===0,i+3)
  }
  if(room.depth>10.9&&p.mode!=='bowl'){
    const z=room.depth*.5-.776
    plant(room.kit,x,0,z,1.053)
    room.block(x,z,.482,.478)
  }
}
