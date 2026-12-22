import {print,css,text} from './press.js'

const ivory='#fff3d4',ink='#213641'
const serif='bold 20px Georgia, serif'
function base(ctx,color,x=0,y=0,w=1024,h=1024){
  ctx.fillStyle=css(color)
  ctx.fillRect(x,y,w,h)
}

function dot(ctx,color,x,y,r){
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fillStyle=css(color)
  ctx.fill()
}

const foods=['МУКА','ГРЕЧА','РИС','КОФЕ','КАША','ЧАЙ','САХАР','ПШЕНО']
const tastes=['Клюква','Дюшес','Морс','Тархун','Вишня','Манго','Слива','Сок']
const foods2=['Кефир','Творог','Сырок','Сметана','Йогурт','Сливки','Ряженка','Молоко']
const meds=['Витамины','Бинт','Гель','Маска','Бальзам','Шалфей','Ромашка','Лейкопластырь']

export function packageLabel(room,kind,n,color,x,y,z,w,h){
  const i=n%8,pharmacy=kind==='pharmacy'||kind==='medical'
  const parcel=kind==='parcel',dairy=kind==='dairy',drink=kind==='bottle'
  const title=drink?tastes[i]:pharmacy?meds[i]:dairy?foods2[i]:foods[i]
  const wide=drink||pharmacy
  print(room,'pkg'+kind+i+color,wide?104:80,wide?72:104,(ctx,W,H)=>{
    base(ctx,ivory)
    if(parcel){
      for(let j=0;j<20;j++)base(ctx,ink,8+j*3,5,1+(j*7%2),32)
      text(ctx,'№ 0'+(71+i),5,59,61,serif,ink,'left')
      base(ctx,ink,6,78,67,4)
      base(ctx,ink,6,89,44,4)
    }else if(pharmacy){
      base(ctx,color,0,53,W,20)
      base(ctx,color,85,5,5,16)
      base(ctx,color,79,11,17,5)
      text(ctx,title,6,29,W-13,'700 19px Arial',ink,'left')
      base(ctx,'#b4bcb5',7,42,45,3)
    }else if(drink){
      dot(ctx,color,W*.5,36,32)
      text(ctx,title,W*.5,37,96,'bold italic 24px Georgia',ink)
      base(ctx,color,0,0,W,5)
      base(ctx,color,0,H-5,W,5)
    }else{
      base(ctx,color,0,0,W,35)
      base(ctx,color,0,H-13,W,13)
      dot(ctx,color,40,52,29)
      dot(ctx,ivory,40,52,26)
      if(!dairy){
        for(let j=0;j<7;j++){
          ctx.beginPath()
          ctx.ellipse(17+j*7,67+(j%2)*5,3,7,.25*j,0,Math.PI*2)
          ctx.fillStyle=i%2?'#b98235':'#c3a661'
          ctx.fill()
        }
      }else{
        dot(ctx,'#467aa9',40,70,8)
      }
      text(ctx,title,40,45,71,'700 18px Georgia',ink)
      text(ctx,dairy?'СВЕЖЕЕ':'УРОЖАЙ',40,14,66,'700 11px Arial')
      text(ctx,(i+2)*100+' г',40,88,48,'12px Arial',ink)
    }
  },x,y,z,w,h)
}

export function price(room,amount,x,y,z,w=.151){
  const n=amount%12
  print(room,'price'+n,96,55,(ctx,W,H)=>{
    base(ctx,n%3?'#fbf8de':'#f6c746')
    base(ctx,n%3?'#4c7049':'#bb3a2a',0,0,W,6)
    text(ctx,''+(39+n*16),W*.42,30,58,'bold 32px Arial',ink)
    text(ctx,'90',W*.82,23,22,'bold 17px Arial',ink)
    base(ctx,ink,W*.71,32,21,2)
  },x,y,z,w,w*.57)
}

export function menu(room,x,y,z,w,h){
  const local=room.scene.name==='Подкогольная'
  const bar=room.shop.category==='bar',bread=room.shop.category==='bakery'
  const choices=local?['С творогом','С картофелем','С мясом','С капустой','С вишней','Морс из клюквы']:
    bar?['Тархун','Лимонад','Кофе','Картофель фри','Сухарики','Морс из клюквы']:
    bread?['Булочка с маком','Пирог с брусникой','Слойка с яблоком','Треугольник','Чай с лимоном','Чёрный кофе']:
    ['Суп с лапшой','Пирог с капустой','Подкоголи','Сырники','Чай с чабрецом','Кофе с молоком']
  const prices=local?[280,280,330,260,280,70]:bread?[65,120,95,85,55,80]:bar?[120,140,110,220,130,160]:[190,95,270,180,90,135]
  print(room,'menu',448,346,(ctx,W,H)=>{
    base(ctx,'#203631')
    for(let i=0;i<3800;i++)base(ctx,'#f3d9b011',(i*357)%W,(i*109)%H,2,1.3)
    ctx.strokeStyle='#c89c62'
    ctx.lineWidth=2
    ctx.strokeRect(7,7,W-14,H-14)
    text(ctx,local?'Подкоголи':bar?'За стойкой':bread?'Из печи':'Меню',W*.5,42,W*.86,'bold italic 40px Georgia','#efc17d')
    for(let i=0;i<6;i++){
      const y=95+36*i
      text(ctx,choices[i],30,y,W*.61,'23px Georgia',ivory,'left')
      for(let j=0;j<7;j++)dot(ctx,'#ccb997',277+8*j,y+7,1.5)
      text(ctx,prices[i]+' ₽',W-24,y,78,'700 22px Arial','#edc68d','right')
    }
    text(ctx,'•    Приятного аппетита!    •',W*.5,H-32,W*.91,'italic 22px Georgia','#efc17d')
  },x,y,z,w,h)
}

