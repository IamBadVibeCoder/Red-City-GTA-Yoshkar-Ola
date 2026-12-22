import {css,print,text} from './press.js'

const ivory=0xfff0d7,ink=0x33231e,red=0xab2b27
export function rect(ctx,c,x,y,w,h){
  ctx.fillStyle=css(c)
  ctx.fillRect(x,y,w,h)
}

function dot(ctx,c,x,y,r){
  ctx.fillStyle=css(c)
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fill()
}

const menus={
  blin:['Блин с курицей','Ветчина и сыр','Малиновый','Облепиховый чай'],
  crepes:['Блин с мясом','С творогом','С яблоком','Чай с мятой'],
  pod:['Подкоголи','С мясом и луком','С творогом','Брусничный морс'],
  local:['Подкоголи','Коман мелна','Сокта','Морс из клюквы'],
  bread:['Бородинский','Пшеничный','Багет','Слойка с яблоком'],
  cakes:['Медовик','Тарталетка','Эклеры','Капучино'],
  coffee:['Эспрессо','Капучино','Латте','Какао с корицей'],
  waffles:['Вафли с ягодами','Сэндвич','Капучино','Раф'],
  sushi:['Лосось','Калифорния','Сет на двоих','Зелёный чай'],
  pizza:['Маргарита','Четыре сыра','С грибами','Лимонад'],
  fast:['Чизбургер','Двойной бургер','Картофель фри','Лимонад'],
  grill:['Люля-кебаб','Шашлык','Овощи гриль','Айран'],
  canteen:['Борщ','Котлета с пюре','Салат','Компот'],
  bistro:['Суп дня','Котлета по-домашнему','Салат','Морс'],
  dining:['Уха из судака','Телятина с грибами','Печёная тыква','Чай с чабрецом'],
}
export function cuisine(code){
  if(['mari','medelan','sandal','river','izba'].includes(code))return 'local'
  if(['khleb','flour','favorite'].includes(code))return 'bread'
  if(['ram','sitora','best','lavash'].includes(code))return 'grill'
  if(['five','like','voila','deep','croissant','terroir','africa','lecture','coffeeville','tasting'].includes(code))return 'coffee'
  if(code==='sorento'||code==='little')return 'pizza'
  if(['home','simple','rosemary'].includes(code))return 'canteen'
  if(['chalet','castle','chicago','guests','terrace','maniloff','inspector','nairi'].includes(code))return 'dining'
  return menus[code]?code:'bistro'
}

export function menuBoard(room,kind,x,y,z,w,h,yaw=0){
  const light=kind==='blin'||kind==='fast'
  const color=light?room.accent:0x282e2e
  const lines=menus[kind]
  print(room,'food-menu'+kind,288,322,(ctx,W,H)=>{
    rect(ctx,color,0,0,W,H)
    rect(ctx,light?0xfff8ec:0x262925,6,6,W-12,H-12)
    text(ctx,'МЕНЮ',W/2,47,225,'bold 34px Georgia',light?color:0xf9cd73)
    for(let i=0;i<4;i++){
      const y=98+i*51
      rect(ctx,light?0xeed4b2:0x826b4b,23,y+21,W-46,1)
      text(ctx,lines[i],23,y,W-55,'bold 21px Arial',light?ink:ivory,'left')
    }
    text(ctx,'•   ЙОШКАР-ОЛА   •',W/2,290,W-58,'bold 15px Arial',light?color:0xf9cd73)
  },x,y,z,w,h,yaw,!light)
}

export function chalk(room,name,x,y,z,w){
  print(room,'bakery-tag'+name,132,60,(ctx,W,H)=>{
    rect(ctx,0x211c22,0,0,W,H)
    text(ctx,name,W/2,31,116,'italic bold 21px Georgia')
  },x,y,z,w,w*.45)
}

