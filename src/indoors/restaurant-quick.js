import {boulevardPizza76} from './chavayna76.js'
import {ketchup67} from './ketchup67.js'
import {dodoHall51} from './dodo51.js'
import {display,desk} from './retail-fixtures.js'
import {espresso,plant,kitchen,griddle,bakery,takeaway,bottle} from './food-display.js'
import {glass,closeGlass} from './food-cases.js'
import {autumn} from './graphics.js'
import {restaurantPlan} from './restaurant-plan.js'
import {board,courtRibbon,marker,picture} from './restaurant-art.js'
import {menuPoint} from './restaurant-meal.js'
import {restaurantSeats,grass,largePlant} from './restaurant-seats.js'
import {foamArt} from './restaurant-latte.js'
import {deepHall} from './restaurant-coffee.js'
import {buffet} from './restaurant-line.js'

const pi=Math.PI,sides=[-1,1]
const white=0xf5ebdf,dark=0x2d2925,oak=0xc58b50,light=0xe0b57d,steel=0xa7aeb0,grassTone=0x72933b

function cooker(f,x,y,z,wide){
  f.box(steel,x,y+.298,z,wide,.583,.503)
  for(const s of sides){
    f.box(dark,x,y+.316+s*.132,z+.254,wide-.213,.213,.023)
    f.lamp(0xc66f29,x,y+.303+s*.132,z+.271,wide-.277,.139,.017)
    f.box(dark,x,y+.371+s*.132,z+.311,wide-.222,.027,.039)
    f.lamp(s>0?0x59dd96:0xef3d2c,x+wide*.458,y+.36+s*.132,z+.261,.038,.061,.014)
  }
  f.box(0x606465,x,y+.615,z,wide+.036,.049,.542)
}

function pizza(f,x,y,z,half){
  const n=half?2:4,size=.334
  for(let j=0;j<n;j++){
    f.box(0xe4c89e,x,y+.033+j*.068,z,size,.066,size)
    f.box(0xbf6834,x,y+.052+j*.068,z+.17,size-.012,.021,.015)
  }
  const h=y+n*.068+.02
  f.rod(0xd58034,x,h,z,.299,.032,.299)
  f.rod(0xffcb6e,x,h+.02,z,.254,.012,.254)
  for(let i=0;i<9;i++)f.rod(i%3?0xd54727:0x9e593a,x+.098*Math.sin(i*2.39),h+.032,z+.09*Math.cos(i*2.39),.045,.012,.045)
}

function fry(f,x,y,z,color,n){
  f.box(steel,x,y+.035,z,.269,.07,.224)
  f.box(color,x,y+.123,z,.146,.113,.088)
  f.box(white,x,y+.121,z+.045,.071,.036,.009)
  for(let j=0;j<n;j++)f.box(j%3?0xf9cf63:0xffae33,x+(j%8-3.5)*.014,y+.189+.027*Math.sin(j),z+Math.cos(j)*.027,.013,.121,.013,0,.062*(3-j%7))
}

function snack(f,profile,x,y,z,half=false){
  const {menu,accent}=profile
  if(menu==='pizza'||menu==='fusion')pizza(f,x,y,z,half)
  else if(menu==='stand'||menu==='deep')espresso(f,x,y,z,accent)
  else if(menu==='blin')griddle(f,x,y,z)
  else if(menu==='fast'||menu==='chick')for(let j=0;j<2;j++)fry(f,x-.114+j*.234,y,z,accent,13)
  else if(menu==='rings'){
    for(let i=0;i<4;i++){
      const a=x+(i%2-.5)*.169,b=z+(Math.floor(i*.5)-.5)*.153
      f.rod(0xb77832,a,y+.034,b,.143,.065,.143)
      f.rod(0xffedcd,a,y+.068,b,.135,.015,.135)
      f.rod(0x733e29,a,y+.079,b,.061,.009,.061)
    }
  }else if(menu==='sushi'||menu==='hanoi'){
    f.box(dark,x,y+.018,z,.514,.035,.268)
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      const a=x+(i-2.5)*.076,b=z+(j-.5)*.103
      f.rod(0x2a3d39,a,y+.067,b,.067,.067,.067)
      f.rod(white,a,y+.102,b,.061,.008,.061)
      f.rod(i%3?0xe8905c:0x82a749,a,y+.11,b,.023,.011,.029)
    }
  }else{
    f.box(steel,x,y+.025,z,.625,.046,.314)
    for(let j=-1;j<=1;j++){
      const a=x+j*.162
      f.ball(0xc88931,a,y+.066,z,.159,.079,.261)
      f.box(j?grassTone:0xec5730,a,y+.093,z,.156,.037,.196)
      f.ball(0xedbc64,a,y+.135,z,.148,.093,.259)
    }
  }
}