export function atmDisplay(room,x,y,z){
  print(room,'atmui',184,124,(ctx,W,H)=>{
    base(ctx,'#15443f')
    base(ctx,'#256d5e',0,0,W,27)
    text(ctx,'БАНКОМАТ',W*.5,14,W-20,'bold 13px Arial')
    for(let i=0;i<3;i++){
      base(ctx,i?'#3b8274':'#4aa384',7,32+i*29,W-15,23)
      text(ctx,['Баланс','Снять наличные','Внести наличные'][i],14,44+i*29,W-37,'bold 13px Arial',ivory,'left')
      text(ctx,'›',W-18,44+i*29,12,serif)
    }
  },x,y,z,.51,.35,0,false)
}

export function queue(room,x,y,z,w,h){
  const medical=room.shop.category==='medical'
  print(room,'queue',296,181,(ctx,W,H)=>{
    base(ctx,'#161f29')
    base(ctx,room.accent,0,0,W,40)
    text(ctx,'ТАЛОН',64,20,113,'bold 18px Arial')
    text(ctx,medical?'КАБИНЕТ':'ОКНО',227,20,105,'bold 18px Arial')
    for(let i=0;i<3;i++){
      const row=['А','Б','Э'][i]+'–'+(108+(room.seed%9)-i*13)
      base(ctx,i%2?'#233340':'#1a2734',0,43+i*44,W,40)
      text(ctx,row,64,64+i*44,119,'bold 28px monospace',i===0?'#99eeae':ivory)
      text(ctx,'→',150,64+i*44,27,serif,'#a5bacd')
      text(ctx,''+(medical?101+7*i:i+1),227,64+i*44,109,'bold 28px monospace',i===0?'#99eeae':ivory)
    }
  },x,y,z,w,h,0,false)
}

export function wayfinding(room,x,y,z,w,h){
  const cat=room.shop.category
  const lines=cat==='mall'?['←  Магазины','Информация  ↑','Кафе  →']:
    cat==='medical'?['←  Кабинеты','Регистратура  ↑','Лаборатория  →']:
    cat==='grocery'?['←  Хлеб','Касса  ↑','Напитки  →']:['←  Терминалы','Касса  ↑','Вклады  →']
  print(room,'directory',560,72,(ctx,W,H)=>{
    base(ctx,'#1a2c39')
    for(let i=0;i<3;i++){
      const col=W/3
      text(ctx,lines[i],col*(i+.5),H*.49,col-17,'bold 20px Arial',i===1?'#ffcd70':ivory)
      if(i)base(ctx,'#77929a',col*i,11,1,H-22)
    }
  },x,y,z,w,h,0,false)
}

export function poster(room,x,y,z,w,h,yaw,series){
  const cat=room.shop.category
  const med=cat==='medical'||cat==='pharmacy'
  const money=cat==='bank',cafe=room.wood
  const palette=med?['#297e92','#f5ede1','#c4e6df']:money?['#1f534f','#e3c682','#f8f2d5']:
    cafe?['#6d352b','#dc925e','#ffe7b0']:['#7e302b','#fab747','#fcefd7']
  const title=med?['Запись на приём','Диспансеризация']:money?['Вклад «Осень»','Карта жителя']:
    cafe?['Уютная осень','Чай с мятой']:['Сезон скидок','Новая коллекция']
  print(room,'poster'+series,184,272,(ctx,W,H)=>{
    const [dark,gold,paper]=palette
    base(ctx,paper)
    dot(ctx,gold,143,67,87)
    dot(ctx,dark,90,99,59)
    if(med){
      base(ctx,paper,54,90,73,18)
      base(ctx,paper,81,63,18,73)
    }else if(money){
      ctx.save();ctx.translate(90,99);ctx.rotate(-.27)
      base(ctx,gold,-45,-26,90,52)
      base(ctx,dark,-45,-16,90,8)
      base(ctx,paper,-35,7,23,8)
      ctx.restore()
    }else if(cafe){
      dot(ctx,paper,124,99,22)
      dot(ctx,dark,124,99,12)
      base(ctx,paper,57,79,62,47)
      base(ctx,paper,47,131,85,4)
      for(let i=0;i<3;i++)base(ctx,gold,74+i*14,51,3,19)
    }else{
      text(ctx,series?'26':'%',90,100,95,'bold 66px Arial',paper)
    }
    text(ctx,title[series],W*.5,196,W*.89,'bold 21px Arial',dark)
    base(ctx,dark,13,224,W-26,3)
    text(ctx,'ЙОШКАР-ОЛА',W*.5,247,W*.8,'bold 12px Arial',dark)
  },x,y,z,w,h,yaw)
}

