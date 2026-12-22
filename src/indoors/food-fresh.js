import {seafood63} from './mashin63.js'
import {displayCase,scale,glass,closeGlass,trays,dairyBottle} from './food-cases.js'
import {black,steel,oak,nut,register,pendant,breadRack} from './food-display.js'
import {plankSign,leafBand,farm,chalkboard,milkCrate,pasture,aislePlacard,assortment} from './food-murals.js'
import {pattern} from './food-print.js'
import {stock} from './food-store.js'
import {cheesePlan} from './sernur-profile.js'
import {cheeseStore} from './sernur-store.js'

const pi=Math.PI,quarter=pi/2,red=0xa51c2b,slate=0x202323,leaf=0x679138
const orange=0xf5a323,pine=0xc48337,grass=0x99b831,jade=0x297441
const style=(code,color,accent,ceiling,wood=false)=>({family:'fresh',code,color,accent,ceiling,wood})
const yola=style('yola',0x26292a,red,0x15191b,true)
const bird=style('akash',0xfff0cc,leaf,0xe5e3d6)
const semol=style('semol',0x825232,0x28543e,0x53432f)
const cheese=style('cheese',0xf3e6cf,0x35467a,0xece7df)
const fish=style('fish',0xebf4f4,0x175c6c,0xd4e1e2)
const meat=style('butcher',0xf5e2c8,0x97262a,0xe4ddca)
const poultry=style('poultry',0xf1dfbd,0x986429,0xe9e5d7)

const akashLocations=new Map([
  ['улица Анциферова, 8В',[8.9,8.4,'east']],
  ['улица Строителей, 19',[8.5,12.1,'east']],
  ['Молодёжная улица, 3А',[8.4,11.5,'west']],
  ['бульвар Ураева, 14',[6.2,6.4,'east']],
  ['Красноармейская улица, 42',[8.2,13.4,'west']],
  ['Первомайская улица, 115',[7.6,8.6,'west']],
  ['бульвар Чавайна, 16',[9.7,9.8,'east']],
])

export function counterProfile(d,t){
  const addr=t.addr||d.b?.addr
  if(t.medvedevo74==='semol45'&&t.name==='Семол')return {...semol,w:6.948,d:8.359,h:3.328,evidence:'chain'}
  if(t.medvedevo74==='fish45'&&t.type==='seafood')return {...fish,w:6.608,d:8.449,h:3.328,evidence:'analogue'}
  if(t.oraya74==='semol'&&t.name==='Семол')return {...semol,w:6.791,d:7.217,h:3.32,evidence:'chain'}
  if(t.kyrli72==='narodny'&&addr==='улица Йывана Кырли, 24'){
    if(t.name==='Йола-маркет')return {...yola,w:7.913,d:8.063,h:3.328,evidence:'chain'}
    if(t.name==='Семол')return {...semol,w:7.14,d:7.776,h:3.298,evidence:'chain'}
  }
  if(t.mashin63==='seafood'&&t.type==='seafood'&&addr==='улица Машиностроителей, 79')
    return {...fish,code:'seafood63',w:7.098,d:6.911,h:3.36,color:0xf2e5d7,evidence:'hall'}
  if(t.poleUnit==='meat'&&addr==='Полевая улица, 19А')
    return {...yola,w:8.31,d:8.617,h:3.32,evidence:'chain'}
  if(t.semUnit==='meat17'&&addr==='Молодёжная улица, 17')
    return {...yola,w:7.682,d:8.676,h:3.296,evidence:'chain'}
  if(t.name==='Йола-маркет'&&addr==='улица Эшкинина, 19')
    return {...yola,code:'eshkinina',w:10.7,d:14.2,h:3.47,evidence:'historic'}
  if(t.name==='Акашево'&&akashLocations.has(addr)){
    const [w,depth,display]=akashLocations.get(addr)
    return {...bird,w,d:depth,h:3.41,display,evidence:'chain'}
  }
  if(t.name==='Семол'&&addr==='Первомайская улица, 115')
    return {...semol,code:'eco',w:7.7,d:7.8,h:3.38,evidence:'hall'}
  return cheesePlan(d,t)
}

