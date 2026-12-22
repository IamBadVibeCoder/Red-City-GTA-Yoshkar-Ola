import {marketDetails} from './petrova-market44.js'
import {desk,display} from './retail-fixtures.js'
import {plaque,ticket} from './hardware-desk.js'
import {text} from './press.js'

const ivory=0xefece7,coal=0x292827,oak=0xb99b78,silver=0x8a8886
const pair=[-1,1],turn=Math.PI/2

// Both services operate inside the same postal hall. The service selected
// at the threshold still controls the player's letters or parcel order.
export function petrovaPlan(d,t){
  const addr=t.addr||d.b.addr,unit=t.petrovaUnit
  if(addr==='улица Петрова, 23'){
    if(unit==='post'&&t.type==='post_office'||unit==='wbPost'&&t.name==='Wildberries')
      return {family:unit==='post'?'post':'pickup',postCounter:true,brand:unit==='post'?undefined:'wb',side:1,code:'424008',settlement:'Йошкар-Ола',w:8.531,d:8.69,h:3.328,
        color:0xe9e5d7,tiles:0xd9d3c7,accent:0x274896,evidence:'analogue'}
    if(unit==='bass'&&t.name==='Bass43')return {family:'tech',code:'bass43',kind:'audio',
      w:7.417,d:9.289,h:3.311,color:0xeeebe4,tiles:0xbcb8b3,accent:0x29282a,
      grid:.606,ceiling:0xf2eeea,rib:0xdbd6d2,base:0x2a292c,evidence:'hall'}
  }
  if(addr==='улица Петрова, 26'){
    if(unit==='time26')return {family:'counter',code:unit,w:5.391,d:6.615,h:3.264,
      checker:'chevron',color:0xeeece5,tiles:0xc8b59f,accent:coal,linear:true,evidence:'goods'}
    if(unit==='post26')return {family:'pickup',code:unit,brand:'fivepost',title:'5Post',side:1,
      w:5.738,d:6.428,h:3.267,color:0xe9e4dc,tiles:0xdeccb6,accent:0x4c3f39,grid:.537,evidence:'hall'}
  }
  if(addr==='улица Петрова, 29'){
    if(unit==='ozon29')return {family:'pickup',code:unit,brand:'ozon',title:'OZON',side:1,size:'M',
      w:5.83,d:6.84,h:3.221,color:0xe9e9e9,tiles:0xdccbb5,accent:0x30353b,grid:.593,
      rib:0xb8bac4,ceiling:0xe7e7e5,evidence:'hall'}
    if(unit==='smoke29'||unit==='cloud29'){
      const warm=unit==='smoke29'
      return {family:'counter',code:unit,w:warm?6.131:5.42,d:warm?7.636:6.519,h:3.261,
        color:warm?0xce8322:0xe5e6e4,tiles:0xd3cbc1,accent:warm?0x402c1f:0x343032,
        grid:.637,linear:!warm,evidence:warm?'hall':'analogue'}
    }
    if(unit==='house29'||unit==='fav29'){
      const build=unit==='fav29'
      return {family:'reception',code:unit,w:build?6.843:6.083,d:build?7.839:7.224,h:3.239,
        accent:build?0xb4802b:0x352f37,color:0xefe9e2,tiles:0xcfc3b7,evidence:'analogue',
        grid:.611,ceiling:0xf0f0eb,rib:0xb9b7b2,linear:true}
    }
  }
  if(addr!=='улица Петрова, 22')return
  if(unit==='photo')return {family:'photolab',code:'print22',w:5.683,d:6.873,h:3.244,
    color:0xf0e9df,tiles:0xd9cbb9,accent:0x35565e,evidence:'goods',grid:.612}
  if(unit==='cool'&&t.name==='ЭльКонд')return {family:'tech',code:'elkond22',kind:'climate',
    w:6.858,d:7.987,h:3.338,color:0xe7d9c0,tiles:0xc3b3a5,accent:0x75392e,base:ivory,evidence:'goods'}
  if(unit==='needed'&&t.name==='Нужный')return {family:'counter',code:'essentials22',
    w:5.764,d:6.952,h:3.231,color:0xe9e5d7,tiles:0xd9d3c7,accent:0xb84d2d,linear:true,evidence:'analogue'}
  if(unit==='smoke'&&t.name==='Time Smoke')return {family:'counter',code:'smoke22',
    w:5.48,d:6.662,h:3.243,color:0xf2eee6,tiles:0xdad7d0,accent:0x292828,linear:true,evidence:'analogue'}
  if(unit==='april'&&t.name==='Апрель')return {family:'dispensary',code:'april22',
    w:6.803,d:8.321,h:3.278,color:0xe6edea,tiles:0xd8d3c9,side:1,
    accent:0x333169,ceiling:0xe9ebe8,rib:0xaaa8b8,evidence:'chain'}
}

