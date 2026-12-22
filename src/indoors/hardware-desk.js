import {counterCat50} from './nagorny50.js'
import {BoxGeometry,Mesh,MeshBasicMaterial,MeshLambertMaterial} from 'three'
import {display,desk} from './retail-fixtures.js'
import {black,steel,plant,ivory,brass,oak} from './food-display.js'
import {css,text} from './press.js'
import {shade} from './light.js'

const white=0xefece7,blue=0x1e4880,carbon=0x393a41

export function plaque(f,u,y,v,w,h,title,color,words='',lit=false){
  const key='service-'+title+color+words
  f.box(color,u,y,v,w,h,.043)
  f.label(key,Math.min(391,Math.max(122,Math.ceil(w*129))),Math.min(128,Math.ceil(h*137)),(c,W,H)=>{
    c.fillStyle=css(color);c.fillRect(0,0,W,H)
    text(c,title,W*.5,H*(words?.349:.536),W*.931,'bold '+Math.ceil(H*(words?.48:.679))+'px Arial',white)
    if(words)text(c,words,W*.5,H*.791,W*.91,'bold '+Math.ceil(H*.248)+'px Arial',white)
  },u,y,v+.023,w-.019,h-.019,lit)
}
export function ticket(f,u,y,v,seed=1,expensive=false){
  const price=expensive?9100+1215*(seed%4):139+178*(seed%6)
  f.label('goods-'+price,82,39,(c,W,H)=>{
    c.fillStyle=seed%3?'#fff5ce':'#ffce32';c.fillRect(0,0,W,H)
    text(c,price+' ₽',W*.5,H*.54,W*.89,'bold 19px Arial',carbon)
  },u,y,v,.156,.071)
}
export function monitor(f,x,y,z,c=carbon){
  f.box(c,x,y+.014,z,.289,.029,.167)
  f.box(c,x,y+.192,z,.067,.331,.033)
  f.box(c,x,y+.306,z,.532,.332,.034,0,0,-.076)
  f.box(0x779da3,x,y+.305,z-.022,.512,.316,.012,0,0,-.076,false)
  f.box(c,x,y+.324,z+.035,.312,.188,.064,0,0,-.077)
  f.box(steel,x,y+.323,z+.069,.073,.017,.007)
  f.box(c,x,y+.018,z-.194,.441,.029,.158)
  f.rod(c,x+.308,y+.027,z-.164,.072,.054,.107)
}
export function files(f,x,y,z){
  const colors=[black,0x184b7c,0x7d2822,0xdfd5bd]
  for(let i=0;i<5;i++){
    const u=x+(i-2)*.074,color=colors[(i+1)%4]
    f.box(color,u,y+.172,z,.071,.332,.21)
    f.box(ivory,u,y+.225,z+.11,.052,.132,.007)
    f.box(ink,u,y+.202,z+.114,.032,.011,.005)
    f.rod(steel,u,y+.072,z+.114,.023,.013,.023,0,0,Math.PI*.5)
  }
}
const ink=0x222836
export function seat(room,x,z,yaw,color=blue,metal=steel,loop=false){
  const f=display(room,x,z,yaw)
  f.box(color,0,.445,0,.482,.065,.446)
  f.box(color,0,.727,-.221,.482,.413,.073,0,0,-.114)
  for(const s of [-1,1]){
    const u=s*.232
    f.rod(metal,u,.242,.195,.037,.433,.037)
    f.rod(metal,u,.374,-.207,.035,.689,.035)
    f.rod(metal,u,.672,.193,.036,.359,.034,0,0,Math.PI/2)
    if(loop){
      f.box(metal,u,.045,0,.029,.032,.44)
      f.box(metal,u,.541,.184,.032,.216,.031)
      f.box(black,u,.643,0,.051,.041,.417)
    }
  }
  f.block(0,.026,.574,.632)
}
export function cabinet(f,w,color=white){
  f.box(color,0,.463,.206,w,.858,.452)
  f.box(0x5a5554,0,.067,.248,w-.036,.097,.393)
  f.box(color,0,.892,.239,w+.058,.047,.516)
  for(const s of [-1,1]){
    f.box(color,s*w*.253,.49,.436,w*.47,.731,.036)
    f.box(steel,s*.084,.584,.472,.018,.194,.027)
  }
  f.block(0,.244,w+.064,.52)
}
export function counter(room,tip,slim=false){
  const {depth:d,width:w,kit:k,profile:p,zCounter:z}=room
  const back=display(room,0,-d/2)
  const title=room.scene.name.toLocaleUpperCase('ru')
  const width=slim?2.16:p.mode==='warehouse'?3.88:2.683
  const curved=p.mode==='lamps'
  const color=p.code==='fandeco'?white:p.accent
  desk(room,color,curved?black:0xe9e5d9,width,curved)
  if(curved){
    for(let i=0;i<2;i++)k.box(black,0,.262+i*.386,z+.389,width+.064,.071,.033)
    plaque(display(room,0,z),0,.512,.429,1.678,.239,p.code==='fandeco'?'FANDECO':'СВЕТ',black)
  }
  if(!curved){
    k.box(0x4c494d,0,.208,z+.374,width-.6,.016,.009)
    for(const s of [-1,1])k.box(steel,s*(width*.5-.086),.487,z+.384,.041,.677,.03)
  }
  const span=Math.min(w-1.837,Math.max(2.42,title.length*.214))
  plaque(back,0,2.403,.157,span,.709,title,p.accent,tip)
  const near=display(room,0,z)
  if(p.code==='wares53')return counterCat50(room)
  for(let j=0;j<5;j++)near.box(j===4?p.shelf:ivory,.782,1.018+.016*j,-.015,.362,.014,.235,-.08*j)
  near.rod(black,.557,1.084,-.175,.103,.155,.106)
  for(let i=0;i<3;i++)near.rod(i?red:blue,.541+.012*i,1.16,-.176,.012,.191,.012,0,.149-.19*i)
}
const red=0x922523

