import {text,print} from './press.js'
import {desk,display} from './retail-fixtures.js'
import {localMenu} from './refreshment.js'
import {shelfRows} from './food-merchandise.js'
import {aisleStop,board} from './food-supermarket-front.js'

// Branch on Leninsky Prospekt. Sources and the distinction between the
// opening photographs and the playable floor plan are in docs/stores.md.
const green=0x138341,pale=0xe7f4de,blue=0x1e4968,cream=0xf6f0df
const ink=0x242523,frame=0x363838,oak=0xb48a57,steel=0x9e9c92
const turn=Math.PI/2,both=[-1,1]
const chill=[
  ['Из козьего молока',['goat','milk','goat','tub','goat'],['Из козьего молока']],
  ['Молоко',['milk','tub','milk','milk','tub'],['Молоко','Кисломолочное']],
  ['Сыры',['tub','goat','tub','tub','goat'],['Сыры']],
  ['Напитки',['water','cola','juice','juice','water'],['Безалкогольные напитки']],
  ['Из морозилки',['meat','sides','meat','sides','meat'],['Заморозка']],
  ['Мясо и рыба',['meat','meat','sides','meat','meat'],['Рыба','Птица и яйца','Мясо и фарш']],
  ['Готовая еда',['sides','sides','meat','sides','sides'],['Салаты','Обеды','Фастфуд','Пицца']],
  ['Десерты',['tub','sides','tub','cookies','tub'],['Десерты','Сладости']],
]

function tickets(f,items,y,v,width){
  for(let i=0;i<5;i++){
    const item=items[i%items.length]
    if(!item)continue
    const u=(i-2)*width*.177
    f.box(cream,u,y,v,width*.168,.139,.014)
    f.label('vv-tag'+item.id,139,49,(g,W,H)=>{
      g.fillStyle='#fffbef';g.fillRect(0,0,W,H)
      text(g,item.title,W*.355,14,W*.617,'bold 12px Arial',ink)
      text(g,item.unit,W*.355,31,W*.535,'11px Arial',ink)
      text(g,item.price,W*.803,26,W*.299,'bold 26px Arial',ink)
    },u,y,v+.011,width*.164,.133,false)
  }
}
// Small pails at the blue edge of the goat dairy refrigerator.
function pails(f,width){
  const y=1.011
  f.box(frame,0,y,.576,width,.037,.339)
  for(let i=0;i<12;i++){
    const u=(i-5.5)*.182
    const h=(i%3===0?.146:.18)
    f.rod(i<3?0xffeda9:cream,u,y+.019+h*.5,.592,.161,h,.161)
    f.rod(i>6?0xd4e1d9:0xe6dcbf,u,y+h+.023,.592,.171,.02,.171)
    f.box(i%4===0?green:blue,u,y+h*.54+.026,.675,.111,.072,.013)
    f.box(pale,u,y+h*.59+.029,.684,.081,.017,.007)
  }
  f.box(ink,0,y+.059,.713,width,.012,.014)
  f.box(blue,0,y-.037,.741,width,.126,.024)
  f.label('goat-header',329,26,(g,W,H)=>{
    g.fillStyle='#163a58';g.fillRect(0,0,W,H)
    text(g,'ИЗ КОЗЬЕГО МОЛОКА',W/2,H*.51,W-10,'bold 20px Georgia')
  },0,y-.032,.756,width*.87,.123,false)
  f.box(green,.417,y+.066,.756,.286,.149,.022)
  f.label('goat-origin',91,48,(g,W,H)=>{
    g.fillStyle='#368448';g.fillRect(0,0,W,H)
    text(g,'МОЛОКО',W/2,H*.51,W-9,'bold 17px Arial')
  },.417,y+.066,.772,.272,.144,false)
}
function chillers(r,stock,s){
  const {depth:d,width:w}=r
  const x=s*(w/2-.138),span=(d-1.189)/4
  for(let i=0;i<4;i++){
    const index=i+(s>0?4:0)
    const [label,rows,sections]=chill[index],z=(i-1.5)*span
    const f=display(r,x,z,-s*turn)
    shelfRows(f,span-.056,rows,{height:2.112,base:.269,cold:true,doors:index===4||index===3,
      labels:true,offset:index})
    const title=index===0?blue:green
    f.box(frame,0,2.284,.258,span,.34,.616)
    f.lamp(0xe4ffd8,0,2.095,.551,span-.087,.02,.03)
    board(r,label,x-.574*s,2.292,z,span-.21,.306,title,-s*turn,'#fff',true)
    if(!index)pails(f,span-.017)
    const offers=stock.filter(o=>sections.includes(o.section))
    tickets(f,offers,index?1.008:.873,index?.557:.755,span)
    f.block(0,.359,span,.941)
    aisleStop(r,x-s*1.585,z,'Выбрать · '+label,sections)
  }
}
function baskets(r,x,z){
  const {kit:k}=r
  k.box(ink,x,.451,z,1.252,.888,1.142)
  k.box(oak,x,.82,z,1.324,.171,1.22)
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const q=x+(i-.5)*.613,t=z+(j-.5)*.569
    k.rod(0xa67241,q,.932,t,.529,.144,.529)
    for(let n=0;n<3;n++)k.rod(0xe4b980,q,.914+n*.045,t,.544,.022,.544)
    for(let a=0;a<15;a++){
      const radius=.066*Math.sqrt(a),angle=a*2.39
      const u=q+radius*Math.cos(angle),v=t+radius*Math.sin(angle)
      const tone=i===j?0xe59631:i===0?0xc63828:0x9cba36
      k.ball(tone,u,1.12-.007*a,v,.136,.132,.136)
    }
  }
  for(const s of both)board(r,'Фрукты',x,.736,z+s*.618,.872,.268,green,s===1?0:Math.PI,'#fff',true)
  r.block(x,z,1.385,1.274)
  aisleStop(r,x,z+1.348,'Фрукты и овощи',['Овощи и фрукты'])
}

