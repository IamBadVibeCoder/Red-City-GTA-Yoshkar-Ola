import {tackleCounter53} from './angling53.js'
import {closedAt} from '../geo/opening-hours.js'
import {desk,display} from './retail-fixtures.js'
import {browseRetail} from './retail-desk.js'
import {board} from './food-supermarket-front.js'
import {shelfRows} from './food-merchandise.js'
import {displayCase,glass,closeGlass} from './food-cases.js'
import {text} from './press.js'

const white=0xf2eee6,metal=0xa7abaf,yellow=0xe6b53a,dark=0x383032,turn=Math.PI*.5
const inks=[0x3363a0,0x679051,0xd78f32,0xc54657,0x934883,0x5ca79b]

function stall(r,key,x,z,yaw,menu){
  const seller=r.door.tenants.find(t=>t.peledysh===key)
  const prompt=seller.name
  r.objects.push({seller,prompt,x,z,yaw,ground:0,station:menu?'screen':'goods',menu,
    read(g){
      const info=closedAt(g,r.door,seller)
      if(info)return prompt+' · '+info.label
      if(menu)g.ui.counter(this)
      else browseRetail(g.ui,this)
      return ''
    }})
}

// Seed packets, bobbers, small stationery, candles and cosmetics have
// different silhouettes. The aluminium framing and yellow doors match
// the repeated kiosk modules in the interior views.
function cabinet(r,key,x,z,yaw,title,tone=yellow,width=2.76){
  const f=display(r,x,z,yaw),a=width*.5
  f.block(0,.29,width+.057,.646)
  f.box(tone,0,.319,.287,width,.638,.556)
  f.box(0x756b61,0,1.411,.033,width,1.583,.049)
  for(const u of [-a,0,a])f.box(metal,u,1.133,.562,.035,2.218,.044)
  f.box(white,0,2.138,.284,width,.047,.592)
  f.lamp(0xfffdec,0,2.106,.446,width-.04,.022,.042)
  if(key==='fish')tackleCounter53(f,width)
  else for(let j=0;j<4;j++){
    const y=.637+.358*j
    f.box(metal,0,y,.287,width,.035,.583)
    const n=key==='church'?8:12
    for(let i=0;i<n;i++){
      const u=width*((i+.5)/n-.5),c=inks[(i+j*3)%6]
      if(key==='church'){
        f.box(0xbe8f41,u,y+.167,.19,.218,.268,.035)
        f.box(i%2?0x905738:0x684239,u,y+.167,.218,.195,.241,.021)
        f.ball(0xe8c379,u,y+.206,.232,.078,.078,.015)
        f.box(0xce9b64,u,y+.121,.232,.094,.084,.013)
      }else if(key==='elena'){
        f.rod(c,u,y+.124,.274,.151,.208,.151)
        f.rod(white,u,y+.249,.274,.092,.057,.092)
        f.box(white,u,y+.122,.347,.094,.071,.011)
      }else{
        f.box(c,u,y+.156,.184,.174,.26,.061)
        f.box(white,u,y+.231,.222,.153,.052,.016)
        if(key==='seeds'){
          f.ball(i%3?0xd94427:0x9aca38,u,y+.124,.231,.132,.122,.034)
          f.box(0x4c863d,u,y+.187,.237,.088,.022,.027)
        }else f.box(0xffdb4d,u,y+.126,.231,.119,.122,.015,0,.195)
      }
      if(i%2)f.box(0xfff8de,u,y+.024,.575,.136,.065,.016)
    }
  }
  glass(r,[f.point(-a,.618,.566),f.point(a,.618,.566),f.point(a,2.133,.566),f.point(-a,2.133,.566)])
  board(r,title,...f.point(0,2.367,.524),width,.378,tone,yaw,tone===yellow?'#342719':'#fff')
  const [px,,pz]=f.point(0,0,1.467)
  stall(r,key,px,pz,-yaw,key==='tea'?'tea':null)
}
function column(r,x){
  const f=display(r,x,-1.081)
  f.block(0,0,.56,.52)
  f.box(white,0,r.height/2,0,.535,r.height,.502)
  for(let j=0;j<4;j++){
    display(r,x,-1.081,j*turn).label('hall62-post',128,384,(g,W,H)=>{
      g.fillStyle='#e7e1d3'
      g.fillRect(0,0,W,H)
      for(let i=0;i<6;i++)for(let n=0;n<3;n++){
        const u=n*W/3,y=i*H/6
        g.fillStyle=i%2?'#a89784':'#c3b19c'
        g.beginPath()
        g.moveTo(u,y);g.lineTo(u+W/3,y);g.lineTo(u+W/3,y+H/6);g.fill()
      }
    },0,.813,.271,.54,1.626)
  }
}
function parcel(r,key,x,label,tone){
  const t=r.door.tenants.find(t=>t.peledysh===key)
  const f=display(r,x,-r.depth/2)
  f.box(0xdcd9d2,0,r.height*.5,.135,3.319,r.height,.255)
  f.box(0x777676,0,1.217,.289,2.5,2.441,.061)
  f.box(0xc3bdb3,0,1.203,.325,2.362,2.392,.023)
  f.box(tone,0,1.217,.35,1.503,2.424,.031)
  if(key==='ozon')f.label('hall62-ozon',272,380,(g,W,H)=>{
    g.fillStyle='#2269bf';g.fillRect(0,0,W,H)
    g.lineWidth=28;g.strokeStyle='#c42872'
    for(let j=0;j<9;j++){
      const y=j*58
      g.beginPath();g.moveTo(-2,y)
      g.bezierCurveTo(W*.42,y-23,W*.56,y-148,W+2,y-164)
      g.stroke()
    }
    text(g,'OZON',W/2,H*.34,W*.91,'900 68px Arial')
  },0,1.206,.381,1.494,2.385)
  f.box(white,0,.451,.67,2.194,.907,.56)
  f.box(0x302a27,-.413,1.05,.661,.37,.295,.042)
  f.box(metal,0,2.692,.284,3.224,.416,.127)
  board(r,label,x,2.694,-r.depth/2+.356,3.121,.381,tone,0,key==='yam'?'#272526':'#fff')
  f.block(0,.481,3.339,1.008)
  r.portals.push({door:r.door,tenant:t,x,z:-r.depth/2+1.723,r:1.284,ground:0})
  r.directory.push({door:r.door,tenant:t})
}
function common(r){
  const k=r.kit,z=r.zCounter
  r.directory=[];r.portals=[]
  desk(r,0xd7d1c7,white,1.544)
  const back=display(r,0,-r.depth/2+.095)
  shelfRows(back,5.992,['cans','juice','cola','dark','water'],{height:2.344,frame:dark,trim:metal,labels:true,back:.382})
  back.block(0,.217,6,.46)
  for(const s of [-1,1]){
    displayCase(r,s*1.942,z,2.197,0,s===1?'cheese':'sausage',yellow)
    column(r,s*2.235)
  }
  k.box(0xebe9e2,0,2.993,-1.081,6.415,.417,.499)
  board(r,'ПРОДУКТЫ',0,2.611,-r.depth/2+.239,2.792,.34,0x874947)
  parcel(r,'ozon',-4.878,'OZON',0x1d63bc)
  parcel(r,'yam',-8.534,'Яндекс Маркет',0xf3cb24)
  parcel(r,'avito',7.31,'Авито',0x287a95)
  cabinet(r,'fish',-10.919,-1.079,turn,'РЫБОЛОВ',0x2d5898,3.179)
  cabinet(r,'church',-10.919,2.82,turn,'Церковная лавка',0x935835)
  cabinet(r,'toys',10.896,-1.298,-turn,'Канцтовары и игрушки',yellow,3.248)
  cabinet(r,'seeds',10.896,2.543,-turn,'Семена',0x69412c)
  cabinet(r,'elena',-5.231,2.531,turn,'Елена')
  // The copy service and seeds share a counter but have different hours.
  const copy=display(r,8.483,5.68,Math.PI)
  copy.box(0x69412c,0,.412,.245,2.323,.812,.638)
  copy.box(0xddcfbe,0,.833,.245,2.383,.071,.688)
  copy.box(white,.507,1.063,.244,.712,.412,.527)
  copy.box(dark,.507,1.214,.244,.74,.064,.576)
  copy.box(white,.507,1.303,.244,.736,.094,.588)
  copy.block(0,.21,2.438,.759)
  board(r,'Ксерокопия • Печать',8.477,.474,5.091,2.105,.357,0x503225,Math.PI)
  stall(r,'copy',8.45,4.228,Math.PI)
  const f=display(r,-4.679,.635,turn)
  shelfRows(f,1.087,['cola','water','juice','cola','juice'],{frame:yellow,trim:yellow,doors:true,cold:true})
  f.block(0,.277,1.158,.684)
  board(r,'ХОЛОДНЫЙ ЧАЙ',-4.117,2.315,.648,1.218,.329,yellow,turn,'#613c1f')
  displayCase(r,3.489,.856,3.059,-turn,'cuts',0x36538a)
  k.box(0xf1ede4,3.489,.432,2.988,.931,.857,1.078)
  k.box(0x634737,3.489,.891,2.988,.957,.059,1.098)
  board(r,'БАРАНИНА',3.489,.49,3.551,.829,.221,0xfffcf4,0,'#812f1f')
  r.block(3.489,2.988,.962,1.102)
  stall(r,'meat',2.264,1.179,turn,'fresh')
  const table=display(r,-1.849,.533)
  table.rod(0xba864b,0,.757,0,.972,.068,.972)
  table.rod(dark,0,.374,0,.062,.736,.062)
  for(const s of [-1,1]){
    table.box(dark,s*.673,.454,0,.423,.047,.398)
    table.box(dark,s*.871,.697,0,.05,.535,.41)
    for(const a of [-1,1])for(const j of [-1,1])table.rod(dark,s*.673+a*.16,.23,j*.149,.024,.435,.024)
  }
  table.block(0,0,1.88,.979)
}
function butcher(r){
  const back=display(r,0,-r.depth/2+.138),red=0xa53d35
  if(r.counterStyle)for(const x of [-2.4,0,2.4])for(const z of [-3,-.6,1.8]){
    r.kit.box(0xc9c9c4,x,r.height-.034,z,.636,.046,.636)
    r.kit.lamp(0xfffcf8,x,r.height-.063,z,.549,.015,.549)
  }
  shelfRows(back,6.567,['cans','cans','juice','cola','water'],{height:2.366,frame:dark,trim:metal,labels:true})
  back.block(0,.206,6.6,.557)
  desk(r,0xa95042,white,1.41)
  for(const s of [-1,1]){
    displayCase(r,s*1.731,r.zCounter,1.916,0,s===1?'sausage':'cuts',white)
    const wall=display(r,s*(r.width*.5-.036),0,-turn*s)
    for(const y of [1.124,2.104])for(let i=-14;i<=14;i++){
      const u=i*.309
      wall.box(0x569144,u,y,.013,.32,.034,.024)
      for(const j of [-1,1])wall.ball(0x71a348,u+.112*j,y+.052*j,.031,.199,.063,.029,0,.497)
    }
  }
  board(r,'Мясной магазин',0,2.678,r.zCounter,3.97,.477,red)
  const f=display(r,-3.591,.63,turn)
  shelfRows(f,2.679,['meat','meat','milk','juice'],{height:1.917,frame:0xf2eee7,doors:true,cold:true})
  f.block(0,.253,2.797,.622)
  board(r,'Йола',-2.978,2.117,.63,2.674,.341,red,turn)
  cabinet(r,'tea',3.555,.982,-turn,'Тилэнд • Чай и кофе',0x753930,2.546)
}
export function peledyshHall(r){
  r.objects=[]
  if(r.profile.code==='hall62')common(r)
  else butcher(r)
  closeGlass(r)
}