export function rest(room,side,x,z,color=0x514f47,variant=25,read=false){
  const {kit:k}=room
  const w=.557
  const f=display(room,x,z,-side*Math.PI/2)
  f.box(color,0,.389,0,1.232,.177,.546)
  f.box(color,0,.716,-.216,1.214,.531,.13,0,0,-.109)
  for(const s of [-1,1]){
    f.box(steel,.549*s,.159,0,.039,.309,.347)
    f.box(steel,.561*s,.371,0,.042,.402,.432)
    f.box(color,.549*s,.571,0,.062,.047,.437)
  }
  f.block(0,0,1.284,.738)
  const [u,,v]=f.point(w*.292,0,0)
  ;(room.waiting??=[]).push({x:u,z:v,yaw:-side*Math.PI/2,variant,speed:0,phase:2.412,seated:.477,reader:read})
  plant(k,x,.011,z-.949,.981)
  room.block(x,z-.949,.436,.447)
}

const hues=[0xbaa782,0x774734,0xe3d6b7,0x343b37],paints=[0xd49759,0x629485,0xdfc79a,0x80424d]
const words=[
  'Натуральный дуб. Будет видно каждую царапину, зато бабушка одобрит.',
  'Морёный орех. Как стол в диспетчерской, только без следа от кружки.',
  'Светлый ясень. Осталось уговорить домашних снять со стены ковёр.',
  'Графит. Водительское сиденье у меня точно такого же цвета.'
]
const bright=[
  'Тёплый свет. Как над кухонным столом у родителей.',
  'Холодный свет. Даже ценник выглядит серьёзнее.',
  'Мягкий свет. Из окна так светят фонари на набережной.',
  'Дневной свет. Кажется, пора протереть зеркало.'
]
const wallWords=[
  '«Октябрь». Дворник назвал бы этот цвет «Опять с утра мести».',
  '«Кокшага». Таким бывает отражение воды под мостом в ясный день.',
  '«Топлёное молоко». Точно в цвет потолка у бабушки на кухне.',
  '«Рябина». Подходит к бордовому такси.'
]

// The swatch is independent from the instanced batches. One public
// display changes on demand without rebuilding any lights or geometry.
export function samples(room,mode,x,z,extra={}){
  const {profile:p}=room
  const f=display(room,x,z,Math.PI/2)
  const lamp=['lamps','tools','climate','pickup','steel','fixings','warehouse','garden','angling'].includes(mode)
  const wood=['window','doors','timber','kitchen','furniture'].includes(mode)
  const colors=extra.colors||(lamp?[0xffb040,0xc3e6ff,0xffddb5,0xf5ffff]:wood?hues:paints)
  const lines=extra.lines||(lamp?bright:wood?words:wallWords)
  const y=1.483
  f.box(0x37393c,0,1.151,.063,1.184,2.178,.121)
  f.box(white,0,1.169,.151,1.134,2.024,.084)
  f.box(p.shelf,0,.921,.211,1.178,.068,.361)
  f.box(ink,0,.425,.192,1.181,.832,.38)
  const title=extra.title||(lamp?'ПРОБА СВЕТА':wood?'ОТДЕЛКА':'ПАЛИТРА')
  plaque(f,0,2.034,.213,1.095,.276,title,p.accent)
  const materials=lamp?new MeshBasicMaterial({color:colors[0]}):shade(new MeshLambertMaterial({color:colors[0]}),room.lighting)
  const panel=new Mesh(new BoxGeometry(.957,.696,.033),materials)
  panel.name='Сменный образец'
  panel.rotation.y=Math.PI/2
  panel.position.set(...f.point(0,y,.225))
  room.scene.add(panel)
  room.extra.push(panel)
  for(let i=0;i<colors.length;i++)f.box(colors[i],(i-(colors.length-1)*.5)*.212,1.037,.214,.179,.104,.028)
  f.block(0,.191,1.224,.434)
  let index=0
  const object={x:x+1.197,z,ground:0,prompt:extra.prompt||(lamp?'Переключить свет':'Сменить образец'),
    caption:lines[0],read(){
      index=(index+1)%colors.length
      materials.color.setHex(colors[index])
      extra.changed?.(index,colors[index])
      return this.caption=lines[index]
    }}
  ;(room.objects??=[]).push(object)
}