function central(r,s,items){
  const x=s*2.032,front=s<0?2.561:3.71,back=-2.271
  const z=(front+back)*.5,len=front-back
  const bread=s<0,kind=bread?'bread':'cans'
  const first=bread?['bread','bread','cookies','bread','bread']:['cans','nuts','cans','crisps','nuts']
  const second=bread?['cookies','cookies','bread','candy','cookies']:['cans','juice','nuts','crisps','cans']
  const k=r.kit,y=1.912
  for(const a of both){
    const f=display(r,x+a*.094,z,a*turn)
    shelfRows(f,len,a===s?first:second,{base:.177,height:y,offset:s===1?2:1,labels:true,back:.382})
  }
  const ends=display(r,x,front+.037)
  shelfRows(ends,1.131,[kind,kind,bread?'candy':'nuts',kind],{base:.177,height:y,back:.342})
  const label=bread?'Хлеб и выпечка':'Бакалея',sections=bread?['Хлеб','Из печи','Сладости']:['Бакалея']
  const cash=items.filter(o=>sections.includes(o.section))
  tickets(ends,cash,1.049,.463,1.232)
  k.box(ink,x,1.035,back-.045,1.137,1.924,.119)
  board(r,label,x,1.789,back-.116,1.081,.288,green,Math.PI,'#fff',true)
  board(r,label,x,2.105,front+.323,1.203,.282,green,0,'#fff',true)
  for(const a of both)k.box(ink,x+a*.425,1.969,front+.274,.022,.251,.034)
  r.block(x,z+.197,1.235,len+.582)
  if(bread){
    aisleStop(r,x+1.241,front+.704,'Хлеб и выпечка',sections)
    baskets(r,x,4.274)
  }else aisleStop(r,x,front+1.33,'Бакалея',sections)
}
function ginger(r,x,y,z,h){
  const k=r.kit
  k.rod(oak,x,y+h*.371,z,.009,h*.771,.009)
  const tone=0xcb8f49
  for(let i=0;i<5;i++){
    const a=2*Math.PI*i/5
    k.box(tone,x+.036*Math.sin(a),y+h+.036*Math.cos(a),z,.084,.093,.027,0,-a)
    k.box(0xffedbf,x+.036*Math.sin(a),y+h+.036*Math.cos(a),z+.017,.067,.082,.01,0,-a)
  }
  for(const s of both)k.ball(ink,x+.023*s,y+h+.011,z+.026,.011,.014,.011)
  k.ball(0xa4482b,x,y+h-.017,z+.026,.037,.011,.012)
}
function register(r){
  const {kit:k,zCounter:z,depth:d}=r
  desk(r,oak,ink,2.582)
  for(let i=0;i<17;i++)k.box(0x926138,(i-8)*.144,.469,z+.387,.011,.708,.012)
  k.box(ink,.633,1.319,z+.146,.622,.588,.059)
  print(r,'friends',154,148,(g,W,H)=>{
    g.fillStyle='#148e5c';g.fillRect(0,0,W,H)
    text(g,'ДАВАЙ',W*.5,H*.218,W-14,'bold 26px Arial')
    text(g,'ДРУЖИТЬ',W*.5,H*.439,W-14,'bold 26px Arial')
    g.fillStyle='#d54c6a';g.fillRect(0,H*.71,W,H*.29)
    text(g,'ВкусВилл',W*.5,H*.853,W-11,'bold 23px Arial')
  },.633,1.32,z+.181,.571,.548,0,false)
  k.box(green,.306,1.081,z+.317,.532,.138,.212)
  for(let i=0;i<3;i++)ginger(r,.122+i*.174,1.141,z+.372,.201+.026*i)
  k.box(green,0,2.211,-d/2+.102,4.994,1.155,.076)
  board(r,'ВкусВилл',0,2.246,-d/2+.148,3.892,.94,green,0,'#fff',true)
  for(const s of both){
    k.box(ink,s*2.83,.995,-d/2+.389,1.242,1.933,.619)
    shelfRows(display(r,2.83*s,-d/2+.743),1.221,s<0?['juice','cola','water','milk']:['cookies','candy','bread','candy'],
      {back:.263,height:1.961})
    r.block(2.83*s,-d/2+.515,1.346,1.213)
  }
}
export function freshMarket(r){
  const items=localMenu({room:r,tenant:r.tenant})
  register(r)
  for(const s of both){
    chillers(r,items,s)
    central(r,s,items)
  }
  for(let a=-2;a<=2;a++)for(let i=-3;i<=3;i++){
    const x=a*1.837,z=i*1.837
    r.kit.box(steel,x,r.height-.041,z,.681,.071,.661)
    r.kit.lamp(0xfff8de,x,r.height-.087,z,.608,.02,.606)
  }
}
