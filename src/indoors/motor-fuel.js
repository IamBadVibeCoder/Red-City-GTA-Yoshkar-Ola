import {sign} from './finish.js'
import {display,desk} from './retail-fixtures.js'
import {espresso,pendant,plant} from './food-display.js'
import {stock} from './food-store.js'
import {autumn} from './graphics.js'
import {css,text} from './press.js'
import {ink,graphite,aluminium,white} from './motor-fit.js'
import {roadPress} from './motor-post.js'

const pi=Math.PI,sides=[-1,1]
const oat=0xe0b989,wood=0xb57a42,carbon=0x202426,lime=0x9cb932,clay=0xac3c25
const basic={family:'fuel',mode:'pump',menu:'fuel',evidence:'analogue',
  tiles:0xcbc8bf,color:0xe9e9e5,ceiling:0xe1e4e6,rib:0xb6b8bf,grid:.58,
  accent:0x305783,shelf:0x5c666d,top:0xccc6bc}
const modern={linear:true,rib:0x4c4946,grid:.913,ceiling:0x2d2c2e,top:0xb18763,shelf:ink,tiles:0xd9d3c7}
const ideas={
  green:{...modern,w:15,d:11.2,accent:0x396123,top:oat,detail:lime,grid:.256,menu:'road',evidence:'chain'},
  tat:{accent:0x207452,detail:0xb02c31,w:12.32,d:8.75,menu:'road',evidence:'chain'},
  tbo:{...modern,accent:0x194483,top:0xb17b43,detail:0x9e3029,w:13.9,d:8.19,menu:'driver',evidence:'chain'},
  irbis:{...modern,accent:0x36671f,detail:0x519621,grid:.43,w:15.47,d:10.35,menu:'driver',evidence:'chain'},
  luk:{...modern,accent:0xa71f21,detail:0xea5d1c,color:0xe3cdba,w:14.71,d:9.55,menu:'road',evidence:'chain'},
  char:{accent:0xa62724,detail:0x21528b,w:13.13,d:9.64,shelf:graphite,top:0xb89569,grid:.558,menu:'road',evidence:'chain'},
  bekar:{accent:0x214682,detail:0xd86020,w:13.11,d:8.36,shelf:graphite,top:0xcf9862,menu:'road',evidence:'chain'},
  gas:{accent:0x17625e,detail:0x6daaa6,shelf:0x889c9e,w:9.19,d:7.17},
  medgas:{accent:0x165167,detail:0xb82926,shelf:0x496777,top:oat,w:13.217,d:8.249,evidence:'part',menu:'road',blind:true},
  roadside:{accent:0x93511e,detail:0xd29b48,shelf:0x556661,top:oat,w:13.16,d:8.923},
  regional:{accent:0x832f2e,detail:0xb78f51,shelf:0x47535d,w:12.5,d:7.98},
  local:{accent:0x204675,detail:0x545e73,w:10.87,d:8.111}
}

// Select chain finishes rather than asserting a specific floor plan. Respect
// short operator cabins and the split Expert / car wash building on the tract.
export function fuelPlan(d,t){
  const n=t.name||''
  const b=d.b||{},w=Number(b.right-b.left),l=Number(b.bottom-b.top)
  const tiny=w*l<111
  const code=/татнефт/iu.test(n)?(tiny||d.id%3===0?'tat':'green'):
    /эксперт|expert/iu.test(n)?'char':
    /бекар/iu.test(n)?'bekar':
    /лукойл/iu.test(n)?'luk':
    /ирбис/iu.test(n)?'irbis':
    /teboil/iu.test(n)?'tbo':
    /медгаз/iu.test(n)?d.id===1897?'medgas':'gas':
    /волга|volga|стив?фкор|реал/iu.test(n)?'roadside':
    /мари/iu.test(n)?'regional':'local'
  const p={...basic,...ideas[code],code,h:Math.max(3.2,Math.min(3.574,(b.h||3.8)-.248))}
  if(tiny)p.d*=.93
  if(code==='char'&&d.id===1528){p.w=10.4;p.d=7.83}
  if(d.id===1852){p.w=11.94;p.d=8.251}
  if(d.id===873&&code==='luk')Object.assign(p,{
    station12009:true,evidence:'part',tiles:0xd9cbb4,ceiling:0xeee9dd,rib:0xe9e2d5,
    color:0xd9c3aa,top:0x9a6849,shelf:0x6a4839,grid:2.425,accent:0xd7631f
  })
  return p
}

