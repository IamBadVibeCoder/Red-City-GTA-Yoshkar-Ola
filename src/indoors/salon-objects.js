import {text,css} from './press.js'
import {black,steel,ivory,brass,plant} from './food-display.js'
import {display} from './retail-fixtures.js'

const tones=[0x903d2b,0xd1bb93,0x44615d,0xcbaa74,0x8c4c57,0xaab8ad,0x402c31]
export function cosmetics(f,x,y,z,n,seed=1,dark=false,compact=false){
  for(let i=0;i<n;i++){
    const q=(seed+3*i)%11,j=(i+.5-n*.5)*.117+x
    const c=dark?[0x282625,0x372b23,0x2d3034,0x726651][q%4]:tones[(seed+(i>>1))%7]
    const cap=q%3?black:brass,h=q<2?.093:q<7?.171:.207
    if(compact||q===5||q===6){
      f.box(c,j,y+h/2,z,.088,h,.089)
      f.box(ivory,j,y+h*.54,z+.045,.069,h*.371,.003)
      f.box(c,j,y+h*.55,z+.048,.044,h*.077,.002)
    }else{
      const tube=q>8
      f.rod(c,j,y+h/2,z,.075,h,.075)
      f.box(cap,j,y+h+.014,z,q<2?.082:.045,.03,q<2?.082:.044)
      f.box(q%2?ivory:0xc9a86f,j,y+h*.47,z+.036,.055,h*.41,.007)
      if(tube){
        f.box(cap,j,y+h+.046,z,.012,.029,.012)
        f.box(cap,j+.021,y+h+.063,z,.068,.011,.021)
      }
    }
  }
}

export function cabinet(f,p,x,z=0,tiers=4){
  const dark=p.industrial
  const side=dark?black:p.work, back=dark?0xcdad8b:0xf2e5d5
  const top=.81+.398*tiers
  f.box(back,x,top*.5,z+.053,1.39,top,.075)
  f.box(side,x,.433,z+.201,1.425,.803,.389)
  for(const s of [-1,1]){
    f.box(side,x+.705*s,top*.5,z+.217,.053,top,.36)
    f.box(p.accent,x+.121*s,.671,z+.418,.134,.02,.033)
    if(dark)f.box(0x202021,x+.215*s,.511,z+.396,.058,.643,.009)
  }
  for(let j=0;j<=tiers;j++){
    const y=.81+.398*j
    f.box(side,x,y,z+.23,1.444,.046,.401)
    if(j)f.lamp(0xffdfae,x,y-.032,z+.295,1.308,.017,.024)
    if(j<tiers)cosmetics(f,x,y+.026,z+.274,6+j%3,4*j+2,dark,j%2===1)
  }
  f.block(x,.215+z,1.471,.44)
}

export function glass(f,u,y,v,w,h,edge,round=false){
  if(round){
    for(const [color,z,width,height] of [[edge,v,w,h],[0xd0cec7,v+.025,w-.059,h-.059],[0x9ca5a5,v+.033,w-.091,h-.091]])
      f.rod(color,u,y,z,width,.037,height,0,0,Math.PI/2)
    f.box(0xd5dbd8,u-.16*w,y-.042,v+.053,.049,.65*h,.004,0,-.469)
    f.box(0xc4cdcc,u+.231*w,y+.094,v+.053,.084,.39*h,.004,0,-.469)
    return
  }
  f.box(edge,u,y,v,w+.074,h+.074,.076)
  f.label('salon-silver',192,256,(c,W,H)=>{
    const g=c.createLinearGradient(0,0,W,H)
    g.addColorStop(0,'#a5a9ac')
    g.addColorStop(.51,'#d0cdc1')
    g.addColorStop(1,'#858385')
    c.fillStyle=g;c.fillRect(0,0,W,H)
    c.fillStyle='#81796652';c.fillRect(0,H*.683,W,H)
    c.fillStyle='#fff9ef7a';c.fillRect(0,11,W,5)
    for(let i=0;i<5;i++){
      c.fillStyle=['#a9795257','#5c5b5757','#e8e4df57'][i%3]
      c.fillRect(i*63-39,62,54,94)
      c.fillStyle='#f8feff77'
      c.fillRect(i*63-33,69,38,77)
    }
    c.fillStyle='#feffff39';c.rotate(.433)
    c.fillRect(55,-144,66,535);c.fillRect(130,-144,14,535)
  },u,y,v+.041,w,h,false)
  for(const s of [-1,1])f.lamp(0xffebcc,u+w*.493*s,y,v+.046,.021,h,.012)
}

