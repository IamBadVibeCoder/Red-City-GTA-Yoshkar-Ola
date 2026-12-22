import {desk,display} from './retail-fixtures.js'
import {board,marker,picture} from './restaurant-art.js'
import {glass,closeGlass} from './food-cases.js'
import {bakery,espresso,plant,bottle} from './food-display.js'
import {autumn} from './graphics.js'

const pi=Math.PI,turns=[-1,1]
const birch=0xc99761,oak=0x9a683d,coffee=0x51392a,steel=0xb9b8af,iron=0x2d2926,
  dark=0x302d28,light=0xf6f2e8,white=0xece7dd,blue=0x93a3a2,green=0x658237
const meals=[0x9fa050,0xeca040,0xc0ad74,0x8d3c28,0x753935,0xe6bf8c,0x627934,0xb06c39]

function chillers(r,wall){
  const f=display(r,-r.width/2,wall+4.964,pi/2)
  f.box(iron,0,1.142,.05,4.36,2.284,.092)
  f.box(dark,0,.187,.404,4.349,.375,.807)
  f.box(dark,0,2.201,.404,4.349,.157,.807)
  f.block(0,.419,4.376,.838)
  for(let i=0;i<5;i++){
    const u=-2.164+i*1.082
    f.box(i%2?steel:dark,u,1.142,.377,.043,2.28,.754)
    if(i===4)continue
    for(let j=0;j<6;j++){
      const y=.381+.286*j
      f.box(blue,u+.541,y,.447,1.046,.028,.689)
      f.box(iron,u+.541,y,.789,1.05,.045,.02)
      f.lamp(0xe6f3fa,u+.541,y+.25,.714,1.007,.014,.026)
      for(let m=0;m<4;m++){
        const a=u+.157+.248*m,c=meals[(i*3+j*5+m)%8],n=(m+i*2+j)%3===1?1:2
        for(let l=0;l<n;l++){
          const h=y+.061+l*.093
          f.box(c,a,h,.533,.204,.082,.347)
          f.box(white,a,h+.042,.533,.219,.013,.359)
          f.box(white,a,h,.71,.094,.041,.013)
        }
        f.box(m===i?0xeac349:light,a,y,.805,.11,.041,.008)
      }
    }
  }
  for(let j=0;j<6;j++)f.box(0x585852,0,.067+.039*j,.821,4.277,.022,.009)
  const p=(u,y)=>f.point(u,y,.83)
  glass(r,[p(-2.154,.375),p(2.154,.375),p(2.154,2.149),p(-2.154,2.149)])
  for(const s of turns)
    marker(f,s>0?'ОБЕДЫ':'САЛАТЫ',dark,s*1.074,2.21,.821,1.509,.151)
}

function checkout(r){
  const {kit:k,height:h,zCounter:z}=r
  const back=display(r,0,-r.depth/2)
  const warm=0xd4a567
  desk(r,light,warm,1.631)
  for(const s of turns){
    const x=s*1.645
    k.box(iron,x,.081,z,1.633,.155,.793)
    k.box(white,x,.488,z,1.61,.71,.782)
    k.box(birch,x,.886,z,1.627,.164,.811)
    r.block(x,z,1.653,.844)
    const gap=h-2.42
    k.rod(white,x,h-gap/2,z,.019,gap,.019)
    k.rod(white,x,2.424,z,.11,.08,.11)
    k.ball(white,x,2.237,z,.462,.405,.462)
    k.rod(white,x,2.123,z,.472,.159,.472)
    k.lamp(0xffedc4,x,2.033,z,.282,.019,.282)
  }
  // The tall bakery case and the lower island both face the main aisle.
  bakery(r,-1.647,.968,z+.117,1.592,2,true)
  const p=(u,v)=>[u,v,z+.374]
  glass(r,[p(-2.426,.961),p(-.871,.961),p(-.871,1.495),p(-2.426,1.495)])
  bakery(r,1.652,.968,z+.11,1.579,1,false)
  for(let l=0;l<3;l++){
    k.box(white,0,.192+l*.176,z+.446,1.534,.029,.218)
    for(let i=0;i<12;i++)
      k.box(meals[(i+l*3)%meals.length],-.676+i*.123,.247+l*.176,z+.46,.107,.081,.164)
  }
  espresso(k,-2.945,.849,-r.depth/2+.299,iron)
  back.box(oak,-2.816,.428,.278,2.16,.847,.537)
  back.block(-2.816,.282,2.206,.572)
  for(let i=0;i<4;i++)bottle(k,-2.398+.131*i,.853,-r.depth/2+.304,i)
  back.box(white,2.898,1.119,.053,1.146,2.226,.092)
  back.box(steel,2.477,1.139,.148,.176,.039,.096)
  marker(back,'Служебное помещение',white,2.898,1.592,.106,.939,.173,dark)
  for(const s of turns){
    const x=-1.882+s*.434
    picture(back,s<0?'dish-stand':'dish-sub',x,1.933,.117,.764,1.031,s+3,iron)
  }
  board(r,back,.433,1.994,.119,1.58,.919)
  marker(back,'ПРОСТАЯ ЕДА',green,.417,2.62,.121,2.18,.241)
}