// № 12009. The photographs show a black egg-crate ceiling inset
// between pale strips with paired lights. Keep the existing room and
// furniture bounds, including the postmark and coffee aisle.
function nolkaGantry(r){
  const {width:w,depth:d,height:h,kit:k,zCounter:z}=r
  const width=3.884,nx=24,nz=58
  const frame=0x5b5757,glass=0xfffaeb
  k.box(0x262327,0,h-.065,0,width+.087,.059,d)
  for(let i=0;i<=nx;i++)k.box(frame,(i/nx-.5)*width,h-.124,0,.022,.097,d)
  for(let j=0;j<=nz;j++)k.box(frame,0,h-.132,(j/nz-.5)*d,width,.079,.019)
  for(const s of sides){
    k.box(aluminium,s*width*.5,h-.091,0,.142,.19,d)
    for(let i=-2;i<=2;i++){
      const v=i*1.714
      k.box(graphite,s*.829,h-.163,v,.374,.051,.391)
      k.rod(glass,s*.829,h-.203,v,.213,.023,.213,0,0,0,false)
      for(const x of [3.123,5.418]){
        k.box(0x716964,s*x,h-.057,v,.298,.074,.533)
        for(const t of sides)k.rod(glass,s*x,h-.105,v+.122*t,.177,.024,.177,0,0,0,false)
      }
    }
  }
  k.box(white,0,h-.211,.862,1.012,.094,.997)
  k.box(0x8c8780,0,h-.258,.862,.911,.018,.894)
  k.box(0xd2d0c8,0,h-.271,.862,.742,.018,.706)
  // Two low dark mats meet the counter. They are flush with the tile.
  for(const x of [-1.233,1.233]){
    k.box(0x493932,x,.007,z+1.221,2.447,.014,1.341)
    k.box(0x614d43,x,.014,z+1.221,2.391,.006,1.274)
  }
  const f=display(r,-w*.5,0,pi/2)
  f.box(0x402c28,0,h*.5,.029,5.339,h-.138,.052)
  for(let j=0;j<3;j++){
    const u=(j-1)*1.322,v=h-.499-(j%2)*.288
    for(const k of sides){
      f.box(0xe38644,u+k*.866,v,.073,.035,.711,.024)
      f.box(0xe38644,u,v+k*.356,.073,1.759,.036,.024)
    }
  }
}

function gantry(r){
  const {width:w,depth:d,height:h,profile:p,kit:k}=r
  if(!p.linear)return
  if(p.station12009)return nolkaGantry(r)
  const X=w/2,Z=d/2
  if(p.code==='green'){
    const columns=Math.max(2,Math.floor(w/2.97))
    const rows=Math.max(2,Math.floor(d/2.64))
    const l=w/columns,q=d/rows
    for(let i=1;i<columns;i++)k.box(wood,-X+i*l,h-.128,0,.141,.227,d)
    for(let i=1;i<rows;i++)k.box(wood,0,h-.126,-Z+i*q,w,.222,.142)
    for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
      const x=-X+(i+.5)*l,z=-Z+(j+.5)*q
      if(j===rows-1){
        const diameter=Math.min(.718,l/4.2,q/3.1)
        for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
          const lit=a===0&&b===0
          k.rod(lit?0xfff9e3:lime,x+a*l*.281,h-.242,z+b*q*.292,diameter,.081,diameter,0,0,0,!lit)
        }
      }else for(const s of sides){
        k.rod(carbon,x+s*.653,h-.124,z,.32,.196,.32)
        k.rod(0xfff5e1,x+s*.653,h-.229,z,.237,.019,.237,0,0,0,false)
      }
    }
    return
  }
  const whole=p.code==='tbo'
  const row=p.code==='irbis'
  for(let i=-Math.floor((X-.09)/.151);i<=Math.floor((X-.09)/.151);i++){
    const x=i*.151
    if(!whole&&(row?Math.abs(x)<X*.45:Math.abs(x)>X*.616))continue
    k.box(i%3?0x9a6d44:0xad804d,x,h-.107,0,.089,.147,d)
  }
  const rows=Math.max(2,Math.round(d/3.132))
  for(let i=0;i<rows;i++)for(const side of sides){
    const x=side*X*(p.code==='luk'?.628:.517)
    const z=-Z+(i+.475)*d/rows
    const l=d/rows*.836
    k.box(ink,x,h-.174,z,.176,.141,l+.088)
    k.lamp(0xfffaeb,x,h-.252,z,.082,.026,l)
    if(i>0&&p.code==='luk'){
      k.box(ink,x*.5,h-.174,z-l*.5,.014+Math.abs(x),.173,.176)
      k.lamp(0xfffbf4,x*.5,h-.27,z-l*.5,.061+Math.abs(x),.026,.082)
    }
  }
}

