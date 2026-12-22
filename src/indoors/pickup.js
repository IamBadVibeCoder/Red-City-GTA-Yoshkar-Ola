import {medicalPickup} from './medical-pickup68.js'
import {surokCounter} from './surok48.js'
import {azanovoCounter} from './azanovo46.js'
import {locker,ozonDesk} from './petrova-market44.js'
import {print,text} from './press.js'
import {parcelBrand} from '../geo/parcels.js'
import {greens} from './branches.js'
import {sign} from './finish.js'

// Customer area only. These templates model brand specifications, not a
// claimed survey of the individual branches. Exterior walls bound the size.
const blue=0x155dbd,light=0xf2f1ee,grey=0x737576,ash=0x353639,half=Math.PI/2
const counters={
  wb:['Wildberries',0x893196],ozon:['OZON',blue],local:['Сайт покупок',0x167561],
  yandex:['Яндекс Маркет',0xf3cb24],magnit:['Магнит Маркет',0xba193d],
  avito:['Авито',0x346abe],lamoda:['Lamoda',0x292827],
  fivepost:['5Post',0x303443],
  trade:['ОНЛАЙНТРЕЙД.РУ',0x16458b],neutral:['Пункт выдачи',0x356071]
}
export function pickupPlan(d,t,brand=parcelBrand(t)){
  if(!Object.hasOwn(counters,brand))brand='neutral'
  if(brand==='ozon'&&(d.id===2049||d.id===2394)&&d.festival69){
    const first=d.id===2049
    return {family:'pickup',code:first?'oz66f':'oz58f',brand,title:'OZON',evidence:'hall',
      w:first?5.473:5.759,d:first?6.416:6.87,h:3.214,side:1,size:first?'S':'M',berry:false,
      accent:blue,color:0xf2f1ef,linear:true,grid:.605,rib:0xbcbab6,ceiling:0xf0f0ef,
      tiles:first?0xc1bcbc:0xccbb9f,blind:true}
  }
  if(t.medical67==='shelf'&&d.b.id===1281&&brand==='ozon')
    return {family:'pickup',code:'ozmed68',brand,title:'OZON',evidence:'hall',
      w:5.126,d:6.775,h:3.214,side:-1,size:'M',berry:false,accent:blue,color:0xdfdbd9,
      linear:true,grid:.605,rib:0xb8b8b2,ceiling:0xf2eee8,tiles:0xd9c5ac,wood:true,blind:true}
  if(t.medCentres57==='parcel'&&d.b.id===10494&&brand==='ozon')
    return {family:'pickup',code:'oznovo57',brand,title:'OZON',evidence:'hall',
      w:5.342,d:7.171,h:3.214,side:1,size:'M',berry:false,accent:blue,color:0xd8d9dc,
      linear:true,grid:.613,rib:0xb8b8b2,ceiling:0xefefea,tiles:0xd4cdc1}
  if(t.nagorny50&&brand==='ozon'){
    const furniture=t.nagorny50==='furniture'
    return {family:'pickup',code:furniture?'oz53':'oz17',brand,title:'OZON',evidence:'hall',
      w:furniture?5.2:5.65,d:furniture?6.4:6.68,h:3.2,side:furniture?1:-1,size:furniture?'S':'M',
      berry:false,accent:blue,color:0xdfdbd9,linear:true,grid:.605,rib:0xb8b8b2,ceiling:0xf2eee8,
      tiles:furniture?0xc1bcb9:0xe5dcc3}
  }
  const b=d.b
  // The Ruem counter moved to the correct side of the block. Keep
  // its original dimensions and orientation for existing indoor saves.
  const street=t.villageUnit==='ozon'
  if(street||t.villageUnit==='ozon11')return {family:'pickup',code:'ozLR',brand,title:'OZON',evidence:street?'hall':'chain',
    w:6.1,d:7.19,h:3.2,side:1,size:'L',berry:false,accent:blue,color:0xbfb9b5,ruem:street,
    linear:true,grid:.616,tiles:0xb7a58d,ceiling:0xe9e6df,rib:0xa8a39b}
  const poleOzon=t.poleUnit==='ozon'&&brand==='ozon'
  const poleMarket=t.poleUnit==='ym'&&brand==='yandex'
  if(poleOzon||poleMarket){
    const [title,accent]=counters[brand]
    return {family:'pickup',code:poleOzon?'oz19a':'ym19a',brand,title,evidence:'hall',
      w:poleOzon?5.65:5.24,d:poleOzon?6.68:8.151,h:3.2,side:1,size:poleOzon?'M':'S',
      berry:false,accent,color:0xefefed,tiles:poleOzon?0xc2b1a1:0xd9cbb9,
      ceiling:0xf0f0ed,rib:0xbfc4c1,poleOzon,poleMarket}
  }
  const hash=Math.abs(Math.round(t.x*37+t.z*53))
  const share=Math.max(1,b.doors.reduce((s,u)=>s+u.tenants.length,0))
  const compact=b.estimated||Math.min(b.right-b.left,b.bottom-b.top)<14||share>8
  const span=Math.min(b.right-b.left,b.bottom-b.top)
  // An extra counter at the next door doesn't shrink a roomy ground
  // floor. At Leninsky 41 there are six businesses in a 1,088 m² block.
  const capacity=share<6||share===6&&span>=18
  const size=compact?'S':span>=12&&capacity&&hash%3===0?'L':'M'
  const side=(hash&1)?1:-1
  const [w,depth]=size==='S'?[5.2,6.4]:size==='M'?[5.65,6.68]:brand==='neutral'?[8.5,9.3]:[6.1,7.19]
  const berry=brand==='wb'
  const code=(brand==='ozon'?'oz':brand)+size+(side>0?'R':'L')
  const [title,accent]=counters[brand]
  const sample=brand==='lamoda'||brand==='trade'||(brand==='local'&&d.b?.addr==='Комсомольская улица, 110')
  const evidence=sample?'part':brand==='neutral'?'analogue':'chain'
  return {family:'pickup',code,brand,title,evidence,w,d:depth,h:3.2,side,size,berry,
    accent,color:brand==='lamoda'?0xf1eee6:0xd9d8d6}
}

