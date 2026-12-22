import {kyrliMarket72,chizhik72} from './kyrli-market72.js'
import {medicalHall65} from './medical-hall65.js'
import {liebHall65} from './lieb-hall65.js'
import {print,css,text} from './press.js'
import {aisleArt} from './food-rack-art.js'
import {aisleStop,board,lane} from './food-supermarket-front.js'
import {localMenu} from './refreshment.js'
import {villageGrocer} from './village-grocer41.js'

const pi=Math.PI,turn=pi/2,both=[-1,1]
const steel=0x9ca5a5,black=0x252629,coal=0x434748,cream=0xedece3,oak=0xc79962
const sides=[
  {side:-1,title:'Молоко и сыр',face:'milk',second:'cheese',sections:['Молоко','Сыры','Кисломолочное']},
  {side:1,title:'Мясо и рыба',face:'meat',second:'deli',sections:['Акашево · Птица','Птица и яйца','Рыба','Мясо и фарш','Колбасы','Заморозка']},
]
const groups=[
  ['Выпечка','bread','Хлеб','Из печи'],
  ['Фрукты и овощи','fruit','Овощи и фрукты'],
  ['Сладости','food','Сладости','Десерты'],
  ['Напитки','drink','Безалкогольные напитки'],
  ['Бакалея','flour','Бакалея'],
  ['Кофе и чай','tea','Чай и морс','Кофе'],
  ['Снеки','snack','Снеки'],
  ['Кулинария','dinner','Салаты','Обеды','Фастфуд','Пицца'],
]

function title(r,label,x,y,z,w,paint=r.accent,angle=0){
  const ink=paint===0xf3cb16?'#161921':'#fffdf4'
  board(r,label,x,y,z,w,.424,paint,angle,ink,true)
}
function sign(r,x,y,z,w){
  const {kit:k,profile:p}=r
  const five=p.code==='five'
  k.box(p.accent,x,y,z,w,.725,.099)
  print(r,'branch',Math.round(w*64),50,(g,W,H)=>{
    g.fillStyle=css(p.accent);g.fillRect(0,0,W,H)
    let offset=0
    if(five){
      g.fillStyle='#fffcde';g.beginPath();g.arc(30,25,22,0,2*pi);g.fill()
      g.fillStyle='#db331d';g.beginPath();g.arc(30,25,20,0,2*pi);g.fill()
      text(g,'5',30,29,39,'italic 900 39px sans-serif')
      g.fillStyle='#b9e675'
      g.beginPath();g.ellipse(37,8,7.8,3,-.454,0,2*pi);g.fill()
      offset=46
    }
    text(g,p.brand,(W+offset)*.5,26,W-25-offset,'900 38px sans-serif',p.code==='bird'?0x191c1e:0xfdfdf5)
  },x,y,z+.053,w-.009,.682,0,false)
}

function deck(r){
  const {kit:k,width:w,depth:d,height:h,profile:p}=r
  const n=Math.ceil(w/3.661),rows=Math.ceil(d/4.247)
  r.lighting.cells.x=w/n;r.lighting.cells.y=d/rows
  const square=p.lib||p.code==='bird'||p.unit==='five'
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    if(!square)k.box(steel,x,h-.105,0,.098,.072,d)
    for(let j=0;j<rows;j++){
      const z=d*((j+.5)/rows-.5)
      const yaw=p.code==='small-smart'?turn+.532*(j%2?1:-1):turn
      if(p.ruem48||p.discount72){
        const dz=(i%2?.249:-.249)
        k.box(0xaaa79e,x,h-.115,z+dz,2.634,.096,.188)
        k.lamp(0xfaf9ee,x,h-.172,z+dz,2.592,.058,.159)
      }else if(square){
        k.box(0xd0cec5,x,h-.094,z,.638,.071,.638)
        k.lamp(0xfafbea,x,h-.137,z,.589,.043,.588)
      }else k.lamp(0xfaf9ee,x,h-.162,z,Math.min(2.674,d/rows*.619),.057,.195,yaw)
    }
  }
  if(p.anno||p.code==='five'&&p.variation===1){
    // Partial timber inlay over the produce side. Track lights are angled
    // towards the display instead of the walking lane.
    const z=d*.137
    for(let i=0;i<5;i++){
      const x=1.48+i*.783
      k.box(oak,x,h-.243,z,.33,.06,2.426,.341)
      k.rod(black,x,h-.317,z-.993,.087,.164,.084,0,.421)
    }
  }
}
function pendant(r,x,y,z,paint){
  const k=r.kit,gap=r.height-y
  k.rod(black,x,y+gap*.5,z,.016,gap,.016)
  k.flare(paint,x,y,z,.358,.235,.358)
  k.rod(cream,x,y-.119,z,.284,.026,.284)
  k.ball(0xffedb5,x,y-.146,z,.097,.128,.097)
}

