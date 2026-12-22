import {desk,display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {glass,closeGlass} from './food-cases.js'
import {plant,bakery,espresso} from './food-display.js'
import {text} from './press.js'

const white=0xefece7,steel=0xa7a8aa,wood=0xb88b5a,walnut=0x704835,ink=0x28272a
const blue=0x1956a3,red=0xae2c24,green=0x3e7357,half=Math.PI/2,pair=[-1,1]
const base={h:3.23,color:0xefeee8,rib:0xbab9af,ceiling:0xf7f7f5,tiles:0xd9d3c4,grid:.605,evidence:'part'}

export function nagornyPlan50(t){
  const key=t.nagorny50
  if(key==='pharmacy41'||key==='pharmacy33'){
    const corner=key==='pharmacy41'
    return {...base,family:'dispensary',code:'maxavit',accent:0xc52c33,side:corner?1:-1,evidence:'hall',
      w:corner?5.901:6.11,d:corner?8.936:7.208,tiles:corner?0x674d42:0xdfdbcf,linear:true}
  }
  if(key==='ples')return {...base,family:'beauty',mode:'home',code:'ples',evidence:'hall',w:8.278,d:9.83,
    h:3.281,color:0xefe1c0,accent:0x9d8163,shelf:0xeeeae4,trim:ink,tiles:0xd8d0c3,ceiling:0xf2f2ef,
    glow:0xeff5ff,side:1,variation:1,wood:false,linear:true}
  if(key==='services'&&t.type==='shoe_repair')return {...base,family:'workroom',code:'passage53',nagornyRoom:true,
    color:0xf6edd7,w:5.2,d:10.264,accent:green,tiles:0xe4d6bb}
  if(key==='services'&&t.type==='office'){
    const dimex=t.name==='Dimex'
    return {...base,family:'workroom',code:dimex?'dimex':'clipso',nagornyRoom:true,
      w:5.2,d:6.41,accent:dimex?blue:0x53372c,tiles:dimex?0xcdad83:0xad8460,linear:!dimex,
      wood:true,evidence:dimex?'hall':'analogue'}
  }
  if(key==='pies'||key==='furniture'&&t.type==='fast_food'){
    const pies=key==='pies'
    return {...base,family:'food',code:pies?'pies17':'express53',nagornyRoom:true,w:pies?7.34:6.153,
      d:pies?7.81:6.691,accent:pies?0x6a3721:0x953631,color:pies?0xf9f4e3:0xf7e4c5,
      tiles:pies?0xd4cbbc:0xc7b19c,evidence:pies?'hall':'analogue'}
  }
}

function door(f,title,color,level=false){
  f.box(steel,0,1.135,.045,1.221,2.273,.072)
  f.box(0x634f42,0,1.093,.096,1.138,2.195,.044)
  f.box(white,0,1.079,.125,1.068,2.161,.031)
  for(const a of [-1,1])for(const y of [.597,1.627]){
    f.box(0xd0cec7,a*.248,y,.148,.428,.871,.035)
    f.box(white,a*.248,y,.171,.39,.832,.032)
  }
  f.rod(steel,.409,1.018,.233,.059,.172,.051,0,0,half)
  f.box(0x786052,.354,1.018,.323,.162,.024,.027)
  f.label(title,320,104,(g,w,h)=>{
    g.fillStyle='#fffcf4'
    g.fillRect(0,0,w,h)
    text(g,title,w/2,h*.46,w*.91,'bold 32px Arial',color)
    if(level)text(g,'2 этаж',w/2,h*.811,w*.91,'21px Arial',color)
  },0,1.58,.195,.871,.282)
}
function services(r){
  const {kit:k,width:w,depth:d,zCounter:z,height:h}=r
  // Corridor and hatch shown by separate tenants. Keep the centre line
  // clear of the service portals even with an offset from the stick.
  const cream=0xf0dda8
  desk(r,cream,walnut,2.18)
  k.box(cream,0,.473,z+.538,w,.935,.035)
  k.box(green,0,.077,z+.569,w,.152,.036)
  k.box(walnut,0,1.01,z+.439,1.733,.057,.243)
  k.box(cream,0,(h+2.027)*.5,z+.408,w,h-2.027,.149)
  for(const s of pair){
    const l=w/2-.811
    k.box(cream,s*(w/2-l/2),1.478,z+.408,l,1.108,.158)
    k.box(walnut,s*.81,1.536,z+.49,.088,1.144,.095)
    k.box(green,s*(w/2-.032),.081,0,.052,.154,d)
  }
  k.box(walnut,0,2.062,z+.49,1.707,.088,.095)
  r.block(0,z+.411,w,.235)
  sign(r,0,2.397,z+.524,1.723,.337,0,walnut,'Ремонт обуви')
  const back=display(r,0,-d/2)
  for(let i=0;i<5;i++){
    back.box(walnut,0,.459+i*.312,.142,3.718,.053,.294)
    for(let n=0;n<11;n++){
      const c=[0x3c3341,0x684031,0xbd9861,0x2d2726][(i+n)%4]
      back.box(c,(n-5)*.321,.595+i*.312,.153,.277,.206,.259)
      back.box(white,(n-5)*.321,.575+i*.312,.284,.09,.062,.007)
    }
  }
  r.directory=[];r.portals=[]
  const others=r.door.tenants.filter(t=>t!==r.tenant)
  for(const [j,t] of others.entries()){
    const s=j%2?1:-1,v=z+1.84+Math.floor(j/2)*2.345
    const f=display(r,s*w/2,v,-s*half)
    door(f,t.name,[blue,0x85424f,blue,green,0x268891,ink][j],t.level===2)
    f.block(0,.162,1.222,.322)
    r.directory.push({door:r.door,tenant:t})
    r.portals.push({door:r.door,tenant:t,x:s*(w/2-1.024),z:v,r:1.021,ground:0})
    if(s>0)k.lamp(0xfffaf0,0,h-.121,v,1.17,.084,.359)
  }
  plant(k,-w/2+.451,.01,d/2-.597,1.278)
  r.block(-w/2+.451,d/2-.597,.584,.592)
}
function office(r){
  const {kit:k,width:w,depth:d,zCounter:z,profile:p}=r
  const side=display(r,w/2,0,-half),dimex=p.code==='dimex'
  const rear=display(r,0,-d/2)
  desk(r,wood,dimex?white:walnut,2.198)
  if(dimex){
    rear.label('city-ink',634,337,(g,W,H)=>{
      g.fillStyle='#e6e5e4'
      g.fillRect(0,0,W,H)
      for(let j=0;j<4;j++)for(let i=-1;i<22;i++){
        const x=i*33+12*(j%2),a=(j+1)*99,y=a-64-(i*7+j*11)%46
        g.fillStyle=['#a6a7aa','#fafafa','#e4e6e9'][(i+j+3)%3]
        g.fillRect(x,y,31,a-y)
        g.lineWidth=1;g.strokeStyle='#7d7e82';g.strokeRect(x,y,31,a-y)
        g.fillStyle='#737479'
        for(let l=y+5;l<a;l+=10)for(let q=0;q<3;q++)g.fillRect(x+5+8*q,l,3.8,5.1)
      }
    },0,1.552,.124,w-.01,3.085)
    side.box(0x153687,0,1.748,.053,2.251,1.153,.076)
    sign(r,w/2-.103,1.747,0,2.229,1.116,-half,0x193b83,'DIMEX','Курьерская служба')
    k.box(steel,.56,1.053,z,.484,.086,.328)
    k.box(ink,.56,1.058,z+.169,.182,.046,.017)
    for(let i=0;i<3;i++){
      k.box(0xbf9261,-w/2+.45,.199+i*.367,z+.213,.653,.366,.508)
      k.box(0xdbc38b,-w/2+.45,.199+i*.367,z+.472,.122,.366,.007)
    }
    r.block(-w/2+.45,z+.213,.653,.508)
  }else{
    sign(r,0,2.408,-d/2+.062,2.667,.547,0,walnut,'CLIPSO','Натяжные потолки')
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const c=[0xe7d2c8,white,0xe7c994,0xa9d1de,0xdac6d5,0xa8a8ae][(i+j)%6]
      side.box(steel,.587*(i-2.5),.71+j*.604,.041,.568,.571,.091)
      side.box(c,.587*(i-2.5),.71+j*.604,.091,.53,.532,.04)
    }
    for(let i=0;i<3;i++)k.lamp(white,0,r.height-.132,(i-1)*1.291,3.274,.082,.393)
  }
  for(const s of pair){
    const u=s*1.584,v=z+1.216,f=display(r,u,v,-s*1.921)
    for(const a of pair)for(const b of pair)f.rod(ink,a*.212,.242,b*.188,.027,.461,.029)
    f.box(ink,0,.459,0,.488,.067,.441)
    f.box(ink,0,.708,-.197,.471,.452,.061,0,0,-.165)
    f.block(0,0,.501,.491)
  }
}
function lodging(r){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=r
  desk(r,walnut,ink,1.658)
  sign(r,0,2.304,-d/2+.116,2.861,.43,0,walnut,'Гостиничные номера')
  const side=display(r,w/2-.022,0,-half)
  for(const a of pair){
    const u=a*1.637
    side.box(0x51352e,u,1.137,.041,1.387,2.277,.083)
    side.box(0x402c28,u,1.083,.113,1.211,2.172,.081)
    for(const y of [.529,1.586])side.box(0x50342e,u,y,.171,.931,.813,.039)
    side.rod(0xbe995d,u-.45,.928,.221,.057,.137,.057,0,0,half)
    side.block(u,.123,1.387,.281)
  }
  for(const s of pair)k.box(ink,s*(w/2-.039),.14,0,.079,.273,d)
  // Ironwork along the upper landing. Guests enter the room upstairs
  // through check-in, so this rail borders a return, not a second exit.
  const x=-w/2+.938
  for(let j=0;j<=4;j++)k.box(ink,x,.475,(j-2)*.995,.029,.955,.027)
  for(const y of [.07,.816,.924])k.box(ink,x,y,0,.067,.041,4.031)
  for(let i=0;i<8;i++){
    const v=(i-3.5)*.497
    k.rod(ink,x,.44,v,.023,.765,.023)
    for(const a of pair)for(let j=0;j<12;j++){
      const t=(j+.5)*Math.PI/6
      k.box(ink,x,.446+.217*Math.cos(t),v+a*.108+.098*Math.sin(t),.016,.031,.124,0,0,-Math.atan2(.217*Math.sin(t),.098*Math.cos(t)))
    }
  }
  r.block(x-.413,0,.986,4.14)
  k.box(blue,-1.499,.237,z-.481,.511,.467,.431)
  k.box(0x254872,-1.499,.491,z-.481,.539,.05,.488)
  r.block(-1.499,z-.481,.539,.488)
  plant(k,1.679,0,z-.53,1.764)
  r.block(1.679,z-.53,.671,.682)
  for(const s of [-1,0,1])k.lamp(0xfaf5e9,0,h-.107,2.174*s,.412,.074,.412)
}