// Name-only styling keeps the building-based estimate of the floor size.
// These branches do not acquire a location-specific evidence rating.
export function counterStyle(room){
  if(room.profile)return room.profile.family==='fresh'?room.profile:undefined
  const name=room.scene.name,kind=room.shop.category
  if(!['grocery','deli','dairy'].includes(kind))return
  if(name==='Акашево')return bird
  if(name==='Семол')return semol
  if(name==='Йола-маркет'||name==='Йола')return yola
  if(kind==='dairy')return cheese
  if(room.tenant?.type==='seafood')return fish
  if(name==='Птица'||name==='Мясо птицы'||name==='ЗАО "Марийское"')return poultry
  if(kind==='deli'||/мясокомбинат|звениговский/i.test(name))return meat
}

function lighting(room,brand){
  const {width:w,depth:d,height:h,kit:k}=room
  const dark=brand===yola,egg=brand===bird
  if(egg){
    const along=Math.floor(d/.195),across=Math.floor(w/.195)
    for(let i=0;i<along;i++)k.box(0xa6a499,0,h-.042,d*((i+.5)/along-.5),w,.096,.018)
    for(let i=0;i<across;i++)k.box(0xa6a499,w*((i+.5)/across-.5),h-.042,0,.018,.096,d)
  }
  const spans=Math.min(8,Math.max(2,Math.round(w/3.639)))
  const panels=Math.max(2,Math.ceil(d/3.719))
  for(let i=0;i<spans;i++){
    const x=w*((i+.5)/spans-.5)
    k.box(dark?0x171719:0x9c9b8e,x,h-.107,0,.072,.054,d)
    for(let j=0;j<panels;j++){
      const z=d*((j+.5)/panels-.5)
      k.box(dark?black:steel,x,h-.153,z,dark||egg?.118:.377,.056,1.653)
      k.lamp(0xfffbef,x,h-.188,z,dark||egg?.087:.327,.016,1.596)
    }
  }
  if(dark){
    for(let i=-1;i<=1;i++)k.box(black,0,h-.24,d*i*.29,w,.111,.114)
    for(let j=0;j<14;j++){
      const x=(j<7?-1:1)*(.23+.094*(j%7))
      k.box(0x875b36,x,h-.244,0,.043,.125,d)
    }
    for(let i=0;i<panels*3;i++){
      const z=d*((i+.5)/(panels*3)-.5)
      k.rod(black,0,h-.24,z,.159,.226,.159)
      k.rod(0xffe6bc,0,h-.357,z,.106,.017,.106,0,0,0,false)
    }
  }
}

function checkout(room,color,wood=false){
  const {kit:k,zCounter:z}=room
  k.box(color,0,.514,z,1.497,1.028,.831)
  if(wood)for(let i=0;i<13;i++)
    k.box(i%2?oak:0xa97c51,(i-6)*.113,.532,z+.426,.109,.881,.027)
  k.box(0x383c3b,0,.113,z,1.521,.129,.892)
  k.box(black,0,1.042,z,1.526,.072,.938)
  k.box(steel,0,1.042,z+.47,1.526,.038,.019)
  register(k,-.33,1.078,z+.036)
  scale(k,.397,1.078,z)
  room.block(0,z,1.535,.926)
}

function service(room,brand,products,sideLength=3.33){
  const {width:w,zCounter:z}=room
  checkout(room,brand.accent,brand===semol)
  const span=Math.min(w/2-.988,sideLength)
  for(const s of [-1,1]){
    const kinds=products[s<0?0:1]
    displayCase(room,s*(.791+span/2),z,span,0,kinds,brand.accent,s<0?0:2,brand===semol)
  }
}

