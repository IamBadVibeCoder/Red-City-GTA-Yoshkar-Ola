import {ramKitchen76} from './chavayna76.js'
import {desk,display} from './retail-fixtures.js'
import {espresso,plant,bottle} from './food-display.js'
import {autumn} from './graphics.js'
import {aquarium,sheepWall} from './restaurant-displays.js'
import {restaurantSeats,largePlant} from './restaurant-seats.js'
import {marker,picture,board,runner} from './restaurant-art.js'
import {photoBike} from './restaurant-bike.js'
import {loomRoom} from './restaurant-loom.js'
import {addressHall} from './restaurant-halls.js'

const pi=Math.PI,sides=[-1,1]
const bronze=0xbd8651,ivory=0xffeed9,dark=0x2d2626,walnut=0x5c3726,brass=0xb4813f

function pendulum(k,x,z,h,y,code){
  const sphere=code==='bamboo'||code==='fan'
  k.rod(dark,x,(h+y)/2,z,.017,h-y,.017)
  if(sphere){
    const c=code==='bamboo'&&x*z>0?0xffefe3:0xf48236
    k.ball(c,x,y,z,.498,.539,.496)
    for(let i=-1;i<=1;i++)k.rod(i?c:0xedbf8d,x,y+i*.111,z,i?.426:.481,.014,i?.426:.481)
  }else if(code==='dynasty'||code==='ram'){
    const c=code==='ram'?0x615951:bronze
    k.rod(c,x,y,z,.128,.537,.128)
    k.rod(dark,x,y+.151,z,.144,.091,.144)
    k.lamp(0xffedcc,x,y-.276,z,.085,.044,.086)
    return
  }else k.flare(code==='guests'||code==='china'?ivory:dark,x,y,z,.475,.264,.475)
  k.lamp(0xffe6ac,x,y-(sphere||code==='dynasty'?.274:.143),z,.126,.063,.133)
}

function chandelier(k,x,z,h){
  const y=h-.996
  k.rod(bronze,x,h-.512,z,.058,1.08,.058)
  k.rod(bronze,x,y,z,1.118,.032,1.118)
  k.ball(0xebc389,x,y+.088,z,.49,.277,.49)
  for(let j=0;j<21;j++){
    const a=pi*2*j/21,b=x+.498*Math.cos(a),c=z+.498*Math.sin(a)
    k.rod(bronze,b,y+.099,c,.025,.253,.023)
    k.lamp(0xffecba,b,y+.241,c,.056,.117,.056)
    const v=j%3===0?.329:.234
    k.rod(0xe9dbce,b,y-v*.5,c,.026,v,.026)
    k.ball(0xffdda6,b,y-v,c,.071,.104,.079)
  }
  k.flare(bronze,x,y-.154,z,.647,.261,.647,0,pi)
  k.lamp(0xffeaa5,x,y-.322,z,.16,.108,.154)
}

function portico(f,x,w,h,top=ivory){
  const r=w*.5,mid=h-r-.06
  for(let j=0;j<22;j++){
    const b=(j+.5)*pi/22
    const a=x+r*Math.cos(b),y=mid+r*Math.sin(b)
    f.box(top,a,y,.156,.12,.17*r,.18,0,b)
    f.box(brass,a,y,.253,.027,.169*r,.012,0,b)
  }
  for(const s of sides){
    const u=x+s*r
    f.rod(top,u,mid*.5,.117,.199,mid,.188)
    f.rod(brass,u,mid-.094,.122,.235,.047,.224)
    f.rod(brass,u,.337,.122,.243,.12,.229)
    f.rod(top,u,.182,.123,.27,.25,.233)
  }
}

function curtain(r,f,u,w,h,c){
  autumn(r,...f.point(u,1.618,.068),w*.827,2.246,u<0?-1:1,f.yaw)
  for(const i of [-1,0,1])f.box(bronze,u+i*w*.342,1.645,.087,.044,2.272,.084)
  f.box(ivory,u,1.316,.11,w*.82,.046,.054)
  f.box(bronze,u,h-.253,.127,w*.96,.037,.04)
  for(const s of sides){
    for(let i=0;i<6;i++){
      const v=u+s*(w*.428-.071*i),a=s*.081
      f.box(c,v,h*.719,.136+.029*(i%2),.097,h*.489,.096,0,a)
      f.box(c,v,h*.281,.136+.029*(i%2),.098,h*.421,.089,0,-a)
    }
    f.box(brass,u+s*(w*.428-.124),h*.476,.214,.405,.076,.064)
  }
}