function pies(r){
  const {kit:k,width:w,depth:d,zCounter:z,accent:c,profile:p}=r
  const trees=p.code==='pies17',edge=w/2
  desk(r,c,white,1.418)
  for(const s of pair){
    const u=s*(edge+.712)*.5,span=edge-.824
    k.box(trees?walnut:c,u,.246,z,span,.502,.748)
    bakery(r,u,.51,z,span,3,s===1)
    k.box(steel,u,1.314,z,span,.038,.557)
    glass(r,[[u-span/2,.529,z+.232],[u+span/2,.529,z+.232],[u+span/2,1.301,z+.232],[u-span/2,1.301,z+.232]])
    r.block(u,z,span,.779)
  }
  closeGlass(r)
  sign(r,0,2.401,-d/2+.079,2.541,.677,0,c,trees?'33 Пирога':'Экспресс',trees?'Пекарня':'Горячие закуски')
  k.box(white,0,.513,-d/2+.232,4.053,1.006,.418)
  r.block(0,-d/2+.232,4.053,.418)
  espresso(k,-.683,1.021,-d/2+.243,c)
  if(trees){
    const f=display(r,edge,1.098,-half)
    f.label('tree17',512,352,(ctx,W,H)=>{
      ctx.fillStyle='#efe9db'
      ctx.fillRect(0,0,W,H)
      ctx.strokeStyle='#403531'
      function limb(x,y,a,h,i){
        const u=x+Math.sin(a)*h,v=y-Math.cos(a)*h
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x,y-h*.33,u,v)
        ctx.lineWidth=i*1.182;ctx.stroke()
        if(i<=1)return
        limb(u,v,a+.437,h*.72,i-1);limb(u,v,a-.327,h*.837,i-1)
      }
      limb(W/2,H,.031,92,8)
      limb(0,H,.327,106,7)
      limb(W,H,-.461,109,7)
    },0,1.806,.058,4.391,2.588)
  }
  const shade=trees?0x78914e:0x9f4b39
  r.waiting=[]
  for(const s of pair){
    const u=s*(edge-.387),v=trees?1.217:1.415
    k.box(shade,u,.264,v,.651,.423,2.144)
    k.box(shade,u+.225*s,.624,v,.171,.941,2.117)
    r.block(u,v,.642,2.142)
    const x=u-.797*s
    k.rod(ink,x,.364,v,.072,.732,.072)
    k.rod(ink,x,.043,v,.471,.075,.471)
    k.box(white,x,.765,v,.746,.079,1.138)
    r.block(x,v,.746,1.138)
    k.rod(ink,x,(r.height+2.56)/2,v,.019,r.height-2.56,.019)
    k.flare(c,x,2.441,v,.435,.316,.435)
    k.lamp(0xffe6ba,x,2.275,v,.288,.017,.293)
    r.waiting.push({x:u-.058*s,z:v-s*.13,seated:.476,phase:1.61,speed:0,yaw:s*half,variant:s<0?4:14})
  }
}
export function nagornyRoom50(r){
  switch(r.profile.code){
    case 'passage53':return services(r)
    case 'upstairs53':return lodging(r)
    case 'express53':
    case 'pies17':return pies(r)
    default:return office(r)
  }
}

