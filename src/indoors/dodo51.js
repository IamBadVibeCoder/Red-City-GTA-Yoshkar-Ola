import {desk,display} from './retail-fixtures.js'
import {board,marker,picture} from './restaurant-art.js'
import {autumn} from './graphics.js'
import {takeaway} from './food-display.js'

const white=0xefe9dc,gray=0xa9a5a1,dark=0x302e2e,orange=0xe37328,oak=0xd6a062,
  steel=0xaba9a4,yellow=0xf6c02f,teal=0x088479,warm=0xffd08b,roan=0x996733
const pi=Math.PI,both=[-1,1]

// Projected brick piers and the running bond at the service counter. All
// four faces reuse the same small region in the room's procedural atlas.
function tiles(f,key,c,x,y,z,w,h,rows,cols){
  f.label('bond51'+key,cols*48,rows*23,(g,a,b)=>{
    g.fillStyle=c
    g.fillRect(0,0,a,b)
    for(let i=0;i<rows;i++){
      const p=i*23
      g.fillStyle='rgba(20,18,16,.47)'
      g.fillRect(0,p,a,1.5)
      for(let j=0;j<=cols;j++)g.fillRect(48*j-(i%2)*24,p,1.7,23)
      g.fillStyle='rgba(255,249,230,.23)'
      g.fillRect(0,p+2,a,1.34)
    }
  },x,y,z,w,h)
}

function column(r,x,z,c,color){
  const k=r.kit,h=r.height
  k.box(color,x,h*.5,z,.673,h,.676)
  k.box(gray,x,.074,z,.698,.148,.699)
  for(const a of [0,pi/2,pi,-pi/2]){
    const f=display(r,x,z,a)
    tiles(f,'pier'+c,c,0,h*.5+.068,.343,.677,h-.136,24,3)
    if(a===0){
      f.box(ash,0,1.054,.358,.214,.114,.024)
      for(const s of both)f.rod(dark,s*.047,1.054,.377,.067,.018,.067,0,0,pi/2)
    }
  }
  r.block(x,z,.707,.707)
}
const ash=0x696362

function glassCorner(r){
  const {width:w,depth:d}=r
  const side=display(r,w*.5,0,-pi/2)
  const pane=(f,n,left,right)=>{
    const step=(right-left)/n
    f.box(dark,(left+right)*.5,1.533,.051,right-left,2.824,.085)
    for(let j=0;j<n;j++){
      const u=left+step*(j+.5)
      autumn(r,...f.point(u,1.524,.105),step-.057,2.658,j%3,f.yaw)
      f.box(iron,u,2.351,.121,step,.052,.04)
      f.box(dark,u-step*.5,1.527,.112,.059,2.686,.093)
    }
    f.box(ash,(left+right)*.5,.169,.114,right-left,.041,.203)
  }
  pane(side,6,-d/2+.116,d/2-.117)
  const front=display(r,0,d*.5,pi)
  for(const s of both)pane(front,5,s<0?-w/2+.133:1.101,s>0?w/2-.133:-1.101)
}
const iron=0x414244

