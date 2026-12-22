import {desk,display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {surface} from './retail-surface.js'
import {cushion} from './inn-fabric.js'
import {espresso,bottle,plant} from './food-display.js'
import {ink,ivory,oak,lit,both,walnut} from './inn-fit.js'
import {lectures,prints} from './coffee-art.js'
import {text} from './press.js'

const pi=Math.PI,wood=0xce9b64,steel=0xc4c5c6,dark=0x26282a,yellow=0xf4b629
const tones=[0x887361,0x718493,0xca9f7c,0x897262,0x987251,0x877363,0xcbbb9c,0xa28364,0xa6866f]
const pack=[0x373a38,0xf6af1f,ivory,yellow,0x2d2829]

function beans(k,u,y,z,i){
  const c=pack[i%5]
  k.box(c,u,y+.091,z,.136,.181,.073)
  k.box(c,u,y+.194,z-.016,.136,.034,.044,0,0,-.52)
  k.box(c,u,y+.219,z-.03,.136,.033,.014)
  k.box(i%5===0?ivory:dark,u,y+.093,z+.041,.081,.099,.009)
  k.box(gold(i),u,y+.102,z+.047,.058,.018,.004)
}
const gold=i=>[0x96542a,0xe29d3f,0xf7de9b][i%3]
function basket(k,x,y,z,n){
  k.rod(steel,x,y+.033,z,.127,.067,.127)
  k.rod(0x885940,x,y+.071,z,.114,.019,.114)
  for(let j=0;j<12;j++){
    const a=pi*.919*j,r=.049*(j%3===0?.37:1)
    k.ball(j%3?0x764527:0x9f673a,x+r*Math.cos(a),y+.086,z+r*Math.sin(a),.019,.011,.014,0,.172,j)
  }
  beans(k,x,y,z-.147,n)
}
function board(f,x,which){
  const y=2.026+(which===1?.136:0)
  f.box(oak,x,y,.169,.84,1.306,.056)
  f.label('Кофейный мел '+which,191,298,(c,W,H)=>{
    c.fillStyle='#252625';c.fillRect(0,0,W,H)
    c.strokeStyle='#cbaa71';c.lineWidth=2;c.strokeRect(7,7,W-14,H-14)
    const [title,...lines]=[
      ['Сладкое','Слойка','с яблоком','90 ₽','Медовик','165 ₽'],
      ['Кофе','Капучино','115 ₽','Какао','с корицей','145 ₽'],
      ['В зале','Сегодня','Выставка','Письма','с реки','Вход свободный']
    ][which]
    text(c,title,W*.5,42,W*.91,'bold italic 33px Georgia',0xf3cc75)
    for(let i=0;i<5;i++)text(c,lines[i],W*.5,93+36*i,W*.844,'italic 23px Georgia',i%2?0xd4e8cf:ivory)
    for(let i=0;i<7;i++){
      c.fillStyle=i%2?'#b9885a':'#d7ad71'
      c.beginPath();c.ellipse(31+21*i,68,6,3,.43,0,pi*2);c.fill()
    }
  },x,y,.201,.801,1.256,false)
}
function pale(room,f,w){
  const k=room.kit,z=room.zCounter
  for(let j=0;j<17;j++)for(let i=-6;i<=6;i++){
    const x=(i+.5*(j%2))*.586
    if(Math.abs(x)>w-.318)continue
    f.box(j%3?0xf9eedc:0xfffaeb,x,j*.214+.107,.044,.572,.2,.08)
  }
  for(const s of both){
    const x=s*2.159
    f.box(0xdac9ac,x,1.966,.126,1.364,1.406,.156)
    for(const v of both)f.box(ivory,x+v*.692,1.977,.242,.062,1.433,.346)
    for(let i=0;i<3;i++){
      const y=1.301+i*.663
      f.box(ivory,x,y,.284,1.441,.067,.418)
      if(i===2)break
      for(let j=0;j<6;j++){
        const u=x+(j-2.5)*.212
        if(s===1&&i===0)bottle(f,u,y+.037,.348,j)
        else beans(f,u,y+.034,.351,i*j+1+(s===1?2:0))
      }
    }
  }
  for(let i=0;i<3;i++)board(f,(i-1)*.92,i)
  espresso(k,.958,1.011,z-.079,0x873f27)
  for(let i=0;i<4;i++){
    const x=1.48+i*.137
    k.rod(i%2?0x713728:0xaa532d,x,1.118,z+.123,.129,.232,.129)
    k.rod(wood,x,1.241,z+.123,.131,.039,.131)
    k.box(ivory,x,1.127,z+.191,.085,.04,.017)
  }
  plaque(f,0,3.051,.15,3.347,.391,'КОФЕВИЛЛЬ',0x594034)
}
function rust(room,f,w){
  const k=room.kit,z=room.zCounter
  for(let i=0;i<13;i++)for(let j=-1;j<2;j++){
    const x=(j+i%2*.25)*1.697
    f.box(tones[(j+3*i*7+19)%9],x,i*.276+.138,.038,1.694,.27,.078)
  }
  for(const s of both){
    f.box(dark,s*(w-.688),room.height*.5,.087,1.363,room.height,.172)
    k.box(0x3e4143,1.112*s,.471,z+.399,2.185,.826,.027)
    for(let j=0;j<9;j++)k.box(0x535353,s*(.168+.233*j),.472,z+.418,.008,.797,.007)
  }
  // White body, twin ports, cup rail and a stand-alone bean grinder.
  const x=1.625
  k.box(ivory,x,1.343,z-.032,.951,.284,.426)
  k.box(steel,x,1.064,z+.075,.924,.079,.497)
  k.box(0x2d2624,x,1.337,z+.193,.823,.209,.029)
  for(const s of both){
    const u=x+.231*s
    k.box(ivory,u+.18*s,1.216,z,.103,.371,.36)
    k.rod(steel,u,1.229,z+.212,.088,.153,.104)
    k.rod(ink,u+.071*s,1.218,z+.218,.032,.222,.032,0,-s*1.52)
    k.lamp(0xbde7ef,u,1.377,z+.211,.076,.019,.009)
    k.rod(steel,u,1.557,z-.181,.013,.126,.016)
    k.rod(ivory,u,1.521,z,.115,.104,.111)
  }
  k.rod(steel,x,1.616,z-.175,.014,.923,.014,0,pi/2)
  k.box(ink,.778,1.222,z,.199,.415,.213)
  k.flare(0x634530,.778,1.538,z,.244,.225,.244,0,pi)
  k.rod(ink,.778,1.663,z,.253,.023,.253)
  for(let j=0;j<4;j++)basket(k,-1.893+j*.29,1.012,z+.206,j+1)
  plaque(f,.271,2.509,.131,2.976,.584,'ПОЛ-НЕБА',0x282625,'ОБЖАРКА  •  ДЕГУСТАЦИИ')
}
function sacks(f,x){
  const labels=[['КОФЕ','ДЕГУСТАЦИЯ'],['ЭФИОПИЯ','МИКРОЛОТ'],['ЗЕРНО','РУАНДА'],['АРАБИКА','МЫТАЯ']]
  for(let i=0;i<4;i++){
    const tall=i===1||i===2
    const u=x+(i<2?-.378:.378)
    const y=[2.595,1.836,2.41,1.581][i]
    const h=tall?.897:.371
    f.box(0x9c7d57,u,y,.056,.627,h,.043)
    f.label('Обжарка '+i,196,tall?276:116,(c,W,H)=>{
      c.fillStyle=i%2?'#b9a17c':'#a78d65';c.fillRect(0,0,W,H)
      c.strokeStyle='#705639';c.lineWidth=2;c.strokeRect(8,8,W-16,H-16)
      if(tall){
        c.strokeStyle='#493726';c.beginPath();c.arc(98,77,52,0,2*pi);c.stroke()
        for(let j=0;j<3;j++){
          c.fillStyle='#32201b'
          c.beginPath();c.ellipse(70+j*25,82-(j%2)*18,19,10,-.75,0,2*pi);c.fill()
        }
      }
      text(c,labels[i][0],W*.5,tall?H*.613:H*.33,W*.84,'bold 24px Georgia',0x34251d)
      text(c,labels[i][1],W*.5,tall?H*.75:H*.7,W*.82,'bold 17px Georgia',0x39271f)
      if(tall)text(c,'УРОЖАЙ 2026',W*.5,H*.872,W*.83,'14px Arial',0x39271f)
    },u,y,.08,.608,h-.019)
    for(const s of both)for(const d of both)f.box(0x3e3022,u+.279*s,y+d*(h*.5-.028),.081,.018,.018,.011)
  }
}
function rack(room,x,z){
  const f=display(room,x,z,x<0?pi*.5:-pi*.5)
  f.box(wood,0,1.281,.228,1.896,2.483,.431)
  f.box(0x92603e,0,1.656,.461,1.783,1.511,.043)
  for(let i=0;i<4;i++){
    const y=.914+i*.483
    f.box(wood,0,y,.572,1.92,.057,.379)
    if(i===3)continue
    for(let j=-4;j<=4;j++){
      if(i===1&&j>0){
        f.box(tones[j],j*.164,y+.198,.592,.15,.354,.191)
        f.box(ivory,j*.164,y+.311,.691,.136,.013,.025)
      }else beans(f,.178*j,y+.031,.634,j+5+i)
    }
  }
  f.block(0,.419,1.976,.831)
}

function coffeeTable(room,x,z,busy,velvet){
  const f=display(room,x,z),height=room.height
  const fire=velvet?0x986047:0x858f9b,base=velvet?walnut:0xd9bf94
  const d=.715
  for(const s of both){
    const shape=display(room,x,z+s*d,s>0?pi:0)
    shape.box(base,0,.192,0,1.245,.32,.618)
    shape.box(base,0,.636,-.32,1.274,.828,.115)
    cushion(room.fabric,shape,fire,0,.391,.011,1.269,.207,.582)
    cushion(room.fabric,shape,fire,0,.735,-.218,1.246,.662,.179,-.058)
    if(!busy)cushion(room.fabric,shape,0x839d9f,.314,.54,-.061,.451,.145,.263,.173)
    if(busy)room.waiting.push({
      variant:s===1?5:12,x,z:z+s*d,yaw:s===1?0:pi,seated:.478,speed:0,phase:s>0?1.128:3.64,
      table:{snack:true,side:s,height:.789,distance:d}
    })
  }
  f.box(dark,0,.036,0,.481,.062,.589)
  f.box(dark,0,.377,0,.077,.718,.09)
  f.box(wood,0,.762,0,1.261,.054,.78)
  f.rod(dark,-.452,.86,0,.059,.14,.059)
  for(const i of [-1,0,1]){
    f.rod(0xb28e6b,-.448+i*.029,1.018,0,.007,.277,.007,0,-i*.268)
    f.ball(0xe4c36e,-.448+i*.062,1.143,0,.04,.118,.043,0,-i*.267)
  }
  f.rod(ink,0,(height+2.357)*.5,0,.012,height-2.357,.012)
  f.flare(0x303136,0,2.313,0,.452,.147,.453)
  f.rod(0xe5b742,0,2.252,0,.403,.051,.403)
  f.lamp(lit,0,2.217,0,.141,.09,.141)
  f.block(0,0,1.29,2.22)
}
function parquet(room){
  const m=room.fabric,a=room.width/2,b=room.depth/2
  const shades=[0xc0ad8e,0x856f60,0xa89377,0x988b74,0xdac9ad]
  const nx=Math.ceil(room.width/.519),nz=Math.ceil(room.depth/.519)
  const point=(color,x,z)=>m.point(color,room.width*x/nx-a,.005,room.depth*z/nz-b)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const n=(j*31+i*233)%5
    for(const s of [0,1]){
      const c=shades[(n+s*2)%5],flip=(i+j)%2
      m.tri(point(c,i+s,j+s),point(c,i+flip,j+1-flip),point(c,i+1-flip,j+flip))
    }
  }
}