function driver(f,x,y,z,diameter,flat,tone){
  const disc=(color,dy,r,h)=>f.rod(color,x,y+(flat?dy:0),z+(flat?0:dy),
    diameter*r,h,diameter*r,0,0,flat?0:turn)
  disc(coal,0,.852,.152)
  disc(0x515359,.078,1,.047)
  disc(0x141418,.106,.918,.038)
  disc(tone,.128,.753,.016)
  disc(0x27272c,.14,.685,.021)
  disc(0x45454a,.151,.426,.018)
  disc(0x18181a,.166,.362,.024)
  for(let i=0;i<6;i++){
    const a=2*Math.PI*i/6
    f.box(silver,x+.482*diameter*Math.cos(a),flat?y+.106:y+.482*diameter*Math.sin(a),
      flat?z+.482*diameter*Math.sin(a):z+.103,.011,.009,.012)
  }
}
function rack(f,len,side){
  f.block(0,.224,len,.457)
  f.box(ivory,0,1.159,.094,len,2.278,.167)
  for(let i=0;i<5;i++){
    const y=.216+i*.464
    f.box(coal,0,y,.27,len,.038,.44)
    if(i===4)continue
    for(let j=-2;j<=2;j++){
      const u=j*len*.191
      if(side===-1){
        const color=[coal,0x353438,0x393e47,0x4c4946][(i+j+6)%4]
        f.box(color,u,y+.21,.251,.352,.377,.122)
        for(let l=-4;l<=4;l++)f.box(silver,u+.036*l,y+.201,.316,.013,.319,.018)
        f.box(coal,u,y+.228,.327,.258,.081,.013)
        f.box(0xdac99f,u,y+.228,.335,.167,.024,.01)
      }else driver(f,u,y+.228,.255,.347,false,j===1?0x77523e:0x393943)
      ticket(f,u,y,.493,i*7+j+3,true)
    }
  }
  f.lamp(0xfff0d7,0,2.241,.425,len-.075,.026,.067)
}
function audio(r){
  const {width:w,depth:d,height:h,kit:k}=r
  for(const s of pair){
    const len=(d-1.719)*.5
    for(const j of pair)rack(display(r,s*(w*.5-.053),j*len*.5,-s*turn),len-.035,s)
    const x=s*1.912
    const f=display(r,x,.407)
    f.block(0,0,1.169,2.437)
    f.box(0x27262b,0,.117,0,1.013,.191,2.328)
    f.box(ivory,0,.348,0,1.147,.291,2.462)
    f.box(0xc9c7bc,0,.499,0,1.159,.055,2.473)
    f.box(coal,0,.284,0,1.155,.044,2.466)
    for(const a of pair)for(let j=-2;j<=2;j++)
      driver(f,a*.277,.616,j*.458,.421,true,j===2?0x9cae48:0x58526c)
    const rear=display(r,s*2.087,-d*.5)
    rack(rear,2.132,s)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      k.rod(0x97918a,x+i*.39,h-.034,j*3.247,.159,.059,.159)
      k.lamp(0xfff5e1,x+i*.39,h-.065,j*3.247,.126,.024,.126)
    }
  }
}
function climate(r){
  const {width:w,depth:d}=r
  for(const s of pair){
    const f=display(r,s*(w*.5-.038),0,-s*turn)
    f.block(0,.227,d-.703,.455)
    for(let j=-2;j<=2;j++){
      const u=j*1.364
      for(let i=0;i<2;i++){
        const color=i===0&&j===1?0x424143:i===1&&j===-2?0xddcdb4:ivory
        const y=1.167+i*.972
        f.box(0xd9cdb5,u,y,.052,1.283,.863,.072)
        f.box(color,u,y,.188,1.082,.389,.224)
        f.box(coal,u,y-.113,.298,.972,.068,.017)
        for(let a=-4;a<=4;a++)f.box(silver,u+a*.105,y-.109,.308,.011,.066,.007)
        f.lamp(0xa6cfd1,u+.419,y+.029,.307,.083,.045,.009)
        f.box(silver,u+.117,y+.074,.304,.154,.021,.009)
        ticket(f,u-.309,y-.292,.101,j+4*i+2,true)
      }
      f.box(0xd0cdc3,u,.341,.254,.93,.617,.391)
      f.rod(silver,u-.125,.343,.468,.52,.049,.52,0,0,turn)
      f.rod(coal,u-.125,.343,.493,.422,.012,.422,0,0,turn)
      for(let i=0;i<10;i++)f.box(0xbbb9b0,u-.125,.343,.503,.023,.455,.015,0,i*Math.PI/10)
      f.box(0x7d8a91,u+.297,.539,.456,.228,.076,.029)
    }
    plaque(f,0,2.666,.126,3.271,.402,s<0?'СПЛИТ-СИСТЕМЫ':'КЛИМАТ • МОНТАЖ',0x773931)
  }
}
export function equipmentShop(r){
  const {depth:d,profile:p}=r
  const rear=display(r,0,-d*.5)
  desk(r,p.kind==='audio'?ivory:oak,p.accent,2.741)
  plaque(rear,0,2.502,.164,2.782,.539,r.tenant.name,p.accent)
  if(p.kind==='audio')audio(r)
  else climate(r)
}

