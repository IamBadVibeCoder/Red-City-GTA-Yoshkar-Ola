import {black,steel,ivory,brass,oak,nut} from './food-display.js'
import {plaque,ticket} from './hardware-desk.js'
import {css,text} from './press.js'

const wall=Math.PI/2,ink=0x232627,white=0xe7e5df
const paints=[0x287a7a,0x26639b,0xcd3830,0x668940,0x496c7f,0xe68825,0xe5ac25]
const enamel=[0x639697,0x214664,0xb8594c,0xedc482,0x989eb1,0x9ca55c]
const titles={tools:'ИНСТРУМЕНТ',garden:'САД И ОГОРОД',fixings:'КРЕПЁЖ',steel:'ПРОФИЛЬ',timber:'ДРЕВЕСИНА',
  angling:'НА РЫБАЛКУ',sewing:'НИТКИ И ТКАНИ',home:'ТОВАРЫ ДЛЯ ДОМА',wares:'ХОЗТОВАРЫ',climate:'КЛИМАТ',
  pickup:'ВЫДАЧА ЗАКАЗОВ',warehouse:'СТРОЙМАТЕРИАЛЫ'}

export function drill(f,x,y,z,c){
  f.box(ink,x-.029,y+.034,z,.194,.067,.139)
  f.box(c,x-.016,y+.069,z,.164,.021,.131)
  f.box(ink,x-.045,y+.163,z,.067,.214,.084,0,-.139)
  f.box(c,x-.054,y+.159,z+.017,.044,.157,.068,0,-.143)
  f.box(ink,x+.008,y+.207,z,.056,.049,.043)
  f.box(c,x-.041,y+.287,z,.235,.127,.123)
  f.box(ink,x-.126,y+.291,z+.064,.035,.092,.008)
  f.box(white,x-.043,y+.297,z+.066,.074,.024,.01)
  f.rod(ink,x+.13,y+.287,z,.106,.133,.107,0,wall)
  f.rod(steel,x+.069,y+.287,z,.115,.033,.116,0,wall)
  f.rod(steel,x+.208,y+.287,z,.029,.047,.03,0,wall)
}
function driver(f,x,y,z,c){
  f.box(c,x,y+.111,z,.209,.204,.077)
  f.box(white,x,y+.192,z+.042,.173,.038,.007)
  for(let i=0;i<3;i++){
    const u=x-.054+i*.051
    f.box(ink,u,y+.105,z+.051,.041,.107,.026)
    f.box(steel,u,y+.031,z+.052,.015,.071,.016)
    f.box(i%2?c:white,u,y+.144,z+.068,.031,.023,.011)
  }
}
function hammer(f,x,y,z){
  f.box(oak,x,y+.187,z,.041,.361,.037,0,.048)
  f.box(steel,x-.011,y+.332,z,.158,.061,.071)
  f.box(ink,x,y+.096,z,.049,.153,.045,0,.047)
  f.box(0xcd9c2c,x,y+.112,z+.027,.039,.037,.006)
}
function box(f,u,y,v,c,label=''){
  f.box(c,u,y+.128,v,.33,.239,.237)
  f.box(ink,u,y+.246,v,.331,.017,.24)
  f.box(white,u,y+.136,v+.12,.193,.141,.009)
  if(label){
    f.label('carton'+label,92,42,(ctx,w,h)=>{
      ctx.fillStyle=css(white);ctx.fillRect(0,0,w,h)
      text(ctx,label,w*.5,h*.51,w*.82,'bold 17px Arial',ink)
    },u,y+.134,v+.126,.176,.108)
  }else{
    f.box(steel,u,y+.146,v+.128,.129,.023,.006)
    f.box(black,u,y+.103,v+.128,.058,.017,.006)
  }
}
export function tape(f,u,y,v,c){
  f.rod(c,u,y+.138,v,.266,.088,.265,0,0,wall)
  f.rod(ink,u,y+.138,v+.044,.18,.011,.182,0,0,wall)
  f.rod(steel,u,y+.138,v+.056,.059,.013,.064,0,0,wall)
}
export function mug(f,x,y,z,index){
  const c=enamel[index%enamel.length]
  f.rod(c,x,y+.071,z,.124,.14,.123)
  f.rod(white,x,y+.141,z,.117,.009,.118)
  f.rod(0x655749,x,y+.146,z,.097,.005,.096)
  for(const s of [-1,1])f.box(c,x+.071,y+.077+.032*s,z,.046,.017,.019)
  f.box(c,x+.095,y+.075,z,.014,.078,.016)
}
export function pot(f,x,y,z,index){
  f.rod(enamel[index%6],x,y+.114,z,.256,.217,.254)
  f.rod(steel,x,y+.214,z,.269,.032,.272)
  f.rod(black,x,y+.251,z,.077,.047,.075)
  for(const s of [-1,1])f.box(ink,x+.15*s,y+.161,z,.071,.032,.083)
}
function reel(f,x,y,z,index){
  const c=paints[index%7]
  f.rod(white,x,y+.021,z,.126,.024,.125)
  f.rod(c,x,y+.101,z,.109,.138,.113)
  f.rod(white,x,y+.183,z,.125,.027,.129)
}
function peg(f,w){
  f.label('hardware-metal',226,242,(c,W,H)=>{
    c.fillStyle='#b9b9ba';c.fillRect(0,0,W,H)
    c.fillStyle='#77797c'
    for(let i=3;i<W;i+=9)for(let j=3;j<H;j+=9)c.fillRect(i,j,2,2)
  },0,1.18,.131,w-.076,2.127)
}