function cups(f,u,y,z,p){
  const yellow=p.code==='char'||p.code==='bekar'
  for(let i=0;i<3;i++){
    const x=u+(i-1)*.124
    const c=yellow?0xe4b522:i===1?white:p.accent
    for(let j=0;j<5-i;j++){
      f.rod(c,x,y+.066+.026*j,z,.102,.127,.102)
      f.rod(white,x,y+.127+.026*j,z,.109,.009,.109)
    }
    f.box(yellow?ink:i===1?ink:white,x,y+.059,z+.048,.083,.032,.011,0,.397)
  }
}

// A laminated menu printed with the same prices as the selection overlay.
function panel(f,p,u,y,v,w,coffee=false){
  const h=w*.344
  f.box(ink,u,y,v,w+.063,h+.069,.069)
  f.label('pump-board'+coffee,378,130,(g,W,H)=>{
    g.fillStyle=css(0x28272a);g.fillRect(0,0,W,H)
    function circle(x,y,a,b,c){
      g.fillStyle=css(c)
      g.beginPath();g.ellipse(x,y,a,b,0,0,2*pi);g.fill()
    }
    if(coffee){
      circle(78,61,55,49,0x735138)
      circle(82,56,48,42,white)
      circle(82,56,41,36,0x8e532b)
      for(let j=0;j<5;j++)for(const s of sides)circle(82+s*(14-j),31+j*11,14-j,4,0xffddb5)
      g.fillStyle=css(white);g.fillRect(74,49,5,31)
    }else if(p.menu==='road'){
      circle(77,81,61,29,wood)
      circle(80,63,59,25,oat)
      circle(77,58,67,13,clay)
      for(let i=-4;i<=4;i++)circle(77+i*12,56+i%2*4,7,5,0xfacd47)
      circle(77,77,59,17,0xe1a65a)
    }else{
      circle(78,75,61,29,wood)
      circle(78,68,64,23,0x69923a)
      circle(75,58,66,21,0xc45e2a)
      circle(76,45,63,29,oat)
      for(let i=-1;i<=1;i++)circle(70+i*26,36,6,9,0xffda99)
    }
    const label=coffee?'КАПУЧИНО':p.menu==='road'?'ХОТ-ДОГ':p.menu==='driver'?'С ИНДЕЙКОЙ':'СЭНДВИЧ'
    const price=coffee?'115':p.menu==='road'?'185':p.menu==='driver'?'215':'170'
    text(g,label,250,42,209,'bold 34px Arial',white)
    text(g,price+' ₽',249,90,189,'bold 41px Arial',0xf3b754)
  },u,y,v+.041,w,h,false)
}

function grill(k,x,y,z){
  k.box(ink,x,y+.047,z,.623,.094,.432)
  for(let i=-3;i<=3;i++)
    k.rod(aluminium,x+i*.076,y+.135,z,.073,.406,.073,0,0,pi/2)
  for(let j=-1;j<=1;j++){
    const u=x+j*.153
    k.rod(clay,u,y+.192,z,.065,.258,.066,0,0,pi/2)
    for(const s of sides)k.ball(clay,u,y+.192,z+s*.129,.066,.066,.066)
  }
  for(const s of sides){
    k.box(0x899da2,x+s*.299,y+.19,z,.037,.339,.389)
    k.box(0xd34b24,x+s*.237,y+.055,z+.224,.042,.029,.019)
  }
  k.box(0x97b1b8,x,y+.371,z,.628,.026,.419)
  k.lamp(0xffe0b0,x,y+.352,z-.146,.568,.015,.022)
}