export function brewroom(room){
  const p=room.profile,w=room.width/2,d=room.depth/2,k=room.kit
  const park=p.code==='lecture',hall=p.code==='coffeeville',mall=p.code==='tasting'
  const f=display(room,0,-d)
  room.fabric=surface(room,'Зал кофейни')
  room.waiting=[]
  desk(room,hall?0x754533:0x343338,wood,4.478)
  if(hall){
    pale(room,f,w)
    prints(room)
  }else{
    parquet(room)
    rust(room,f,w)
    if(park){
      lectures(room)
      rack(room,-w,-d+1.995)
      const side=display(room,-w,0,pi*.5)
      sacks(side,1.156);sacks(side,-2.595)
      // A regular talks next to the tripod. He is clear of the picture
      // and the central path to the counter.
      room.hosts=[{job:'presenter',variant:13,stageRole:'f',x:w-1.071,z:-.972,yaw:-1.711,speed:0}]
    }else{
      rack(room,-w,-d+1.678)
      rack(room,w,-d+1.524)
    }
  }
  const row=mall?.629:-1.187
  coffeeTable(room,-w+1.223,row,true,hall)
  if(!mall)coffeeTable(room,-w+1.223,2.796,false,hall)
  if(mall)coffeeTable(room,w-1.294,.628,false,false)
  const x=w-1.294,z=d-1.023
  k.box(wood,x,.242,z,.763,.33,.711)
  cushion(room.fabric,display(room,x,z,pi),yellow,0,.455,0,.81,.224,.707)
  cushion(room.fabric,display(room,x,z,pi),yellow,0,.766,-.289,.832,.619,.197)
  room.block(x,z,.838,.837)
  plant(k,-w+.472,0,d-.676,.891)
  room.block(-w+.472,d-.676,.471,.458)
  room.fabric.finish()
}
