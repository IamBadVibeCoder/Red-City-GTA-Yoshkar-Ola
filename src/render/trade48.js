import {facingBlock,caption,doors,flank,glint,steps,venueWall} from './venue-parts.js'
import {face,sash,soffitLamp} from './academic-base.js'

const ivory=0xf5ebd6,stone=0xb6aaa0,coal=0x323234,gray=0x666569,bronze=0x604235
const brick=0xc86f52,sand=0xe6b870,red=0xc83127,gold=0xd4a933,green=0x208945
const sides=[-1,1]
const signs={
  malt45:['Хмель и солод','#243c2d',3.828,'#ffe8ad'],
  fish45:['Дары моря','#267090',3.763],zdrav45:['Здравсити · Аптека','#fff9da',4.597,'#267ea3'],
  notary:['Межа','#18406d',2.621],cardan:['КАРДАН','#91362b',2.184],tb4k:['Т.Б.Ч.К','#252737',2.231],
  red45:['Красное&Белое','#b53233',3.467],butcher:['Звениговский','#b34954',3.925],
  bristol:['Бристоль','#af3237',3.762],farmari:['ФАРМАРИ','#293647',3.666],
  rainbow:['Улыбка радуги','#f5eee4',4.242,'#b83460'],king:['КОРОЛЬ ДЫМА','#e1d3bb',3.49,'#292523'],
  yola:['Продукты','#b52e35',3.462],lunch:['Доброланч','#ebdfb0',3.352,'#352818'],
  deli:['Дом кулинарии','#96482f',4.398],tomas:['Томас','#296d52',3.686],
  dyx:['Dyxless','#282425',3.333],lab:['Гемотест','#f1f0eb',4.081,'#247254'],
  wb:['Wildberries','#962884',3.527],ozon:['Ozon','#214880',3.262],
  beer:['МЕДВЕДЕВСКОЕ','#244e51',3.095,'#f3d54b'],avicenna:['Авиценна-8','#529153',3.123],
  beauty:['MarSoo','#80605c',2.342],maksavit:['МАКСАВИТ','#b23533',3.146],
  sofia:['София','#ecc854',2.189,'#93142f'],
  barrel:['МЕДВЕДЕВСКОЕ','#33615d',3.392,'#ffde53'],red10:['Красное&Белое','#b53233',2.309],
  tasty:['Tasty Cloud','#22232a',3.381]
}
function plate(w,title,u,y,d,W,H,bg,ink='#fff'){
  w.box(coal,u,y,d-.049,W+.037,H+.034,.089)
  caption(w,u,y,d+.006,W,H,title,bg,ink)
}
function window(w,u,y,d,W,H,id){
  w.rect(0x665854,u,y,d,W+.124,H+.115)
  face(w,0xfffcf6,u,y,d+.018,W,H,20+Math.abs(id)%7,.971,Math.floor(u*17+y))
  if(w.detail)facingBlock(w,ivory,u,y-H*.5-.061,d+.051,W+.14,.087,.194)
}
// Shallow, faceted loggias. Each reveal meets the central pane at the
// same world-space point, with the wall recess hidden by a solid backing.
function bay(w,u,y,h,tone,id){
  const half=.998,corner=.799,depth=.806
  const side=Math.atan2(depth,corner),a=Math.hypot(depth,corner)
  const glass=0x6a8086,frame=id%5===1?gray:ivory
  function panel(t,v,W,n){
    face(t,tone,v,y+.526,.016,W+.011,1.052,0)
    t.rect(frame,v,y+1.878,.012,W+.009,1.659)
    face(t,0xebece5,v,y+1.862,.027,W-.073,1.565,23+id%4,.878,id)
    if(!w.detail)return
    for(let i=1;i<n;i++)t.rect(frame,v+W*(i/n-.5),y+1.861,.043,.039,1.61)
    t.rect(frame,v,y+1.041,.048,W+.055,.087)
    t.rect(tone,v,y+(h+2.691)*.5,.039,W+.058,h-2.683)
    t.rect(glass,v,y+h-.071,.067,W+.046,.034)
  }
  panel(flank(w,u,depth,0),0,half*2,3)
  for(const s of sides)panel(flank(w,u+s*half,depth,-s*side),s*a*.5,a,1)
  if(w.detail)for(const Y of [y+.031,y+h-.05])facingBlock(w,tone,u,Y,depth*.486,half*2,.084,depth)
}
function soviet(w,L,height){
  // The ochre pilasters and loggias flank the service gate seen between
  // Krasnoe & Beloe and Bristol. Its opposite side was not established.
  const gate=51.36,high=3.664,floor=(height-high)*.25,count=33,pitch=L/count
  for(let j=0;j<count;j++){
    const u=pitch*(j+.5)
    const shape=(j+5)%8,tone=shape===3||shape===4?sand:brick
    const projecting=shape===0||shape===5
    for(let k=0;k<4;k++){
      const y=high+k*floor,id=j*7+k*11+w.b.id
      if(!w.detail){
        face(w,projecting?sand:tone,u,y+floor*.5,0,pitch+.001,floor,40+id%9,.947,id)
        continue
      }
      face(w,tone,u,y+floor*.5,0,pitch+.001,floor,0)
      if(projecting)bay(w,u,y,floor,shape===5?sand:brick,id)
      else window(w,u,y+1.619,.031,shape===1||shape===6?1.435:1.984,1.543,id)
    }
  }
  for(const y of [high-.075,height-.127])w.box(ivory,L/2,y,.05,L,.212,.32)
  if(w.detail)for(let u=3.508;u<L-2;u+=14.62){
    w.cylinder(ivory,u,.128,.203,.062,height-.417,.062,6)
    w.bar(ivory,[u,.158,.209],[u,.096,.384],.061,6)
  }
  w.rect(0x48433f,gate,1.71,.135,4.35,3.546)
  for(const s of sides){
    const c=gate+s*.977
    w.rect(0x352e30,c,1.632,.144,1.926,3.343)
    if(!w.detail)continue
    for(let j=0;j<10;j++)w.rect(0x3f393a,c-.898+j*.196,1.645,.159,.045,3.295)
    w.box(bronze,gate+s*2.186,1.713,.122,.145,3.427,.211)
  }
  if(w.detail)w.rect(0xa6a399,gate+.203,1.506,.164,.133,.179)
}
// The return towards no. 47 has one tall glazed bay above the dairy,
// yellow window piers and a second bay above the next glazed porch.
function sovietNorth(w,L,height){
  const first=3.664,step=(height-first)/4
  const cells=[0,4.817,8.74,12.137,16.337,21.127]
  for(let i=1;i<=10;i++)cells.push(21.127+(L-21.127)*i/10)
  for(let j=0;j<cells.length-1;j++){
    const a=cells[j],b=cells[j+1],u=(a+b)*.5
    const projecting=j===0||j===4||j===9||j===13
    const colour=j===1||j===2||j===5||j===8||j===10||j===12?sand:brick
    face(w,colour,u,(height+first)*.5,0,b-a+.002,height-first,0)
    if(!projecting){
      for(let k=0;k<4;k++){
        const y=first+step*k
        face(w,0xfffcf6,u,y+1.543,.019,j===1||j%3===0?2.135:1.482,1.523,20+(j+3*k)%7,.971,j*51+k)
        if(w.detail)w.rect(0x958477,u,y+.738,.021,1.942,.095)
      }
      continue
    }
    const half=1.006,wing=.866,depth=.806
    for(const n of [-1,0,1]){
      const wall=flank(w,u+half*n,depth,-n*Math.atan2(depth,wing))
      const W=n?Math.hypot(wing,depth):half*2,c=n*W*.5
      for(let k=0;k<4;k++){
        const y=first+step*k
        face(wall,brick,c,y+step*.5,.014,W+.012,step+.003,0)
        wall.rect(k===1?gray:ivory,c,y+1.884,.022,W+.017,1.632)
        face(wall,0xe9f0ee,c,y+1.884,.036,W-.079,1.526,23+k,.902,j+k)
        if(w.detail&&n===0)for(const d of sides)wall.rect(ivory,d*.333,y+1.884,.047,.045,1.544)
      }
    }
    // Close the projecting window at the eaves and at the shop ceiling.
    for(const y of [height,first]){
      const ps=[w.point(u-half-wing,y,0),w.point(u-half,y,depth+.025),
        w.point(u+half,y,depth+.025),w.point(u+half+wing,y,0)]
      w.batch.quad(stone,...(y===height?ps:ps.reverse()))
    }
  }
  if(!w.detail)return
  for(const a of [5.218,9.886]){
    w.rect(0xc8bcad,a,1.966,.144,1.738,1.636)
    for(let i=0;i<6;i++)w.rect(0xa6a09a,a,1.28+.249*i,.147,1.735,.017)
  }
  w.cylinder(ivory,8.776,.124,.213,.063,height-.231,.063,6)
  w.bar(gold,[8.535,.728,.213],[8.535,3.126,.213],.044,5)
}