// Public-facing finish only. The original, fictional pawnshop fixtures
// and the breakable display cases retain their interaction points.
function pawn(r){
  const {width:w,zCounter:z}=r
  const p=display(r,0,z)
  for(const s of pair){
    p.box(0xe4cf91,s*1.013,1.633,.316,.48,1.15,.064)
    p.box(ivory,s*.782,1.674,.338,.075,1.077,.058)
  }
  p.box(ivory,0,2.19,.347,2.357,.096,.062)
  p.box(0xe5e0d9,0,1.11,.377,2.431,.14,.134)
  p.box(silver,0,1.129,.461,.383,.03,.227)
  for(const sign of pair){
    const f=display(r,sign*(w*.5-.041),1.066,-sign*turn)
    for(let j=-1;j<=1;j++){
      const x=j*.706
      f.box(0xaf7929,x,1.71,.067,.692,.98,.046)
      f.box(ivory,x,1.71,.099,.6,.85,.025)
      for(let i=0;i<8;i++)f.box(i?0x9d9990:0xc19d46,x,1.986-.076*i,.119,.45-.028*(i%3),.019,.009)
    }
  }
}
function study(r){
  const f=display(r,r.width*.5-.037,2.296,-turn)
  f.box(0xb72d2f,0,1.182,.13,1.309,2.363,.125)
  f.box(0xf6ebdf,0,2.129,.202,1.058,.257,.027)
  for(let i=-1;i<=1;i++)for(let j=0;j<5;j++)
    f.box(0x60615c,i*.339,.428+j*.325,.207,.281,.269,.034)
  f.box(0x983733,0,2.384,.104,1.448,.121,.254)
  for(let j=0;j<18;j++){
    const a=j*Math.PI/18
    f.ball(j%3?0x35633e:0x24432c,.697*Math.cos(a),2.322+.234*Math.sin(a),.259,.161,.131,.151)
  }
  const front=display(r,0,-r.depth*.5)
  front.label('english23',365,81,(ctx,W,H)=>{
    ctx.fillStyle='#efece7'
    ctx.fillRect(0,0,W,H)
    const colors=['#c63739','#de813b','#225ca3','#248477']
    for(let i=0;i<7;i++)text(ctx,'ENGLISH'[i],W*(i+.5)/7,H*.53,W/7,'bold 54px Arial',colors[i%4])
  },1.998,1.955,.118,2.452,.775)
}
export function petrovaDetails(r){
  const {petrovaUnit:key}=r.tenant
  if(key==='pawn')pawn(r)
  marketDetails(r)
  if(key==='needed'){
    const f=display(r,0,r.zCounter)
    plaque(f,.35,.517,.467,1.71,.454,'НУЖНЫЙ',0xab4827)
  }
  if(key==='post'||key==='wbPost'){
    const f=display(r,0,r.zCounter)
    plaque(f,2.267,.608,.438,1.29,.321,'WILDBERRIES',0x91357c)
  }
  if(key==='studio')study(r)
  if(key==='vita'){
    const f=display(r,0,-r.depth*.5)
    f.label('vita22',308,108,(ctx,W,H)=>{
      ctx.fillStyle='#674a3c'
      ctx.fillRect(0,0,W,H)
      for(const s of pair){
        const x=W*(.5+s*.185)
        ctx.beginPath()
        ctx.ellipse(x,H*.5,44,31,0,0,Math.PI*2)
        ctx.lineWidth=7
        ctx.strokeStyle='#e2d5b9'
        ctx.stroke()
      }
      ctx.fillRect(139,42,30,7)
    },-1.76,1.776,.134,2.136,.773)
  }
}