export function counterCat50(r){
  // The resident of the counter sleeps on a folded brown mat. A shallow
  // showcase occupies the front edge below it, with notions on two shelves.
  const z=r.zCounter,k=r.kit,fur=0x1a1618,coat=0x262125
  const f=display(r,.81,z+.09)
  for(let j=0;j<3;j++)f.box(j===2?0x89633e:0x724b34,0,1.022+.019*j,0,.869,.021,.473,.015*j)
  for(let j=0;j<12;j++)f.box(0xc49568,-.404+j*.069,1.039,.241,.016,.043,.033)
  f.ball(fur,.068,1.174,-.047,.541,.249,.324,-.163)
  f.ball(coat,.263,1.166,-.044,.264,.216,.281)
  f.ball(fur,-.121,1.158,-.019,.211,.207,.257)
  for(const s of pair){
    f.ball(fur,.137*s-.113,1.091,.093,.231,.075,.074,-.113)
    f.ball(coat,.137*s-.209,1.094,.109,.081,.069,.083)
  }
  f.ball(coat,-.217,1.162,.097,.192,.172,.181,.215)
  for(const s of pair){
    f.flare(fur,-.213+s*.053,1.233,.081,.083,.086,.051,0,-s*.304)
    f.ball(fur,-.234+s*.027,1.133,.176,.067,.052,.043)
    f.box(0x07070b,-.226+s*.042,1.172,.168,.034,.007,.015,.05,s*.14)
    for(let i=-1;i<=1;i++)f.box(0x655a52,-.229+s*.083,1.141+i*.007,.174,.098,.002,.003,.021,i*.172)
  }
  f.ball(0x4a3535,-.233,1.145,.192,.031,.017,.021)
  for(let j=0;j<11;j++){
    const a=2.14*j/10
    f.ball(fur,.157+.224*Math.cos(a),1.103,.026+.135*Math.sin(a),.089,.061,.071)
  }
  for(let j=0;j<2;j++)for(let i=0;i<12;i++){
    const x=.194*i-1.071,y=.339+j*.205
    const c=[0xc84233,0x236948,0x3474b9,white,0xa69862][(i+j)%5]
    k.box(c,x,y,z+.404,.172,.142,.051)
    k.box(white,x,y+.015,z+.431,.114,.049,.004)
    k.box(0x666464,x,y+.01,z+.435,.087,.014,.003)
  }
  for(const x of [-1.25,0,1.25])k.box(steel,x,.454,z+.494,.026,.434,.024)
  for(const y of [.227,.439,.661])k.box(steel,0,y,z+.45,2.508,.024,.096)
  glass(r,[[-1.25,.211,z+.511],[1.25,.211,z+.511],[1.25,.68,z+.511],[-1.25,.68,z+.511]])
  closeGlass(r)
}
export function details50(r){
  const {profile:p,kit:k,width:w,depth:d}=r
  if(p?.code==='wax53'){
    const f=display(r,w/2-.022,d/2-2.233,-half)
    f.label('salon-mural',310,404,(g,W,H)=>{
      const paper=g.createLinearGradient(0,0,W,H)
      paper.addColorStop(0,'#a8a2a3');paper.addColorStop(1,'#807475')
      g.fillStyle=paper;g.fillRect(0,0,W,H)
      for(let i=0;i<6;i++)for(let j=0;j<8;j++){
        const angle=j*Math.PI/4+i*.372
        g.save()
        g.translate(72+(i%3)*81,81+(i%2)*100+i*26)
        g.rotate(angle)
        const petal=g.createRadialGradient(0,0,4,0,0,65)
        petal.addColorStop(0,'#a79991');petal.addColorStop(1,'#ece8e5')
        g.fillStyle=petal;g.beginPath();g.ellipse(32,0,32,14,0,0,Math.PI*2);g.fill();g.restore()
      }
    },0,1.516,.066,2.097,2.991)
    k.rod(0x468f94,w/2-1.785,.021,d/2-2.28,1.017,.02,1.026)
  }
  if(p?.code==='baron53'){
    const a=display(r,w/2-.04,d/2-2.058,-half)
    a.label('numbered-clock',304,304,(g,W,H)=>{
      g.fillStyle='#e6c6b3';g.fillRect(0,0,W,H)
      for(let j=1;j<=12;j++){
        const angle=j*Math.PI/6
        text(g,String(j),152+120*Math.sin(angle),152-120*Math.cos(angle),48,'900 29px Arial',ink)
      }
    },0,2.024,.045,1.278,1.278)
    a.rod(ink,0,2.024,.079,.13,.033,.13,0,0,half)
    for(const [angle,len]of [[2.989,.418],[-.528,.29]]){
      a.box(ink,-len*.5*Math.sin(angle),2.024+len*.5*Math.cos(angle),.096,.013,len,.016,0,angle)
    }
  }
  if(p?.code==='nagorny57')sign(r,0,2.842,-d/2+.431,2.436,.383,0,0x784c32,'Бар «Нагорный»')
}