// Cold wall cabinets, including the shallow angled cases in the fresh area.
// Every stopping point sits outside the collision rectangle.
function cold(r,art,department){
  const {kit:k,width:w,depth:d,profile:p}=r
  const {side:s,title:name,face,second,sections}=department
  const x=s*(w/2-.496),width=.772,start=-d/2+.577,end=d/2-(p.anno?3.11:1.415)
  const len=end-start,z=(end+start)/2,count=Math.max(2,Math.round(len/2.63)),span=len/count
  const edge=x-s*(width/2+.012),angle=-s*turn,paint=department.paint??(p.code==='victory'?p.trim:p.accent)
  const low=p.anno&&s<0
  const high=low?1.505:2.144
  k.box(coal,x,high/2,z,width,high,len)
  k.box(steel,edge,.158,z,.048,.161,len)
  r.block(x,z,width+.122,len+.083)
  for(let i=0;i<count;i++){
    const zz=start+span*(i+.5)
    art.face(i%2?face:second,edge,high*.5+.064,zz,span,high-.245,angle)
    k.box(black,edge-s*.016,high*.5,zz-.5*span,.049,high,.033)
    if(!low)k.box(steel,edge-s*.039,1.08,zz-.38*span,.043,.47,.03)
    for(let j=0;j<3;j++){
      const v=zz+(j-1)*span/3
      k.box(j===1?0xf9cb13:cream,edge-s*.023,.781,v,.027,.059,.207)
    }
  }
  k.lamp(0xf8faff,edge-s*.019,high-.098,z,.067,.041,len)
  k.box(paint,edge,high+.209,z,.115,.436,len)
  for(let j=0;j<Math.ceil(len/8.038);j++){
    const zz=start+len*((j+.5)/Math.ceil(len/8.038))
    title(r,name,edge-s*.059,high+.205,zz,Math.min(3.21,len-.049),paint,angle)
    const stop=aisleStop(r,edge-s*.724,zz,'Выбрать · '+name,sections)
    stop.sectionTitle=name
  }
  if(p.code==='bird'&&s>0){
    // A row of grey chest freezers carries boxed stock on the rear rail.
    for(let j=0;j<count;j++){
      const v=start+span*(j+.5)
      k.box(steel,x,1.014,v,.796,.132,span-.033)
      k.box(0xacc4c4,x,.993,v,.722,.079,span-.125)
      k.box(0x57595c,x,1.066,v,.757,.052,.025)
      k.box(p.accent,edge,.948,v,.034,.115,span-.043)
    }
  }
}

