import {display} from './retail-fixtures.js'
import {nameplate} from './beauty-signs.js'
import {marker} from './beauty-stock.js'
import {text} from './press.js'

const white=0xeeeef1,ink=0x2d303f

// Goods are drawn on the shared print sheet. The box and the collision
// footprint belong to the same bay as the standard shelf it replaces.
function lockers(f,p,w){
  const c=p.branch===8?0xcd2c78:0xc2c3c0
  const n=p.branch===8?5:3,step=Math.min(.413,w/n),span=n*step
  f.box(0x5c5360,0,.948,.218,span+.036,1.869,.431)
  f.block(0,.224,span+.05,.455)
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const u=(i-(n-1)/2)*step,y=.311+j*.443
    f.box(c,u,y,.441,step-.012,.427,.023)
    f.box(ink,u+step*.347,y,.462,.035,.038,.018)
    f.box(white,u+step*.343,y,.472,.016,.018,.009)
    f.label('locker-'+n+'-'+i+'-'+j,38,28,(ctx,W,H)=>{
      ctx.fillStyle='#dededb';ctx.fillRect(0,0,W,H)
      text(ctx,String(i+(3-j)*n+1),W*.5,H*.529,W*.911,'bold 19px Arial',ink)
    },u-step*.322,y+.152,.455,.077,.055)
  }
  nameplate(f,p,0,2.035,.324,span,.226,'ДЛЯ СУМОК',true)
}

function packaging(f,p,w,hair){
  const colors=hair?[0x4c3b39,0xd18d97,0x76513a,0x80596c]:[0x3680c5,0xd93234,0x319c7b,0x66b9c9]
  const span=Math.min(w,2.27)
  f.box(white,0,1.122,.084,span,2.206,.163)
  f.box(p.trim,0,.117,.211,span,.212,.412)
  f.block(0,.211,span,.439)
  for(let j=0;j<4;j++){
    const y=.246+.437*j
    f.box(white,0,y,.247,span,.043,.289)
    f.box(p.trim,0,y,.395,span,.057,.024)
    for(let i=0;i<10;i++){
      const u=span*((i+.5)/10-.5),c=colors[(j+(i>>1))%4]
      f.box(j%2?0xf9dfed:white,u,y+.211,.224,.151,.328,.043)
      f.box(c,u,y+.346,.248,.151,.053,.011)
      if(hair){
        f.box(c,u,y+.164,.258,.129,.054,.029)
        f.box(colors[(j+1)%4],u,y+.231,.257,.131,.047,.029)
      }else{
        f.box(c,u,y+.161,.265,.023,.228,.033)
        f.box(white,u+.018,y+.262,.267,.026,.057,.031)
      }
      if(!(i%2))marker(f,u,y-.009,.414,(j+i)%8)
    }
  }
  nameplate(f,p,0,2.112,.294,span,.274,hair?'ДЛЯ ВОЛОС':'УХОД ЗА ЗУБАМИ',true)
}

function perfumes(f,p,stock,width){
  const color=p.branch===3?0x315497:p.branch===4?0x2e2d38:0xa12865
  const n=p.branch===9?5:8,span=Math.min(width,2.165)
  f.box(color,0,1.163,.126,span,2.306,.251)
  f.block(0,.249,span,.482)
  for(let j=0;j<5;j++){
    const y=.249+j*.359
    f.box(p.branch===3?0xb22540:white,0,y,.358,span,.059,.237)
    f.lamp(0xffc9e8,0,y+.021,.479,span,.016,.012)
    for(let i=0;i<n;i++){
      const u=span*((i+.5)/n-.5)
      const idx=(j+(i>>1))%8
      if(p.branch===9){
        const c=[0xb0405c,0x38847c,0xc99053,0x405375][idx%4]
        f.box(c,u,y+.159,.36,.25,.25,.211)
        f.box(0xebd2a4,u,y+.159,.47,.031,.25,.011)
        f.box(0xebd2a4,u,y+.17,.471,.251,.032,.011)
      }else if(j===0||i%3===0)stock.bottle(f,u,y+.031,.36,'scent',idx)
      else stock.carton(f,u,y+.031,.34,'scent',idx,true)
      if(i%2===0)marker(f,u,y-.022,.499,idx,'scent')
    }
  }
  nameplate(f,p,0,2.142,.347,span,.293,p.branch===9?'ПОДАРКИ':'ПАРФЮМЕРИЯ',true)
}

export function cosmeticBay(f,p,stock,side,i,n,span){
  const k=p.branch
  if(side<0&&i===n-1&&(k===8||k===10))lockers(f,p,span)
  else if(side<0&&i===n-1&&[2,3,4,9,11].includes(k))perfumes(f,p,stock,span)
  else if(side>0&&i===1&&(k===7||k===8))packaging(f,p,span,k===8)
  else return false
  return true
}