function coldWall(room,x,z,w,kind){
  const k=room.kit
  k.box(black,x,1.125,z,w,2.25,.454)
  k.box(0x706c64,x,1.25,z+.226,w-.106,1.83,.046)
  for(let i=0;i<4;i++){
    const y=.462+i*.415
    k.box(steel,x,y,z+.314,w-.107,.051,.365)
    k.lamp(0xe4fff9,x,y+.312,z+.269,w-.137,.019,.082)
    if(kind==='milk'){
      const n=Math.floor(w/.166)
      for(let j=0;j<n;j++)dairyBottle(k,x+(w-.154)*((j+.5)/n-.5),y+.032,z+.328,i+j)
    }else trays(room,x,y+.027,z+.328,w-.156,kind,i)
  }
  for(const f of [-1,0,1]){
    const a=x+f*(w*.5-.043)
    k.box(black,a,1.181,z+.52,.075,2.124,.068)
    if(f!==0)k.box(steel,x+.105*f,1.095,z+.593,.039,.423,.087)
  }
  const u=w/2-.028
  glass(room,[[x-u,.284,z+.532],[x+u,.284,z+.532],[x+u,2.203,z+.532],[x-u,2.203,z+.532]])
  room.block(x,z+.177,w,.786)
}

function aisle(room,s,z,len,kind,cold=true){
  if(len<.78)return
  const x=s*(room.width/2-.387)
  stock(room,x,z,len,s,kind,cold,5)
  room.block(x,z,1.027,len)
}

function islands(room,brand,seed){
  const {kit:k,width:w,depth:d}=room
  if(d<9.2||w<8.19)return
  const qty=w>15.9?2:1,span=Math.min(d-7.06,5.69),u=w/(qty*2+2)
  for(let i=0;i<qty;i++)for(const s of [-1,1]){
    const x=s*u*(i+1),z=.824
    if(i===0&&s===1){
      displayCase(room,x,z,Math.min(span,2.684),-quarter,brand===yola?['sausage','cuts']:'milk',
        brand.accent,seed%4)
      continue
    }
    k.box(0xbfbab3,x,.83,z,.764,1.66,span)
    for(const a of [-1,1])stock(room,x-a*.211,z,span,a,(seed+i+(s>0?2:0))%5,false,4)
    room.block(x,z+.135,1.073,span+.652)
    k.box(0x51544c,x,.871,z+span*.5+.039,.983,1.661,.061)
    aislePlacard(room,x,1.054,z+span*.5+.076,brand,seed%5)
    k.box(brand.accent,x,1.602,z+span*.5+.071,.976,.057,.118)
    k.box(oak,x,.187,z+span*.5+.159,1.036,.368,.376)
    for(let r=0;r<3;r++)for(let j=0;j<5;j++){
      const a=x+(j-2)*.185,b=z+span*.5+.251-r*.116
      k.ball([0xd44923,0xe7a834,0x7aa438][r],a,.391+.021*r,b,.18,.159,.149)
    }
    k.box(0xf6e6c6,x,.231,z+span*.5+.349,.181,.118,.019)
    for(const a of [-1,1])k.box(nut,x+a*.489,.291,z+span*.5+.167,.063,.331,.369)
  }
}