function bookshelf(f,u,w,h,mode){
  const paired=mode==='vine'
  f.box(walnut,u,h*.5,.046,w,h-.19,.092)
  const v=paired?.21:.162
  for(let j=0;j<4;j++){
    const y=.384+j*.507
    f.box(brass,u,y,.148,w,.053,.28)
    if(paired)f.lamp(j%2?0xa786fd:0x9fe0fa,u,y+.066,.109,w-.008,.089,.129)
    for(let i=-4;i<=4;i++){
      const x=u+w*i/10
      f.box([0x815e44,0x765559,0x62725d,0xc0ad7b][(i+j+4)%4],x,y+.184,v,w*.081,.307+(i%2?.054:0),.124,0,i===4?.114:0)
      f.box(0xd7b588,x,y+.241,v+.067,w*.073,.018,.017)
    }
  }
}

function backdrop(r){
  const {kit:k,profile:p,width:w,depth:d,height:h,zCounter:z}=r
  const f=display(r,0,-d/2),mode=p.house
  desk(r,mode==='bamboo'?0xb87330:p.accent,mode==='silk'?ivory:0xb97838,3.8)
  const kitchen=display(r,0,z)
  for(let i=-17;i<=17;i++)kitchen.box(i%2?p.accent:walnut,i*.106,.437,.39,.066,.562,.035)
  marker(kitchen,'Приём заказов',p.accent,0,.473,.431,1.581,.354)
  board(r,f,0,1.722,.186,1.84,1.068)
  f.box(dark,0,1.654,.072,2.036,1.347,.17)
  const titleY=Math.min(h-.508,2.719)
  marker(f,r.tenant.name,p.accent,0,titleY,.206,4.259,.719)
  f.box(bronze,0,titleY,.118,4.361,.788,.158)
  const back=mode==='vine'?0xc894ff:mode==='dynasty'?0xff8e47:0xfce4bc
  for(const s of sides){
    const u=1.572*s
    f.box(walnut,u,.497,.246,.973,.919,.492)
    f.box(bronze,u,.991,.253,1.021,.067,.506)
    if(s<0)espresso(k,u,1.023,-d/2+.319,p.accent)
    else plant(f,u,1.015,.212,.754,true)
    for(let j=0;j<2;j++){
      const y=1.718+j*.452
      f.box(0x7d4929,u,y,.179,1.035,.051,.292)
      f.lamp(back,u,y-.047,.125,1.018,.041,.203)
      for(let i=0;i<6;i++)bottle(f,u+(i-2.5)*.136,y+.029,.194,i+j+(s+1)*3)
    }
    const a=w/4+1.159
    const span=w/2-2.791
    if(mode==='sakura'){
      f.box(0x9b2b26,s*a,1.52,.04,span+.16,3.012,.079)
      picture(f,'plum',s*a,1.741,.187,span-.37,1.826,s<0?1:0,dark)
    }else if(mode==='bamboo'||mode==='fan'){
      picture(f,'bamboo',s*a,1.856,.109,span-.422,2.308)
      for(const orient of sides)for(let i=-1;i<=1;i++)f.box(dark,s*a+orient*span*.427+i*.099,1.817,.238,.052,2.491,.094)
    }else if(mode==='ludo'){
      curtain(r,f,s*a,Math.min(span-.46,3.189),h-.132,0x9d4529)
    }else if(mode==='vine'||mode==='inspector'||mode==='guests'){
      bookshelf(f,s*a,Math.min(span,2.367),h-.274,mode)
      const x=s*(a+span*.387)
      if(span>3.512)plant(f,x,0,.418,1.917)
    }else if(mode==='dynasty'){
      hearth(f,s*a,span,h)
    }else if(mode==='mountain'||mode==='silk'||mode==='onar'||mode==='chateau'){
      const size=Math.min(span-.46,3.669)
      portico(f,s*a,size,h-.279)
      if(mode==='mountain'||mode==='silk')picture(f,'hills',s*a,1.472,.075,size-.369,1.839,s<0?1:0)
      else curtain(r,f,s*a,size-.157,h-.74,p.accent)
    }else if(mode==='ram')ramKitchen76(r,f,s,span)
    else picture(f,'city',s*a,1.68,.145,span-.324,2.227,s<0?1:0)
    largePlant(r,s*(w/2-.936),mode==='ram'&&s<0?z-.984:z+.314)
  }
}