function counter(r,art){
  const {kit:k,zCounter:z,profile:p}=r
  const bakery=['five','spar','fasol'].includes(p.code)
  const wood=bakery?oak:cream
  const tone=p.code==='bird'?black:p.accent
  const width=3.562
  k.box(wood,0,.484,z,width,.937,.748)
  k.box(coal,0,.987,z,width+.077,.069,.827)
  k.box(p.accent,0,.571,z+.395,width-.071,.349,.041)
  k.box(steel,0,.103,z+.384,width,.103,.06)
  r.block(0,z,width+.108,.852)
  k.box(black,.517,1.175,z,.063,.364,.099)
  k.box(coal,.517,1.333,z,.452,.309,.116)
  k.lamp(0x93bacd,.521,1.344,z+.06,.408,.237,.013)
  k.box(0x1d1c1d,.38,1.043,z+.194,.585,.042,.216)
  for(const s of both){
    const u=s*1.286
    k.box(0x323336,u,1.19,z-1.692,1.738,2.38,.359)
    art.face(bakery?'bread':s>0?'snack':'food',u,1.391,z-1.495,1.68,1.791,0)
    if(bakery){
      k.box(oak,u,1.167,z+.337,.837,.292,.138)
      for(let j=0;j<4;j++)k.ball(j%2?0xa25823:0xc98638,u+(j-1.5)*.178,1.358,z+.303,.168,.137,.234,0,0,.385)
    }
  }
  const header=p.code==='ryzhik54'?'РЫЖИК   •   КАССА':p.anno?'ШОКШО КИНДЕ    ГОРЯЧИЙ ХЛЕБ':bakery?'ХЛЕБ И ВЫПЕЧКА':'КАССА И ИНФОРМАЦИЯ'
  k.box(tone,0,2.565,z-1.461,4.466,.467,.116)
  title(r,header,0,2.565,z-1.396,4.345,tone)
  if(p.lieb65)return
  const space=r.width/2-3.397
  if(space<1.14)return
  for(const s of both){
    const x=s*(space/2+2.271)
    const fresh=p.code==='victory'||p.code==='small-light'
    const n=Math.max(1,Math.round(space/3.1)),width=space/n
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)*.5)*width
      k.box(p.accent,u,1.344,-r.depth/2+.222,width,2.667,.289)
      if(!i&&s<0)sign(r,u,1.728,-r.depth/2+.413,width-.07)
      else art.face(fresh?'pile':s>0?'deli':'drink',u,1.411,-r.depth/2+.378,width-.074,2.338,0)
    }
    r.block(x,-r.depth/2+.197,space,.535)
  }
}

function fiveCoffee(r){
  const {kit:k,width:w,depth:d}=r,x=w/2-3.682,z=d/2-.664
  const dark=0x323234
  // Coffee grinder, used-cup bin and square stools. The worktop faces the
  // window on the entrance wall, as at Annikova.
  k.box(oak,x, .524,z,2.52,1.043,.745)
  k.box(dark,x,1.063,z,2.555,.074,.794)
  k.box(0x935736,x,.078,z,2.459,.14,.759)
  r.block(x,z,2.593,.814)
  for(const s of both){
    const u=x+s*.61
    k.box(0x977448,u,.565,z-.379,1.185,.827,.012)
    k.box(oak,u,.536,z-.389,1.118,.743,.023)
    k.box(s>0?0xc5271c:dark,u,.776,z-.408,.153,.151,.02)
  }
  k.box(dark,x+.02,1.552,z,.686,.856,.532)
  k.box(0x353639,x+.02,1.996,z,.715,.121,.557)
  k.box(steel,x+.02,1.522,z-.255,.52,.601,.107)
  k.box(black,x+.02,1.393,z-.311,.417,.289,.039)
  k.lamp(0xcddea1,x+.02,1.792,z-.325,.407,.126,.024)
  k.rod(cream,x+.02,1.268,z-.312,.142,.162,.135)
  k.rod(0x311603,x+.02,1.352,z-.312,.122,.009,.118)
  for(let i=0;i<5;i++){
    const u=x-.69+i*.111
    k.rod(0x93704d,u,1.259,z-.056,.107,.316,.101)
    k.rod(cream,u,1.424,z-.056,.113,.034,.111)
  }
  // Standing bar and four backless stools on a single rail.
  const a=x-2.667
  k.box(oak,a,1.045,z,2.787,.091,.627)
  for(const s of both)k.box(oak,a+s*1.351,.529,z,.063,1.032,.62)
  r.block(a,z,2.795,.679)
  for(let j=0;j<4;j++){
    const u=a+(j-1.5)*.622
    k.box(cream,u,.77,z-.668,.439,.061,.419)
    for(const s of both){
      for(const q of both)k.box(steel,u+s*.173,.374,z-.668+q*.17,.023,.738,.023)
      k.box(steel,u,.238,z-.668+s*.174,.369,.026,.022)
    }
    r.block(u,z-.662,.451,.466)
  }
  for(const j of [0,1])pendant(r,a+(j-.5)*1.358,2.281,z,0x69942f)
  aisleStop(r,x,z-.984,'Выбрать кофе',['Кофе'])
}

function price(r,item,x,y,z){
  if(!item)return
  print(r,'grocery-value'+item.id,129,75,(c,W,H)=>{
    c.fillStyle=r.profile.code==='bird'?'#ffcd25':'#fffcdf';c.fillRect(0,0,W,H)
    text(c,item.title,W*.5,14,W-9,'bold 14px sans-serif','#242223')
    text(c,item.price+' ₽',W*.5,48,W-12,'bold 36px sans-serif','#151719')
  },x,y,z,.382,.222,0,false)
}

