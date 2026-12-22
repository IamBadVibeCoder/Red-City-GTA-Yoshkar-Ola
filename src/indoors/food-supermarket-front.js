import {print,css,text} from './press.js'
import {directory} from './arcades.js'
import {groceriesOnBelt} from './food-supermarket-detail.js'

const pi=Math.PI, turn=pi/2,steel=0x9ca6a6,black=0x212327,strip=0x595d60,silver=0xd7dbd7
const both=[-1,1]
export function board(r,title,x,y,z,w,h,color=r.accent,yaw=0,ink='#fff',glow=false){
  print(r,'store-title'+title+color+ink,Math.max(108,Math.min(372,Math.round(w/h*50))),58,(g,W,H)=>{
    g.fillStyle=css(color);g.fillRect(0,0,W,H)
    text(g,title,W/2,H*.54,W*.933,'bold 37px sans-serif',ink)
  },x,y,z,w,h,yaw,!glow)
}
function logo(r,x,y,z,w,h,yaw=0){
  const {code,accent,brand}=r.profile
  const lenta=code==='lenta',cross=code==='cross'
  print(r,'store-logo',427,80,(g,W,H)=>{
    g.fillStyle=css(lenta?accent:0xf9f8ed);g.fillRect(0,0,W,H)
    if(lenta){
      g.translate(59,40)
      g.fillStyle='#ffcb10'
      for(let j=0;j<20;j++){
        g.rotate(pi*.1)
        g.beginPath();g.ellipse(22,0,10,3.8,0,0,pi*2);g.fill()
      }
      g.beginPath();g.arc(0,0,14.4,0,pi*2);g.fill()
      g.translate(-59,-40)
    }
    if(cross){
      g.fillStyle=css(accent)
      for(const [x,y] of [[43,24],[43,56],[27,40],[59,40]]){
        g.beginPath();g.arc(x,y,10.4,0,pi*2);g.fill()
      }
    }
    text(g,brand,lenta?256:cross?244:W*.5,H*.536,lenta||cross?W*.748:W*.89,'900 59px sans-serif',lenta?'#fff':accent)
  },x,y,z,w,h,yaw,false)
}

export function aisleStop(r,x,z,prompt,sections=null){
  const spot={x,z,ground:0,station:'screen',menu:'supermarket',sections,
    prompt,seller:r.tenant,read(g){g.ui.counter(this);return ''}}
  ;(r.objects??=[]).push(spot)
  return spot
}

function lentaNumbers(r,x,z,id){
  const {kit:k,height:h,accent}=r
  for(const s of both)k.box(silver,x+.22*s,(3.86+h)/2,z,.031,h-3.86,.037)
  for(const j of [0,1]){
    const y=3.526-j*.686,n=id+j
    k.box(silver,x,y,z,.662,.648,.089)
    for(const s of both)print(r,'lenta-no'+n,78,78,(g,W,H)=>{
      g.fillStyle=css(accent);g.fillRect(0,0,W,H)
      g.fillStyle='#fffbec';g.beginPath();g.arc(W/2,H/2,36.4,0,2*pi);g.fill()
      text(g,n,W/2,H*.555,57,'bold 53px sans-serif',accent)
    },x,y,z+s*.048,.647,.631,s<0?pi:0,false)
  }
}