function fuelDesk(r){
  const {width:w,depth:d,height:h,kit:k,zCounter:z,profile:p,accent:c}=r
  const width=Math.min(5.683,w*.584)
  const back=-d/2,wide=w>=7.233
  const board=Math.min(w-.562,7.435)
  const f=display(r,0,back)
  const top=Math.min(h-.481,2.658)
  const backWall=p.station12009?p.color:p.code==='luk'?0x71352c:graphite
  k.box(backWall,0,h*.5,back+.063,board,h,.109)
  if(p.station12009){
    // Closed metal drawers behind the cashier, plus a small wall display.
    k.box(graphite,-.72,1.304,back+.216,1.141,1.782,.144)
    for(let i=0;i<6;i++)k.box(0x9ca1a1,-.72,.561+.289*i,back+.294,1.094,.25,.03)
    k.box(0x332f2d,.933,1.763,back+.197,1.078,.665,.083)
    for(let j=0;j<4;j++)k.box(0x8f9b9b,.89-.025*j,1.891-.094*j,back+.247,.888-.051*j,.034,.012)
    for(const s of sides){
      const x=s*2.914
      k.box(0x664737,x,1.106,back+.153,1.068,2.214,.062)
      for(let i=-1;i<=1;i++)k.box(0x825c43,x+.31*i,1.085,back+.198,.298,2.104,.045)
      k.box(aluminium,x,1.663,back+.224,.478,.172,.013)
      k.box(graphite,x+.344,1.038,back+.248,.146,.039,.087)
    }
  }else if(p.code==='luk'||p.code==='char'||p.code==='bekar'){
    for(let i=0;i<10;i++){
      k.box(0x9ca5a7,0,.199*i+.156,back+.128,board,.015,.013)
      const n=Math.floor(board/.414)
      for(let j=-Math.floor(n/2)+1;j<=Math.floor(n/2)-1;j++)
        k.box(0xa6a7a5,.413*j+i%2*.206,.199*i+.256,back+.129,.014,.194,.013)
    }
  }else if(p.linear){
    for(let i=-Math.floor(board/.229);i<=Math.floor(board/.229);i++)
      k.box(i%2?0x906749:0x826042,.112*i,1.016,back+.146,.094,2.023,.053)
  }
  desk(r,p.top,p.station12009?0xede6d7:ink,width)
  for(let i=-Math.floor((width-.21)/.312);i<=Math.floor((width-.21)/.312);i++)
    k.box(p.shelf,i*.156,.415,z+.378,.011,.546,.021)
  k.box(c,0,.424,z+.403,Math.min(2.18,width*.63),.476,.046)
  k.lamp(0xffddaa,0,.728,z+.537,width-.047,.031,.026)
  sign(r,0,.422,z+.432,Math.min(2.08,width*.588),.42,0,c,'Касса')
  k.box(c,0,top,back+.241,board,.88,.193)
  const name=wide?2.54:board-.071
  sign(r,0,top,back+.342,name,.793,0,c,r.scene.name,'Дорожный набор  •  210 ₽')
  for(const s of sides){
    if(wide)panel(f,p,s*(board/4+.646),top,.363,(board-2.91)*.48,s===1)
    if(width>4){
      const x=s*1.795
      k.box(graphite,x,.508,back+.391,.962,1.011,.527)
      k.box(p.top,x,1.037,back+.397,1.018,.046,.563)
      if(s===-1)espresso(k,x,1.059,back+.364,c)
      else{
        k.box(aluminium,x,1.395,back+.359,.844,.672,.483)
        k.box(ink,x,1.314,back+.616,.731,.387,.058)
        for(let i=0;i<3;i++)k.lamp(0xffb360,x-.261+.081*i,1.622,back+.611,.042,.03,.021)
        k.box(ink,x,1.527,back+.648,.695,.026,.052)
      }
    }
  }
  grill(k,.843,1.014,z-.039)
  cups(k,-.986,1.011,z-.074,p)
  if(width<4.19)return
  const u=width*.5-.459
  for(const s of sides){
    k.box(graphite,s*u,1.038,z,.813,.065,.568)
    for(let i=0;i<=2;i++){
      k.box(aluminium,s*u,1.082+.219*i,z,.817,.021,.474)
      k.box(0x91aaac,s*u,1.086+.219*i,z+.24,.826,.027,.023)
      if(i===2)break
      for(let j=-2;j<=2;j++){
        const X=s*u+j*.149
        if(s===1){
          k.ball(0xb87531,X,1.157+.219*i,z,.129,.114,.293)
          for(let a=-1;a<=1;a++)k.box(0xffd090,X,1.199+.219*i,z+.054*a,.086,.013,.028,.37)
        }else{
          k.box(oat,X,1.12+.219*i,z,.126,.043,.245)
          k.box(0x698436,X,1.151+.219*i,z,.142,.023,.245)
          k.box(0xe4b76c,X,1.194+.219*i,z,.13,.057,.245)
        }
      }
    }
    for(const a of sides)k.box(0x99a9b5,s*u+a*.396,1.286,z,.024,.432,.482)
    k.lamp(0xffedb5,s*u,1.499,z-.197,.794,.017,.024)
  }
}