function counterfront(r,width){
  const {kit:k,zCounter:z,profile:p}=r
  const espresso=p.route==='espresso'
  desk(r,espresso?0xc2bdb2:p.accent,espresso?white:0x594a41,width)
  const f=display(r,0,z)
  const deep=p.house==='deep'
  const n=espresso?20:28
  for(let i=0;i<n;i++){
    const u=(i+.5)*width/n-width*.5
    k.box(deep?(i%2?0xa4764b:0x98603f):espresso?0xb1aba1:i%2?oak:light,u,.432,z+.395,width/n-.013,.592,.026)
  }
  f.lamp(0xffe6c6,0,.824,.399,width-.092,.032,.052)
  if(!deep)marker(f,r.tenant.name,p.accent,0,.452,.424,Math.min(width-.252,2.68),.497)
  if(espresso){
    espressoWall(r)
    bakery(r,-width*.336,1.015,z-.046,.832,2,true,false)
    takeaway(k,.488,1.016,z,p.accent,4)
  }else{
    const u=width*.318
    if(p.menu==='stand')bakery(r,-u,1.015,z-.026,.911,2,true,false)
    else if(['sub','sushi','fusion'].includes(p.menu))k.box(steel,-u,1.015,z,.926,.011,.512)
    else snack(f,p,-u,1.019,-.05)
    if(p.menu==='stand')snack(f,p,u,1.019,-.075)
    else{
      takeaway(k,u,1.026,z-.069,p.accent,4)
      k.box(dark,u+.091,1.021,z,.79,.023,.389)
    }
    const hot=p.menu==='sub'||p.menu==='sushi'||p.menu==='fusion'
    if(hot){
      const size=Math.min(1.75,width*.369)
      const x=-width*.5+size*.5+.039
      const fast=p.menu==='sub'
      kitchen(r,x,1.019,z-.041,size,fast?'salad':p.menu==='sushi'||p.menu==='fusion'?'sushi':'lunch')
      glass(r,[f.point(x-size/2,1.036,.324),f.point(x+size/2,1.036,.324),f.point(x+size/2,1.594,.15),f.point(x-size/2,1.594,.15)])
    }
  }
}