function sidesOfHall(r){
  const {kit:k,profile:p,width:w,depth:d,height:h}=r
  const mode=p.house
  for(const s of sides){
    const f=display(r,s*w/2,0,-s*pi/2)
    if(mode==='ram'){
      for(let j=0;j<22;j++)f.box(j%3?p.color:0x9f673b,0,h*(j+.5)/22,.016,d,h/22-.011,.041)
      if(s<0){sheepWall(r);continue}
    }
    if(mode==='bamboo'&&s<0){aquarium(r);continue}
    if(mode==='chicago'&&s<0){photoBike(r,f);continue}
    if(mode==='dynasty'){
      f.box(0x363436,0,h*.5,.104,d,h,.188)
      for(let i=0;i<18;i++)f.box(0x5d5653,0,.12+i*.25,.208,d,.013,.02)
      for(const i of [-1,0,1]){
        f.box(0x473b32,d*.294*i,1.773,.245,3.187,2.382,.196)
        f.lamp(0xffdda2,d*.294*i,2.94,.256,3.358,.045,.36)
        picture(f,'dish-supper',d*.294*i,1.876,.362,2.67,1.574,i===0?1:0,dark)
        f.lamp(0xfebf65,d*.294*i,1.011,.32,2.79,.037,.149)
      }
    }else if(mode==='sakura'){
      for(let l=0;l<19;l++)f.box(0x382726,0,l*.167+.103,.032,d,.014,.026)
      picture(f,'plum',1.814,1.912,.073,3.06,2.042,s>0?0:1,dark)
      for(let j=0;j<4;j++){
        f.box(dark,-2.631+j*.461,1.674,.117,.037,2.21,.047)
        f.box(dark,-1.977,1.333+j*.326,.109,1.927,.037,.041)
      }
      f.box(dark,0,.459,.084,d,.913,.106)
    }else if(mode==='silk'||mode==='onar'||mode==='guests'||mode==='chateau'||mode==='chicago'){
      for(let j=-1;j<=1;j++){
        const u=j*d*.306
        curtain(r,f,u,Math.min(3.12,d*.282),h-.109,mode==='silk'?0xd5a769:mode==='guests'?0x852339:mode==='chicago'?0x2a2320:0x761f21)
        if(mode!=='guests'&&mode!=='chicago')portico(f,u,Math.min(3.204,d*.291),h-.16,ivory)
      }
    }else if(mode==='china'){
      for(let j=0;j<31;j++){
        const u=d*((j+.5)/31-.5),y=1.83+.47*Math.sin(j*.7)
        f.rod(dark,u,y,.091,.345,.032,.345,0,0,pi/2)
        f.rod(goldColor(j),u,y,.114,.068,.018,.068,0,0,pi/2)
      }
    }else if(mode==='fan'){
      for(let j=-1;j<=1;j++){
        for(let l=0;l<=17;l++){
          const a=pi*l/17
          f.box(l%2?0x933f21:0xf8c460,j*2.886+.433*Math.cos(a),1.619+.433*Math.sin(a),.067,.882,.168,.044,0,a)
        }
      }
    }else{
      const n=Math.max(2,Math.min(4,Math.floor(d/3.2)))
      for(let i=0;i<n;i++){
        const u=d*((i+.5)/n-.5)
        const motif=mode==='bamboo'?'bamboo':mode==='ram'?'flock':
          ['vine','baku','barn','mountain'].includes(mode)?'hills':'city'
        picture(f,motif,u,1.794,.108,Math.min(2.491,d/n-.466),1.533,i%2)
        for(const j of sides)f.box(0x7b4d2d,u+j*d/n*.462,h*.5,.071,.111,h,.134)
        f.lamp(0xf6daaa,u,2.655,.174,.652,.044,.107)
      }
    }
    f.box(walnut,0,.382,.023,d,.728,.044)
    f.box(bronze,0,.737,.063,d,.067,.081)
  }
  k.box(walnut,0,h-.107,d/2-.095,w,.217,.181)
}
const goldColor=i=>i%2?0xe0b44a:0xcf7a37