export function lane(r,x,z,id,used,art){
  const k=r.kit,bright=r.profile.code==='lenta'?r.profile.trim:r.accent
  // Two conveyors face the central cashier's compartment. The customer's
  // lane is outside the pair. Keep it open all the way to the front lobby.
  for(const s of both){
    const u=x+s*.798
    k.box(strip,u,.443,z,.665,.773,2.447)
    k.box(silver,u,.571,z,.709,.535,2.491)
    k.box(bright,u,.641,z,.717,.136,2.504)
    k.box(black,u,.861,z,.805,.091,2.592)
    k.box(steel,u,.927,z,.74,.071,2.54)
    k.box(0x282728,u,.967,z-.518,.66,.041,1.393)
    k.box(0x6f2523,u,.965,z+.144,.39,.027,.29)
    for(const a of both)k.box(strip,u+a*.367,.997,z,.043,.09,2.55)
    k.box(silver,u,.983,z+1.224,.757,.1,.047)
    k.box(black,u+s*.24,1.086,z+.353,.135,.245,.178)
    k.lamp(0x91c3cd,u+s*.24,1.211,z+.353,.106,.011,.13)
    k.box(0x404040,u,1.037,z-.96,.466,.075,.061)
    // Point-of-sale terminal. The customer screen faces down the lane.
    k.box(strip,u-s*.266,1.149,z-.13,.041,.378,.058)
    k.box(black,u-s*.229,1.322,z-.13,.264,.216,.135)
    k.box(0x2d5454,u-s*.229,1.322,z-.204,.231,.16,.012)
    k.lamp(0x77bcd5,u-s*.229,1.334,z-.214,.196,.023,.011)
    if(used){
      const number=id+(s<0?1:0)
      for(const offset of [-.783,.818])aisleStop(r,x+s*1.787,z+offset,'Касса № '+number)
    }else{
      k.box(steel,u+s*.703,.912,z+1.188,.754,.054,.072)
      k.box(0xae2020,u+s*.703,.912,z+1.226,.271,.199,.013)
      k.box(0xffffff,u+s*.703,.912,z+1.236,.195,.054,.012)
    }
  }
  r.block(x,z,2.425,2.604)
  if(!used)for(const s of both)r.block(x+s*1.51,z+1.183,.68,.082)
  k.box(steel,x,1.493,z-.843,.073,2.98,.081)
  const big=r.profile.code==='lenta'
  if(big)lentaNumbers(r,x,z-.847,id)
  else k.box(r.accent,x,2.764,z-.85,1.097,.553,.084)
  const slot=used?0x4ab257:0x9d302c
  k.lamp(slot,x,2.415,z-.85,.161,.084,.162)
  if(big){
    // Impulse displays sit on the back of the conveyors. Both adjacent
    // customer lanes stay open, including the collision margin.
    const red=0xbf211e
    for(const s of both){
      const u=x+s*.785,v=z-1.583
      k.box(black,u,.572,v,.711,1.141,.507)
      for(const side of both)k.box(red,u+.348*side,.601,v,.056,1.197,.534)
      k.box(red,u,.884,v+.234,.683,.722,.074)
      k.box(red,u,1.176,v,.755,.101,.526)
      k.lamp(0xffe6d3,u,1.086,v-.185,.636,.039,.127)
      art.face(s>0?'snack':'food',u,.589,v-.26,.642,.941,pi)
      r.block(u,v,.779,.571)
    }
    k.box(steel,x,1.224,z-.859,.665,1.719,.289)
    art.face('food',x,1.283,z-1.023,.653,1.651,pi)
    k.box(bright,x,2.117,z-.86,.708,.068,.318)
  }else for(const s of both){
    print(r,'till-pair'+id,139,72,(g,W,H)=>{
      g.fillStyle=css(r.accent);g.fillRect(0,0,W,H)
      for(const j of [0,1]){
        const u=(j+.5)*W*.5
        g.fillStyle='#fffef2'
        g.beginPath();g.arc(u,H*.5,29.3,0,pi*2);g.fill()
        text(g,id+1-j,u,H*.537,51,'900 43px sans-serif',r.accent)
      }
    },x,2.764,z-.85+s*.048,1.09,.54,s<0?pi:0,false)
  }
  k.box(steel,x,1.99,z-.85,.047,.059,.67)
  k.rod(0x949b9c,x,1.988,z-.49,.453,.072,.453,0,0,1.274)
  k.rod(0x596a70,x,1.98,z-.451,.411,.036,.422,0,0,1.274)
  if(!used)return
  k.box(black,x,.27,z+.179,.087,.49,.089)
  k.box(0x273446,x,.467,z+.179,.402,.083,.4)
  k.box(0x253345,x,.716,z+.374,.409,.516,.064)
  k.box(black,x,.914,z-.369,.419,.056,.346)
  k.box(0xb7b9b8,x,.95,z-.365,.368,.031,.18)
  const variant=r.profile.code==='magnit'?x>0?17:0:r.profile.code==='lenta'?x>0?9:8:x>0?1:17
  const n={x,z:z+.14,yaw:0,phase:1.209*id,variant,seated:.503,speed:0,till:true,
    clerkName:'Кассир',apron:r.profile.code!=='lenta'}
  r.waiting.push(n)
  if(Math.abs(x)<5){
    const side=Math.sign(x)
    groceriesOnBelt(r,x,z,side)
    ;(r.hosts??=[]).push({x:x+side*1.791,z:z-.082,side,yaw:-side*turn,speed:0,
      phase:2.33*id,variant:x>0?10:21,job:'customer'})
  }
}

function cart(r,x,z,yaw=0,full=false){
  const k=r.kit,c=Math.cos(yaw),s=Math.sin(yaw)
  const box=(tone,u,y,v,w,h,d)=>k.box(tone,x+u*c+v*s,y,z-u*s+v*c,w,h,d,yaw)
  const tube=0xb5b9b4
  for(const side of both){
    for(const a of both){
      const u=.226*side,v=.349*a
      k.rod(black,x+u*c+v*s,.112,z-u*s+v*c,.142,.051,.14,yaw,turn,0)
      box(strip,u,.18,v,.036,.159,.036)
    }
    box(tube,side*.226,.24,0,.026,.032,.88)
    box(tube,side*.242,.647,.424,.028,.84,.026)
    for(let i=0;i<5;i++){
      const y=.43+.119*i,h=.016
      box(tube,.266*side,y,0,.016,h,.877)
      box(tube,0,y,.439*side,.537,h,.016)
    }
    for(let i=-3;i<=3;i++)box(tube,.264*side,.674,i*.139,.011,.497,.011)
    for(let i=-2;i<=2;i++)box(tube,.116*i,.674,.439*side,.011,.487,.011)
  }
  box(r.profile.trim,0,1.056,.434,.594,.041,.051)
  box(steel,0,.415,0,.53,.026,.86)
  if(full){
    box(0xc95d29,-.09,.586,-.155,.24,.342,.445)
    box(0x5886b2,.091,.619,.208,.26,.38,.204)
    box(0xf4f3df,.094,.653,.208,.265,.123,.209)
    box(0x719144,.144,.58,-.16,.163,.33,.31)
    for(const a of [0,1])k.rod(0xc69d56,x+.071*a,.75,z-.296,.126,.583,.11,yaw,.127+a*.19,-.25)
  }
  r.block(x,z,.58*Math.abs(c)+.927*Math.abs(s),.58*Math.abs(s)+.927*Math.abs(c))
}