// A sample pair showing a fictional landscape before and after colour
// restoration, inspired by the studio's portfolio. No customer portraits.
export function photoLab(r){
  const {width:w,depth:d}=r,rear=display(r,0,-d*.5)
  const kiwi=r.profile.code==='kiwi61'
  desk(r,kiwi?0xe2a821:0x40585e,ivory,2.473)
  plaque(rear,0,2.276,.091,3.338,.604,kiwi?'Киви Фото':'ЙОФОТО',kiwi?0x8c681c:0x35565e,
    kiwi?'ПЕЧАТЬ • ФОТОМАГНИТЫ':'ПЕЧАТЬ • РЕСТАВРАЦИЯ')
  for(const s of pair){
    const f=display(r,s*(w*.5-.045),.819,-s*turn)
    f.block(0,.35,2.063,.697)
    f.box(0xb9a892,0,.433,.351,2.023,.861,.654)
    f.box(ivory,0,.896,.357,2.076,.071,.694)
    if(s<0){
      f.box(coal,-.47,1.136,.349,.794,.394,.578)
      f.box(0x515459,-.47,1.336,.349,.813,.076,.598)
      f.box(0x13181a,-.47,1.041,.642,.652,.098,.029)
      f.box(ivory,-.47,1.025,.695,.309,.021,.208)
      f.box(0x64523b,-.47,1.038,.716,.258,.006,.132)
      for(let j=0;j<4;j++)f.box(j%2?ivory:0x805642,.524,.972+.068*j,.36,.582,.059,.376)
    }else{
      if(kiwi){
        // The studio advertises photographic magnets, inscriptions on glasses
        // and textile prints. Draw the samples without portraits.
        for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
          f.box(coal,i*.222,.941,.24+j*.251,.171,.021,.205)
          f.box(i%2?0xa9ceb3:0xf5c776,i*.222,.957,.24+j*.251,.157,.014,.187)
          f.rod(j?0x215987:0xd8774a,i*.222,.972,.24+j*.251,.1,.018,.1)
        }
        for(const a of pair){
          f.rod(0x9ca5a7,a*.78,.942,.361,.164,.015,.164)
          f.rod(0xe4e5e3,a*.78,1.042,.361,.031,.231,.031)
          f.ball(0xcfdadc,a*.78,1.205,.361,.196,.221,.196)
        }
      }else for(let i=-1;i<=1;i++){
        const x=i*.611
        f.box(coal,x,1.076,.349,.356,.281,.223)
        f.rod(0x3e4444,x,1.071,.526,.227,.162,.227,0,0,turn)
        f.rod(0x141b29,x,1.071,.615,.169,.028,.169,0,0,turn)
        f.rod(0x62697c,x+.031,1.106,.633,.038,.009,.038,0,0,turn)
      }
    }
    for(const a of pair){
      const x=.627*a
      f.box(coal,x,2.087,.076,1.204,.932,.091)
      f.box(ivory,x,2.087,.128,1.162,.891,.021)
      f.label('print22-'+a,232,167,(ctx,W,H)=>{
        const palette=a===1?['#acc5dd','#f8ca83','#817961','#733724','#e3cda4','#365a6a']:
          ['#c5c2b9','#d9d4c8','#78746c','#635f59','#ded8cc','#646461']
        function rect(i,x,y,w,h){ctx.fillStyle=palette[i];ctx.fillRect(x,y,w,h)}
        rect(0,0,0,W,H)
        ctx.fillStyle=palette[1]
        ctx.beginPath();ctx.arc(W*.67,H*.28,21,0,Math.PI*2);ctx.fill()
        rect(2,0,H*.605,W,H*.395)
        for(let i=0;i<8;i++){
          const x=8+i*26,h=15+11*((i+1)%3)
          rect(3,x,102-h,23,h)
          rect(5,x-1,99-h,25,5)
          for(let j=0;j<3;j++)rect(4,x+3+j*7,107-h,4,8)
        }
        rect(5,0,112,W,H-112)
        for(let i=0;i<16;i++)rect(i%2+1,(i*61)%226,118+(i*19)%47,23,2)
      },x,2.085,.143,1.073,.776)
    }
  }
}
