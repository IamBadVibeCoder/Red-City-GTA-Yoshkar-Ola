import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {both,ink,ivory,walnut,lit} from './inn-fit.js'
import {line,rack,foul,end,active} from './night-lane.js'
import {game} from './night-bowl.js'

const pi=Math.PI,orange=0xc65b22,navy=0x203568,cobalt=0x375bb6,steel=0xa2978b,black=0x252127
const balls=[0xba2a25,0x793469,0x65a24e,0x6e4989,0xc43821,0x9b3046]
function monitor(k,u,v,i){
  const y=1.169
  k.rod(steel,u,.601,v,.056,1.176,.056,0,0,.053)
  k.box(0x534d46,u,y,v,.403,.381,.084,0,0,-.55)
  k.box(0xb9ad96,u,y+.03,v+.048,.355,.292,.034,0,0,-.55)
  for(let n=0;n<5;n++)k.box(black,u,y+.105-.03*n,v+.014+.019*n,.271,.012,.008,0,0,-.55)
  k.box(black,u,y-.123,v+.145,.146,.039,.037,0,0,-.55)
  k.box(i===3?0xffbe29:0x84bcbc,u,y-.044,v+.119,.216,.062,.015,0,0,-.55)
}
function ballReturn(room,z,i){
  // Keep the full-width path between the front doors and the culture bar.
  const k=display(room,room.profile.code==='culture'?3.146:2.964,z,-pi*.5)
  k.box(0x4c4543,0,.406,.608,.545,.659,.58)
  k.box(0x272528,0,.631,.906,.409,.312,.044)
  k.rod(black,0,.582,.935,.349,.049,.356,0,0,pi/2)
  k.box(black,0,.407,1.423,.582,.096,1.365)
  k.box(steel,0,.24,1.845,.14,.366,.129)
  for(const s of both){
    k.box(steel,s*.266,.45,1.408,.047,.061,1.347)
    for(let n=0;n<4;n++){
      const v=1.147+n*.239,u=.129*s
      k.ball(balls[(n+i+(s>0?1:0))%6],u,.556,v,.224,.222,.223)
      for(let j=0;j<2;j++)k.ball(black,u+.032*j,.627,v+.073,.023,.023,.023)
    }
    monitor(k,s*.226,2.187,i+(s>0?1:0))
  }
  k.rod(steel,0,.722,2.203,.048,.449,.047,0,pi/2)
  k.block(0,1.276,.897,2.261)
}
export function laneRoom(room){
  const w=room.width*.5,h=room.height,k=room.kit
  const head=display(room,5.309,0,-pi/2)
  head.box(0xe4c18b,0,3.257,0,10.821,2.215,.281)
  head.box(0x485998,0,2.134,0,10.568,.146,.308)
  const rear=display(room,w-.398,0,-pi*.5)
  rear.box(black,0,.568,.186,10.06,1.341,.71)
  rear.box(navy,0,1.298,.667,10.046,.661,.438)
  rear.lamp(0xa58dff,0,.896,.877,10.011,.033,.055)
  const length=end-foul+.081,middle=.5*(foul+end)
  for(let j=0;j<6;j++){
    const z=line(j)
    const playing=j===3
    const base=playing?0xe0b278:0xa68862
    // Light and dark maple strips, sighting marks and recessed gutters.
    for(let i=0;i<15;i++)k.box(base+(i*19%5)*0x030303,middle,.013,z+(i-7)*.0715,length,.026,.0716)
    for(const s of both){
      k.box(black,middle,.011,z+s*.655,length,.022,.227)
      k.box(0x726567,middle,.039,z+s*.782,length,.078,.036)
      k.lamp(playing?0x70b0ff:0x4e5983,middle,.031,z+s*.528,length,.009,.009)
    }
    k.box(0x342a26,foul,.029,z,.057,.006,1.065)
    for(let n=-3;n<=3;n++){
      const x=foul+3.887-.293*Math.abs(n)
      for(const s of both)k.box(ink,x,.028,z+.12*n+s*.018,.14,.003,.018,.25*s)
    }
    head.box(black,z,2.525,.172,1.027,.641,.162)
    if(!playing){
      plaque(head,z,2.526,.258,.969,.597,'0   0   0',0x1c98b7,'◇   ◇   ◇')
    }
    plaque(head,z-.687,2.532,.158,.24,.319,String(j+1),0xbc5721)
    if(j%2===0)ballReturn(room,z+.795,j)
    k.lamp(playing?0xe7d8ff:0xff7ac9,rack+.337,.711,z,.94,.037,1.065)
    rear.lamp(playing?ivory:0xcf5693,z,.427,.853,1.192,.042,.063)
  }
  // Scoreboard needs to project slightly ahead of the monitor casings.
  k.box(ivory,5.249,1.132,-1.596,.423,2.237,.307)
  k.box(orange,5.249,.191,-1.596,.435,.352,.317)
  for(const s of both){
    const z=s*5.176
    k.box(navy,11.947,h*.5,z,18.028,h,.336)
    k.box(0xfaf0df,5.31,h*.5,z,1.131,h,.347)
    for(let j=0;j<6;j++){
      const x=4.269+j*2.813
      k.box(orange,x,h*.5,z,.093,h,.388)
      k.rod(j%2?0xab4633:0x415ea9,x+1.348,1.101,z-s*.216,1.304,.095,1.304,0,0,pi*.5)
      k.rod(j%2?0xbc6c2a:0x6577a3,x+1.348,1.102,z-s*.284,1.118,.075,1.118,0,0,pi*.5)
    }
  }
  for(const dz of [-5.479,5.479]){
    k.box(orange,2.876,h*.5,dz,.284,h,.588)
    k.box(navy,10.901,h*.5,dz*1.151,19.74,h,1.541)
    room.block(10.937,dz*1.17,19.73,1.873)
  }
  room.block((w+foul)*.5,0,w-foul,10.551)
}
export function food(room,x,z,busy){
  const k=display(room,x,z)
  k.rod(black,0,.392,0,.137,.706,.134)
  k.rod(black,0,.731,0,1.295,.073,.806)
  k.box(ivory,.36,.867,.04,.169,.189,.044,0,0,.3)
  for(const s of both){
    const d=.685*s
    k.rod(black,0,.072,d,.532,.053,.531)
    k.rod(steel,0,.252,d,.091,.37,.091)
    k.rod(0x3c3031,0,.434,d,.542,.114,.529)
    k.box(0x49383d,0,.776,d+s*.28,.518,.211,.085)
    for(const t of both)k.box(black,.188*t,.552,d+s*.24,.08,.214,.054)
    if(busy)room.waiting.push({variant:s<0?5:12,x,z:z+d,yaw:s<0?pi:0,seated:.477,
      speed:0,phase:s>0?1.13:5.72,table:{side:s,snack:true,height:.767,distance:.685}})
    else{
      k.rod(0xa52b26,s*.121,.844,s*.151,.092,.146,.092)
      k.rod(ivory,s*.121,.923,s*.151,.098,.017,.098)
    }
  }
  k.block(0,0,1.341,2.024)
}
export function billiards(room,x,z,n){
  const f=display(room,x,z),timber=0x4a2d21
  f.box(timber,0,.58,0,3.111,.281,1.711)
  f.box(n?0x176c49:0x155655,0,.736,0,3.006,.061,1.573)
  for(const s of both){
    f.box(walnut,0,.766,.794*s,3.18,.098,.16)
    f.box(walnut,s*1.523,.765,0,.139,.108,1.593)
    for(let i=-1;i<=1;i++){
      f.rod(timber,i*1.247,.233,s*.563,.213,.453,.213)
      f.rod(ink,i*1.436,.811,s*.713,.123,.02,.123)
      f.rod(ink,i*.681,2.917,0,.021,2.485,.021)
      f.flare(0x1f6349,i*.681,2.311,0,.548,.423,.548)
      f.lamp(lit,i*.681,2.086,0,.316,.028,.316)
    }
  }
  for(let row=0;row<5;row++)for(let i=0;i<=row;i++){
    const c=n?ivory:balls[(i*3+row)%6]
    f.ball(c,-.41-row*.059,.802,(i-row*.5)*.068,.067,.067,.067)
  }
  f.ball(n?0xcb833b:ivory,.546,.802,.041,.067,.067,.067)
  f.rod(ivory,0,.837,.781,.019,1.433,.019,0,pi*.5)
  f.block(0,0,3.182,1.752)
}

