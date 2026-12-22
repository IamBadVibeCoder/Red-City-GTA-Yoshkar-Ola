import {autumn} from './graphics.js'
import {glass,closeGlass} from './food-cases.js'
import {desk,display} from './retail-fixtures.js'
import {shelfRows} from './food-merchandise.js'
import {aisleStop,board} from './food-supermarket-front.js'
import {text} from './press.js'

const ivory=0xefece3,chrome=0xaaaeb1,ink=0x242526,red=0xab2022,pi=Math.PI,both=[-1,1]
export function drinksBay(item){
  return item.alcohol||['Безалкогольные напитки','Пиво безалкогольное','Квас из Медведева','Лимонады из Медведева','Чай и морс','Кофе'].includes(item.section)
}

function exits(r){
  const {kit:k,depth:d,profile:p}=r
  const z=d/2
  for(const x of p.entryPositions){
    const sign=Math.sign(x)
    k.box(ivory,x,1.17,z-.077,1.307,2.34,.154)
    autumn(r,x,1.286,z-.158,1.112,1.95,sign)
    for(const s of both)k.box(0xdcd9d2,x+.57*s,1.16,z-.161,.048,2.305,.047)
    k.box(ivory,x,.895,z-.169,1.142,.092,.042)
    k.box(ink,x+.442,1.069,z-.224,.044,.284,.045)
    k.lamp(0x216c49,x,2.505,z-.119,1.129,.287,.172)
    board(r,'ВЫХОД',x,2.51,z-.211,1.089,.247,0x216c49,pi,'#fff',true)
    k.box(0x3c3934,x,.009,z-.875,1.36,.018,1.331)
    for(let i=0;i<8;i++)k.box(0x56514c,x,.021,z-.32-i*.158,1.344,.007,.062)
  }
  if(p.code==='pivteka'){
    for(const x of [-3.237,1.456,3.874]){
      k.box(ivory,x,1.49,z-.078,1.656,1.844,.151)
      for(const s of both)autumn(r,x+s*.391,1.494,z-.166,.724,1.712,s)
      k.box(ivory,x,.553,z-.136,1.771,.061,.282)
      k.box(ivory,x,2.051,z-.177,1.53,.038,.045)
      for(let i=-5;i<=5;i++)k.rod(0x4d4643,x+i*.124,.322,z-.147,.085,.416,.085)
    }
  }
}

function cold(r,x,z,ang,len,rows,frame,title){
  const f=display(r,x,z,ang)
  shelfRows(f,len,rows,{height:2.069,base:.167,cold:true,doors:true,back:.583,labels:true,frame,trim:ink})
  const [u,,v]=f.point(0,0,.718)
  f.box(frame,0,2.252,.328,len+.048,.298,.715)
  board(r,title,u,2.251,v,len-.077,.22,frame,ang,'#faf7de',true)
  for(const s of both){
    f.box(frame,s*(len/2-.022),1.061,.662,.058,2.093,.071)
    f.lamp(0xe4f6ff,s*(len/2-.075),1.137,.652,.027,1.836,.034)
  }
  f.block(0,.348,len+.06,.818)
}