// A repeatable panel shares a single atlas cell on every wall it covers.
export function pattern(room,id,x,y,z,w,h,yaw=0,lean=0){
  print(room,'food-finish'+id,320,320,(ctx,W,H)=>{
    if(id==='tiles'){
      // Warm squares on a diagonal with a cream inset at each junction.
      rect(ctx,0x82634d,0,0,W,H)
      for(let i=-1;i<5;i++)for(let j=-1;j<5;j++){
        ctx.save()
        ctx.translate(i*160+((j+2)%2)*80,j*80)
        ctx.rotate(Math.PI/4)
        rect(ctx,[0xbc845c,0xa96f49,0xa06d50][(i+j+3)%3],-55,-55,110,110)
        ctx.restore()
      }
      // Draw insets after all neighbouring tiles.
      for(let i=0;i<=2;i++)for(let j=0;j<=2;j++){
        rect(ctx,0x916745,i*160-30,j*160-30,60,60)
        rect(ctx,0xeedabc,i*160-28,j*160-28,56,56)
      }
    }else if(['brick','cream','green','white'].includes(id)){
      const color={brick:0xb06043,cream:0xe9c9a7,green:0x195d51,white:0xefe9d7}[id]
      rect(ctx,id==='white'?0xadadab:0x6a5548,0,0,W,H)
      for(let j=0;j<10;j++)for(let i=-1;i<4;i++){
        const a=i*80+40*(j%2),b=j*32
        rect(ctx,color-(Math.abs(i*11+j*73)%17)*0x10101,a+1,b+1,78,30)
        rect(ctx,'#ffffff3b',a+2,b+2,76,2)
        rect(ctx,'#2513072d',a+2,b+29,76,1)
      }
    }else if(id==='plaid'){
      rect(ctx,ivory,0,0,W,H)
      for(let i=0;i<8;i++){
        rect(ctx,'#8e142d99',i*40,0,21,H)
        rect(ctx,'#8e142d99',0,i*40,W,21)
      }
    }else if(id==='cloth'){
      rect(ctx,ivory,0,0,W,H)
      for(let i=0;i<32;i++) for(let j=0;j<32;j++){
        const a=Math.abs(i%8-4),b=Math.abs(j%8-4)
        if(a+b===3||a+b===0||a+b===6)rect(ctx,red,i*10,j*10,10,10)
      }
    }else if(id==='stained'){
      rect(ctx,0x372e29,0,0,W,H)
      for(let i=0;i<5;i++)for(let j=0;j<9;j++){
        ctx.save()
        ctx.translate(i*80+(j%2)*40,j*40)
        ctx.rotate(Math.PI/4)
        rect(ctx,[0x81b3aa,0xe9a33b,0x6d8379,0xc54f2f][(i+j*(i+1))%4],-26,-26,52,52)
        ctx.restore()
      }
    }else if(id==='carpet'){
      rect(ctx,0x8c1d21,0,0,W,H)
      for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){
        ctx.save()
        ctx.translate(i*W/6,j*H/6)
        ctx.rotate(Math.PI/4)
        for(const [a,b] of [[17,0xd18c33],[13,0x28444c],[9,0xffd791],[5,red]])rect(ctx,b,-a,-a,a*2,a*2)
        ctx.restore()
      }
    }else if(id==='wallpaper'){
      rect(ctx,0x503228,0,0,W,H)
      for(let i=0;i<10;i++)for(let j=0;j<10;j++){
        const x=i*32+(j%2)*16,y=j*32
        for(let l=0;l<6;l++)dot(ctx,0x805548,x+10*Math.cos(l*1.047),y+9*Math.sin(l*1.047),4)
        dot(ctx,0xb18a6b,x,y,4)
      }
    }else{
      rect(ctx,0xe1dcc0,0,0,W,H)
      for(let i=0;i<8;i++)rect(ctx,0xc5c396,i*40,0,22,H)
    }
  },x,y,z,w,h,yaw,id!=='stained',lean)
}