function preparation(room){
  // The archival opening photograph shows a tiled white preparation room
  // behind the refrigerated display, divided by a black-framed glass screen.
  const {kit:k,width:w,depth:d,height:h}=room
  const back=-d/2
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)
    pattern(room,'white',w*((i+.5)/9-.5),h*(j+.5)/3,back+.034,w/9,h/3)
  for(const s of [-1,1]){
    const x=s*2.52
    k.box(steel,x,.512,back+.265,3.719,.994,.415)
    k.box(0xe2dfd9,x,1.034,back+.285,3.816,.066,.491)
    trays(room,x,1.073,back+.279,2.116,s>0?'cuts':'pastry')
    for(const f of [-1,1])k.box(steel,x+f*.251,1.512,back+.134,.051,.899,.089)
    k.box(steel,x,1.937,back+.136,.742,.066,.102)
    k.box(0x99978a,x,1.815,back+.167,.102,.219,.164)
    k.lamp(0xffffff,x,h-.241,back+.373,1.14,.043,.656)
    room.block(x,back+.275,3.819,.53)
  }
  for(let i=0;i<6;i++)k.box(black,w*((i+.5)/6-.5),h/2,back+.577,.042,h,.057)
  for(const y of [1.052,h-.125])k.box(black,0,y,back+.571,w,.044,.072)
  for(const y of [1.327,h-.42])leafBand(room,0,y,back+.622,w,0,0xe6e1d3)
  glass(room,[[-w/2,1.056,back+.61],[w/2,1.056,back+.61],[w/2,h-.126,back+.61],[-w/2,h-.126,back+.61]])
  room.block(0,back+.293,w,.615)
  k.box(red,0,2.581,back+.67,2.644,.462,.056)
  plankSign(room,0,2.581,back+.705,2.605,.406,0,'Лепим здесь',red,true)
}

function yolaShop(room,seed){
  const {width:w,depth:d,height:h,zCounter:z,kit:k}=room
  const production=room.profile?.code==='eshkinina'
  const back=-d/2
  service(room,yola,[['cuts','sausage'],production?'pastry':['chicken','cuts']],Math.min(3.416,w*.292))
  if(production)preparation(room)
  else{
    k.box(red,0,h*.5,back+.046,w,h,.086)
    k.box(0x7f5a3f,0,1.205,back+.125,Math.min(w-.308,6.21),2.41,.148)
    const n=Math.floor(Math.min(w-.308,6.21)/.114)
    for(let i=0;i<n;i++)k.box(0xa67a52,(i-(n-1)/2)*.114,1.203,back+.219,.076,2.406,.066)
    leafBand(room,0,h-.214,back+.105,w,0,red)
    if(w>11.42){
      k.box(0x263933,0,h-.581,back+.168,6.21,.646,.134)
      leafBand(room,0,h-.796,back+.242,6.21,0,0x263933)
      plankSign(room,0,h-.507,back+.242,2.369,.418,0,'Касса',0x263933,true)
    }else plankSign(room,0,h-.601,back+.105,Math.min(w-.68,4.387),.48,0,'Свежее мясо',red,true)
    if(w>6.36)coldWall(room,-1.815,back+.262,1.428,['sausage','cuts'])
    if(w>8.22)coldWall(room,1.913,back+.267,1.612,['chicken','pastry'])
    if(w>7.12)chalkboard(room,.151,1.957,back+.266,'Сегодня','подкоголи')
    if(w>11.42){
      const width=Math.min(2.314,w/2-3.951)
      for(const s of [-1,1]){
        const x=s*(w/4+1.501)
        const kind=s<0?'milk':['cuts','sausage']
        coldWall(room,x,back+.261,width,kind)
        plankSign(room,x,h-.601,back+.106,width,.47,0,s<0?'Молоко':'Свежее мясо',red,true)
      }
    }
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.123),len=d-4.654
    const portions=len>6.1?2:1
    for(let i=0;i<portions;i++){
      const cold=s===-1
      const type=cold?i===0?0:1:i===0?2:4
      const span=len/portions
      const b=back+3.478+span*(i+.5)
      aisle(room,s,b,span-.056,type,cold)
      const title=['Молоко','Напитки','Бакалея','','Хлеб'][type],color=i&&s<0?red:slate
      k.box(color,x,2.624,b,.176,1.226,span-.035)
      plankSign(room,x-s*.096,2.553,b,Math.min(span-.113,2.761),.51,-s*quarter,title,color,true)
      leafBand(room,x-s*.098,2.976,b,span-.076,-s*quarter,color)
    }
  }
  islands(room,yola,seed)
}