export function snackTray(r,x,z,len,food){
  const {kit:k}=r
  k.box(0xdaddd4,x,.375,z,len,.741,1.066)
  k.box(0x8c9490,x,.121,z,len,.106,1.081)
  k.box(0x686b66,x,.728,z,len,.048,1.081)
  const n=7,span=len/n
  for(let i=0;i<n;i++){
    const u=x+span*(i-3),fish=food[i%food.length]
    for(const q of both){
      const v=z+q*.206
      k.box(ivory,u,.78,v,span-.024,.069,.389)
      for(let j=0;j<4;j++){
        const c=fish==='crisps'?0xeac66c:fish==='sliced'?0xd8866c:fish==='nuts'?0xb07333:
          fish==='squid-rings'?0xe2ccab:fish==='fish-dried'?0x9a7951:fish==='candy'?0xb12149:0x9b4833
        k.box(c,u+(j-1.5)*span*.197,.861,v,span*.166,.087,.297,(j-1.5)*.084)
        if(fish==='sliced'||fish==='candy'||fish==='crisps')k.box(ivory,u+(j-1.5)*span*.197,.904,v,.05,.01,.063)
      }
    }
    k.box(0xfff0c5,u,.664,z+.555,span*.607,.092,.016)
    k.box(0x474142,u,.674,z+.565,span*.445,.021,.011)
  }
  const hi=z+.338,lo=z+.56,far=z-.48
  glass(r,[[x-len/2,.772,lo],[x+len/2,.772,lo],[x+len/2,1.282,hi],[x-len/2,1.282,hi]])
  glass(r,[[x-len/2,1.282,hi],[x+len/2,1.282,hi],[x+len/2,1.282,far],[x-len/2,1.282,far]])
  k.lamp(0xfff4db,x,1.248,hi-.032,len,.026,.052)
  k.box(chrome,x,1.287,hi,len,.044,.033)
  k.box(chrome,x,1.287,far,len,.041,.045)
  for(const j of [-1,0,1]){
    const u=x+j*len/2
    k.box(chrome,u,1.024,(lo+hi)/2,.035,.568,.035,0,0,-.409)
    k.box(chrome,u,1.28,(hi+far)/2,.031,.035,hi-far)
  }
  r.block(x,z,len+.073,1.166)
}

function corner(r){
  // The left and right white doors share one narrow aisle. Looking from
  // either end the coolers face the sloped deli counter and sweets.
  const {kit:k,width:w,depth:d,zCounter:z}=r
  desk(r,0xe3e0cf,ivory,2.49)
  for(const s of both){
    const X=s*(w/2-.174)
    cold(r,X,0,-s*pi/2,d-1.582,['milk','tub','water','milk','juice'],s<0?0x2a4667:ink,'МОЛОЧНЫЕ ПРОДУКТЫ')
    cold(r,s*1.235,d/2-.134,pi,2.374,s>0?['cola','water','lager','lager','dark']:['water','juice','cola','cola','lager'],s>0?red:ink,s>0?'НАПИТКИ':'ПРОХЛАДИТЕЛЬНЫЕ')
    const f=display(r,s*2.445,-d/2+.103)
    shelfRows(f,4.793,s<0?['lager','cola','dark','water','juice','cola']:['cookies','crisps','cookies','bread','candy','crisps'],
      {height:2.426,base:.122,back:.329,frame:ivory,labels:true,trim:s<0?0x415383:0xdeae45})
    f.block(0,.155,4.846,.441)
  }
  snackTray(r,-2.523,z+.159,2.483,['sliced','nuts','candy','sliced','crisps','nuts'])
  snackTray(r,2.379,z+.153,2.179,['candy','crisps','nuts','candy'])
  const f=display(r,4.237,z-.431)
  shelfRows(f,1.418,['candy','cookies','candy','crisps','cookies'],{frame:ivory,labels:true,height:1.757,trim:0x2d66b9,back:.718})
  f.block(0,.4,1.521,.945)
  // Tubular holders for sweets and small toys on the end shelf.
  for(let i=0;i<5;i++){
    f.rod(i%2?0x2f91c1:0xefbc42,(i-2)*.249,1.989,.403,.206,.272,.206)
    f.rod(i%2?0xeaab36:0xb23b4d,(i-2)*.249,2.136,.403,.224,.036,.224)
  }
  for(const s of both)k.box(0xb5aba3,0,3.139,s*1.245,w-.143,.073,.068)
}