function semolPorch(w,y,p){
  const dark=0x323236,blue='#365797',top=y+2.214
  doors(w,0,y,.291,1.596,2.184,ivory,0x82979b)
  for(const s of sides){
    const wing=flank(w,s*.812,.29,-s*.228)
    wing.rect(ivory,s*.504,y+1.094,0,1.023,2.199)
    face(wing,0xc0caca,s*.504,y+1.105,.019,.923,2.059,s<0?22:24)
    wing.rect(ivory,s*.504,y+.444,.027,.985,.069)
    w.box(dark,s*p.half,y+1.091,p.start-.098,.074,2.192,.076)
    // Steel channels follow the stair noses on either side of the clear path.
    const u=s*.864
    for(const v of [-.047,.047])
      w.bar(0x515660,[u+v,y+.062,p.start+.107],[u+v,.036,p.depth+.292],.049,4)
  }
  w.box(0xdacdb8,0,top,.761,3.766,.142,1.551)
  soffitLamp(w,0,top-.099,.793,.674,.148)
  plate(w,'СЕМОЛ',0,top+.276,1.591,3.624,.624,blue,'#fff9ec')
  plate(w,'МОЛОЧНЫЕ ПРОДУКТЫ',0,top-.132,1.59,3.213,.178,'#284984','#ebf1ff')
}