function espressoWall(r){
  const {width:w,depth:d,height:h,profile:p}=r
  const f=display(r,0,-d/2)
  const green=p.accent
  f.box(0xdedbcf,-1.11,.516,.314,1.993,.969,.625)
  f.box(0xa19788,-1.11,1.022,.308,2.039,.061,.638)
  espresso(f,-1.038,1.053,.327,green)
  for(const s of sides){
    for(let j=0;j<2;j++){
      const u=s*1.704,y=1.48+j*.458
      f.box(white,u,y,.163,1.074,.042,.326)
      f.lamp(0xffefca,u,y-.044,.239,1.034,.024,.064)
      if(j===0)takeaway(f,u-.327,y+.022,.174,green,5)
      else for(let i=-1;i<=1;i++)plant(f,u+.257*i,y+.024,.159,.375)
    }
  }
  marker(f,p.house==='deep'?'Deepdeep':r.tenant.name.toUpperCase(),green,0,2.809,.084,2.91,.427)
  board(r,f,.021,1.777,.124,1.659,.945)
  if(p.house==='deep')return deepHall(r)
  for(const s of sides){
    const x=s*w/2
    const u=display(r,x,0,-s*pi/2)
    if(p.kiosk){
      for(let j=-1;j<=1;j++){
        autumn(r,...u.point(j*1.94,1.531,.067),1.843,2.376,j+2,u.yaw)
        for(const a of sides)u.box(dark,j*1.94+a*.946,1.526,.117,.069,2.62,.109)
      }
      u.box(dark,0,.995,.123,6.019,.064,.128)
      u.box(dark,0,2.751,.127,6.019,.078,.164)
      if(s>0){
        u.box(light,0,1.026,.256,2.198,.071,.469)
        u.block(0,.27,2.19,.508)
        for(const j of sides){
          const a=j*.607
          u.rod(dark,a,.387,.827,.047,.737,.047)
          u.rod(oak,a,.748,.827,.361,.056,.361)
          u.rod(dark,a,.05,.827,.329,.048,.329)
          u.block(a,.827,.363,.363)
        }
      }else{
        u.box(0xaa8e68,0,.239,.272,1.781,.449,.541)
        u.box(white,0,.445,.341,1.844,.131,.516)
        u.box(white,0,.685,.199,1.833,.553,.156)
        u.block(0,.303,1.857,.613)
      }
    }else picture(u,'dish-stand',0,1.853,.164,1.916,1.278,0,dark)
    f.lamp(0xfff0d7,x*.491,h-.133,d*.462,.051,.041,d*.711)
  }
}

function quickWall(r){
  const {width:w,depth:d,height:h,profile:p}=r,mode=p.house
  const f=display(r,0,-d/2)
  const press=p.route==='court'
  const span=press?6.265:Math.min(7.085,w-.197)
  f.box(p.accent,0,h*.45,.072,span,h*.891,.131)
  f.box(0x272525,0,1.46,.163,span-.184,1.694,.074)
  f.box(steel,0,2.341,.208,span,.112,.284)
  f.lamp(0xffd5a8,0,2.282,.204,span-.112,.047,.243)
  marker(f,r.tenant.name,p.accent,0,press?2.865:2.706,.187,span-.195,press?.82:.562)
  board(r,f,0,1.77,.243,2.111,.987)
  for(const s of sides){
    const x=s*span*.329
    f.box(steel,x,.512,.248,1.676,1.014,.487)
    if(s<0&&p.menu!=='stand')cooker(f,x,1.019,.294,1.123)
    else snack(f,p,x,1.019,.319,true)
    picture(f,'dish-'+p.menu,x,1.962,.228,1.038,.532,s===1?1:0,dark)
  }
  if(press)return
  for(const s of sides){
    const wall=display(r,s*w/2,0,-s*pi*.5)
    const n=d>11.89?3:2
    for(let i=0;i<n;i++){
      const x=d*((i+.52)/n-.5)
      if(mode==='auto'){
        for(let l=-3;l<=3;l++){
          if(l===0)continue
          wall.box(l%2?0xa35b34:0x60843f,x+l*.269,1.643,.039,.41,3.892,.06,0,l%2?.818:-.818)
        }
      }
      if(mode==='lavash')picture(wall,'dish-'+p.menu,x,1.813,.167,.931,.845,i%2)
      else picture(wall,'dish-'+p.menu,x,1.824,.167,Math.min(2.128,d/n-.65),1.389,i%2)
    }
    if(mode==='auto'||mode==='milano'){
      const u=s*(w/2-.567)
      grass(r.kit,u,.13,1.024,14)
      r.block(u,.13,1.051,.514)
    }
    if(mode==='auto'){
      f.lamp(0xffe7be,s*w*.129,h-.109,d*.454,.059,.047,d*.86)
      for(let i=0;i<4;i++){
        const a=s*w*.257,b=(i+.39)*d/4
        f.rod(dark,a,h-.37,b,.018,.699,.018)
        f.flare(dark,a,h-.799,b,.446,.223,.446)
        f.lamp(0xffdda7,a,h-.913,b,.317,.029,.321)
      }
    }
    if(mode==='salad'){
      for(let i=-7;i<=7;i++)wall.box(i%2?grassTone:0xddad36,i*.864,.864,.033,.69,.129,.054)
    }
    if(mode==='milano'&&p.linear){
      for(let i=0;i<4;i++){
        const z=-(i+.55)*d*.25+d*.5
        r.kit.box(walnutColor,s*4.02,h-.45,z,.036,.879,.034)
        r.kit.lamp(0xffdc98,s*4.02,h-.878,z,.475,.394,.477)
      }
    }
    if(w>10.9&&!(p.separateCafe&&s<0))largePlant(r,s*(w/2-.788),r.zCounter+.548)
  }
}
const walnutColor=0x703e27