function stool(k,x,y,z,c,width=.31,h=.29){
  k.rod(c,x,y+h,z,width,.045,width)
  for(const a of [-1,1])for(const b of [-1,1])k.box(c,x+a*width*.29,y+h*.5,z+b*width*.29,.05,h,.05,0,.115*a,-.115*b)
}

function booth(r,s,z,open,index){
  const {kit:k,width:w}=r
  const x=s*(w/2-.55)
  r.block(x,z,1.04,1.09)
  for(const a of [-1,1]){
    k.box(light,x,1.05,z+a*.533,1,2.1,.034)
    k.lamp(0xfff8ea,x+s*.403,1.2,z+a*.421,.034,1.5,.034)
  }
  k.box(light,x,2.046,z,1,.108,1.1)
  k.box(0x9ca7a9,x+s*.433,1.16,z,.035,1.43,.816)
  k.box(0x4c4947,x,.016,z,1.078,.03,.79)
  if(r.profile.berry)stool(k,x+s*.121,0,z-.23,light,.4,.405)
  else {
  k.rod(ash,x+s*.131,.21,z-.258,.402,.411,.402)
  k.rod(0x474549,x+s*.131,.407,z-.258,.404,.048,.404)
  }
  k.rod(0x949392,x-s*.4,1.942,z,.038,1,.038,0,0,half)
  k.box(grey,x,1.68,z+.504,.074,.05,.058)
  const curtain=r.profile.poleMarket?[0xa82724,0xbe3532,0xce4240,0x972623]:
    r.profile.poleOzon||r.profile.code==='oz62'?[0xd8d7d2,0xebece9,0xcacbc7,0xf3f2ef]:
    r.profile.berry?(index===1?[0xf69cdc,0xe68ecb,0xd975b8,0xeb87c4]:[0xdac6f1,0x9471be,0xbd9dd6,0xb994e6]):[0x24242a,0x353439,0x413f43,0x2a292c]
  const gap=open?.56:0
  for(let i=0;i<20;i++){
    const a=gap+(1-gap)*(i+.5)/20
    const px=x-s*(.455+.036*Math.cos(i*1.52))
    k.box(curtain[i%4],px,1.008,z+(a-.5)*.995,.055,1.906,(1-gap)*.068,.15*Math.sin(i*1.52))
  }
}

