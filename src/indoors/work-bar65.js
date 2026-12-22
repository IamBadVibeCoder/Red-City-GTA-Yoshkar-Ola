import {display,desk} from './retail-fixtures.js'
import {shelfRows} from './food-merchandise.js'
import {board,aisleStop} from './food-supermarket-front.js'
import {drinksBay} from './taprooms62.js'
import {autumn} from './graphics.js'
import {text} from './press.js'

const pi=Math.PI,both=[-1,1]
const oak=0xae7951,beer=0xb27621,gold=0xf5c140,walnut=0x5c3326,ink=0x221f23
const linen=0xfcf1db,steel=0xa9a7a3,brass=0xc79354,glass=0x9daeb4

function mug(f,u,y,v){
  f.rod(glass,u,y+.111,v,.112,.216,.112)
  f.rod(beer,u,y+.114,v,.115,.184,.115)
  f.rod(linen,u,y+.203,v,.116,.031,.116)
  f.box(glass,u+.079,y+.122,v,.026,.097,.022)
  for(const s of both)f.box(glass,u+.065,y+.122+.046*s,v,.057,.014,.017)
}

function pubWindow(r){
  const z=r.depth/2,k=r.kit
  k.box(linen,0,1.219,z-.066,1.246,2.437,.121)
  autumn(r,0,1.497,z-.132,1.103,1.628,1)
  for(const s of both)k.box(linen,s*.532,1.188,z-.147,.063,2.383,.071)
  k.box(linen,0,.823,z-.149,1.131,.077,.057)
  k.box(ink,-.412,1.142,z-.238,.034,.331,.056)
  board(r,'ВЫХОД',0,2.639,z-.094,1.104,.263,0x236741,pi,'#fff',true)
  k.box(0x393336,0,.009,z-.923,1.479,.018,1.611)
  // Triple sash and horizontal slats to the right of the exterior door.
  for(let i=0;i<3;i++){
    const x=1.255+.834*i
    k.box(linen,x,1.662,z-.076,.882,1.781,.146)
    autumn(r,x,1.646,z-.162,.748,1.636,i)
    k.box(linen,x,2.102,z-.186,.863,.071,.061)
    for(let j=0;j<12;j++)k.box(steel,x,.872+.052*j,z-.185,.769,.038,.033)
  }
  k.box(linen,2.114,.822,z-.209,2.74,.067,.412)
  for(let i=0;i<10;i++)k.box(0x928571,-1.981-.137*i,1.31,z-.079,.113,2.393,.135)
  k.box(walnut,-2.163,1.742,z-.155,1.254,.994,.055)
  board(r,'ПИВНАЯ',-2.163,2.006,z-.192,1.167,.362,ink,pi,'#eed15a')
  board(r,'24 ЧАСА',-2.163,1.558,z-.192,1.167,.537,ink,pi,'#eed15a')
}

function taproom(r){
  const wall=-r.depth/2,f=display(r,0,wall+.076),z=r.zCounter
  desk(r,walnut,ink,4.189)
  const front=display(r,0,z)
  front.box(0x314d64,0,.515,.432,3.985,.739,.038)
  front.box(oak,0,.902,.472,4.089,.061,.101)
  for(const s of both){
    front.box(brass,s*1.956,.507,.466,.037,.77,.042)
    front.label('work65-mat',124,133,(g,w,h)=>{
      g.fillStyle='#324a65';g.fillRect(0,0,w,h)
      g.beginPath();g.arc(w*.5,h*.5,h*.438,0,2*pi)
      g.fillStyle='#f9ebc2';g.fill()
      text(g,'НА',w*.5,h*.4,w*.42,'bold 24px serif','#56341c')
      text(g,'РАБОТЕ',w*.5,h*.62,w*.741,'bold 23px serif','#56341c')
    },s*1.476,.508,.457,.695,.681)
  }
  f.box(walnut,0,1.558,.071,3.153,2.613,.135)
  for(let i=-9;i<=9;i++)f.box(0x754633,i*.161,1.672,.152,.135,2.218,.041)
  f.box(ink,0,1.65,.211,2.927,1.446,.089)
  for(let i=0;i<7;i++){
    const u=(i-3)*.399
    f.rod(i%2?gold:brass,u,1.998,.311,.284,.047,.284,0,0,pi*.5)
    f.rod(walnut,u,1.659,.395,.046,.265,.045)
    f.rod(steel,u,1.493,.321,.071,.136,.07,0,0,pi*.5)
    f.rod(steel,u,1.439,.396,.052,.134,.053)
  }
  f.box(steel,0,1.186,.322,2.877,.037,.363)
  f.label('work65-head',328,78,(g,w,h)=>{
    g.fillStyle='#262225';g.fillRect(0,0,w,h)
    text(g,'ПИВНАЯ',w*.5,h*.202,w*.536,'900 22px Arial','#e16649')
    text(g,'«НА РАБОТЕ»',w*.5,h*.692,w*.98,'bold 41px serif','#f0cd44')
  },0,2.655,.194,3.16,.626)
  for(const s of both){
    const u=s*2.466,hutch=display(r,u,wall+.118)
    hutch.block(0,.248,1.503,.591)
    shelfRows(hutch,1.478,s<0?['crisps','nuts','crisps','nuts']:['water','cola','dark','water','dark'],
      {doors:s>0,cold:s>0,labels:true,frame:s<0?walnut:0x253339,trim:s<0?oak:ink,height:2.182})
    board(r,s>0?'Напитки':'Закуски',u,2.476,wall+.39,1.433,.317,ink,0,'#f3d87a')
  }
  mug(front,.318,1.012,.121)
  r.block(0,wall+.213,3.189,.468)
}

