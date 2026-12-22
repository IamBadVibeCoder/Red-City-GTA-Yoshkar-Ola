import {black,nut,steel,plant,ivory,register,brass,bottle} from './food-display.js'
import {glass,closeGlass,scale,displayCase} from './food-cases.js'
import {plankSign,pasture} from './food-murals.js'
import {display} from './retail-fixtures.js'
import {css,text} from './press.js'
import {painting,board,price,products} from './sernur-art.js'

const wall=Math.PI/2,ink=0x262524,slate=0x3f454a,cream=0xfff0cf
const colors=[0xa21f26,0xcc8816,0xe9a61f,0x211c23,0xe6b95d,0xf6d171]
const jars=[0x47604d,0x417cb1,0x99292a,0xd18d35,0x414877,0x639378]

// Narrow anodised labels on milk bottles use the same print sheet
// as the chalkboard, price tabs and menu at the side of the counter.
function label(f,x,y,z,i,h,w,boxed){
  const n=i%6
  const names=products[boxed===2?2:boxed?0:1]
  const color=jars[n]
  f.label('sernur-label'+n+boxed,80,74,(c,W,H)=>{
    c.fillStyle='#ffefd6';c.fillRect(0,0,W,H)
    c.fillStyle=css(color);c.fillRect(0,H-15,W,15)
    c.fillRect(0,0,W,7)
    text(c,'Сернур',W*.5,H*.323,W*.85,'italic bold 16px Georgia',color)
    text(c,names[n],W*.5,H*.612,W*.86,'bold 17px Arial',black)
    text(c,boxed===true?'С Ы Р':'Л А В К А',W*.5,H*.9,W*.749,'bold 10px Arial',ivory)
  },x,y,z,w,h)
}

export function dairy(f,x,y,z,i,format=0,labelType=true){
  const n=i%6,c=jars[n]
  if(format===1){
    const milk=n%2===0
    f.box(milk?ivory:0xe9e9d8,x,y+.136,z,.126,.269,.111)
    f.box(c,x,y+.263,z,.128,.021,.112)
    f.box(cream,x,y+.283,z,.123,.039,.096)
    f.box(c,x,y+.309,z,.125,.019,.016)
    label(f,x,y+.134,z+.057,i,.132,.107,false)
  }else if(format===2){
    f.box(0xf6d998,x,y+.074,z,.186,.148,.121)
    f.box(cream,x,y+.064,z+.058,.18,.122,.016)
    label(f,x,y+.068,z+.068,i,.117,.172,labelType)
  }else if(format===3){
    f.rod(cream,x,y+.056,z,.123,.111,.123)
    f.rod(c,x,y+.117,z,.14,.014,.141)
    label(f,x,y+.058,z+.062,i,.074,.084,labelType)
  }else{
    f.rod(cream,x,y+.102,z,.113,.202,.113)
    f.flare(cream,x,y+.229,z,.107,.061,.107)
    f.rod(c,x,y+.264,z,.062,.032,.062)
    label(f,x,y+.088,z+.057,i,.101,.079,false)
  }
}
function wheel(f,x,y,z,i,wide=.245){
  const c=colors[i%6]
  f.rod(c,x,y+.078,z,wide,.127,wide)
  f.rod(c,x,y+.146,z,wide*.929,.021,wide*.929)
  f.rod(0xe2cc8c,x,y+.161,z,wide*.644,.013,wide*.644)
  f.box(ivory,x,y+.083,z+wide*.487,.096,.069,.009)
  f.box(c,x,y+.092,z+wide*.523,.067,.019,.007)
}