export function muller(room){
  room.lighting.color.set(0xaac7f1)
  const {width:w,depth:d,height:h,kit:k}=room
  const half=w*.5
  k.box(0xc27437,-half*.5,.006,0,half,.012,d)
  k.box(0xd2a770,1.123,.006,0,2.247,.012,10.118)
  laneRoom(room)
  for(const s of both){
    for(let j=-1;j<2;j++)food(room,-4.05+s*1.61,j*3.834,j===0&&s===1)
    const back=display(room,-half+.23,0,pi*.5)
    plaque(back,s*d*.237,2.332,.115,4.073,1.684,s<0?'ПУЛ':'БИЛЬЯРД',0x173b38,'ИГРОВОЙ ЗАЛ')
    for(let i=0;i<4;i++)billiards(room,-14.169+2.812*s,3.694*(i-1.5),s<0)
    k.box(0xd6ac6a,-7.545,h*.5,4.295*s,.444,h,.411)
    k.box(orange,-7.545,.24,4.295*s,.462,.464,.441)
    room.block(-7.545,4.295*s,.462,.441)
    for(let j=0;j<5;j++){
      k.lamp(j%2?lit:0xb6b8ff,1.498-j*2.428,h-.182,s*2.856,1.049,.082,.236)
      k.box(0x655b61,1.498-j*2.428,h-.112,s*2.856,1.12,.084,.269)
    }
  }
  k.box(orange,-7.546,3.339,0,.684,1.978,d)
  k.box(0xdba965,-7.546,2.368,0,.717,.277,d)
  k.box(cobalt,11.673,2.263,0,12.717,.167,10.54)
  room.hosts=[{job:'coach',x:-1.418,z:-2.346,yaw:1.946,variant:14,speed:0}]
  game(room)
}