function fixtures(r,art,row,x,z0,z1,id){
  const {kit:k,profile:p}=r
  const bird=p.code==='bird',five=p.code==='five'
  const warehouse=['victory','small-light'].includes(p.code)
  const [label,face]=row[0]
  const produce=face==='fruit',bread=face==='bread'
  const sections=[...new Set(row.flatMap(g=>g.slice(2)))]
  const stock=r.range.filter(o=>sections.includes(o.section))
  const prompt='Выбрать · '+label
  const len=z1-z0,z=(z0+z1)/2
  const h=produce?.843:bread&&five?1.683:warehouse?1.443:bird?1.911:1.757
  const width=warehouse?1.413:produce?1.372:1.212
  const accent=warehouse?p.trim:p.accent
  const fixture=p.medical9?(produce?0x52763b:0x393d37):warehouse?0xa78660:produce||bread&&five?oak:bird?0x4c4845:0x9b9f9e
  const count=Math.max(1,Math.round(len/(warehouse?2.45:3.296))),step=len/count
  k.box(black,x,.082,z,width+.046,.154,len)
  k.box(fixture,x,h/2+.033,z,width-.022,h-.024,len)
  r.block(x,z,width+.103,len+.058)
  for(let j=0;j<count;j++){
    const v=z0+step*(j+.5)
    for(const s of both){
      const u=x+s*width*.5
      const type=row[(j+(s<0?1:0))%row.length][1]
      if(produce){
        art.face('fruit',x+s*.342,h+.086,v,step,.669,turn*s,-1.34)
        k.box(fixture,x+.676*s,h+.064,v,.051,.172,step)
        k.box(black,x+.692*s,h*.511,v,.017,h-.19,step*.94)
        k.box(fixture,x+.712*s,h*.507,v,.026,.041,step*.97)
      }else{
        art.face(warehouse&&j%3===1?'pile':type,u,h*.5+.068,v,step,h-.14,s*turn)
        if(!warehouse)k.box(fixture,u,.5*h+.084,v-step*.5,.047,h+.027,.045)
      }
    }
    if(produce){
      k.box(fixture,x,h+.031,v+step*.5,width,.19,.042)
      k.box(fixture,x,h+.14,v,.061,.207,step)
    }
  }
  if(produce){
    for(const s of both)for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const tone=s>0?0xc82116:0x89b438
      k.ball(tone+(i+j)*0x011102,x+s*(.164+i*.174),h+.244-.054*i,z1-.129-.178*j,.196,.165,.184)
    }
  }else if(!warehouse){
    for(let i=0;i<5;i++){
      const y=.145+(h-.14)*i/5
      k.box(p.medical9?0xdc7128:bird?0x666064:0xcac9be,x,y,z,width+.052,.033,len)
      for(const s of both)for(let j=0;j<count;j++)k.box(i%2||bird?0xf9cd2b:0xfefff7,x+s*(width*.5+.034),y,z0+step*(j+.29),.014,.055,.218)
    }
  }else{
    for(const s of both)k.box(oak,x+s*width*.32,.112,z,.123,.192,len)
  }
  for(const v of [z0,z1])art.face(produce?'pile':face,x,h*.5+.089,v+(v===z0?-.017:.017),width-.032,h-.164,v===z0?pi:0)
  if(!produce)k.box(fixture,x,h+.039,z,width+.064,.082,len+.04)
  if(!produce&&Math.abs(x)<6&&len>2.385){
    // Leave the inner third of the cross aisle clear while giving the
    // cartons on the endcap enough relief for the player's low camera.
    for(let i=0;i<3;i++){
      const u=x+.336*(i-1),n=i%2
      k.box(0xc8ae89,u,h+.198,z1-.264,.329,.296,.448)
      k.box(n?0x941b19:p.accent,u,h+.216,z1-.041,.242,.106,.011)
      k.box(0xb69b77,u,h+.358,z1-.264,.057,.027,.449)
    }
  }
  if(p.medical9){
    const c=produce?0xbe3031:0x649b39
    for(const dir of both)k.box(c,x+dir*(width*.5-.043),h*.5+.059,z1+.027,.087,h+.057,.034)
    for(let i=0;i<5;i++){
      const y=.141+(h-.14)*i/5
      k.box(c,x,y,z1+.029,width+.024,.036,.035)
    }
  }
  if(!stock.length)return
  const add=coord=>aisleStop(r,x,coord,prompt,sections)
  add(z1+.727)
  if(len>5.821&&Math.abs(x)>2)add(z0-.776)
  const y=Math.min(r.height-.479,warehouse?2.583:2.616)
  const magnet=p.unit==='magnet'||p.medical65
  const paint=magnet&&produce?0x548236:magnet&&face==='dinner'?0xe4772a:warehouse?0xc4362e:produce&&five?0x50723b:five?0x4e4235:accent
  const size=Math.min(2.518,.732+.198*label.length)
  for(const s of both)k.box(steel,x+s*size*.342,(r.height+y)/2,z1-.121,.014,r.height-y,.014)
  k.box(paint,x,y,z1-.121,size,.454,.091)
  const heading=magnet&&face==='dinner'?'Готовая еда':label
  for(const s of both)title(r,heading,x,y,z1-.121+s*.05,size,paint,s>0?0:pi)
  const py=produce?1.421:h-.166
  if(produce)k.box(steel,x,1.154,z1,.021,.598,.049)
  k.box(bird?p.accent:p.trim,x,py,z1+.067,.405,.247,.043)
  price(r,stock[id%stock.length],x,py,z1+.091)
}

