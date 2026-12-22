import {display} from './retail-fixtures.js'
import {lane,board,aisleStop} from './food-supermarket-front.js'
import {autumn} from './graphics.js'
import {text} from './press.js'

const pi=Math.PI,both=[-1,1]
const pale=0xefe9dc,grey=0x858682,ink=0x211e21,accent=0xc2242a,green=0x589336

function orderWindow(r){
  const front=r.depth/2,x=6.136,f=display(r,x,front,pi)
  const tenant=r.door.tenants.find(t=>t.marketUnit65==='ozon')
  if(!tenant)return
  const stop={door:r.door,tenant}
  r.directory=[stop]
  r.portals=[{...stop,x,z:front-1.304,r:1.286,ground:0}]
  f.box(0xc3bdb3,0,1.294,.099,4.622,2.573,.178)
  for(const s of both){
    f.box(0xa6a7a4,s*1.104,1.431,.195,2.151,1.641,.026)
    f.box(0xe4ddca,s*1.104,.384,.193,2.151,.438,.033)
  }
  for(const u of [-2.26,-.64,.512,2.26])f.box(pale,u,1.269,.217,.078,2.509,.097)
  for(const y of [.107,.656,2.228,2.538])f.box(pale,0,y,.229,4.622,.086,.093)
  f.box(ink,-.528,1.137,.343,.066,.552,.068)
  for(const u of [-1.451,1.368]){
    f.label('med65-tapes',168,132,(g,W,H)=>{
      g.fillStyle='#175b9e';g.fillRect(0,0,W,H)
      g.strokeStyle='#c13467';g.lineWidth=16
      for(let j=0;j<6;j++){
        g.beginPath();g.moveTo(-2,33*j+25);g.lineTo(W+2,33*j-72);g.stroke()
      }
      text(g,'OZON',W*.5,H*.536,W*.89,'900 43px Arial')
    },u,1.49,.222,1.373,1.262)
  }
  f.label('med65-coat',233,156,(g,W,H)=>{
    g.fillStyle='#b42345';g.fillRect(0,0,W,H)
    text(g,'ОДЕЖДА',W*.5,36,W*.924,'900 57px sans-serif')
    text(g,'с постоплатой',W*.5,83,W*.944,'bold 32px sans-serif')
    g.fillStyle='#e26095';g.fillRect(0,106,W,50)
    for(let i=0;i<2;i++){
      const x=i*89+42
      g.fillStyle=i?'#45bcdf':'#247bc5';g.fillRect(x,115,53,39)
      g.lineWidth=3;g.strokeStyle=g.fillStyle
      g.beginPath();g.arc(x+26,115,12,pi,2*pi);g.stroke()
    }
  },-1.562,1.57,.279,1.151,.728)
  board(r,'OZON',x,2.798,front-.157,2.358,.404,0x145cb7,pi,'#fff',true)
}

function vestibule(r){
  const z=r.depth/2,k=r.kit
  for(const s of both){
    k.box(ink,s*.524,1.164,z-.067,1.042,2.328,.132)
    autumn(r,s*.525,1.235,z-.144,.921,2.085,s)
    k.box(grey,s*.13,1.114,z-.229,.047,.429,.043)
    k.box(accent,s*.524,1.422,z-.156,.917,.076,.02)
  }
  board(r,'ВЫХОД',0,2.542,z-.134,1.457,.267,0x176937,pi,'#fff',true)
  k.box(0x413b36,0,.013,z-.826,2.351,.026,1.525)
  for(let i=-1;i<=1;i++){
    const u=i*3.082
    k.box(grey,u,r.height-.245,0,.101,.207,r.depth-.25)
    k.lamp(0xfff9ef,u,r.height-.334,0,.097,.122,r.depth-.244)
    const x=-6.271+i*1.619
    k.box(grey,x,1.799,z-.086,1.595,1.659,.16)
    autumn(r,x,1.803,z-.171,1.532,1.543,i)
  }
  orderWindow(r)
}