// The checkout pair, numbered in descending order across the lobby, leaves
// a wide opening along x=0 for trolleys and the player's shoulder camera.
export function lobby(r,art){
  const {width:w,depth:d,height:h,profile:p,kit:k}=r
  const front=d/2,zc=front-(p.code==='lenta'?8.01:6.14)
  const big=p.code==='lenta',cross=p.code==='cross'
  const gate=big?1.921:1.648
  const step=Math.min(4.679,(w/2-2.835)/Math.max(1,p.pairs/2-.16))
  r.waiting=[]
  for(let i=0;i<Math.ceil(p.pairs/2);i++)for(const s of both){
    const slot=s<0?Math.ceil(p.pairs/2)-1-i:Math.ceil(p.pairs/2)+i
    if(slot>=p.pairs)continue
    const which=p.pairs-1-slot
    const x=s*(gate+2.472+i*step)
    const active=i===0||i===1&&p.pairs>=7
    lane(r,x,zc,which*2+1,active,art)
  }
  if(big)directory(r)
  // Freestanding scanner frames give the gate some depth. Metal return
  // bars are visible from either side. The banding is also a wayfinder.
  for(const s of both){
    const x=gate*s,z=zc-.34
    for(const dz of both)k.box(steel,x,.821,z+dz*.339,.067,1.635,.056)
    for(const y of [.14,.58,1.546])k.box(steel,x,y,z,.067,.041,.677)
    k.box(p.accent,x,.984,z,.081,.451,.645)
    k.lamp(0x99de87,x,1.652,z,.069,.032,.68)
    r.block(x,z,.114,.74)
    k.box(steel,x,(h+3.031)/2,z,.031,h-3.031,.031)
  }
  const headerZ=zc-.313
  k.box(p.accent,0,3.234,headerZ,gate*2+.179,.57,.084)
  board(r,'ВХОД   ↑',0,3.234,headerZ+.046,gate*2+.175,.56,p.accent,0,'#fff',true)
  board(r,'КАССЫ    ·    ВЫХОД',0,3.234,headerZ-.046,gate*2+.175,.56,p.accent,pi,'#fff',true)
  // Original chain sign, seen from the shopping floor.
  const stripHeight=big?4.262:3.34
  logo(r,0,stripHeight,front-.096,big?8.23:5.63,big?1.59:1.059,pi)
  if(cross){
    for(const s of both){
      const x=s*(w/4+.797)
      k.box(0xf0f0e9,x,3.489,zc-.907,w/2-1.6,.793,.186)
      logo(r,x,3.47,zc-.80,4.114,.756)
      k.box(silver,x,1.555,zc-.91,.114,3.11,.121)
      r.block(x,zc-.91,.13,.15)
    }
  }
  if(big){
    for(const [s,name] of [[-1,'←    Ячейки для сумок'],[1,'Информация  →']]){
      const x=s*5.264
      for(const a of both)k.box(steel,x+1.208*a,(h+3.37)/2,front-3.846,.025,h-3.37,.025)
      k.box(p.accent,x,3.486,front-3.846,3.347,.575,.073)
      board(r,name,x,3.486,front-3.803,3.291,.548,p.accent,0,'#fff',true)
    }
    const x=-13.6,z=front-.479
    k.box(steel,x,1.088,z,8.55,2.15,.728)
    r.block(x,z,8.55,.756)
    for(let j=0;j<9;j++){
      const u=x+j*.93-3.721
      for(let i=0;i<4;i++){
        const y=.353+i*.496
        k.box(i%2?0xa9bbc0:0xc2cbca,u,y,z-.379,.907,.476,.041)
        k.box(strip,u+.317,y,z-.409,.041,.099,.022)
      }
    }
    board(r,'ЯЧЕЙКИ ДЛЯ СУМОК',x,2.46,z-.389,4.92,.563,p.accent,pi)
  }
  const cx=big?6.512:5.426
  for(let i=0;i<(big?3:2);i++)cart(r,cx+i*.67,front-1.343,pi)
  cart(r,-cx,front-1.387,-.15,true)
  return zc-3.628
}
