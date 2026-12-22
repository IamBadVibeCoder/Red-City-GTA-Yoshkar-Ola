import {festivalBanquet} from './festival70.js'
import {display,desk} from './retail-fixtures.js'
import {plant,bottle,espresso} from './food-display.js'
import {marker,picture,board} from './restaurant-art.js'
import {brick,match,kilim} from './restaurant-decor.js'
import {seaside} from './restaurant-garden.js'
import {boulevardCafe} from './restaurant-boulevard.js'
import {autumn} from './graphics.js'

const pi=Math.PI,sides=[-1,1]
const dark=0x251d1a,wood=0x4c2b1d,honey=0xb57c40,cream=0xffeed3,linen=0xefe9d8

function windowBay(r,f,x,w,curtains){
  autumn(r,...f.point(x,1.814,.093),w,2.411,x<0?-1:1,f.yaw)
  for(const s of [-1,0,1])f.box(cream,x+s*w/2,1.814,.111,.084,2.471,.079)
  for(const y of [.613,2.372,3.015])f.box(cream,x,y,.121,w+.147,.077,.099)
  f.box(cream,x,.589,.139,w+.19,.065,.247)
  if(!curtains)return
  f.rod(honey,x,3.162,.184,.042,w+.352,.043,0,pi/2)
  for(const s of sides){
    for(let i=0;i<5;i++){
      const c=i%2?linen:0xfff9f0
      const u=x+s*(w/2-.012-i*.068),v=.184+.038*(i%2)
      f.box(c,u,2.214,v,.107,1.906,.076,0,.135*s)
      f.box(c,u+.035*s,.788,v,.107,.991,.077,0,-.179*s)
    }
    f.box(honey,x+s*(w/2-.018),1.277,.268,.406,.054,.047)
  }
}

function counter(r,body,cap){
  const {depth:d,profile:p,zCounter:z}=r
  const back=display(r,0,-d/2),front=display(r,0,z)
  desk(r,body,cap,4.412)
  for(const s of sides){
    const x=s*1.691
    back.box(body,x,.503,.261,1.333,1.006,.522)
    back.box(cap,x,1.017,.278,1.371,.053,.555)
    back.block(x,.256,1.371,.537)
    if(s<0)espresso(back,x,1.044,.242,p.accent)
    else plant(back,x,1.043,.241,.694)
    for(let j=0;j<2;j++){
      const y=1.844+j*.409
      back.box(wood,x,y,.197,1.335,.054,.34)
      back.lamp(0xffdb94,x,y-.044,.257,1.25,.028,.1)
      for(let l=0;l<7;l++)bottle(back,x+(l-3)*.153,y+.029,.178,l+5*j)
    }
  }
  board(r,back,0,1.793,.168,1.821,1.076)
  back.box(wood,0,1.793,.08,1.929,1.173,.137)
  marker(back,r.tenant.name,p.accent,0,2.897,.165,4.752,.545)
  back.box(cap,0,2.897,.077,4.852,.654,.137)
  return {front,back}
}

function drum(k,x,y,z,h,c){
  k.rod(dark,x,(h+y)/2,z,.022,h-y,.022)
  k.rod(c,x,y,z,.732,.366,.732)
  k.rod(cream,x,y-.185,z,.678,.025,.678)
  k.lamp(0xffedb5,x,y-.206,z,.243,.047,.236)
}
function divider(r,x,z,base,span=1.936){
  const f=display(r,x,z,pi/2)
  f.box(base,0,.443,0,span,.877,.376)
  f.block(0,0,span,.39)
  f.box(wood,0,.888,0,span+.036,.055,.403)
  for(let i=0;i<5;i++)plant(f,(i-2)*span*.191,.907,0,.56+.093*Math.cos(i))
}