// Takeaway and reheating counter. Catering records mention receipt of
// prepared second courses, not a separate on-site production kitchen.
function serving(r){
  const f=display(r,-1.523,r.zCounter)
  f.box(steel,0,1.075,0,.947,.118,.637)
  for(const s of both){
    f.box(ink,s*.442,1.302,-.24,.037,.457,.042)
    const x=s*.214
    f.box(ink,x,1.132,.028,.384,.084,.425)
    f.box(linen,x,1.175,.028,.352,.014,.383)
    for(let j=0;j<12;j++)f.ball(s>0?0xab7542:0xdebe7b,x+(j%4-1.5)*.064,1.208,(Math.floor(j/4)-1)*.067,.086,.055,.092)
    f.ball(0x8c4c26,x,1.243,.097,.163,.052,.109)
  }
  f.box(steel,0,1.552,0,.947,.067,.621)
  f.lamp(0xffce81,0,1.509,.213,.865,.029,.041)
  const service=display(r,-r.width/2+.065,-1.689,pi/2)
  service.block(0,.351,1.759,.804)
  service.box(oak,0,.47,.319,1.726,.939,.618)
  service.box(steel,0,.945,.351,1.789,.059,.689)
  service.box(linen,-.356,1.188,.356,.716,.419,.53)
  service.box(ink,-.419,1.172,.623,.486,.316,.044)
  for(let i=0;i<2;i++)service.rod(steel,-.104,1.241-.125*i,.639,.069,.059,.071,0,0,pi/2)
  for(let i=0;i<8;i++)service.rod(linen,.29,1.002+.035*i,.338,.329,.037,.332)
  const kettle=display(r,1.466,r.zCounter)
  kettle.rod(steel,0,1.291,-.018,.373,.543,.383)
  kettle.rod(ink,0,1.583,-.018,.392,.062,.409)
  kettle.box(ink,0,1.254,.19,.071,.105,.197)
  kettle.rod(gold,0,1.177,.272,.052,.084,.051)
  for(let j=0;j<3;j++)kettle.rod(linen,-.32-.113*j,1.144,.17,.098,.26,.103)
}

function table(r,side){
  const x=side*2.41,z=1.993,f=display(r,x,z)
  f.block(0,0,1.845,1.016)
  f.box(walnut,0,.377,0,.131,.755,.133)
  f.box(ink,0,.052,0,.578,.093,.422)
  f.box(walnut,0,.754,0,1.175,.092,.843)
  f.box(oak,0,.805,0,1.132,.032,.811)
  for(const s of both){
    const u=s*.682
    f.rod(ink,u,.237,0,.052,.476,.054)
    f.rod(ink,u,.038,0,.409,.076,.409)
    f.rod(walnut,u,.48,0,.437,.086,.432)
    f.box(walnut,u+s*.203,.706,0,.052,.446,.423)
  }
  mug(f,.317,.826,.027)
  f.box(linen,-.194,.879,.179,.223,.126,.159)
  for(let j=0;j<5;j++)f.box(0xe4ddca,-.194,.966,.151+j*.016,.189,.128,.018)
  if(side>0)r.waiting=[{x:x+.691,z,ground:0,yaw:-pi/2,seated:.499,variant:19,speed:0,phase:1.885}]
}

function panelling(r,side){
  const wall=display(r,r.width*.5*side,0,-side*pi/2)
  wall.block(0,.092,r.depth-.27,.226)
  const n=28,step=(r.depth-.205)/n
  for(let j=0;j<n;j++)
    wall.box(j%2?0x77523c:0x754f37,(j-(n-1)*.5)*step,.549,.062,step-.012,1.092,.106)
  wall.box(walnut,0,1.104,.094,r.depth-.161,.112,.157)
  wall.box(walnut,0,2.411,.087,r.depth-.161,.081,.166)
  wall.box(walnut,.185,1.798,.167,1.854,1.076,.164)
  const q=side<0?'ЗАКУСОЧНАЯ':'НАПИТКИ'
  const entries=side<0?['Горячие блюда','Вяленая рыба','Орехи и снеки']:['Лимонад и квас','Чай и кофе','Пиво  18+']
  wall.label('work65'+q,231,157,(g,w,h)=>{
    g.fillStyle='#252528';g.fillRect(0,0,w,h)
    text(g,q,w*.5,26,w*.828,'bold 26px serif','#f2ca65')
    g.fillStyle='#af8a4c';g.fillRect(12,46,w-24,2)
    entries.forEach((s,j)=>text(g,s,w*.5,66+33*j,w*.878,'22px sans-serif'))
  },.185,1.794,.255,1.737,.981)
}

export function workBar65(r,stock){
  r.lighting.color.set(0xffdca9)
  pubWindow(r)
  taproom(r)
  serving(r)
  for(const s of both){
    panelling(r,s)
    table(r,s)
    const sections=[...new Set(stock.filter(item=>drinksBay(item)===(s>0)).map(item=>item.section))]
    aisleStop(r,s*2.148,.074,s<0?'Заказать горячее и закуски':'Выбрать напитки',sections)
  }
}