function overhead(r){
  const {kit:k,profile:p,width:w,depth:d,height:h}=r
  const mode=p.house
  const grand=['silk','onar','dynasty','chateau','chicago'].includes(mode)
  const trellis=['bamboo','vine','ram'].includes(mode)
  if(mode==='chicago'){
    for(let i=-8;i<=8;i++)k.box(i%2?brass:walnut,i*.261,h-.139,0,.162,.209,d)
  }
  if(mode==='ram'){
    for(let i=0;i<43;i++)for(const s of sides){
      const z=d*((i+.5)/43-.5)
      k.box(i%3?0xcb9b62:0xd9ae72,s*w/4,h-.256,z,w*.504,.096,d/43-.023,0,-s*.067)
    }
  }else if(trellis){
    const n=Math.min(41,Math.ceil(w/.238))
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      k.box(mode==='ram'?0xaf7448:dark,x,h-.065,0,.07,.131,d)
      if(mode==='vine'&&j%6===1)for(let i=0;i<59;i++){
        const size=.081+.041*(i%4)
        k.ball([0x699248,0x4c7036,0x548854][i%3],x+.105*Math.sin(i),h-.237+.121*Math.cos(i),d*((i+.5)/59-.5),
          .172,size*2,.193,.179*i,.13)
      }
    }
  }
  for(const s of sides){
    const x=s*w*.257
    if(mode!=='ram')k.lamp(0xffefcf,x,h-.179,0,.086,.041,d-.374)
    if(grand){
      k.box(bronze,x+.101,h-.09,0,.076,.193,d-.354)
      k.box(bronze,x-.101,h-.09,0,.076,.193,d-.354)
      chandelier(k,x,d*.19,h)
    }
    for(let i=0;i<(mode==='dynasty'||mode==='bamboo'?7:4);i++){
      const z=mode==='dynasty'||mode==='bamboo'?d*((i+.51)/7-.5):d*((i+.76)/4.3-.51)
      pendulum(k,x-s*(1.056+.327*Math.cos(i)),z,h,Math.min(3.34,h-.386)-.231*(i%2),mode)
    }
  }
  if(grand)chandelier(k,0,-d*.177,h)
  else if(!['china','ram','sakura'].includes(mode))for(const s of sides)k.lamp(0xffe1ad,0,h-.201,s*d*.164,w-.41,.043,.043)
}

function hearth(f,x,w,h){
  f.box(0x512e25,x,h*.5,.089,w,h-.27,.114)
  for(let i=0;i<9;i++){
    const count=3+(i%3)
    for(let j=0;j<count;j++){
      const z=.127+.053*Math.sin(i*3+j*.819)
      f.box([0x6a382e,0x542a22,0x633125][(j+i)%3],x+w*((j+.5)/count-.5),
        1.074+i*(h-1.037)/9,z,w/count-.035,(h-1.037)/9-.024,.157,0,0,z)
    }
  }
  f.box(dark,x,.434,.303,w,.654,.532)
  f.lamp(0xdd5417,x,.755,.187,w-.12,.067,.312)
  for(let j=0;j<52;j++){
    const depth=.119+.221*Math.abs(Math.sin(j))
    f.ball(j%3?0xe55311:0xffbe38,x+w*((j+.53)/52-.5),.711+depth*.5,.336,w/32,depth*1.53,.174,0,.37*Math.sin(j))
  }
  f.lamp(0xff8832,x,.75,.344,w-.12,.045,.116)
  f.block(x,.279,w,.581)
}

function lanternScreens(r){
  const {kit:k}=r
  for(const s of sides){
    const x=s*2.424,z=s>0?-1.789:1.027
    // The right side opens onto table 12, where the waiter needs room to turn.
    const at=s>0?4.75:x
    k.box(0x352924,at,.414,z,.188,.829,2.029)
    for(let i=0;i<=3;i++){
      k.box(dark,at,1.09,z+(i-1.5)*.604,.099,1.311,.069)
      k.box(dark,at,1.022+.24*i,z,.079,.065,1.907)
    }
    r.block(at,z,.181,2.067)
  }
}

export function restaurantTable(r){
  if(addressHall(r))return restaurantSeats(r)
  backdrop(r)
  if(r.profile.house==='ludo')loomRoom(r)
  else{
    sidesOfHall(r)
    overhead(r)
  }
  if(['silk','onar','chateau','dynasty','mountain','guests'].includes(r.profile.house))runner(r)
  if(r.profile.house==='bamboo')lanternScreens(r)
  restaurantSeats(r)
}