// Separate payment screen at the cups, independent of the regular till.
// The same standard meal API validates the station, position and receipt.
function coffeeBar(r,z){
  const {width:w,profile:p,height:h}=r
  const f=display(r,w*.5,z,-pi/2)
  const l=w<8?1.727:2.156
  const stands=w>10.232
  f.block(0,.387,l,.757)
  f.box(p.code==='luk'?carbon:p.shelf,0,1.389,.072,l,2.733,.119)
  if(p.linear){
    for(let i=0;i<Math.floor(l/.105);i++)
      f.box(i%3?p.top:wood,-l*.5+.068+i*.104,1.616,.138,.078,2.081,.04)
  }
  f.box(p.top,0,.457,.411,l,.902,.67)
  f.box(ink,0,.934,.428,l+.05,.073,.703)
  f.box(carbon,0,.353,.753,l-.116,.49,.032)
  sign(r,...f.point(0,.354,.776),l-.254,.351,f.yaw,carbon,'Кофе с собой')
  for(const s of sides){
    const x=s*(stands?.342:.374)
    if(s===1&&!stands){cups(f,x,1.006,.487,p);continue}
    f.box(ink,x,1.378,.4,.488,.789,.42)
    f.box(graphite,x,1.577,.632,.453,.319,.053)
    f.lamp(0xa6cbd3,x,1.603,.664,.391,.16,.026)
    for(let j=0;j<4;j++)f.rod(j===1?lime:oat,x-.125+j*.082,1.464,.676,.032,.034,.032,0,0,pi/2)
    f.box(ink,x,1.381,.642,.131,.114,.129)
    f.box(0xadbdc3,x,1.054,.552,.469,.076,.307)
    f.rod(p.detail,x,1.187,.618,.119,.191,.119)
    f.rod(white,x,1.277,.618,.121,.014,.121)
    for(let j=0;j<2;j++){
      f.box(0x5e4937,x-.091+.182*j,1.854,.454,.156,.186,.199)
      f.box(ink,x-.091+.182*j,1.953,.454,.173,.031,.216)
    }
  }
  if(stands)for(const s of sides)cups(f,s*.816,.973,.443,p)
  const x=stands?0:.316
  f.box(ink,x,1.271,.756,.037,.521,.048)
  f.box(ink,x,1.542,.776,.245,.391,.029,0,0,-.153)
  f.lamp(0x8bc4e1,x,1.542,.795,.216,.361,.012)
  for(let i=0;i<4;i++)f.box(i===3?p.accent:white,x,1.429+i*.063,.825,.171,.037,.01)
  panel(f,p,0,2.337,.221,1.47,true)
  const [X,,Z]=f.point(0,0,1.38)
  const screen={x:X,z:Z,ground:0,station:'screen',menu:'stand',seller:r.tenant,
    prompt:'Кофе и выпечка',read(g){g.ui.counter(screen);return ''}}
  ;(r.objects??=[]).push(screen)
  if(p.code==='tbo'||p.code==='luk'){
    f.box(0x543a2d,0,h-.337,.384,l-.11,.243,.39)
    for(let j=-9;j<=9;j++){
      const u=j*(l-.29)/19
      const len=.239+.084*Math.sin(j*3.71)
      for(let i=0;i<5;i++){
        const color=[0x476234,0x758542,0x2d553f][(j+16+i)%3]
        f.ball(color,u+.043*Math.cos(i*3.71),h-.314-len*i*.259,.577,
          .068,.121,.057,0,.416*(i%2?1:-1))
      }
    }
  }
}