function kitchen(r,cooker,pizza){
  const {zCounter:z,kit:k,height:h,depth:d}=r
  const wall=display(r,0,-d*.5),f=display(r,0,z)
  desk(r,steel,white,6.879)
  tiles(f,'counter','#898582',0,.522,.382,6.862,.813,7,26)
  // The checkerboard apron is flush with the pale tiles in the dining area.
  for(let i=-9;i<=9;i++)for(let j=0;j<4;j++){
    const c=[0xbab4ac,0x514f50,0xe3dbce,0x827d78,0xd1c7bb][(46+i*3+j*2+i*j)%5]
    k.box(c,i*.382,.0019,z+.669+j*.382,.377,.004,.377)
  }
  wall.box(steel,0,.549,.321,7.416,1.083,.61)
  tiles(wall,'kitchen','#eae8de',0,1.891,.022,7.552,1.921,12,24)
  for(const x of [-2.149,-.902])cooker(wall,x,1.09,.397,1.169)
  for(const x of [.701,2.074]){
    wall.box(steel,x,1.472,.247,1.184,.062,.438)
    for(let j=0;j<5;j++)wall.box(j%2?white:oak,x+.178,1.531+j*.055,.246,.527,.051,.448)
    wall.box(gray,x-.37,1.632,.278,.154,.242,.28)
  }
  wall.box(iron,-2.974,1.746,.762,.049,1.48,.086)
  for(const s of both){
    f.box(iron,s*3.415,1.99,0,.067,1.961,.066)
    f.box(iron,s*2.091,1.97,-.162,.054,1.937,.067)
    f.box(white,s*2.673,1.409,-.044,.045,.821,.056)
    const x=s*2.632
    f.box(iron,x,2.173,.103,1.417,.341,.079)
    marker(f,s<0?'ЗАКАЗ':'ВЫДАЧА',dark,x,2.167,.151,1.331,.279)
    wall.lamp(0xffefd6,s*1.899,h-.101,.924,3.682,.072,.126)
  }
  for(let i=-3;i<=3;i++){
    const x=i*.993
    f.box(iron,x,2.663,-.136,1.006,.626,.165)
    if(i===-1||i===2)board(r,f,x,2.663,-.046,.956,.578)
    else picture(f,i===-2?'dish-sub':i===1?'dish-stand':'dish-pizza',x,2.663,-.047,.978,.577,i+3,dark)
  }
  f.box(iron,0,3.007,-.126,7.025,.058,.197)
  pizza(f,-1.514,1.032,-.041,false)
  takeaway(k,1.817,1.021,z,orange,3)
  // Small sanitiser pedestal next to the till, clear of the main approach.
  const pad=display(r,-2.641,z+1.692)
  pad.box(oak,0,.753,0,.508,1.497,.216)
  pad.box(steel,0,.028,0,.622,.056,.485)
  pad.box(white,0,1.053,.201,.232,.441,.197)
  pad.box(dark,0,.844,.22,.141,.029,.087)
  marker(pad,'ЧИСТЫЕ РУКИ',roan,0,1.382,.119,.473,.123)
  pad.block(0,.068,.607,.524)
}

function lamp(k,h,x,z){
  k.rod(orange,x,h-.056,z,.138,.101,.132)
  k.rod(dark,x,h-.397,z,.014,.714,.014)
  k.flare(steel,x,h-.819,z,.479,.253,.479)
  k.lamp(warm,x,h-.958,z,.43,.018,.43)
}

function table(r,x,z,guest){
  const {kit:k}=r
  k.box(steel,x,.028,z,.416,.055,.444)
  k.box(ash,x,.411,z,.103,.763,.102)
  k.box(oak,x,.787,z,1.143,.053,.803)
  for(const s of both)k.box(0xc58a4d,x,.815,z+s*.181,1.14,.005,.021)
  lamp(k,r.height,x,z)
  r.block(x,z,1.16,.83)
  for(const s of both){
    const u=z+s*.762
    k.box(orange,x,.412,u,1.274,.135,.51)
    k.box(0x9f9694,x,.792,u+s*.246,1.277,.671,.115,0,0,-s*.104)
    for(const a of both){
      const q=x+a*.57
      k.box(white,q,.211,u,.041,.409,.046)
      k.box(white,q,.035,u,.056,.058,.524)
      k.box(white,q,.62,u+s*.264,.046,1.013,.044,0,0,-s*.103)
      k.box(white,q,.34,u,.052,.043,.547)
    }
    r.block(x,u,1.293,.624)
    if(guest){
      ;(r.waiting??=[]).push({x,z:u,yaw:s>0?0:pi,phase:x+.27*s,seated:.471,speed:0,
        variant:s===1?10:17,table:{snack:true,side:s,height:.817,distance:.762}})
      k.rod(s>0?orange:white,x+.246*s,.924,z+.226*s,.096,.215,.096)
      k.rod(white,x+.246*s,1.033,z+.226*s,.11,.015,.11)
    }
  }
  if(guest){
    k.box(white,x,.834,z,.553,.035,.507)
    k.rod(0xbe7528,x,.866,z,.426,.037,.426)
    k.rod(0xffcc61,x,.889,z,.382,.018,.382)
    for(let i=0;i<7;i++)k.rod(0xc84a2a,x+.13*Math.cos(i),.903,z+.129*Math.sin(i),.072,.014,.072)
  }else{
    k.box(roan,x+.316,.879,z,.124,.138,.097)
    k.box(white,x+.316,.954,z,.099,.042,.083)
  }
}