function shelf(f,p,seed,mode,cap=2.394){
  const w=2.04
  f.box(0xc5c7c9,0,cap*.5,.076,w,cap,.099)
  f.box(p.shelf,0,.104,.241,w,.158,.481)
  f.block(0,.248,w+.07,.531)
  const color=p.mode==='pickup'?p.accent:p.mode==='home'?0xe57024:0x37536e
  plaque(f,0,cap-.092,.149,w,.255,p.mode==='pickup'&&seed%3===0?'ВсеИнструменты.ру':titles[mode],color)
  for(const s of [-1,1])f.box(p.shelf,s*.992,cap*.5,.137,.051,cap,.142)
  if(mode==='tools'||mode==='fixings')peg(f,w)
}
function fixture(f,p,seed,mode){
  shelf(f,p,seed,mode)
  const products=mode==='home'||mode==='wares'
  const sewing=mode==='sewing'
  for(let j=0;j<4;j++){
    const y=.224+j*.489
    f.box(p.shelf,0,y,.251,2.015,.057,.436)
    f.box(0xd7d5d4,0,y,.473,2.017,.071,.018)
    const n=sewing?6:products&&j>=2?8:products?5:mode==='tools'&&j===3?4:6
    for(let i=0;i<n;i++){
      const u=1.896*((i+.5)/n-.5)
      const idx=(seed+i+j)%7,c=paints[idx]
      const b=y+.03
      if(sewing){
        reel(f,u,b,.304,idx)
        if(j%2)reel(f,u,b+.202,.31,idx+3)
      }else if(products){
        if(j>=2)mug(f,u,b,.307,idx)
        else if(j===0)box(f,u,b,.301,c)
        else pot(f,u,b,.312,idx)
      }else if(j===0){
        f.box(idx%2?black:c,u,b+.144,.32,.282,.28,.266)
        f.box(ink,u,b+.307,.319,.126,.049,.032)
        f.box(ivory,u,b+.175,.461,.148,.071,.012)
        f.box(black,u,b+.168,.47,.091,.022,.005)
      }else if(mode==='tools'&&j===3)drill(f,u,b,.338,c)
      else if(j===1)driver(f,u,b+.083,.175,c)
      else if(i%3===2||mode==='fixings')hammer(f,u,b,.287)
      else tape(f,u,b,.34,c)
      if(!sewing||!(i%2))ticket(f,u,y,.485,i+j)
    }
  }
}