function bench(room,s,z){
  const k=room.kit,x=s*(room.width/2-.549)
  room.block(x,z,.746,1.899)
  for(const a of [-1,1]){
    k.box(black,x,.248,z+a*.804,.052,.496,.047)
    k.box(black,x,.063,z+a*.804,.595,.041,.046)
    k.box(black,x+s*.231,.652,z+a*.804,.037,.566,.047)
  }
  for(let i=0;i<5;i++)k.box(0xd19c61,x+(i-2)*.097,.497,z,.084,.046,1.864)
  for(let i=0;i<3;i++)k.box(0xcf9d65,x+s*.234,.658+i*.107,z,.048,.096,1.867)
}

function poultryShop(room,seed){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const side=room.profile?.display?room.profile.display==='east'?1:-1:seed%2?1:-1
  const back=-d/2,edge=side*(w/2-.067),way=side*quarter
  const n=Math.floor(w/.117),count=Math.ceil(d/6.317)
  k.box(orange,0,h*.5,back+.023,w,h,.051)
  k.box(orange,edge,h*.5,0,.108,h,d)
  k.box(grass,-edge,h*.5,0,.108,h,d)
  for(let i=0;i<count;i++)farm(room,-edge+.061*side,h*.5,d*((i+.5)/count-.5),d/count,h,way)
  k.box(0xb87531,0,2.553,back+.071,w,.628,.094)
  for(let i=0;i<n;i++)k.box(i%2?0xd59348:0xdb9f53,w*((i+.5)/n-.5),2.553,back+.142,.084,.629,.103)
  k.box(pine,0,2.239,back+.14,w,.097,.18)
  k.lamp(0xffdf8d,0,2.187,back+.137,w-.113,.018,.118)
  const span=Math.min(3.094,w*.311)
  const label=side>0?['Мясо птицы','Акашево','Колбасы']:['Колбасы','Акашево','Мясо птицы']
  for(let i=-1;i<=1;i++)plankSign(room,i*w*.312,2.61,back+.198,i?span:Math.min(span,2.294),.36,0,label[i+1],i?0xb87531:jade)
  const space=w/2-1.026
  for(let i=0;i<3;i++){
    const x=(i-1)*Math.min(space*.415,1.031)
    chalkboard(room,x,1.754,back+.128,['Филе','Сегодня','Голень'][i],['весовое','охлаждённое','на гриль'][i])
  }
  if(w>6.04)coldWall(room,-side*(w*.5-.991),back+.246,1.504,'chicken')
  for(let i=0;i<12;i++){
    const z1=back+.267+i*.201
    k.box(pine,0,h-.19,z1,w,.169,.103)
  }
  const lampCount=w>8?4:2
  k.box(black,0,h-.29,z,w,.049,.051)
  for(let i=0;i<lampCount;i++)pendant(k,w*((i+.5)/lampCount-.5),h,z,black,2.676)
  service(room,bird,side>0?['chicken',['sausage','chicken']]:[['sausage','chicken'],'chicken'])
  const len=Math.min(5.947,d-4.548),a=side*(w/2-1.184),b=back+3.536+len*.5
  if(len>1.17){
    displayCase(room,a,b,len,-way,['chicken','sausage'],leaf,seed%4)
    for(let i=-1;i<=1;i++){
      const c=b+i*len*.344
      if(len>2.632||!i)pendant(k,a,h,c,black,2.541)
    }
    const l=side*(w*.5-.171)
    plankSign(room,l,2.587,b,Math.min(len,3.719),.47,-way,'Полуфабрикаты',0xb87531)
    if(len>3.087)for(let i=-1;i<=1;i++)chalkboard(room,l,1.739,b+i*.921,'Сегодня',['Котлеты','Крылышки','Филе'][i+1],-way)
  }
  bench(room,-side,Math.max(back+3.976,d/2-2.861))
  if(w>9.891&&d>9){
    const l=Math.min(3.834,d-5.988)
    displayCase(room,-side*(w/2-2.288),back+3.418+l/2,l,way,'pastry',jade)
  }
  if(w>14.1&&d>10.9)islands(room,bird,seed)
}