function play(r){
  const k=r.kit,x=-r.width/2+1.732,z=-r.depth/2+1.39
  k.box(teal,x,.024,z,3.272,.048,2.619)
  for(const s of both){
    k.box(orange,x+s*1.589,.496,z,.127,.966,2.571)
    k.box(oak,x+s*1.589,1.012,z,.16,.07,2.62)
    for(let i=0;i<7;i++)k.box(white,x+s*1.589,1.541,z-1.189+i*.387,.035,1.086,.034)
    k.box(oak,x+s*1.589,2.094,z,.14,.072,2.613)
  }
  const toy=display(r,x,z)
  for(let i=-2;i<=2;i++){
    const h=(i+2)%3+1
    for(let j=0;j<h;j++)toy.box([orange,yellow,teal,white][(i+j+2)%4],i*.31,.194+j*.31,.062,.3,.301,.3)
  }
  toy.box(teal,0,1.72,-1.321,3.377,2.516,.085)
  marker(toy,'ИГРОВАЯ',teal,0,1.993,-1.269,1.74,.44)
  toy.box(oak,0,.29,1.284,3.268,.53,.106)
  toy.block(0,0,3.296,2.743)
}

// Sverdlova 32 has a shallow wrap-around window and a low ceiling.
// Four table clusters leave a straight sightline from the door to the till.
export function dodoHall51(r,cooker,pizza){
  const {kit:k,width:w,depth:d,height:h}=r
  glassCorner(r)
  kitchen(r,cooker,pizza)
  play(r)
  for(const s of both){
    column(r,s*3.659,2.282,s<0?'#e7b921':'#008383',s<0?yellow:teal)
    column(r,s*4.685,-2.978,s<0?'#068478':'#e8662e',s<0?teal:orange)
    const x=s*5.22
    k.box(roan,x,h-.033,.719,2.572,.062,5.396)
    k.box(0xddd4c6,x,h-.076,.719,2.493,.03,5.314)
    for(const z of [-.671,2.076]){
      table(r,x,z,z<0&&s<0)
      k.box(steel,x+.741*s,h-.097,z,.491,.047,.481)
      for(let i=-3;i<=3;i++)k.box(ash,x+.741*s+.06*i,h-.124,z,.028,.011,.448)
    }
    for(let i=0;i<5;i++){
      const z=3.639-i*1.752
      k.rod(white,s*2.787,h-.095,z,.162,.178,.162)
      k.lamp(0xffefce,s*2.787,h-.187,z,.122,.019,.122)
    }
  }
  // Slim window bar and four high stools on the corner glazing.
  const x=w/2-.47
  k.box(oak,x,1.073,.07,.622,.072,5.617)
  for(let i=-2;i<3;i+=2)k.box(ash,x,.554,i*1.243,.086,1.029,.087)
  r.block(x,.07,.644,5.691)
  for(let i=0;i<4;i++){
    const z=(i-1.5)*1.327
    k.rod(oak,x-.674,.762,z,.454,.077,.454)
    for(const s of both)for(const a of both)k.box(gray,x-.682+s*.142,.367,z+a*.142,.04,.733,.04)
    r.block(x-.68,z,.451,.455)
  }
  const wall=display(r,-w/2,.447,pi/2)
  tiles(wall,'brick','#d67724',-1.219,h*.5,.024,5.342,h,25,19)
  picture(wall,'dish-pizza',-1.35,1.845,.091,1.554,1.424,1,dark)
  table(r,-w/2+1.245,1.326,false)
}