function unpack(r,s,z){
  const {kit:k,width:w}=r
  const x=s*(w/2-.344)
  r.block(x,z,.67,1.28)
  for(const a of [-1,1])k.box(light,x,.448,z+a*.613,.632,.86,.036)
  k.box(0xcbb89d,x,.893,z,.67,.042,1.264)
  k.box(light,x,.84,z,.616,.059,1.24)
  k.box(light,x,.395,z-.253,.52,.7,.574)
  for(const a of [-1,1])k.rod(ash,x-s*.194,.056,z-.25+a*.188,.075,.046,.075,0,0,half)
  for(let i=0;i<8;i++){
    k.box(0x2d3031,x,.329+i*.059,z+.31,.54,.055,.55)
    k.box(0x161b1f,x-s*.272,.32+i*.059,z+.31,.016,.026,.267)
  }
  k.box(r.profile.accent,x+s*.271,1.15,z,.042,.484,1.176)
  sign(r,x+s*.242,1.15,z,1.15,.45,-s*half,r.profile.accent,'Проверка','товара')
  k.box(light,x+s*.24,1.09,z+.716,.128,.139,.084)
  for(const a of [-1,1])k.box(ash,x+s*.17,1.09,z+.716+a*.017,.015,.013,.012)
  k.box(light,x+s*.24,.542,z+.716,.044,1.05,.03)
  k.box(0xa48663,x,.98,z-.201,.251,.13,.411)
  k.box(0xceb997,x,.98,z-.201,.254,.132,.066)
  k.box(light,x,1.048,z-.33,.112,.006,.136)
}