function checkoutGate(room){
  // The gates are bolted either side of the centre aisle, leaving over 2 m
  // between them free for visitors and for walking to the aroma tester.
  const gate=display(room,0,room.depth/2-.768)
  for(const s of [-1,1]){
    const x=s*1.178
    gate.box(0x9ca5ad,x,.129,0,.146,.245,.521)
    for(const j of [-1,1])gate.box(white,x,.913,.197*j,.071,1.369,.064)
    gate.box(white,x,1.594,0,.081,.099,.457)
    gate.box(0xce3b42,x,1.651,0,.051,.021,.232)
    gate.box(0xb72d6d,x,.712,0,.062,.395,.362)
    gate.block(x,0,.163,.526)
  }
}

function priceTower(f,p,stock){
  const c=p.branch===4?ink:p.branch===3?0x2b4d86:p.trim
  f.box(c,0,.936,.232,1.128,1.873,.369)
  f.block(0,.33,1.177,.644)
  for(let i=0;i<5;i++){
    const y=.178+i*.31
    f.box(c,0,y,.442,1.176,.062,.371)
    f.lamp(0xffe6f4,0,y+.024,.633,1.114,.012,.017)
    for(let j=0;j<6;j++){
      const u=(j-2.5)*.177
      if(i<2)stock.carton(f,u,y+.037,.519,'care',j+1)
      else stock.bottle(f,u,y+.037,.516,'scent',j)
      if(!(j%2))marker(f,u,y-.025,.643,i)
    }
  }
  nameplate(f,p,0,1.733,.47,1.142,.229,p.branch===4?'СКИДКИ':'НОВИНКИ',true)
}

export function branchEntry(room,stock){
  const {width:w,depth:d,profile:p}=room,branch=p.branch
  const side=(sign,offset)=>display(room,sign*(w/2-offset),d/2,Math.PI)
  if(branch===1){
    const kiosk=side(-1,1.854)
    kiosk.box(0x397838,0,.826,.478,.781,1.651,.568)
    kiosk.box(0x428f42,0,.959,.738,.734,.417,.352)
    kiosk.box(ink,0,1.384,.773,.592,.433,.061)
    kiosk.lamp(0xbde2da,0,1.388,.808,.476,.32,.022)
    kiosk.box(ink,0,.826,.917,.424,.052,.026)
    kiosk.box(0x89b56e,0,1.083,.917,.377,.034,.031)
    kiosk.block(0,.522,.792,.831)
  }
  if([2,3,4,8].includes(branch))priceTower(side(-1,1.686),p,stock)
  if(branch===11){
    // Inside DaNada the front looks back into the mall. The advertising
    // panels face the customer instead of the usual exterior windows.
    for(const s of [-1,1]){
      const f=side(s,2.52)
      f.box(0x39323e,0,1.25,.148,4.948,2.463,.236)
      f.box(0x6a5e66,0,.739,.293,4.667,1.473,.342)
      f.block(0,.223,4.821,.499)
      for(let j=0;j<3;j++){
        f.box(ink,0,.442+j*.449,.473,4.566,.076,.368)
        f.lamp(0xffd1dd,0,.453+j*.449,.662,4.541,.019,.016)
        if(j===0)for(let i=0;i<20;i++)stock.carton(f,(i-9.5)*.218,.482,.552,'care',i)
        else stock.makeup(f,0,.484+j*.449,.517,22)
      }
      nameplate(f,p,0,2.119,.349,3.722,.361,s<0?'ДЕКОРАТИВНАЯ КОСМЕТИКА':'ПАЛИТРЫ И ТЕСТЕРЫ')
    }
  }
}

export function branchLights(room){
  const {width:w,depth:d,height:h,profile:p,kit:k}=room
  const n=Math.floor(w/2.95),m=Math.floor(d/2.38)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    for(let j=0;j<m;j++){
      const z=d*((j+.5)/m-.5)
      if(p.branch===11&&j%2){
        k.rod(ink,x,h-.213,z,.019,.426,.019)
        k.rod(0x272c33,x,h-.466,z,.743,.117,.743)
        k.rod(p.glow,x,h-.523,z,.691,.033,.691,0,0,0,false)
        k.rod(ink,x,h-.543,z,.536,.041,.536)
      }else{
        const len=p.branch===6?1.194:.595
        k.box(0xb5b7bc,x,h-.04,z,.609,.078,len)
        k.lamp(p.glow,x,h-.084,z,.571,.02,len-.032)
      }
    }
  }
  if(p.branch===1||p.branch===4||p.branch===6)checkoutGate(room)
  if([1,3,6,7].includes(p.branch)){
    const c=p.branch===3?0xebba2d:p.branch===6?0xbe372b:0xc1bdba
    const f=display(room,0,d/2,Math.PI)
    for(const s of [-1,1]){
      const x=s*1.142
      f.box(c,x,1.267,.067,.117,2.516,.121)
      f.box(c,s*(w*.25+.599),.147,.071,w*.5-1.19,.281,.123)
    }
    f.box(c,0,2.556,.082,2.408,.087,.146)
  }
}