export function dairyCabinet(room,f,w,seed,kind=0){
  const color=room.profile.accent
  f.box(ink,0,1.187,.076,w,2.284,.124)
  f.box(color,0,.225,.283,w,.411,.528)
  f.box(color,0,2.176,.298,w,.264,.553)
  for(const s of [-1,1])f.box(ink,s*(w/2-.034),1.217,.294,.069,2.241,.544)
  const title=['МОЛОЧНАЯ ЛАВКА','СЫРЫ','ТВОРОГ • ЙОГУРТ'][kind]
  f.label('sernur-cab'+kind,306,47,(c,W,H)=>{
    c.fillStyle=css(cream);c.fillRect(0,0,W,H)
    text(c,title,W*.5,H*.57,W*.893,'bold 27px Arial',color)
  },0,2.19,.581,w-.16,.192,false)
  for(let i=0;i<4;i++){
    const y=.454+i*.397
    f.box(slate,0,y,.336,w,.058,.452)
    f.box(steel,0,y,.572,w,.031,.023)
    f.lamp(0xe9f9ff,0,y+.352,.316,w-.083,.025,.303)
    const type=kind===1?(i%2?-1:2):kind===2?(i%2?2:3):i===1?1:i===3?3:0
    const n=Math.max(2,Math.floor((w-.176)/(type<0?.294:type===2?.22:.166)))
    for(let j=0;j<n;j++){
      const u=(w-.176)*((j+.5)/n-.5)
      const idx=(i*2+(j>>1)+seed)%6
      if(type<0)wheel(f,u,y+.027,.342,idx)
      else{
        const count=type===2?2:type===3?2:1
        for(let l=0;l<count;l++)dairy(f,u,y+.033+.148*l,.357,idx,type,kind===2?2:kind===1)
      }
      if(!(j%2))price(f,u,y-.019,.605,idx,kind===2?2:kind===1?0:1)
    }
  }
  f.box(black,0,1.253,.622,.055,1.634,.032)
  for(const s of [-1,1])f.box(steel,.093*s,1.169,.648,.027,.361,.036)
  const q=w*.5-.062
  glass(room,[f.point(-q,.421,.619),f.point(q,.421,.619),f.point(q,2.046,.619),f.point(-q,2.046,.619)])
  f.block(0,.343,w+.071,.678)
}

function checkout(room){
  const {kit:k,zCounter:z,profile:p}=room
  const f=display(room,0,z)
  f.box(p.accent,0,.517,0,1.581,.966,.823)
  f.box(ink,0,.073,.018,1.633,.137,.871)
  f.box(ink,0,1.024,.018,1.625,.078,.911)
  f.box(steel,0,1.044,.478,1.592,.016,.018)
  for(let j=0;j<15;j++){
    const c=p.code==='cheese'?(j%2?nut:0x5c3520):j%2?p.accent:0x454d74
    f.box(c,(j-7)*.101,.544,.422,.096,.791,.028)
  }
  f.lamp(0xffe6c6,0,.925,.441,1.545,.013,.024)
  register(k,-.412,1.068,z+.014)
  scale(k,.351,1.071,z+.024)
  f.block(0,.008,1.631,.932)
  const width=Math.min(room.width*.5-1.026,3.519)
  for(const s of [-1,1]){
    const kinds=s===1?['cheese','milk']:'cheese'
    const a=display(room,s*(.839+width*.5),z)
    displayCase(room,s*(.839+width*.5),z,width,0,kinds,p.accent,s>0?1:4)
    for(let i=0;i<Math.floor(width/.343);i++){
      const u=width*((i+.5)/Math.floor(width/.343)-.5)
      price(a,u,.727,.384,((s>0?2:1)+i)%6,s>0&&(i+1)%2===1?1:0)
    }
    const n=Math.floor(width/.111)
    if(p.code==='cheese')for(let j=0;j<n;j++)a.box(j%2?nut:0x5e3a23,
      width*((j+.5)/n-.5),.373,.499,width/n-.007,.349,.041)
    if(s===-1){
      a.rod(0xcdaf75,-.126,1.221,-.093,.372,.042,.372)
      wheel(a,-.127,1.243,-.096,4,.275)
      wheel(a,-.125,1.405,-.094,1,.203)
      dairy(a,.236,1.239,-.082,1,2)
      dairy(a,.236,1.39,-.081,1,2)
    }
  }
}

function lattice(room){
  const {profile:p,kit:k,height:h,depth:d,width:w,zCounter:z}=room
  if(p.code==='cheese'){
    const n=Math.floor(w/.131)
    for(let j=0;j<n;j++){
      k.box(j%2?0x533627:0x604131,w*((j+.5)/n-.5),h-.075,0,w/n-.036,.135,d)
    }
    for(let i=0;i<4;i++){
      const x=(i-1.5)*1.974
      k.rod(black,x,h-.512,z,.019,.941,.019)
      k.flare(brass,x,h-.931,z,.387,.321,.381)
      k.lamp(0xffe8c1,x,h-1.097,z,.284,.024,.218)
    }
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const x=s*2.087,a=(i-1.5)*1.764
      k.rod(ink,x,h-.192,a,.166,.126,.166)
      k.lamp(0xffefe2,x,h-.263,a,.085,.014,.093)
    }
  }else{
    for(let i=0;i<3;i++)for(const s of [-1,1]){
      const x=w*.228*s,a=d*(i-1)*.321
      k.box(0xafafab,x,h-.06,a,.252,.088,1.326)
      k.lamp(0xf5f2e7,x,h-.113,a,.227,.026,1.297)
    }
    if(p.stall){
      for(const s of [-1,1]){
        const x=s*(w/2-.119)
        k.box(0x454a52,x,h*.5,z,.181,h,.233)
        k.box(0x323336,x,2.528,0,.148,.226,d-.572)
        for(let i=0;i<15;i++)k.box(i%2?0xaaa79d:0x9b9794,x,.231+.138*i,.401,.107,.136,d-1.137)
      }
    }
  }
}