function terminal(r){
  const x=1.953,z=r.depth/2-3.372
  const f=display(r,x,z)
  f.box(steel,0,.059,0,.556,.117,.382)
  f.box(white,0,.77,0,.39,1.456,.208)
  f.box(dark,0,1.418,0,.659,.989,.215)
  f.box(white,0,1.434,.111,.595,.901,.047)
  board(r,f,0,1.471,.139,.55,.759,true)
  f.box(dark,0,.787,.124,.215,.091,.087)
  f.lamp(0x7fda79,0,.797,.174,.159,.024,.011)
  f.block(0,0,.661,.389)
  menuPoint(r,x,z+.881)
}

function separate(r){
  const {kit:k,zCounter:back}=r,x=-5.85,z=back+2.068
  k.box(oak,x,.552,z,3.947,1.104,.614)
  k.box(white,x,1.14,z,4.031,.066,.661)
  k.lamp(0xffd896,x,.974,z+.32,3.979,.058,.037)
  r.block(x,z,4.056,.677)
  bakery(r,x-.749,1.181,z,1.474,2,true,false)
  espresso(k,x+.462,1.177,z-.031,0x19583e)
  const f=display(r,x,z)
  f.box(r.profile.accent,0,2.413,0,3.763,.681,.189)
  marker(f,'Кофейня',r.profile.accent,0,2.413,.103,3.692,.626)
  ;(r.hosts??=[]).push({x:x-.045,z:z-.766,job:'outlet',apron:true,variant:17,
    yaw:pi,speed:0,seller:r.tenant,clerkName:'Бариста'})
  menuPoint(r,x,z+1.566,r.tenant,'stand')
  for(const s of sides){
    f.box(dark,s*1.767,1.732,-.216,.061,1.562,.067)
    for(let j=0;j<2;j++){
      const u=s*(j+.5)*.895
      f.rod(dark,u,.411,.734,.068,.771,.068)
      f.rod(dark,u,.044,.734,.353,.071,.353)
      f.rod(0xb66b2b,u,.832,.734,.425,.077,.425)
      f.block(u,.734,.433,.428)
    }
  }
}