function autoRack(r,x,z,length){
  const p=r.profile,k=r.kit,f=display(r,x,z,-pi/2)
  const h=2.018
  f.block(0,.274,length,.567)
  f.box(carbon,0,.996,.087,length,h,.128)
  const n=Math.min(9,Math.floor(length/.268))
  for(let i=0;i<=3;i++){
    const y=.223+i*.527
    f.box(p.shelf===ink?0x744c32:aluminium,0,y,.294,length,.062,.438)
    f.box(0xe4c583,0,y,.512,length,.039,.014)
    if(i===3)continue
    for(let j=0;j<n;j++){
      const u=(j-(n-1)*.5)*length/n
      const col=[0x2d5a89,0x476c43,0x8e3023,0xe5af29,graphite][(i+Math.floor(j/3))%5]
      const v=.353
      if(i===2&&j%3===0){
        f.box(0x36383a,u,y+.204,v,.224,.343,.142)
        f.box(oat,u,y+.19,v+.077,.142,.118,.016)
        f.box(white,u,y+.103,v+.077,.135,.015,.017)
        continue
      }
      f.box(col,u,y+.182,v,.21,.291,.128)
      f.box(col,u-.052,y+.349,v,.117,.103,.124)
      f.box(col,u+.072,y+.363,v,.075,.045,.093)
      f.box(col,u+.097,y+.327,v,.031,.09,.092)
      f.box(ink,u-.058,y+.413,v,.084,.051,.097)
      f.box(white,u,y+.169,v+.066,.173,.175,.006)
      f.box(col,u,y+.192,v+.071,.149,.061,.006,0,.19)
      f.box(graphite,u,y+.118,v+.073,.115,.016,.005)
    }
  }
  sign(r,...f.point(0,1.923,.165),length-.118,.213,f.yaw,carbon,'Для автомобиля')
  if(length>2.42){
    for(let i=0;i<5;i++)k.box(i%2?p.detail:graphite,x-.16,2.29,z-.432+i*.217,.034,.437,.131)
  }
}

function fridge(r,z,len){
  const {kit:k,profile:p}=r
  const x=.439-r.width*.5
  stock(r,x,z,len,-1,1,true,5)
  r.block(x,z,.987,len+.043)
  const face=display(r,x,z,pi/2)
  const fascia=p.station12009?0x225181:p.shelf
  face.box(fascia,0,2.178,.029,len,.292,.696)
  face.lamp(p.detail,0,2.292,.368,len-.039,.041,.045)
  sign(r,...face.point(0,2.148,.388),Math.min(1.678,len-.148),.218,face.yaw,fascia,'Холодные напитки')
  // An actual front row stands clear of the second, printed row. The wider
  // beading and handles overlap no interior walkway.
  const n=Math.floor(len/.152)
  for(let j=0;j<n;j++){
    const u=(j-(n-1)*.5)*(len-.083)/n
    const c=[0x365a41,0x7d4924,0x6a2c25,0x36797b,0x7394a1][Math.floor(j/4)%5]
    const y=.18+.356*3+.029
    face.rod(c,u,y+.111,.427,.106,.218,.105)
    face.flare(c,u,y+.243,.427,.105,.055,.107)
    face.rod(0xc9d1c5,u,y+.282,.427,.052,.04,.055)
    face.box(j%3?p.detail:0x934135,u,y+.111,.48,.079,.087,.013)
    face.box(0xf2e5d2,u,y+.138,.489,.076,.019,.01)
  }
  for(const side of sides)k.box(p.shelf,x+.493,.987,z+side*len*.49,.042,1.972,.038)
}

function snacks(r,x,z,len,side){
  const {kit:k,profile:p}=r
  const rows=3,width=.795
  r.block(x,z,width+.121,len+.102)
  for(const s of sides)stock(r,x+s*.204,z,len,-s,p.station12009?4:side<0?s<0?4:2:s<0?1:4,false,rows)
  k.box(p.top,x,1.352,z,width+.09,.08,len+.054)
  k.box(carbon,x,.11,z,width+.142,.19,len+.039)
  for(const a of sides){
    k.box(p.shelf,x,.687,z+a*len*.5,width+.102,1.345,.061)
    k.box(p.detail,x,1.341,z+a*len*.5,width+.104,.078,.073)
    const f=display(r,x,z+a*(len*.5+.042),a===1?0:pi)
    for(let i=0;i<3;i++){
      f.box(i%2?p.top:p.accent,0,.353+i*.321,.054,.652,.26,.081)
      for(let j=-2;j<=2;j++){
        f.box(i%2?wood:0xbe4a2d,j*.124,.353+i*.321,.103,.112,.206,.047,0,j*.023)
        f.box(white,j*.124,.341+i*.321,.129,.071,.073,.009)
        f.box(clay,j*.124,.352+i*.321,.136,.049,.021,.008)
      }
    }
  }
  const u=z+len*.5-.34
  k.box(p.accent,x,1.611,u,.812,.39,.057)
  sign(r,x,1.611,u+.035,.778,.377,0,p.accent,side<0?'Сладкое':'В дорогу',side<0?'К чаю':'Орехи')
  for(let j=-2;j<=2;j++){
    const X=x+j*.139
    const c=side===1?p.detail:0x926448
    k.box(c,X,1.574,z-.279,.127,.348,.227,0,-.048)
    k.box(white,X,1.602,z-.161,.112,.146,.017)
    k.box(p.accent,X,1.631,z-.148,.083,.05,.014)
  }
}