function aisles(r,art,hasTill){
  const w=r.width,d=r.depth,cap=w/2-3.165
  const cols=1+Math.max(0,Math.floor((cap-2.684)/3.126))
  const left=Math.min(2.753,cap)
  const xs=Array.from({length:cols},(_,i)=>cols===1?left:left+i*(cap-left)/(cols-1))
  const front=hasTill?d/2-5.62:d/2-1.924
  const rows=[]
  for(const x of xs)for(const s of both){
    const back=-d/2+(x<2.66?3.575:2.364)
    if(front-back>14.73){
      const centre=(front+back)*.5
      rows.push([x*s,centre+1.366,front],[x*s,back,centre-1.366])
    }else rows.push([x*s,back,front])
  }
  const offer=groups.filter(row=>r.range.some(item=>row.includes(item.section)))
  // Vary the displays by branch, retaining the face shown on the header.
  if(r.profile.variation===1&&!r.profile.anno)offer.unshift(offer.splice(1,1)[0])
  if(r.profile.code==='victory')offer.unshift(offer.splice(2,1)[0])
  rows.sort((a,b)=>Math.abs(a[0])-Math.abs(b[0])||b[2]-a[2])
  for(const [i,[x,z0,z1]] of rows.entries()){
    const row=offer.filter((o,n)=>n%rows.length===i)
    if(!row.length)row.push(offer[(i+r.profile.variation)%offer.length])
    fixtures(r,art,row,x,z0,z1,i)
    if(r.profile.ruem48&&i>=2&&i<=5){
      // Posts occupy the footprint of a rack, never the clear cross-aisle.
      const k=r.kit,z=(z0+z1)/2,h=r.height
      k.box(0x9aca8a,x,h/2,z,.546,h,.51)
      k.box(0x629f53,x,h-.151,z,.554,.298,.52)
      k.box(0xd0cec2,x,h-.068,z,.611,.136,.615)
    }
  }
}

// The barred display and warm colours are visible in the street photos.
// The poster is a hand-drawn frozen-snacks illustration.
function ryzhik(r){
  const k=r.kit,z=r.depth/2-.264
  for(const s of both){
    const x=s*2.932
    for(let i=-5;i<=5;i++)k.box(0xebe4d9,x+.237*i,1.654,z,.021,1.984,.024)
    for(const a of both){
      k.box(0xd0cec6,x,1.648,z-.006,2.597,.038,.033)
      for(let j=-1;j<=1;j++)
        k.box(0xece9e4,x+j*.754,1.613,z-.008,.021,2.041,.033,0,a*.345)
    }
  }
  const x=1.751
  k.box(cream,x,1.654,z-.016,.796,1.438,.021)
  print(r,'ryzhik54',139,230,(c,W,H)=>{
    c.fillStyle='#ffcb34';c.fillRect(0,0,W,H)
    c.translate(69,117);c.rotate(-.317)
    c.fillStyle='#d19954';c.fillRect(-7,-12,14,97)
    c.fillStyle='#92482d';c.fillRect(-33,-69,66,106)
    for(let j=0;j<52;j++){
      c.fillStyle=j%3?'#ddb373':'#713223'
      c.fillRect(-28+j*13%56,-64+j*11%94,4,4)
    }
    c.rotate(.317);c.translate(-69,-117)
    c.fillStyle='#b6412b';c.fillRect(0,0,W,28)
    text(c,'ЭСКИМО',W/2,15,W-7,'bold 18px Arial',cream)
    text(c,'РЫЖИК',W/2,213,W-14,'900 23px Arial',0x773126)
  },x,1.654,z-.031,.764,1.416,pi)
}