// A mall tenant becomes the central counter when arriving from the directory.
// The remaining seven units share the same floor; buying from their actual
// menus doesn't allocate another room or change the exit to the atrium.
function arcade(r){
  const {depth:d,width:w,height:h}=r
  const units=r.door.tenants.filter(t=>t!==r.tenant).map(t=>[t,restaurantPlan(r.door,t)])
    .filter(([,p])=>p?.route==='court')
  const locations=[[-4.957,-d/2,0],[4.957,-d/2,0],[-8.462,-d/2,0],[8.462,-d/2,0],
    [-w/2,-.927,pi/2],[w/2,-.927,-pi/2],[-w/2,2.817,pi/2]]
  for(let i=0;i<Math.min(locations.length,units.length);i++){
    const [seller,p]=units[i],f=display(r,...locations[i])
    const panel={tenant:seller,profile:p,shop:r.shop,scene:r.scene}
    f.box(p.accent,0,1.621,.118,3.426,3.242,.231)
    f.box(dark,0,1.421,.253,3.17,1.819,.081)
    for(const s of sides)f.box(white,s*1.655,1.306,.692,.078,2.61,1.142)
    f.box(white,0,.514,1.179,3.287,1.028,.544)
    f.box(light,0,1.058,1.179,3.337,.057,.612)
    for(let j=0;j<14;j++)f.box(j%2?oak:light,(j-6.5)*.216,.53,1.464,.207,.762,.048)
    f.lamp(0xffdea6,0,.122,1.472,3.246,.05,.048)
    f.lamp(0xffefe1,0,2.32,.571,3.068,.054,.629)
    f.box(p.accent,0,2.773,.799,3.336,.797,1.208)
    marker(f,seller.name,p.accent,0,2.763,1.411,3.206,.704)
    board(panel,f,-.579,1.753,.311,1.741,.847)
    picture(f,'dish-'+p.menu,.951,1.803,.347,.987,.696,0,dark)
    snack(f,p,.616,1.086,1.139,true)
    f.box(dark,-.862,1.331,1.192,.463,.621,.112)
    board(panel,f,-.862,1.343,1.251,.426,.526,true)
    if(i===4||i===5){
      // Staff stay behind the two transverse booths, never on a queue lane.
      // Keep space between the counter and wall for their real footprints.
      f.block(0,.053,3.421,.163)
      f.block(0,1.198,3.421,.567)
      for(const s of sides)f.block(s*1.65,.53,.092,.935)
      const [x,,z]=f.point(0,0,.526)
      ;(r.hosts??=[]).push({x,z,job:'outlet',seller,apron:true,variant:i===4?8:17,
        yaw:pi-f.yaw,speed:0,clerkName:'Касса'})
    }else f.block(0,.819,3.421,1.368)
    const [x,,z]=f.point(0,0,2.268)
    menuPoint(r,x,z,seller,p.menu)
  }
  courtRibbon(r,-1.367,3.961,-2.131,3.49,.897)
  const sign=display(r,w/2,2.73,-pi/2)
  sign.box(dark,0,2.415,.093,2.891,2.69,.184)
  marker(sign,'ЭССЕН',0xbe1757,0,3.328,.198,2.808,.696)
  picture(sign,'dish-'+r.profile.menu,0,2.047,.189,2.736,1.653,0,dark)
  r.kit.box(steel,w/2-.422,.431,2.73,.784,.872,2.625)
  r.block(w/2-.422,2.73,.804,2.634)
  for(let i=0;i<3;i++)plant(sign,(i-1)*.84,.867,.422,1.195)
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
    const x=i*2.659,z=(j-1)*3.803
    const k=r.kit
    for(const s of sides)k.box(dark,x+s*.624,h-.29,z,.012,.58,.012)
    k.lamp(0xffffeb,x,h-.601,z,1.495,.056,.156)
  }
}

export function restaurantQuick(r){
  if(r.profile.code==='ketchup67')return ketchup67(r)
  const p=r.profile
  if(p.route==='buffet'){
    buffet(r)
    restaurantSeats(r)
    return closeGlass(r)
  }
  if(p.cornerPizza){
    dodoHall51(r,cooker,pizza)
    terminal(r)
    return closeGlass(r)
  }
  counterfront(r,p.route==='espresso'?Math.min(4.49,r.width-.59):Math.min(5.773,r.width-.53))
  if(p.boulevardPizza76)boulevardPizza76(r,cooker)
  else if(p.route!=='espresso')quickWall(r)
  if(p.route==='court')arcade(r)
  else if(p.separateCafe)separate(r)
  if(p.orderLine&&r.width>9.604)terminal(r)
  if(p.house==='like'&&p.route==='espresso'&&!p.kiosk)foamArt(r)
  restaurantSeats(r)
  closeGlass(r)
}