function draft(r,stock){
  const {kit:k,width:w,depth:d,zCounter:z}=r
  desk(r,0x67452b,ink,2.246)
  const wall=-d/2,a=0xf5bd26
  for(const s of both){
    cold(r,s*(w/2-.145),.027,-s*pi/2,d-1.576,s>0?
      ['lager','lager','lager','dark','lager']:['cola','water','dark','juice','cola'],ink,s>0?'ПИВО  ·  18+':'БЕЗАЛКОГОЛЬНЫЕ')
    snackTray(r,s*2.269,z+.144,2.17,s>0?['squid-rings','fish-dried','squid-rings','fish-dried']:['nuts','crisps','sliced','meat-sticks'])
    const f=display(r,s*4.598,wall+.106)
    shelfRows(f,1.043,['nuts','jerky','crisps','nuts','jerky'],{frame:ink,height:2.309,trim:red,labels:true})
    f.block(0,.247,1.094,.643)
  }
  k.box(ink,0,1.346,wall+.09,7.127,2.675,.18)
  k.box(0x31251e,0,2.512,wall+.182,7.086,.604,.04)
  board(r,'ПИВ',-.763,2.528,wall+.218,1.216,.512,0x31251e,0,'#ff5539',true)
  board(r,'ТЕКА',.618,2.528,wall+.218,1.531,.512,0x31251e,0,'#ffc038',true)
  const labels=stock.filter(item=>item.section==='Разливное пиво'||item.section==='Сидр')
  for(let i=0;i<18;i++){
    const x=(i-8.5)*.38,product=labels[i%labels.length],tone=[red,0x75522d,0x235b43][i%3]
    k.box(0x835633,x,1.167,wall+.224,.37,1.97,.055)
    k.box(0x482e1f,x,1.345,wall+.262,.228,.373,.027)
    k.rod(chrome,x,1.393,wall+.326,.103,.221,.103,0,0,pi/2)
    k.rod(chrome,x,1.33,wall+.421,.052,.147,.052)
    k.rod(ink,x,1.485,wall+.426,.061,.184,.061)
    k.rod(tone,x,1.597,wall+.424,.101,.142,.101)
    k.rod(a,x,1.668,wall+.424,.11,.027,.11)
    k.rod(tone,x,1.878,wall+.294,.321,.043,.321,0,0,pi/2)
    board(r,String(i+1),x,1.877,wall+.322,.166,.142,tone,0,'#ffefcc',true)
    k.box(0xffefd2,x,1.047,wall+.267,.265,.133,.036)
    board(r,product.price+' ₽',x,1.047,wall+.29,.242,.112,0xffefd2,0,'#301910')
  }
  k.box(chrome,0,.908,wall+.353,6.905,.06,.354)
  k.box(ink,0,.953,wall+.378,6.869,.028,.203)
  r.block(0,wall+.25,7.164,.515)
  // Front bottle row and ticket under the red bottle labels visible in the photo.
  const f=display(r,w/2-.144,.266,-pi/2)
  for(let j=0;j<11;j++){
    const x=(j-5)*.145,c=j<3?0xeac67f:0xbd3034
    f.rod(0x4b261d,x,1.084,.559,.122,.231,.122)
    f.rod(c,x,1.097,.559,.131,.137,.131)
    f.rod(0x4b261d,x,1.231,.559,.061,.094,.061)
    f.rod(c,x,1.28,.559,.065,.016,.065)
    f.box(ivory,x,1.092,.624,.086,.041,.009)
  }
  const bud=stock.find(t=>t.id==='beer-bud')
  f.label('lager-strip',116,51,(g,W,H)=>{
    g.fillStyle='#fffbec';g.fillRect(0,0,W,H)
    text(g,bud.title+'  ·  '+bud.unit,58,11,101,'12px Arial',ink)
    text(g,bud.price+',00 ₽',58,32,89,'bold 23px Arial',ink)
  },.116,.924,.691,.378,.166,false)
}

export function compactDrinks(r,stock){
  exits(r)
  const rus=r.profile.code==='rusalka'
  if(rus)corner(r)
  else draft(r,stock)
  closeGlass(r)
  for(const s of both){
    const sections=[...new Set(stock.filter(item=>drinksBay(item)===(s>0)).map(item=>item.section))]
    aisleStop(r,s*(rus?4.07:3.88),.418,s>0?'Выбрать напитки':rus?'Выбрать продукты':'Выбрать закуски',sections)
  }
}