function graphic(r,x,y,z,w,h,angle){
  print(r,'foil',164,430,(ctx,W,H)=>{
    const g=ctx.createLinearGradient(0,0,W,H)
    g.addColorStop(0,'#6540be');g.addColorStop(.52,'#d72bc4');g.addColorStop(1,'#ed4896')
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
    for(let i=0;i<16;i++){
      const a=i*5.7,px=W/2+Math.cos(a)*76,py=i*26
      const t=ctx.createRadialGradient(px-7,py-6,1,px,py,27)
      t.addColorStop(0,'#fff6f0');t.addColorStop(.36,i%2?'#eea364':'#fd94ce')
      t.addColorStop(1,i%2?'#bb3264':'#6929cb')
      ctx.fillStyle=t
      ctx.beginPath();ctx.arc(px,py,20+i%6,0,Math.PI*2);ctx.fill()
    }
    text(ctx,'WB',W*.5,H*.33,W*.84,'900 63px Arial')
  },x,y,z,w,h,angle,false)
}
function waiting(r,s){
  const k=r.kit,a=r.width/2,b=r.depth/2,magenta=0xd116aa
  const x=-s*(a-.858),z=b-.642
  k.box(magenta,x,.462,z,1.34,.067,.381)
  for(const m of [-1,1])for(const n of [-1,1])k.box(magenta,x+m*.519,.218,z+n*.123,.065,.445,.069,0,m*.135)
  k.box(magenta,x,.206,z,1.126,.067,.053)
  r.block(x,z,1.38,.421)
  if(r.profile.size==='L'){
    const px=s*(a-.699),pz=b-.714
    stool(k,px,0,pz,magenta,.714,.576)
    stool(k,px-s*.548,0,pz,magenta)
    stool(k,px,0,pz-.61,magenta)
    r.block(px-s*.141,pz-.207,1.219,1.253)
    k.box(light,px,.609,pz,.274,.007,.21,.23)
    for(let i=0;i<5;i++)k.box([0xdd4286,blue,0xfbba51][i%3],px+s*.21,.615,pz-.072+i*.049,.013,.012,.114,1.64+i*.03)
  }
  const corner=-s*(a-.455)
  greens(k,corner,0,r.zCounter-.479,1.54)
  r.block(corner,r.zCounter-.479,.714,.68)
}
function strip(r,wall){
  if(r.profile.berry){
    const {kit:k,height:h,width:w,profile:p}=r
    k.box(0x6a2f9e,p.side*.239,h/2,wall+.045,2.425,h,.071)
    graphic(r,p.side*.821,h/2,wall+.086,1,h,0)
    graphic(r,-p.side*(w/2-.052),h/2,r.zCounter+.44,.92,h,p.side*half)
    sign(r,-p.side*.246,h*.71,wall+.096,1.05,.285,0,0x6a2f9e,'Wildberries')
    return
  }
  const {height:h,profile:p}=r
  if(p.poleOzon){
    r.kit.box(ash,0,h*.5,wall+.045,2.426,h,.071)
    sign(r,0,h*.724,wall+.094,1.754,.575,0,ash,'OZON')
    r.kit.box(0xc61967,-r.width*.5+.047,h*.5,r.zCounter+.44,.081,h,1.641)
    return
  }
  if(p.poleMarket)r.kit.box(0xf1d222,0,h*.5,wall+.036,2.548,h,.062)
  if(p.brand!=='ozon'){
    const fashion=p.brand==='lamoda',market=p.brand==='yandex'
    const y=h*.695,w=fashion?.675:2.31
    print(r,'parcel-sign',fashion?168:526,161,(ctx,W,H)=>{
      ctx.fillStyle=market?'#fadc30':'#'+p.accent.toString(16).padStart(6,'0')
      ctx.fillRect(0,0,W,H)
      text(ctx,fashion?'la':p.title,W*.5,H*(fashion?.512:.368),W*.91,
         fashion?'bold 88px Arial':'bold 59px Arial',market?'#211e1d':'#fff')
      if(!fashion)text(ctx,'ВЫДАЧА ЗАКАЗОВ',W*.5,H*.77,W*.89,'bold 24px Arial',market?'#211e1d':'#fff')
    },0,y,wall+.076,w,.674,0,false)
    return
  }
  print(r,'ribbon',302,486,(ctx,W,H)=>{
    ctx.fillStyle='#1966ce';ctx.fillRect(0,0,W,H)
    ctx.fillStyle='#cf1657'
    for(let i=-1;i<=8;i++){
      const y=95*i
      ctx.beginPath();ctx.moveTo(-2,y)
      ctx.bezierCurveTo(W*.42,y-23,W*.56,y-148,W+2,y-164)
      ctx.lineTo(W+2,y-124)
      ctx.bezierCurveTo(W*.54,y-85,W*.39,y+6,-2,y+60)
      ctx.fill()
    }
    text(ctx,'OZON',W/2,H*.336,W*.91,'900 77px Arial','#ffffff')
  },p.code==='oz53'?.754:p.code==='oz66f'?-.358:p.code==='oz58f'?-.342:0,h*.5,wall+.076,
      ['oz17','oz66f','oz58f'].includes(p.code)?1.285:1.915,h,0,false)
}