function milkCan(k,x,y,z){
  k.rod(steel,x,y+.237,z,.339,.474,.339)
  k.flare(0xb7b9b1,x,y+.523,z,.353,.142,.353)
  k.rod(steel,x,y+.615,z,.207,.092,.207)
  k.rod(0x808a87,x,y+.673,z,.26,.034,.26)
  k.box(0x2c5e93,x,y+.245,z+.161,.147,.122,.016)
  for(const s of [-1,1])k.box(0x707973,x+s*.211,y+.489,z,.093,.069,.061)
  k.rod(black,x,y+.703,z,.041,.186,.041,0,quarter)
}

function dairyShop(room,brand,seed){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const back=-d/2,eco=room.profile?.code==='eco',bread=brand===semol
  service(room,brand,bread?['milk',['cheese','milk']]:[['cheese','milk'],'cheese'])
  if(bread){
    pasture(room,-w*.238,1.287,back+.042,w*.465,2.368)
    const n=Math.max(1,Math.min(4,Math.floor(w/4.501)))
    const width=Math.min(2.126,(w*.47)/n)
    for(let i=0;i<n;i++){
      const x=width*(i+.5)
      breadRack(room,x,back+.281,width,i)
      room.block(x,back+.268,width,.55)
      milkCrate(room,x,2.189,back+.495,width)
    }
    const l=Math.min(6.626,w-.381)
    k.box(0x386240,0,h-.599,back+.139,w,.732,.209)
    for(let i=0;i<148;i++){
      const x=(w-.072)*((i+.5)/148-.5)
      k.box(i%2?0x476433:0x36552e,x,h-.616,back+.258,.046,.581+.061*Math.sin(i),.053,0,.081)
    }
    plankSign(room,0,h-.492,back+.311,2.136,.477,0,'СЕМОЛ',0x1e4a36)
    for(let i=0;i<4;i++)pendant(k,l*((i+.5)/4-.5),h,z-.087,black,2.196)
    const x=-1.138
    k.box(nut,x,.448,back+.318,1.406,.895,.483)
    k.box(oak,x,.936,back+.326,1.469,.095,.508)
    room.block(x,back+.327,1.475,.546)
    for(let i=-1;i<=1;i++)milkCan(k,x+i*.466,.984,back+.302)
    if(eco){
      // The named market stall has a diagonal wooden crate front.
      for(const s of [-1,1])for(let i=0;i<2;i++)
        k.box(0xdab281,s*.373,.539,z+.467,.949,.06,.048,0,i===0?s*.69:-s*.69)
      for(const s of [-1,1]){
        const u=s*(w*.5-.133)
        k.box(0x62492e,s*(w*.5-.269),h*.5,z,.129,h,.124)
        k.box(0x595c5c,u,h*.5,.37,.142,h,d-1.024)
        for(let i=0;i<18;i++)k.box(i%2?0xa9a59e:0x938e86,u-s*.077,.196+i*.119,.37,.031,.115,d-1.104)
        k.box(0x3c3733,u-s*.063,2.621,.37,.168,.816,d-1.023)
        k.lamp(0xffddb5,u-s*.16,2.178,.37,.026,.046,d-1.177)
        for(let i=0;i<23;i++)k.box(nut,u-s*.19,2.648,.37+(i-11)*.254,.064,.749,.089)
        plankSign(room,u-s*.241,2.605,.37,2.721,.424,-s*quarter,s>0?'Молочный ряд':'Экорынок',0x68462c)
      }
      k.box(nut,0,h-.179,z,w,.314,.236)
      k.lamp(0xffefc3,0,h-.342,z,w-.336,.021,.081)
    }
  }else{
    const width=Math.min(2.327,(w-1.475)/2)
    for(const s of [-1,1])coldWall(room,s*(width*.5+.648),back+.252,width,s>0?'milk':'cheese')
    k.box(brand.accent,0,h-.537,back+.13,w,.587,.139)
    plankSign(room,0,h-.537,back+.205,Math.min(w-.791,4.291),.504,0,room.scene.name,brand.accent)
    chalkboard(room,0,1.903,back+.084,'Сыры','на вес')
    for(const s of [-1,1]){
      const x=s*(w/2-.111)
      pasture(room,x,1.739,0,Math.min(d-.879,4.478),1.977,-s*quarter)
      if(w>8.74)milkCan(k,s*(w/2-1.061),0,back+1.489)
      if(w>8.74)room.block(s*(w/2-1.061),back+1.489,.458,.444)
    }
  }
  if(d>8.38){
    for(const s of [-1,1]){
      const len=d-5.342
      aisle(room,s,z+1.809+len*.5,len,s<0?0:4,s<0)
      plankSign(room,s*(w/2-.297),2.528,z+1.809+len*.5,Math.min(2.983,len),.368,-s*quarter,s<0?'Молоко':'Выпечка',brand.accent)
    }
    if(w>11&&d>9.66)islands(room,brand,seed)
  }
}