export function landscape(room,x,y,z,w,h,yaw,series=0){
  print(room,'countryside'+series,464,232,(ctx,W,H)=>{
    const g=ctx.createLinearGradient(0,0,0,140)
    g.addColorStop(0,series? '#7caeb2':'#85b9d1')
    g.addColorStop(1,'#ffe6b7')
    ctx.fillStyle=g
    ctx.fillRect(0,0,W,H)
    dot(ctx,ivory,110,76,26)
    for(let i=0;i<160;i++)dot(ctx,i%2?0x727d55:0x617555,3*i,131+Math.sin(i*.08)*10,11+(i*3)%10)
    rect(ctx,series?0xc29a46:0xb6b452,0,136,W,H-136)
    for(let i=0;i<78;i++)rect(ctx,i%3?0x649da4:0xd9d3a9,W/2+68*Math.sin(i*.061+series)-i,137+i,18+1.6*i,1)
    for(let i=0;i<6;i++){
      const a=i%2?405-i*19:20+i*15,b=42+(i*29)%80
      rect(ctx,0x775331,a,b,4,162-b)
      for(let j=0;j<37;j++)dot(ctx,[0xaf5b18,0xedc447,0x88934c][(i+j)%3],a+Math.sin(j*51)*21,b+(j*13)%54,6+j%7)
    }
    for(let i=0;i<216;i++)dot(ctx,[0xdc8a23,0xaa4222,0xfbe1ad,0x7d7e25][i%4],(i*131)%W,205+(i*37)%29,2+i%4)
  },x,y,z,w,h,yaw)
}

export function poster(room,x,y,z,yaw,kind,w=.97,h=1.469){
  const coffee=kind==='coffee',berry=kind==='blin'
  print(room,'special'+kind,216,320,(ctx,W,H)=>{
    const ink=coffee?0x203930:berry?0xac143b:0x49271c
    rect(ctx,ink,0,0,W,H)
    rect(ctx,berry?0xfff1de:0xffe6bc,8,8,W-16,H-16)
    text(ctx,coffee?'Кофе':berry?'Начинки':'Свежий',W/2,43,W-38,'bold italic 33px Georgia',ink)
    text(ctx,coffee?'С СОБОЙ':berry?'НА ВЫБОР':'ХЛЕБ',W/2,78,W-38,'bold 24px Arial',ink)
    if(coffee){
      dot(ctx,0xf7f7e5,104,161,66)
      rect(ctx,0xfffcf6,125,155,59,12)
      dot(ctx,0xfffcf6,104,161,47)
      dot(ctx,0x563325,104,161,42)
      for(let j=0;j<5;j++)dot(ctx,0xf3cb8c,104,182-j*9,13-j)
    }else if(berry){
      for(let i=0;i<6;i++)dot(ctx,i%2?0xf08d16:0xe9b543,107,177-i*6,56)
      for(let i=0;i<9;i++)dot(ctx,i%2?0xa51225:0xd32932,107+23*Math.sin(i),141+17*Math.cos(i),8)
    }else{
      ctx.fillStyle='#be682c'
      ctx.beginPath()
      ctx.ellipse(108,158,76,45,-.35,0,Math.PI*2)
      ctx.fill()
      for(let i=-1;i<=1;i++){
        ctx.fillStyle='#ffcb78'
        ctx.beginPath()
        ctx.ellipse(108+33*i,158-11*i,7,31,-.74,0,Math.PI*2)
        ctx.fill()
      }
    }
    text(ctx,coffee?'Латте  •  Раф':berry?'Сыр  •  Курица':'Батон  •  Багет',108,252,174,'bold 20px Georgia',ink)
    text(ctx,coffee?'Капучино':berry?'Ягоды  •  Творог':'Ржаной  •  С отрубями',108,281,174,'bold 18px Georgia',ink)
  },x,y,z,w,h,yaw)
}