export function pickup(room){
  if(room.profile.code==='ozmed68')return medicalPickup(room,booth)
  if(room.profile.code==='ozSurok')return surokCounter(room)
  if(room.profile.code==='ozAzanovo')return azanovoCounter(room,booth)
  if(room.profile.code==='post26')return locker(room)
  if(room.profile.code==='ozon29')return ozonDesk(room)
  const {kit:k,width:w,depth:d,height:h,zCounter:z,profile:p}=room
  const s=p.side,wall=-d/2
  strip(room,wall)
  // Access to stock through a side opening behind the operator.
  const x=-s*(w*.5-.762)
  k.box(0x48494d,x,1.163,wall+.068,1.12,2.326,.115)
  if(p.code==='oz53'){
    for(let i=0;i<14;i++)k.box(i%2?0x3e3a42:0x575361,x+(i-6.5)*.077,1.116,wall+.14+(i%2)*.034,.092,2.214,.073)
    k.rod(ash,x,2.246,wall+.195,.027,1.067,.027,0,half)
    for(let i=0;i<11;i++)k.box(light,-w/2+.088,.348,z-.636+i*.084,.159,.593,.058)
  }else if(p.berry)for(let f=0;f<13;f++)k.box(f%2?0xd4c0db:0xb89bcb,x+(f-6)*.076,1.151,wall+.314+(f%2)*.028,.084,2.27,.052)
  else for(let j=0;j<4;j++){
    const y=.18+.49*j
    k.box(0x88868a,x,y,wall+.153,1.046,.028,.245)
    for(const a of [-1,1]){
      const px=x+.242*a
      k.box((j+a)%2?0xa88865:0xc2a07b,px,y+.173,wall+.134,.443,.317,.235)
      k.box(light,px,y+.17,wall+.257,.193,.085,.012)
      for(let f=0;f<6;f++)k.box(ash,px-.047+.019*f,y+.17,wall+.265,.008,.057,.003)
    }
  }
  for(const side of [-1,1])k.box(0x88868a,x+side*.505,1.05,wall+.226,.043,2.1,.049)
  const width=p.size==='L'?2.304:1.817
  room.block(0,z,width,.725)
  const high=p.berry?.923:1.123
  const desk=-s*(width/2-.371)
  k.box(light,-s*.287,high*.5,z,width-.574,high,.686)
  k.box(light,s*(width*.5-.287),.416,z,.574,.783,.686)
  k.box(0xb1aba1,0,.045,z,width-.089,.09,.616)
  k.box(p.berry?0xc2bfcc:0xb9b0a1,-s*.287,high-.009,z,width-.571,.04,.706)
  k.box(0xb9b0a1,s*(width*.5-.287),.826,z,.573,.037,.706)
  k.box(0xa39c98,s*(width*.5-.574),.43,z+.343,.016,.759,.008)
  k.box(ash,desk,high+.032,z,.264,.04,.178)
  k.box(ash,desk,high+.147,z,.064,.224,.056)
  k.box(ash,desk,high+.29,z,.482,.291,.045,s*.26)
  k.box(0x536076,desk,high+.29,z-.031,.45,.264,.011,s*.26)
  k.box(ash,0,high+.081,z+.164,.131,.143,.213,0,0,.22)
  k.lamp(0x61d4a9,0,high+.133,z+.257,.104,.022,.021)
  if(p.berry){
    k.box(0xcabda9,s*(width*.5-.284),.996,z,.432,.303,.56)
    k.box(0xe4c3a2,s*(width*.5-.284),1.099,z+.303,.423,.221,.018,0,0,-.37)
    k.box(light,desk,high+.097,z+.291,.644,.187,.041)
    sign(room,desk,high+.103,z+.32,.606,.145,0,p.accent,'Получение')
  }else{
    k.box(0xfafaf2,desk,high+.142,z+.251,.183,.263,.015)
    sign(room,desk,high+.142,z+.263,.18,.261,0,p.accent,'Код','заказа')
  }
  if(p.code==='oz17'){
    for(let j=0;j<2;j++)k.box(j?0xb78d59:0xbb955e,(j-.5)*.784,.422,z+.376,.773,.528,.043)
    k.box(0xd8bc93,.63,.424,z+.403,.132,.011,.014)
  }
  if(p.poleMarket){
    k.box(0xebbd17,0,.412,z+.378,width-.036,.696,.053)
    k.box(0xe63c26,-.227,.455,z+.423,.613,.132,.029,0,.676)
    k.box(0xe63c26,.227,.455,z+.423,.613,.132,.029,0,-.676)
  }
  const trade=p.brand==='trade',local=p.brand==='local',fashion=p.brand==='lamoda'
  if(p.code==='oz66f'||p.code==='oz58f'){
    const first=p.code==='oz66f'
    const left=first?-.029:-.204
    k.box(0xc5ad8f,left,first?.729:.564,z+.349,first?1.073:1.233,first?.394:.676,.031)
    if(first){
      k.box(light,-.483,.34,wall+.154,1.103,.578,.163)
      for(let j=0;j<16;j++)k.box(0xe4e4e3,-.483+(j-7.5)*.064,.346,wall+.25,.047,.541,.041)
    }else{
      const px=1.362
      k.box(blue,px,1.671,wall+.063,.708,2.369,.082)
      for(let j=0;j<5;j++){
        k.box([0xe12d78,0x1b3182,0x108cb7][j%3],px,2.627-.469*j,wall+.109,.68,.432,.019)
        for(let l=0;l<3;l++){
          const u=px+(l-1)*.201
          k.box(j%2?0x293d63:light,u,2.64-.469*j,wall+.129,.091,.199,.029,0,.441-.443*l)
          k.ball(j%2?light:0xbfdce2,u,2.723-.469*j,wall+.153,.101,.102,.049)
        }
      }
      sign(room,px,1.652,wall+.195,.63,.183,0,blue,'OZON')
    }
  }
  if(p.ruem){
    for(let i=0;i<12;i++)
      k.box(i%2?0xc7ae8d:0xc1ac92,(i-5.5)*.117,.538,z+.357,.115,.592,.023)
    for(let i=0;i<2;i++){
      const dx=w/2-1.11,dz=z+.128+i*1.107
      k.rod(ash,dx,h-.173,dz,.017,.336,.017)
      k.flare(i?0xdfefea:0xfee8c0,dx,h-.436,dz,.224,.214,.224)
      k.lamp(0xffecb2,dx,h-.543,dz,.19,.014,.19)
    }
  }
  const count=p.ruem?2:trade?0:local||p.brand==='neutral'||p.brand==='avito'?1:p.size==='L'?3:2
  for(let i=0;i<count;i++)booth(room,s,z+.124+i*1.108,i===count-1,i)
  if(fashion)booth(room,-s,z+.584,true,0)
  else unpack(room,-s,z+1.195)
  if(p.size==='L'&&!fashion)unpack(room,-s,z+2.86)
  if(local){
    k.box(p.accent,0,.457,z+.351,width-.035,.809,.034)
    sign(room,0,.497,z+.374,.797,.231,0,p.accent,'Сайт покупок')
  }
  if(trade){
    const x=s*(w/2-.397),z1=z+1.814
    k.box(ash,x,.157,z1,.594,.288,1.827)
    k.box(0xd96627,x,.398,z1,.659,.233,1.899)
    k.box(0xeb8436,x+s*.251,.724,z1,.139,.476,1.899)
    room.block(x,z1,.667,1.91)
    for(let i=0;i<3;i++)sign(room,s*(w/2-.063),1.71,z1+(i-1)*.774,.589,.762,-s*half,p.accent,['Заказ','Проверка','Обмен'][i])
  }
  const front=d/2-.78
  const pouffes=p.size==='L'?3:2
  if(p.berry)waiting(room,s)
  else for(let i=0;i<pouffes;i++){
    const px=-s*(w/2-.37-.522*i)
    k.rod(ash,px,.205,front,.428,.404,.428)
    k.rod(0x464545,px,.395,front,.433,.064,.433)
    room.block(px,front,.429,.429)
  }
  const mirror=s*(w/2-.076),rear=front-.529
  k.box(light,mirror,1.214,rear,.085,1.907,.938)
  k.box(0x96a1a1,mirror-s*.05,1.213,rear,.024,1.838,.875)
  k.lamp(0xe4e9e9,mirror-s*.065,1.213,rear+.395,.012,1.805,.024)
  k.box(0x353a41,0,h-.238,d/2-.298,.246,.21,.176,.11,0,-.294)
  k.rod(0x171f24,0,h-.25,d/2-.398,.112,.073,.112,0,0,half)
}