function traditional(room,brand,seed){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const back=-d/2,sea=brand===fish,hen=brand===poultry
  const kinds=sea?['fish','fish']:hen?['chicken','sausage']:['cuts','sausage']
  service(room,brand,kinds)
  const n=Math.ceil(w/1.716)
  for(let i=0;i<n;i++)for(let j=0;j<2;j++)
    pattern(room,'white',w*((i+.5)/n-.5),h*(j+.5)/2,back+.041,w/n,h/2)
  const ww=Math.min(w-1.432,6.177)
  k.box(brand.accent,0,2.741,back+.16,ww,.592,.22)
  plankSign(room,0,2.741,back+.274,ww-.148,.525,0,room.scene.name,brand.accent,true)
  const span=Math.min(2.176,(w-1.726)/2)
  for(const s of [-1,1]){
    const x=s*(.735+span*.5)
    coldWall(room,x,back+.273,span,kinds[s<0?0:1])
    pendant(k,x,h,z,steel,2.178)
    if(w>9){
      const board=Math.min(3.21,w/2-3.52)
      const u=s*(w/4+1.462)
      k.box(brand.accent,u,1.54,back+.117,board+.16,2.161,.096)
      assortment(room,u,1.514,back+.174,board,2.024,sea&&s>0?'fillet':kinds[s<0?0:1])
      const size=d-5.295
      if(size>1.066){
        const l=Math.min(size,3.495)
        displayCase(room,s*(w/2-1.115),z+1.911+l*.5,l,-s*quarter,kinds[s<0?0:1],brand.accent)
      }
    }
  }
  if(d>10.21){
    for(const s of [-1,1]){
      const l=d-8.6
      aisle(room,s,d/2-1.063-l*.5,l,s<0?0:2,s<0)
    }
  }
  if(w>13&&d>10.34)islands(room,brand,seed)
}

export function counterShop(room){
  if(room.counterStyle.vendor==='sernur')return cheeseStore(room)
  const seed=(room.seed^Math.round((room.door.x||0)*13+(room.door.z||0)*79))>>>0
  const code=room.counterStyle.code
  const brand=code==='eshkinina'||code==='yola'?yola:code==='akash'?bird:
    code==='semol'||code==='eco'?semol:code==='cheese'?cheese:room.counterStyle
  lighting(room,brand)
  if(code==='seafood63'){
    checkout(room,0xefefed)
    seafood63(room)
  }
  else if(brand===yola)yolaShop(room,seed)
  else if(brand===bird)poultryShop(room,seed)
  else if(brand===semol||brand===cheese)dairyShop(room,brand,seed)
  else traditional(room,brand,seed)
  closeGlass(room)
}