function stopover(r,x,z,busy,round){
  const {kit:k,profile:p}=r
  const seat=p.code==='irbis'?graphite:p.detail
  r.block(x,z,.977,1.984)
  k.rod(ink,x,.055,z,.553,.081,.553)
  k.rod(ink,x,.418,z,.083,.721,.083)
  if(round)k.rod(p.top,x,.773,z,.846,.068,.846)
  else k.box(p.top,x,.773,z,.927,.068,.867)
  pendant(k,x,r.height,z,p.code==='green'?lime:p.code==='tbo'?white:carbon,2.216)
  for(const s of sides){
    const v=z+s*.682
    for(const a of sides)for(const i of sides)
      k.box(carbon,x+i*.163,.241,v+a*.165,.023,.47,.023,0,-i*.164,a*.162)
    k.box(seat,x,.451,v,.453,.068,.448)
    k.box(seat,x,.729,v+.214*s,.326,.398,.047,0,0,.144*s)
    for(const i of sides)k.box(seat,x+.183*i,.728,v+.202*s,.063,.389,.036,s*i*.52,0,.131*s)
    if(busy){
      const guest={x,z:v,yaw:s===1?0:pi,speed:0,variant:s===1?18:11,
        phase:x+s*2.7,seated:.486,table:{snack:true,side:s,height:.809,distance:.682}}
      ;(r.waiting??=[]).push(guest)
    }else{
      k.rod(white,x+s*.148,.878,z+s*.181,.099,.149,.099)
      k.rod(carbon,x+s*.148,.958,z+s*.181,.104,.028,.104)
    }
  }
  k.box(0x6b5138,x+.292,.846,z,.116,.077,.075)
  k.box(white,x+.292,.923,z,.092,.111,.022)
  if(!round)plant(k,x-.325,.81,z,.389)
}

export function fuelRoom(r){
  const {depth:d,width:w,height:h,profile:p,kit:k}=r
  const x=w*.5,end=d*.5
  gantry(r)
  fuelDesk(r)
  backDisplay(r)
  if(p.code==='medgas')cafeGlass(r)
  // The press fits even the two 5.2m operator cabins. On their short
  // counter aisle the interaction has to be nearer the front windows.
  const pier=Math.max(w<6.086?1.397:.311,4.35-end)
  const span=pier+end-1.583
  fridge(r,-end+.366+span*.5,span)
  autoRack(r,x,-end+.419+span*.5,span)
  roadPress(r,pier)
  coffeeBar(r,pier)
  if(w>9.2&&d>8.106){
    for(const s of sides){
      const cols=w>11.26
      const waterStand=p.code==='green'||p.code==='tat'||p.code==='medgas'
      if(cols&&waterStand&&s===-1)water(r,-2.131,-.127)
      else if(cols&&!(p.code==='tbo'&&s===1))snacks(r,s*2.086,-.27,Math.min(2.146,d*.2),s)
      const reach=cols?2.16:1.824
      const X=s*(x-reach)
      stopover(r,X,end-1.572,s===1,p.code==='tbo'||p.code==='irbis')
      if(cols&&d>9.37){
        const u=s*(x-.649),v=end-.904
        plant(k,u,0,v,1.373)
        r.block(u,v,.456,.497)
      }
    }
  }else if(w>8.39){
    for(const s of sides){
      const u=s*(x-1.457),v=end-.531
      k.box(p.top,u,.981,v,1.568,.066,.483)
      k.box(ink,u,.468,v,.273,.938,.356)
      k.rod(white,u-.43,1.085,v,.093,.132,.093)
      k.rod(carbon,u-.43,1.146,v,.097,.022,.097)
      r.block(u,v,1.546,.482)
    }
  }
  if(p.code==='tbo'||p.code==='irbis'){
    for(const side of sides){
      const u=side*(x-.117)
      if(end>3.97)for(let i=0;i<9;i++)
        k.box(i%3?wood:oat,u,h*.5,end-.386-i*.147,.134,h,.058)
    }
  }
}