export function cornerShop(r){
  const p=r.profile,art=aisleArt(r),wide=r.width>=13.3,long=r.depth>=11.5
  r.range=localMenu({door:r.door,tenant:r.tenant,room:r})
  r.waiting=[]
  deck(r)
  counter(r,art)
  if(p.medical65){
    cold(r,art,sides[0])
    cold(r,art,{...sides[1],paint:p.trim,title:'Готовая еда',face:'dinner',
      sections:['Салаты','Обеды','Фастфуд','Пицца',...sides[1].sections]})
    medicalHall65(r,art,(x,z0,z1,id)=>fixtures(r,art,[groups[id]],x,z0,z1,id))
    art.finish()
    return
  }
  if(p.lieb65){
    cold(r,art,{...sides[1],paint:p.trim})
    liebHall65(r,art,(x,z0,z1,id)=>fixtures(r,art,[groups[id]],x,z0,z1,id))
    art.finish()
    return
  }
  for(const part of sides)cold(r,art,part)
  if(p.kyrli72){
    kyrliMarket72(r,(x,z0,z1,id)=>fixtures(r,art,[groups[id]],x,z0,z1,id))
    art.finish()
    return
  }
  aisles(r,art,wide&&long)
  if(wide&&long){
    const z=r.depth/2-2.472
    const both=p.anno||r.width>21.2&&r.depth>=15&&p.code!=='bird'
    lane(r,-3.381,z,both?3:1,true)
    if(both)lane(r,3.381,z,1,true)
  }
  if(p.anno||p.code==='five'&&p.variation===2&&r.width>27.8&&r.depth>=14)fiveCoffee(r)
  if(p.medical9){
    // Pendant lamps over the till. The illuminated rails run parallel to
    // the shelves. Decals are packed on the existing interior atlas.
    for(const delta of [-1.455,-.485,.485,1.455])
      pendant(r,delta,2.414,r.zCounter+.119,0xd66a22)
    const k=r.kit,y=r.height-.361
    for(const side of both){
      const x=side*(r.width*.5-.125)
      k.box(0xe4e1d7,x,y,.095,.092,.531,r.depth-.22)
      print(r,'fasol-line',488,49,(g,W,H)=>{
        g.fillStyle='#e4e1d7';g.fillRect(0,0,W,H)
        for(let i=0;i<12;i++){
          const u=19+39*i
          if(i>=3&&i<=8)continue
          g.fillStyle=i%2?'#86a04a':'#60913e'
          g.beginPath();g.ellipse(u,24,7,13,i%2?.348:-.35,0,Math.PI*2);g.fill()
        }
        text(g,'Свежие продукты',W*.5,H*.5,202,'bold 21px Arial','#373732')
      },x-side*.054,y,.042,r.depth-.584,.429,-side*turn,false)
      const u=side*2.744
      for(let j=0;j<4;j++){
        k.box(black,u,r.height-.134,-3.777+j*2.437,.121,.156,.121)
        k.lamp(0xfdeacb,u,r.height-.221,-3.777+j*2.437,.11,.016,.11)
      }
    }
  }else if(p.code==='fasol'||p.code==='five'){
    for(const side of [-1,1])pendant(r,side*(p.ruem48?1.949:1.456),2.397,r.zCounter+.119,p.code==='fasol'?0xd45923:0x7d9d36)
  }
  if(p.discount72)chizhik72(r)
  if(p.code==='ryzhik54')ryzhik(r)
  if(p.unit)villageGrocer(r)
  art.finish()
}