function pubArch(f,x){
  f.box(dark,x,1.484,.068,1.684,1.72,.123)
  for(let i=0;i<18;i++){
    const a=pi*(i+.5)/18
    f.box(wood,x+.827*Math.cos(a),2.325+.827*Math.sin(a),.131,.103,.155,.185,0,a)
    f.box(dark,x+.406*Math.cos(a),2.325+.406*Math.sin(a),.041,.816,.15,.043,0,a)
  }
  for(const s of sides)f.box(wood,x+s*.822,1.49,.133,.119,1.731,.187)
  for(let j=0;j<3;j++){
    const y=1.133+j*.504
    f.box(wood,x,y,.163,1.602,.051,.302)
    for(let i=-4;i<=4;i++){
      const a=x+i*.162,h=.292+.059*Math.cos(i+j)
      f.box([0x975743,0x806638,0x6e3c2a,0x755049][(4+i+3*j)%4],a,y+.027+h/2,.137,.134,h,.164)
      f.box(honey,a,y+.105,.226,.13,.025,.016)
    }
  }
}
function chester(r){
  const {kit:k,width:w,depth:d,height:h}=r
  const {front,back}=counter(r,wood,honey)
  for(let i=-9;i<=9;i++)front.box(dark,i*.224,.427,.388,.054,.551,.038)
  for(const x of [-1.483,1.483]){
    front.rod(honey,x,1.267,-.048,.088,.534,.088)
    for(const a of [-1,0,1]){
      const u=x+.113*a
      front.rod(honey,u,1.485,.041,.057,.237,.057,0,0,pi/2)
      front.rod(dark,u,1.599,.084,.049,.19,.049)
    }
  }
  front.box(wood,0,h-.409,0,5.301,.287,.732)
  front.lamp(0xffcc88,0,h-.558,.078,5.092,.029,.21)
  const left=display(r,-w/2,0,pi/2),right=display(r,w/2,0,-pi/2)
  brick(back,-w*.316,h/2,.028,5.31,h,true)
  for(let i=-1;i<=1;i++){
    const x=i*d*.316
    brick(left,x,h/2,.028,d*.317,h,true)
    windowBay(r,right,x,3.224,false)
    const a=x-1.071
    pubArch(left,a)
    if(i===0){
      const u=x+.997
      left.rod(honey,u,2.087,.135,.822,.104,.822,0,0,pi/2)
      left.rod(cream,u,2.087,.197,.734,.039,.734,0,0,pi/2)
      for(let j=0;j<12;j++){
        const a=j*pi/6
        left.box(dark,u+.313*Math.cos(a),2.087+.313*Math.sin(a),.223,.049,.023,.021,0,a)
      }
      left.box(dark,u+.112,2.14,.239,.278,.029,.013,0,.46)
      left.box(dark,u-.042,2.022,.239,.186,.033,.014,0,.991)
    }else match(left,x+.936,2.377,.157)
    for(const side of sides){
      const at=x+side*d*.158
      right.box(cream,at,1.894,.163,.149,3.788,.161)
      left.box(wood,at,1.894,.1,.152,3.788,.18)
    }
    drum(k,5.877,2.626,x,h,0xe8c78b)
    drum(k,-5.572,2.71,x,h,0x6c4830)
    k.box(wood,0,h-.089,x,w,.166,.208)
  }
  left.box(dark,0,.364,.103,d,.72,.218)
  right.box(0xf0dda9,0,h*.5,.029,d,h,.047)
  back.box(0xf2deb7,5.481,h*.5,.038,5.493,h,.061)
  for(const s of sides)back.box(cream,5.474,1.934,.113,.177,5.362,.12,0,.861*s)
  windowBay(r,back,5.471,2.528,false)
  for(const x of [-6.592,-4.33])pubArch(back,x)
  for(const s of sides){
    const x=s*3.544
    k.box(wood,x,h-.178,0,.278,.291,d)
    for(let j=-1;j<=1;j++)k.lamp(0xffe6bc,x,h-.347,j*3.63,.127,.056,.129)
  }
  for(const x of [3.482,7.573]){
    plant(back,x,0,.49,1.792)
    back.block(x,.438,.625,.821)
  }
  divider(r,4.987,2.035,wood,2.397)
}

function fireplace(f,u){
  brick(f,u,1.738,.085,3.681,3.474)
  f.box(dark,u,.659,.119,2.607,1.264,.131)
  f.box(wood,u,1.302,.167,2.912,.154,.356)
  for(const x of [-1,1]){
    for(let j=0;j<5;j++)for(let i=0;i<2;i++){
      const a=u+x*(.912+i*.176)+.025*Math.cos(j)
      f.rod(wood,a,.187+j*.165,.224,.182,.183,.182,0,0,pi/2)
      f.rod(honey,a,.187+j*.165,.319,.149,.015,.151,0,0,pi/2)
    }
  }
  for(let l=0;l<5;l++)f.rod(wood,u,.198+l*.076,.21,.122,1.29,.129,0,pi/2+.065*Math.sin(l))
  for(let i=-12;i<=12;i++){
    const t=.093+.134*Math.cos(3.21*i)+.234*(1-Math.abs(i)/13)
    f.ball(i%2?0xd14f17:0xff9227,u+.051*i,.488,.287,.075,.165+t,.065,0,.203*i)
  }
  f.lamp(0xf89b23,u,.432,.282,1.213,.076,.064)
  picture(f,'dish-supper',u,2.197,.141,2.331,1.424,0,dark)
}