// In the architect's Medvedevo rendering, both panes meet the sides of
// the hall, with a narrow transom and the mullion near waist height.
function cafeGlass(r){
  const {kit:k,width:w,height:h,depth:d}=r
  const side=w*.5,end=d*.5
  const n=4,l=(side-1.189)/n
  for(const s of sides){
    for(let i=0;i<n;i++){
      const u=s*(1.189+(i+.5)*l)
      k.box(graphite,u,1.49,end-.062,l,2.781,.104)
      autumn(r,u,1.49,end-.128,l-.058,2.724,s)
      for(const y of [.743,2.272])k.box(ink,u,y,end-.152,l,.067,.067)
    }
    const x=s*(side-.074)
    k.box(graphite,x,1.49,end-1.364,.135,2.782,2.319)
    autumn(r,x-s*.081,1.49,end-1.365,2.216,2.726,s,-s*pi/2)
    for(const y of [.743,2.272])k.box(ink,x-s*.116,y,end-1.368,.062,.067,2.252)
    k.box(ink,x-s*.11,1.485,end-1.363,.062,2.741,.054)
    k.box(wood,x,1.615,end-2.829,.048,3.129,.574)
    k.box(ink,x-s*.03,h-.372,end-1.439,.128,.081,2.68)
  }
}

function water(r,x,z){
  const {kit:k,profile:p}=r
  r.block(x,z,1.023,1.44)
  k.box(p.shelf,x,.134,z,.912,.248,1.353)
  for(let i=-1;i<=1;i++)for(const s of sides){
    const u=x+s*.207,v=z+.42*i
    k.rod(0x73aabb,u,.593,v,.389,.672,.389)
    k.rod(0xdfeced,u,.597,v,.398,.227,.398)
    k.flare(0x7198b1,u,.976,v,.386,.118,.386)
    for(const y of [.321,.437,.75,.854])k.rod(0x6697ac,u,y,v,.403,.043,.403)
    k.rod(0x496783,u,1.058,v,.156,.06,.153)
  }
  k.box(p.top,x,1.112,z,.936,.072,1.331)
  for(let j=0;j<3;j++){
    const u=x+(j-1)*.208
    k.box(0x8ec6d2,u,1.337,z-.296,.185,.38,.674)
    k.box(white,u,1.337,z+.041,.132,.11,.015)
  }
  for(const s of sides)k.box(p.shelf,x+s*.387,1.397,z+.516,.024,.467,.026)
  k.box(p.accent,x,1.62,z+.543,.856,.413,.041)
  sign(r,x,1.62,z+.572,.827,.392,0,p.accent,'Вода','Для кулера')
}

function backDisplay(r){
  const {width:w,depth:d,height:h,kit:k,profile:p}=r
  if(w<10.956)return
  const aisle=w/2-4.744
  const bread=p.code==='bekar'||p.code==='char'
  const span=Math.min(2.14,aisle)
  for(const s of sides){
    const x=s*(3.836+aisle*.5)
    const f=display(r,x,-d/2)
    f.block(0,.348,span,.649)
    f.box(p.shelf,0,1.176,.126,span,2.241,.137)
    f.box(p.top,0,.369,.321,span,.704,.565)
    for(let j=0;j<3;j++){
      const y=.729+j*.407
      f.box(aluminium,0,y,.411,span,.051,.445)
      f.lamp(0xffe6c6,0,y+.318,.173,span-.021,.042,.044)
      const n=Math.floor(span/.164)
      for(let i=0;i<n;i++){
        const u=(i-(n-1)*.5)*span/n
        const hue=(i+j)%3===0?0xc17a39:j===1?p.detail:p.accent
        if(bread){
          f.ball(j%2?0xa6692d:oat,u,y+.111,.453,.146,.177,.339)
          f.box(0xead8a3,u,y+.175,.482,.065,.037,.114,.29)
        }else{
          f.box(hue,u,y+.155,.499,.134,.251,.189,.061)
          f.box(white,u,y+.178,.597,.102,.107,.012)
          f.box(hue,u,y+.189,.607,.071,.019,.016)
        }
      }
    }
    f.box(p.shelf,0,2.068,.428,span,.343,.464)
    sign(r,...f.point(0,2.083,.669),span-.057,.31,0,p.shelf,bread?'Выпечка':s===1?'С собой':'Закуски')
    if(p.code==='irbis'){
      pendant(k,x,h,1.37-d/2,lime,2.335)
    }else if(p.code==='luk'){
      for(let j=0;j<3;j++){
        const u=x+.483*(j-1)
        k.box(ink,u,h-.324,1.583-d/2,.014,.584,.014)
        k.box(p.detail,u,h-.701,1.583-d/2,.376,.326,.398)
        k.lamp(0xffdcaf,u,h-.866,1.583-d/2,.359,.013,.378)
      }
    }
  }
  if(bread){
    sign(r,0,1.77,-d/2+.189,1.76,.333,0,0x684528,'Выпечка к кофе')
  }
}