export function seat(f,u,v,color,full=true){
  // The seat faces back towards its own mirror at negative v.
  f.rod(black,u,.031,v,.624,.056,.624)
  f.rod(steel,u,.071,v,.519,.03,.519)
  f.rod(black,u,.213,v,.156,.318,.156)
  f.rod(steel,u,.331,v,.101,.153,.101)
  f.box(black,u,.399,v,.594,.084,.468)
  f.box(color,u,.475,v,.557,.112,.489)
  f.box(color,u,.748,v+.209,.562,.488,.118,0,0,.084)
  f.box(steel,u,.578,v+.255,.449,.076,.059)
  f.box(steel,u,.74,v+.287,.042,.361,.017,0,0,.084)
  for(const s of [-1,1]){
    f.box(steel,u+s*.273,.574,v-.064,.042,.288,.046,0,0,-.263)
    f.box(color,u+s*.284,.709,v-.011,.104,.081,.428)
    f.box(steel,u+s*.248,.419,v+.226,.043,.082,.084)
  }
  if(full){
    f.box(steel,u,.253,v-.316,.048,.327,.043,0,0,.651)
    f.box(black,u,.119,v-.491,.422,.046,.219)
    for(let i=0;i<5;i++)f.box(steel,u,.144,v-.564+i*.039,.394,.007,.01)
    f.rod(black,u+.362,.424,v,.087,.132,.087,0,0,1.57)
  }
  f.block(u,v-(full?.174:0),.777,full?.817:.557)
}

export function loungeSeat(room,x,z,side=1,guest=true){
  // Gap at the knees is included in the obstacle; shoulder and head clear the wall.
  const f=display(room,x,z,-side*Math.PI/2)
  const {seat,work}=room.profile
  for(const s of [-1,1]){
    f.box(work,s*.809,.225,0,.084,.416,.537)
    f.box(seat,s*.864,.518,.008,.147,.372,.677)
    f.box(seat,s*.404,.411,.043,.793,.121,.563)
    f.box(seat,s*.404,.705,-.237,.797,.493,.151,0,0,-.082)
  }
  f.box(seat,0,.269,0,1.655,.194,.604)
  f.box(0xa6a09a,0,.094,0,1.513,.138,.509)
  f.block(0,.141,1.893,.942)
  if(guest){
    const [a,,b]=f.point(-.364,0,.063)
    const n={x:a,z:b,yaw:-side*Math.PI/2,variant:room.seed%2?27:17,seated:.471,speed:0,phase:.81}
    ;(room.waiting??=[]).push(n)
  }
}

export function hanging(room,x,y,z,size=.82){
  const {kit:k}=room
  const palette=[0x4c7037,0x738a39,0x394f2e,0x899f52,0x47632e]
  for(let j=0;j<7;j++){
    const a=2.4*j,dx=Math.sin(a),dz=Math.cos(a)
    for(let i=0;i<6;i++){
      const offset=size*(.091+.091*i-.009*i*i)
      k.ball(palette[(j+i)%5],x+dx*offset,y-size*(.074*i+.049*j),z+dz*offset,
        .102*size,(.307-.019*i)*size,.069*size,a,0,(1.573-i*.493))
    }
  }
}

export function directory(f,p,title='ПРИЁМ',subtitle='ПО ЗАПИСИ'){
  f.box(p.accent,0,1.13,.084,1.068,2.251,.128)
  f.box(p.work,0,1.081,.15,.916,2.143,.035)
  for(const s of [-1,1])f.box(0x877566,s*.405,1.044,.172,.028,1.963,.021)
  f.box(steel,.294,1.067,.206,.15,.028,.083)
  f.label('card-door',176,69,(c,w,h)=>{
    c.fillStyle=css(p.accent);c.fillRect(0,0,w,h)
    text(c,title,w/2,h*.392,w*.91,'bold 21px Arial')
    text(c,subtitle,w/2,h*.751,w*.87,'14px Arial')
  },0,1.639,.173,.529,.217)
  f.block(0,.096,1.089,.181)
}
export function sideFlowers(room,x,z){
  plant(room.kit,x,.017,z,1.214,true)
  room.block(x,z,.533,.533)
}