function woodRack(f,seed,metal){
  const base=metal?steel:nut
  for(const s of [-1,1])f.box(0x3c4749,s*.91,1.283,.174,.059,2.54,.114)
  for(let j=0;j<5;j++){
    const y=.297+j*.43
    for(const s of [-1,1])f.box(base,s*.911,y,.393,.063,.06,.629)
    for(let i=0;i<4;i++){
      const tint=(i+j+seed)%3
      const color=metal?[0x8597a3,0x777e81,0xa0a8a1][tint]:[0xad7944,0xc79962,0x885732][tint]
      f.box(color,0,y+.087+i*.073,.411,1.92-i*.044,.069,.421)
      if(metal)f.box(0x42484b,0,y+.087+i*.073,.627,1.91-i*.044,.024,.016)
    }
  }
  f.block(0,.396,2.011,.718)
  plaque(f,0,2.389,.257,2.056,.271,metal?'ПРОФИЛЬ':'ДОСКИ',0x444648)
}
function garden(f,seed){
  const fishing=seed<0
  f.box(0xc1baad,0,1.287,.081,2.093,2.334,.104)
  for(let j=0;j<2;j++)f.box(black,0,.339+j*1.193,.298,2.139,.073,.131)
  for(let i=-3;i<=3;i++){
    const u=i*.273,c=paints[(i+7+Math.abs(seed))%7]
    const len=1.537+.093*(i+3)
    if(fishing){
      f.rod(ink,u,len*.5+.123,.21,.019,len,.019)
      f.rod(oak,u,.357,.21,.038,.462,.037)
      f.rod(c,u+.037,.58,.228,.088,.094,.084,0,0,wall)
      for(let j=0;j<4;j++)f.rod(steel,u-.016,.71+j*.27,.21,.017,.069,.019,0,wall)
    }else{
      f.rod(oak,u,.995,.204,.034,1.28,.034)
      const rake=(i+seed)%3===1
      if(rake){
        f.box(c,u,.296,.203,.241,.051,.041)
        for(let l=-3;l<=3;l++)f.rod(steel,u+.036*l,.226,.203,.014,.133,.014)
      }else{
        f.box(c,u,.379,.218,.221,.378,.037,0,0,-.138)
        f.box(0x343b3c,u,.199,.241,.217,.039,.039,0,0,-.142)
      }
      f.box(ink,u,1.718,.208,.113,.044,.039)
      for(const s of [-1,1])f.box(ink,u+.031*s,1.676,.207,.019,.123,.032,0,-.431*s)
    }
    ticket(f,u,1.56,.367,i+5)
  }
  f.block(0,.209,2.152,.469)
  plaque(f,0,2.274,.179,2.113,.254,fishing?'УДИЛИЩА':'ИНВЕНТАРЬ',0x345847)
}
function heating(f,seed){
  const pale=seed%2
  f.box(0x7d7771,0,1.311,.092,2.102,2.437,.133)
  f.box(white,0,2.011,.332,1.572,.486,.467)
  f.box(0x636261,0,1.853,.577,1.381,.116,.016)
  for(let i=0;i<3;i++)f.box(white,0,1.818+.036*i,.593,1.342,.017,.041,0,0,-.211)
  f.lamp(0xbdeab4,.577,2.018,.572,.103,.071,.011)
  if(pale){
    f.box(ink,0,.761,.443,1.014,1.261,.631)
    f.box(0x442619,0,.63,.774,.778,.562,.026)
    for(let i=0;i<4;i++)f.rod(oak,(i-1.5)*.177,.44,.792,.161,.136,.162,0,0,wall)
    f.rod(ink,0,1.49,.417,.218,.317,.218)
    f.box(steel,0,1.17,.77,.892,.043,.041)
    f.box(steel,.471,.689,.805,.033,.319,.048)
  }else{
    for(let i=-5;i<=5;i++){
      const u=i*.142
      f.box(white,u,.816,.26,.127,.968,.194)
      f.rod(steel,u,.393,.262,.074,.151,.078,0,wall)
    }
  }
  f.block(0,.389,2.113,.863)
}
export function productWall(f,p,seed,mode=p.mode){
  switch(mode){
    case 'timber':return woodRack(f,seed,false)
    case 'steel':return woodRack(f,seed,true)
    case 'garden':return garden(f,seed)
    case 'angling':return garden(f,-seed-1)
    case 'climate':return heating(f,seed)
    default:return fixture(f,p,seed,mode)
  }
}

export function warehouseRack(f,p,seed,home=false,simple=false){
  const accent=home?0xe77939:0xd08b2c,iron=home?white:p.shelf
  const w=2.69,high=home?2.16:simple?2.92:3.819
  for(const s of [-1,1]){
    f.box(iron,s*1.317,high*.5,.088,.07,high,.081)
    f.box(iron,s*1.317,high*.5,.666,.07,high,.073)
    f.box(iron,s*1.317,.07,.387,.151,.104,.797)
  }
  f.block(0,.378,2.768,.781)
  const n=home?3:simple?4:5
  for(let j=0;j<n;j++){
    const y=.189+j*(high-.446)/n
    f.box(iron,0,y,.378,w,.078,.732)
    f.box(accent,0,y,.739,w,.086,.036)
    if(home){
      for(let i=0;i<7;i++){
        const u=(i-3)*.353,idx=(i+j+seed)%6
        if(j===1)mug(f,u,y+.046,.579,idx)
        else if(j===0||!(i%2))box(f,u,y+.054,.586,enamel[idx])
        else pot(f,u,y+.049,.553,idx)
        if(i%2===0)ticket(f,u,y,.764,idx)
      }
    }else{
      const amount=3+(seed+j)%3
      for(let i=0;i<amount;i++){
        const u=2.487*((i+.5)/amount-.5),color=(seed+i+j)%4
        const hue=[0xb89868,0x986944,0xd1ae79,0xede1be][color]
        f.box(hue,u,y+.281,.453,2.472/amount-.026,.452,.557)
        f.box(0x734832,u,y+.29,.738,.064,.458,.016)
        f.box(white,u+.126,y+.256,.741,.146,.113,.014)
        ticket(f,u,y,.764,color)
      }
    }
  }
  const names=home?['КУХНЯ','УХОД','ПОСУДА','ДЛЯ ДОМА']:['КРЕПЁЖ','МАТЕРИАЛЫ','ИНСТРУМЕНТ','ОТДЕЛКА']
  plaque(f,0,high-.077,.661,w,.254,names[seed%4],p.accent)
}