function terrace(r){
  const {kit:k,width:w,depth:d,height:h,profile:p}=r
  const {back,front}=counter(r,0x823c2e,wood)
  brick(front,0,.42,.385,4.344,.566)
  fireplace(back,-4.78)
  picture(back,'dish-supper',4.581,2.101,.122,2.987,1.735,1,dark)
  for(const x of [3.171,4.137,5.073,6.042]){
    plant(back,x,0,.462,1.394)
    back.block(x,.382,.519,.719)
  }
  for(const s of sides){
    const wall=display(r,s*w/2,0,-s*pi/2)
    for(let j=-1;j<=1;j++)windowBay(r,wall,j*d*.316,3.674,true)
    const x=s*2.091
    for(const y of [h-.121,h-.571])k.box(p.accent,x,y,0,.071,.074,d)
    for(let j=0;j<19;j++)
      k.box(p.accent,x,h-.345,d*((j+.5)/19-.5),.05,.852,.044,0,0,j%2?1.011:-1.011)
    k.box(cream,s*5.594,h-.248,0,3.088,.093,d,0,-s*.124)
    for(let i=0;i<4;i++){
      const z=(i-1.5)*3.041+.089,x=s*3.592,y=2.618+(i%2)*.178
      k.rod(dark,x,(h+y)/2,z,.015,h-y,.015)
      k.flare(0xe9aa58,x,y,z,.588,.33,.588)
      for(let j=0;j<15;j++){
        const a=j*2*pi/15
        k.box(0xffd998,x+.237*Math.sin(a),y,z+.237*Math.cos(a),.025,.361,.024,a,0,-.422)
      }
      k.lamp(0xffdd94,x,y-.176,z,.317,.046,.319)
      drum(k,s*5.909,2.676,z,h,linen)
    }
  }
  for(const z of [-3.352,3.271]){
    const f=display(r,0,z)
    match(f,-2.564,2.592,.012)
    f.box(dark,-2.564,3.215,0,.048,.482,.065)
  }
}

function clustered(k,x,z,h){
  const y=h-.953
  k.rod(dark,x,h-.442,z,.061,.975,.061)
  k.rod(honey,x,y,z,.311,.087,.311)
  for(let i=0;i<6;i++){
    const a=i*pi/3,X=Math.sin(a),Z=Math.cos(a)
    k.box(dark,x+X*.241,y,z+Z*.241,.038,.045,.513,a)
    k.rod(dark,x+X*.497,y+.089,z+Z*.497,.056,.174,.056)
    k.flare(cream,x+X*.497,y+.206,z+Z*.497,.213,.174,.213)
    k.lamp(0xfff1bc,x+X*.497,y+.111,z+Z*.497,.15,.028,.154)
  }
}
function nairi(r){
  const {kit:k,width:w,depth:d,height:h}=r
  const {front,back}=counter(r,wood,0xb8895b)
  for(let j=-5;j<=5;j++)front.box(0x875130,.392*j,.425,.384,.352,.501,.023)
  for(const s of sides){
    const a=s*5.171
    if(s<0)picture(back,'hills',a,1.862,.117,3.951,2.501,0,wood)
    else for(const i of [-1,0,1]){
      const u=a+i*1.297
      back.box(wood,u,1.713,.077,1.222,2.96,.141)
      back.lamp(0xf9cf91,u,1.713,.155,1.057,2.687,.034)
      kilim(back,u,1.713,.181,.971,2.545)
    }
    back.box(wood,a,.413,.321,3.97,.821,.646)
    back.block(a,.321,3.97,.646)
    for(let i=-3;i<=3;i++)plant(back,a+.549*i,.818,.317,.718)
    const wall=display(r,s*w/2,0,-s*pi/2)
    wall.box(wood,0,.425,.066,d,.853,.128)
    for(let j=-1;j<=1;j++){
      const u=j*d*.302
      windowBay(r,wall,u,2.428,true)
      const x=s*5.719
      drum(k,x,2.764,u,h,0xc0ad8e)
      for(let i=0;i<8;i++){
        const a=i*pi/4
        k.box(dark,x+.246*Math.sin(a),3.051,u+.246*Math.cos(a),.023,.712,.023,a,0,-.417)
      }
      k.box(wood,s*w/4,h-.153,u,w*.513,.146,.178)
      for(const orient of sides)
        k.box(wood,s*w/4,h-.102,u,.151,.117,Math.hypot(w/2,d*.3),orient*Math.atan2(w/2,d*.3))
    }
    k.box(wood,s*2.531,h-.141,0,.146,.187,d)
    for(const u of [-2.476,2.561])clustered(k,s*2.531,u,h)
    divider(r,s*4.767,s<0?-.47:1.877,wood)
  }
}

export function addressHall(r){
  switch(r.profile.house){
    case 'festival70':festivalBanquet(r,counter);break
    case 'chester':chester(r);break
    case 'nairi':nairi(r);break
    case 'terrace':terrace(r);break
    case 'shell':
      seaside(r)
      divider(r,-4.307,.946,0x235444,3.472)
      divider(r,4.951,-1.491,0x235444,2.291)
      break
    default:return boulevardCafe(r)
  }
  return true
}