function island(r){
  const k=r.kit,x=-1.582,z=.662
  r.block(x,z,.98,2.305)
  k.box(iron,x,.119,z,.841,.217,2.264)
  k.box(white,x,.488,z,.902,.713,2.245)
  k.box(birch,x,.923,z,.975,.171,2.309)
  for(const s of turns){
    for(let i=0;i<5;i++){
      const u=x+.211*s,v=z-.828+i*.413
      k.box(oak,u,1.039,v,.398,.061,.377)
      for(let j=0;j<2;j++)for(let q=0;q<2;q++){
        const a=u-.094+j*.188,b=v-.084+q*.17
        k.rod(white,a,1.079,b,.171,.025,.171)
        k.ball([0xd78e49,0xc9792d,0xaf6129][i%3],a,1.123,b,.145,.096,.137)
        k.box(white,a,1.17,b,.061,.012,.041)
      }
      k.box(white,u+s*.226,1.048,v,.017,.089,.147)
    }
  }
}

function preparation(r){
  const f=display(r,r.width/2-.022,-1.968,-pi/2)
  f.box(0xbd8d5d,0,.449,.294,2.338,.898,.565)
  f.box(oak,0,.926,.351,2.412,.057,.688)
  f.block(0,.359,2.409,.698)
  for(const s of turns){
    const u=.631*s
    f.box(white,u,1.127,.349,.566,.339,.451)
    f.box(dark,u-.059,1.123,.584,.394,.227,.03)
    f.box(iron,u+.198,1.141,.589,.079,.226,.033)
    f.box(blue,u+.201,1.194,.611,.063,.071,.011)
    f.box(white,u+.201,1.095,.612,.043,.039,.011)
    f.box(birch,s*1.166,1.91,.533,.055,2.004,.068)
  }
  // The wooden louvres occupy the upper part of the microwave partition.
  for(let j=0;j<14;j++){
    const a=1.84+.785*j/13
    f.box(birch,0,a,.364,2.336,.043,.044,0,-.224)
  }
  marker(f,'Разогрев блюд',coffee,0,2.27,.553,1.212,.223)
}

function eastWindows(r){
  const side=display(r,r.width/2,2.544,-pi/2)
  side.label('kitchen52brick',350,196,(ctx,w,h)=>{
    ctx.fillStyle='#77462d'
    ctx.fillRect(0,0,w,h)
    for(let y=0;y<14;y++)for(let x=-1;x<8;x++){
      ctx.fillStyle=['#a65a32','#b57149','#af603a','#964829'][(y*x+y+x+9)%4]
      ctx.fillRect(x*48+(y%2)*24,y*14,46,12)
    }
  },0,r.height/2,.016,6.042,r.height)
  for(let i=-1;i<=1;i++){
    const u=i*1.982
    side.box(iron,u,1.722,.05,1.518,2.09,.063)
    autumn(r,...side.point(u,1.716,.095),1.416,1.997,i,side.yaw)
    side.box(0xdac6a0,u,2.529,.111,1.427,.409+.077*i,.025)
    side.box(steel,u,2.757,.122,1.5,.052,.059)
    side.box(white,u,.664,.16,1.543,.051,.23)
    side.box(white,u,.337,.126,1.22,.47,.194)
    for(let j=-5;j<=5;j++)side.box(0xd4d3cb,u+j*.097,.339,.225,.013,.445,.023)
  }
  side.block(0,.132,5.875,.264)
}

function table(r,x,z,guests){
  const k=r.kit
  k.box(coffee,x,.777,z,1.174,.065,.709)
  r.block(x,z,1.181,.717)
  for(const s of turns){
    for(const i of turns)k.box(iron,x+.511*i,.382,z+s*.294,.041,.757,.045)
    const v=z+s*.712
    k.box(birch,x,.451,v,.505,.049,.483)
    k.box(birch,x,.814,v+.212*s,.492,.206,.047,0,0,s*.064)
    for(const i of turns){
      k.box(iron,x+i*.236,.452,v+s*.221,.027,.884,.027)
      k.box(iron,x+i*.236,.218,v-s*.208,.027,.435,.027)
    }
    r.block(x,v,.526,.492)
    if(guests){
      ;(r.waiting??=[]).push({x,z:v,yaw:s>0?0:pi,seated:.476,phase:1.55+s*.157,speed:0,
        variant:s===1?18:11,table:{snack:false,side:s,height:.809,distance:.712}})
      k.rod(white,x,.832,z+s*.181,.264,.039,.264)
      k.rod(meals[s+2],x,.86,z+s*.181,.185,.029,.185)
    }
  }
  plant(k,x+.379,.817,z,.409)
  k.box(0xaa703c,x-.375,.887,z,.148,.151,.093)
  k.box(white,x-.375,.96,z,.123,.048,.03)
}

export function kitchenRoom52(r){
  checkout(r)
  chillers(r,-r.depth/2)
  island(r)
  preparation(r)
  eastWindows(r)
  table(r,r.width/2-1.128,.801,false)
  table(r,r.width/2-1.128,3.575,true)
  table(r,-1.553,3.853,false)
  closeGlass(r)
}