function ground(w,L,entries,sov,i){
  const n=Math.max(1,Math.round(L/3.39))
  for(let j=0;j<n;j++){
    const x=(j+.5)*L/n
    face(w,sov?brick:0xbc5f43,x,1.801,.058,L/n+.004,3.673,0)
    if(sov&&i===6&&x<13)continue
    if(entries.some(p=>Math.abs(p.u-x)<2.334)||sov&&i===5&&Math.abs(x-51.36)<3.64)continue
    window(w,x,1.784,.083,1.624,1.451,j)
    if(w.detail&&sov){
      for(const k of [-.6,-.4,-.2,0,.2,.4,.6])w.rect(gray,x+k,1.791,.133,.021,1.419)
      w.box(sand,x,2.966,.114,2.341,.539,.102)
    }
  }
  w.rect(sov?0x777476:0x685a4b,L/2,.336,.079,L,.705)
  w.box(sov?0xddccab:ivory,L/2,3.472,.117,L,.264,.337)
  if(sov){
    w.bar(0xceae63,[.01,3.151,.156],[L-.01,3.151,.156],.057,6)
    if(w.detail)for(const v of entries)w.box(0x795940,v.u,3.16,.186,.09,.134,.064)
  }
}
function ruem(w,L,i){
  const h=w.b.h,n=Math.round(L/3.385)
  for(let j=0;j<n;j++)face(w,i===2&&j<=5?0xcfc2aa:0x9d9587,L*(j+.5)/n,h/2,.007,L/n+.003,h+.081,3)
  w.rect(0x665f58,L/2,.241,.044,L,.542)
  w.box(0x457569,L/2,h-.092,.039,L+.114,.193,.292)
  if(i===2){
    w.box(red,36.194,3.193,.116,32.16,1.142,.347)
    w.box(green,26.38,1.288,.081,3.417,2.638,.305)
    for(const u of [22.15,29.957,33.781,37.615,41.453,45.292,49.102]){
      window(w,u,1.661,.092,1.727,1.492,Math.floor(u))
      if(w.detail){
        w.box(ivory,u+.086,1.642,.163,.051,1.547,.067)
        w.box(ivory,u,1.936,.165,1.714,.054,.072)
      }
    }
    if(!w.detail)return
    plate(w,'Пятёрочка',39.784,3.208,.401,7.143,.929,'#c83228')
    for(const u of [26.38,35.812]){
      w.ring(ivory,u,3.19,.347,.603,.029,18)
      w.ring(red,u,3.19,.354,.537,0,18)
      caption(w,u,3.192,.369,.696,.861,'5','#cd3026','#fff')
      w.box(green,u+.207,3.701,.362,.412,.153,.083)
    }
    for(const u of [12.356,18.564])sash(w,u,1.207,.079,1.176,1.974,5)
  }else if(i===0){
    for(const u of [5.428,28.33,46.771]){
      w.rect(0x66645c,u,1.126,.06,2.214,2.336)
      if(w.detail)w.rect(stone,u,1.114,.085,.064,2.29)
    }
  }
}
function full(b,i){
  return b.id===8290&&[4,5,6].includes(i)||b.id===7951&&[2,6,12,13].includes(i)
}
export function tradeBands48(b,i){
  if(full(b,i))return [[0,132]]
  const limits=[]
  for(const d of b.doors){
    const p=d.trade48
    if(p?.i===i)limits.push([p.u-1.812,p.u+1.812])
  }
  return limits
}
export function tradeElevation48(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e)
  if(b.id===10426){
    ruem(w,e.length,i)
    return true
  }
  if(!full(b,i))return
  const entries=b.doors.map(d=>d.trade48).filter(p=>p?.i===i)
  ground(w,e.length,entries,b.id===8290,i)
  if(b.id===8290&&i===6){
    sovietNorth(w,e.length,b.h)
    return true
  }
  if(b.id===8290&&i===5){
    soviet(w,e.length,b.h)
    return true
  }
}
function corner(w,y,p){
  const W=p.half*2,cover=0x385250
  for(const s of sides){
    w.box(brick,s*p.half,y+.512,.644,.151,1.049,1.323)
    w.box(cover,s*p.half,y+1.22,1.069,.074,2.472,.111)
  }
  doors(w,0,y,.211,1.596,2.179,coal)
  w.box(cover,0,y+2.361,.63,W+.231,.173,1.536)
  plate(w,'Терешковский',0,y+2.612,1.443,W+.111,.461,'#445446')
  w.rect(0x5c5145,3.051,2.315,.166,3.013,1.385)
  plate(w,'Звезда',3.051,2.585,.215,2.953,.795,'#f9d452','#ae2828')
  plate(w,'Мишутка',2.399,1.899,.224,1.587,.448,'#f9d452','#b14d2b')
  plate(w,'Йола',3.862,1.899,.224,1.299,.448,'#fff','#b32b2b')
}
export function tradeEntry48(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const p=d.stairs,y=p?.height||.056,{key}=d.trade48
  if(p)steps(w,0,p,p.count>=3,key==='lab'?0x655044:stone,key==='malt45'?0x18845d:key==='semol45'||key==='king'?0x272326:undefined)
  else w.box(0xb4a68f,0,.031,.439,2.282,.114,.983)
  if(key==='semol45')return semolPorch(w,y,p)
  if(key==='corner')return corner(w,y,p)
  if(key==='five'){
    doors(w,0,y,.262,2.395,2.415,green,0x6a8a99)
    return
  }
  const compact=d.b.id===10426,tall=p?.count>=5
  const solid=['notary','cardan','tb4k','sofia','wb','dyx','ozon'].includes(key)
  const top=y+2.214,canopy=tall?1.394:1.088
  const tone=key==='red45'?red:key==='ozon'?0x364844:key==='barrel'?gold:
    key==='lunch'?0xf5c24d:key==='wb'?0xa24c83:key==='maksavit'?brick:key==='dyx'?coal:0xe6d7b9
  if(key==='red45'){
    w.box(red,0,y+1.157,.08,2.653,2.342,.297)
    for(let k=-15;k<=15;k++)w.rect(0xc03c35,k*.083,y+1.146,.239,.014,2.313)
  }
  if(key==='king'){
    w.rect(0x302721,0,y+1.104,.219,1.278,2.251)
  }else if(solid){
    const col=['notary','cardan','tb4k'].includes(key)?bronze:key==='sofia'?0x345348:coal
    const count=key==='notary'?2:1
    w.rect(col,0,y+1.104,.219,1.176*count,2.211)
    for(let j=0;j<count;j++){
      const u=(j-(count-1)*.5)*1.176
      w.rect(0xe4e1d3,u-.152,y+1.373,.238,.253,.34)
      w.box(0xd8c6a9,u+.373,y+1.124,.247,.037,.393,.084)
      if(count===2)w.rect(brick,0,y+1.104,.226,.139,2.211)
    }
  }else doors(w,0,y,.25,key==='tasty'?2.438:1.718,2.156,ivory,0x6a8a99)
  if(!signs[key])return
  const [title,bg,W,ink]=signs[key],cap=compact?.592:key==='maksavit'?.787:.526
  const size=Math.min(W,3.61),depth=canopy+.064
  w.box(tone,0,top,canopy*.5,size,.127,canopy)
  soffitLamp(w,0,top-.081,.814,.662,.176)
  plate(w,title,0,top+cap*.5,depth,W,cap,bg,ink)
  if(key==='tasty'){
    for(const s of sides)sash(w,s*1.829,1.212,.234,1.079,1.939,5)
  }
  if(key==='lunch'){
    for(const s of sides)w.box(ivory,s*p.half,y+1.092,p.start-.06,.105,2.185,.104)
    w.batch.quad(0xe4c317,w.point(-.753,y+.091,.301),w.point(.772,y+.091,.301),
      w.point(.772,y+2.036,.301),w.point(.398,y+2.036,.301))
    w.rect(ivory,0,y+1.056,.304,.091,2.109)
    w.rect(ivory,0,y+.397,.304,1.58,.075)
    w.rect(ivory,0,y+1.676,.304,1.58,.067)
    w.box(0xd3cbbf,-.139,y+1.139,.365,.039,.452,.105)
    soffitLamp(w,0,top-.084,1.176,2.489,.154)
  }
  if(key==='rainbow')for(let j=0;j<5;j++)w.box([red,gold,green,0x236bb1,0x7d4771][j],-1.45+j*.727,top+.58,depth,.677,.087,.146)
  if(key==='avicenna'){
    plate(w,'Умелец',-.443,top-.084,depth+.029,1.482,.218,'#a13e31','#edd876')
    plate(w,'Хозтовары',2.477,y+1.631,.208,1.488,.419,'#f1cf56','#413f58')
  }
  if(key==='butcher'&&d.id===1168)
    plate(w,'ПРИЁМНАЯ',1.239,y+1.489,.319,.775,.285,'#682c2a','#f7e1a4')
  if(key==='yola'){
    plate(w,'Сладкий мир',-3.016,top+.262,.315,2.508,.437,'#ae2426')
    plate(w,'Йола',2.477,top+.249,.32,1.418,.442,'#efe0d7','#aa322d')
  }
  if(key==='king'){
    w.rect(0x402b23,0,y+1.091,.262,1.193,2.178)
    w.rect(0x271f22,-.403,y+1.396,.277,.286,.381)
    w.box(0xb79573,-.462,y+.933,.288,.042,.267,.082)
    w.box(0xc2bbb1,-1.192,2.643,.379,.698,.537,.519)
    w.rect(0x727176,-1.202,2.631,.656,.523,.356)
  }
  if(key==='fish45'){
    plate(w,'Овощи и фрукты',0,top-.178,depth,2.369,.306,'#40703c','#ffeac5')
    for(const s of sides)w.box(0x316378,s*p.half,y+1.068,p.start-.214,.087,2.187,.098)
  }
  if(key==='malt45'){
    for(let i=0;i<5;i++)w.box(i%2?0xa38156:0x704638,-1.778+.147*i,1.762,.15,.139,2.668,.217)
    plate(w,'НА РОЗЛИВ',-1.487,1.976,.261,.87,.456,'#3e2d22','#fbe5b9')
  }
  if(key==='zdrav45'){
    w.box(0x298c9d,2.65,top+.281,depth,.649,.199,.158)
    w.box(0x298c9d,2.65,top+.281,depth,.203,.649,.163)
    plate(w,'24 ЧАСА',0,top-.186,depth,1.966,.313,'#187897')
  }
  if(key==='farmari'){
    plate(w,'Отдел оптики',0,top-.202,depth,2.435,.315,'#f2eadc','#553e33')
    plate(w,'Киви Фото',1.25,1.826,.228,.611,.665,'#f7bf52','#3b2936')
  }
  if(key==='farmari'||key==='lab'||key==='maksavit'){
    const x=W*.5+.244,c=key==='maksavit'?red:green
    w.box(c,x,top+.252,depth,.588,.212,.164)
    w.box(c,x,top+.252,depth,.211,.598,.17)
  }
  if(key==='red45'||key==='maksavit'||key==='ozon')for(const s of sides){
    const heavy=key==='maksavit'
    w.box(tone,s*p.half,y+1.072,p.start-.038,heavy?.316:.109,2.232,heavy?.326:.127)
  }
}