function preserves(f,p){
  f.box(p.accent,0,.429,.332,1.847,.827,.551)
  f.box(ink,0,.875,.318,1.918,.069,.646)
  for(let i=0;i<9;i++){
    const x=(i-4)*.186
    bottle(f,x,.912,.276,i)
    if(i%2)price(f,x,.892,.643,i%6,1)
    else dairy(f,x,.917,.479,i%6,3)
  }
  for(const s of [-1,1])f.box(steel,s*.076,.598,.623,.035,.206,.025)
  f.block(0,.332,1.929,.658)
}

function common(room){
  const {profile:p,width:w,depth:d,height:h}=room,back=-d/2
  const width=Math.min(2.251,(w-1.512)/2)
  for(const side of [-1,1]){
    const f=display(room,side*(width*.5+.681),back)
    dairyCabinet(room,f,width,p.variation+side+2,side>0?0:1)
  }
  board(display(room,0,back),0,1.594,.083,1.119,.948)
  plankSign(room,0,h-.496,back+.154,w-.568,.511,0,'СЕРНУРСКИЙ СЫРЗАВОД',p.accent)
  if(p.compact){
    const side=p.side
    pasture(room,-side*(w/2-.214),1.596,.598,Math.min(3.21,d-4.81),1.366,side*wall)
    preserves(display(room,side*w/2,.987,-side*wall),p)
    return
  }
  const stand=p.side
  const span=Math.min(2.389,d*.256)
  const z=back+4.731
  dairyCabinet(room,display(room,stand*w*.5,z,-stand*wall),span,11,2)
  // In larger shops a visitor examines the curd and yoghurt display.
  const at=w/2-1.339
  if(w>7.72)room.hosts=[{x:stand*at,z,yaw:stand*wall,variant:[4,17,27][p.variation],
    go:-1,wait:2.873,lo:at,hi:at,side:stand,speed:0,salon:true}]
  const f=display(room,-stand*w*.5,z,stand*wall)
  if(p.variation===1){
    dairyCabinet(room,f,span,5,0)
    return
  }
  preserves(f,p)
  pasture(room,-stand*(w*.5-.096),1.812,z,2.378,1.428,stand*wall)
  plant(room.kit,-stand*(w*.5-.534),.011,z+1.668,1.133)
  room.block(-stand*(w*.5-.534),z+1.668,.371,.366)
}

function flagship(room){
  const {width:w,depth:d,height:h}=room
  const back=-d/2
  for(const s of [-1,1]){
    dairyCabinet(room,display(room,s*2.223,back),2.447,s+1,s<0?0:1)
    const f=display(room,s*w/2,.589,-s*wall)
    painting(f,s===1?'coast':'goat',1.781,2.156,2.094)
    preserves(f,room.profile)
    const rack=display(room,s*(w*.5-.921),back)
    rack.box(ink,0,1.457,.116,1.436,2.819,.119)
    for(let i=0;i<6;i++){
      const y=.48+i*.398
      rack.box(nut,0,y,.211,1.393,.045,.244)
      if(i<5)for(let j=0;j<6;j++)bottle(rack,(j-2.5)*.216,y+.028,.27,i+j)
    }
    rack.block(0,.251,1.42,.482)
  }
  const f=display(room,0,back)
  f.box(ink,0,1.276,.049,1.924,2.561,.087)
  board(f,0,1.621,.121,1.677,1.334)
  plankSign(room,0,h-.551,back+.111,5.627,.547,0,'СЫРНАЯ ЛАВКА',0x443020)
}

export function cheeseStore(room){
  lattice(room)
  checkout(room)
  if(room.profile.code==='cheese')flagship(room)
  else common(room)
  closeGlass(room)
}