// In a tenant unit behind the doors of the arcade the outside panorama
// would show a street and rain. Only the main, street-facing lobby has it.
function shoppingView(room,x,y,z,w,h,side,yaw){
  const high=room.tenant.level===2
  print(room,'arcade54'+side,196,217,(g,W,H)=>{
    const colour=high?side>0?'#344d80':'#944c56':side>0?'#2a2a2e':'#98322e'
    base(g,'#d7cfc0')
    base(g,'#b7b3b0',0,0,W,65)
    for(let i=0;i<17;i++)base(g,'#7c798055',0,1.8+i*3.71,W,1.4)
    for(let i=0;i<13;i++)base(g,'#817c8355',6.3+i*15.42,0,1.2,64)
    for(let i=0;i<5;i++)base(g,'#fff7dd',15+i*39,24,17,5)
    base(g,colour,0,65,W,21)
    for(let j=0;j<12;j++)base(g,'#e1d3b5',18+j*10+12*side,71,7,9)
    base(g,'#474144',0,86,W,48)
    for(let i=0;i<20;i++){
      base(g,['#856355','#826754','#c8ae8a','#9a5142','#657787'][i%5],2+i*10,95+i%4,8,35)
      base(g,'#ddd1b8',1+i*10,119,9,3)
    }
    const x=side>0?134:7
    base(g,'#d4cfc8',x,48,32,93)
    base(g,'#817c75',x,135,32,8)
    base(g,'#615e5d',0,144,W,5)
    for(let i=0;i<5;i++)base(g,'#a69b90',0,151+i*i*3.97,W,1.2)
    for(let i=0;i<3;i++)base(g,'#feefce7c',34+i*72,157,24,11)
    base(g,'#ddebff1e')
  },x,y,z,w,h,yaw,false)
}

export function autumn(room,x,y,z,w,h,sign,yaw=Math.PI){
  if(room.tenant?.building===29040&&room.tenant.type!=='mall'||
    (room.tenant?.building===29876||room.tenant?.building===29900)&&room.tenant.level>1)
    return shoppingView(room,x,y,z,w,h,sign,yaw)
  print(room,'view'+sign,164,218,(ctx,W,H)=>{
    const sky=ctx.createLinearGradient(0,0,0,H)
    sky.addColorStop(0,'#aebfca')
    sky.addColorStop(.52,'#d7dcdb')
    sky.addColorStop(1,'#879391')
    base(ctx,sky)
    for(let i=-1;i<4;i++){
      const left=i*58+sign*24
      const top=46+Math.cos(i*7+sign)*28
      base(ctx,i%2?'#8f8277':'#9e7f6d',left,top,55,135)
      for(let a=0;a<3;a++)for(let b=0;b<8;b++)
        base(ctx,'#58616c',left+5+16*a,top+7+b*14,10,9)
      base(ctx,'#4e4e42',left,top-4,56,4)
    }
    base(ctx,'#6e7465',0,137,W,14)
    base(ctx,'#545d60',0,151,W,42)
    for(let i=0;i<4;i++)base(ctx,'#c7c0ae',3+i*56,165,25,2)
    for(let i=-1;i<3;i++){
      const cx=35+i*101
      base(ctx,'#51412e',cx,71,7,103)
      for(let n=0;n<80;n++){
        const a=Math.sin(n*5.7+i)
        const b=Math.cos(n*13+sign)
        dot(ctx,['#ac7035','#b38732','#ba9e37','#736630','#677844'][n%5],cx+36*a,71+45*b,5+(n%13))
      }
    }
    base(ctx,'#c7e0eb82')
    for(let i=0;i<240;i++)
      base(ctx,'#e6f4f82d',(i*71)%W,(i*103)%H,.8+(i%2),1+i%12)
  },x,y,z,w,h,yaw,false)
}

export function tenants(room,x,y,z,w,h,yaw){
  print(room,'noticeboard',188,146,(ctx,W,H)=>{
    base(ctx,'#f3e7ba')
    text(ctx,'ОБЪЯВЛЕНИЕ',W*.5,23,W*.83,'bold 18px Arial',ink)
    base(ctx,ink,10,39,W-20,1)
    for(const [i,name] of ['В субботу во дворе','собираем листья.','Грабли выдаёт','старшая по дому.'].entries())
      text(ctx,name,W*.5,60+20*i,W-20,'16px Arial',ink)
  },x,y,z,w,h,yaw)
}