function selfCheckout(r,x,z){
  const f=display(r,x,z)
  f.block(0,0,1.433,.988)
  f.box(pale,0,.505,0,.746,1.004,.711)
  f.box(ink,0,1.019,0,1.375,.076,.911)
  f.box(grey,.47,1.058,0,.412,.035,.856)
  f.box(ink,-.268,1.481,-.154,.484,.881,.149)
  f.lamp(0xd0e7eb,-.268,1.602,-.08,.393,.541,.026)
  f.box(0x6bb18f,-.265,1.607,-.056,.258,.135,.023)
  f.box(pale,-.275,1.197,-.062,.293,.059,.022)
  f.box(0x282728,.096,1.244,.095,.189,.315,.112,0,0,-.339)
  f.box(accent,.096,1.299,.174,.172,.114,.036,0,0,-.339)
  f.box(0x767676,-.276,1.066,.206,.344,.024,.215)
  f.label('med65-till',100,141,(g,W,H)=>{
    g.fillStyle='#faf9f1';g.fillRect(0,0,W,H)
    text(g,'М',W*.5,41,58,'900 53px sans-serif','#cb262d')
    text(g,'МАГНИТ',W*.5,86,87,'900 21px sans-serif','#cb262d')
    g.fillStyle='#cb262d';g.fillRect(9,113,W-18,8)
  },0,.615,.366,.493,.564)
  aisleStop(r,x,z+.984,'Касса самообслуживания')
}

function produce(r,x,z){
  const f=display(r,x,z),colors=[0x86b634,0xcb241a,0xe68c22,0xe7be27]
  f.box(green,0,.564,.03,1.342,1.019,.12)
  for(const s of both)f.box(green,s*.609,1.172,-.562,.054,2.123,.067)
  for(let i=0;i<2;i++){
    f.box(0xb8874b,0,.724+i*.303,.083-i*.151,1.244,.214,.339)
    for(let j=0;j<11;j++){
      const tone=i===0?0xebc634:colors[(i+j)%3]
      f.ball(tone,(j-5)*.106,.868+i*.303,.146-i*.156,.096,.073,.208,.063*j,0,.254)
    }
  }
  f.box(green,0,1.891,-.562,1.293,.289,.081)
  board(r,'Фрукты и овощи',x,1.891,z-.515,1.23,.243,green)
}

export function medicalHall65(r,art,rack){
  vestibule(r)
  lane(r,-3.381,3.988,1,true)
  selfCheckout(r,2.108,3.219)
  for(const [x,group] of [[-8.266,2],[-5.465,3],[-2.702,4],[2.718,1],[5.446,0],[8.291,6]])
    rack(x,-3.715,.725,group)
  produce(r,2.718,.861)
  const f=display(r,-5.411,-.187)
  f.box(accent,0,1.247,1.03,.453,.853,.054)
  f.label('med65-delivery',144,240,(g,W,H)=>{
    g.fillStyle='#bf2024';g.fillRect(0,0,W,H)
    for(const [i,l] of ['ДОС','ТАВ','КА'].entries())
      text(g,l,10,39+43*i,121,'900 44px sans-serif','#fff','left')
    g.fillStyle='#fcc812';g.fillRect(0,155,W,58)
    text(g,'от 15 мин',W*.5,185,132,'bold 28px sans-serif','#242128')
  },0,1.27,1.061,.451,.814)
  const x=r.width/2-1.024
  board(r,'с собственной кухни',x,2.873,-1.784,3.336,.302,0xf1eddc,-pi/2,'#564c48')
  aisleStop(r,5.571,-4.657,'Выбрать · Чай и кофе',['Чай и морс','Кофе'])
  // The suspended AC plenum and open-batten ceiling are visible above
  // the green produce islands on the branch photos.
  const k=r.kit
  k.box(0xc2bbb1,3.613,r.height-.27,-1.67,1.552,.29,1.229)
  for(let i=0;i<7;i++)k.box(0x605e58,3.613,r.height-.426,-2.015+i*.102,.829,.024,.052)
  art.face('tea',5.571,1.541,-r.depth/2+.402,1.348,1.742,0)
}
