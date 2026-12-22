import {desk,display} from './retail-fixtures.js'
import {marker} from './essen-displays54.js'
import {text,css} from './press.js'

const white=0xefe9e1,chrome=0x8e8f91,steel=0x5c5d5e,black=0x28282a,peach=0xe6bd99,brown=0x67452b
const red=0xb72030,wood=0xbe8a5e,gold=0xdab355,green=0x4e893d,blue=0x28588d,lime=0x82ae27
const pastel=[0xf1ba38,0xce434a,0x297493,0xe85290,0x589747,0x78548a]
const turn=Math.PI/2,both=[-1,1]
const layouts={
  'ФотоMania':['mania57',5.627,6.682,red,0xeee9e6,0xe8c69f],
  'Чудотворец':['cobbler57',5.214,6.464,brown,0xf2d9c7,0xd4c8ae],
  'Забава':['zabava57',10.925,12.475,green,0xf2ebdc,0xc0ad9c],
  'Рукодельница':['knit57',5.431,6.721,0x8b3976,0xf3e7d8,0xd4c7b1]
}
export function medUnitPlan(d,t){
  const found=layouts[t.name]
  if(!found||d.b?.addr!==(t.medCentres57==='med'?'Юбилейная улица, 1':'Коммунистическая улица, 15'))return
  const [code,w,depth,accent,color,tiles]=found
  return {family:'medUnit57',code,w,d:depth,h:3.214,evidence:code==='knit57'?'analogue':'part',accent,color,tiles,
    blind:true,linear:true,grid:.62,rib:0xbeb9b1,ceiling:0xf0eee4,tileSpan:1.961}
}

function portraits(g,W,H){
  g.fillStyle='#efe9dd';g.fillRect(0,0,W,H)
  for(let i=0;i<8;i++){
    const x=(i%4+.5)*W*.25,y=(Math.floor(i/4)+.5)*H*.5
    g.fillStyle=css(pastel[i%6]);g.fillRect(x-W*.12,y-H*.24,W*.24,H*.48)
    const circle=(a,b,h,v,col)=>{
      g.fillStyle=css(col);g.beginPath();g.ellipse(x+a,y+b,h,v,0,0,Math.PI*2);g.fill()
    }
    const a=12*Math.sin(i),hair=[brown,black,0xb27746][i%3]
    circle(a,-6,26,34,hair)
    circle(a,28,40,17,pastel[(i+2)%6])
    circle(a+4,-5,18,24,peach)
    circle(a-3,-24,18,9,hair)
    for(const s of both)circle(a+5+7*s,-8,2,1.9,black)
    g.strokeStyle='#944838';g.lineWidth=2;g.beginPath();g.arc(x+a+5,y,8,.28,2.77);g.stroke()
  }
}
function clock(f){
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,x=.797*Math.sin(a),y=1.872+.797*Math.cos(a)
    f.label('clock57-'+j,54,49,(g,W,H)=>{
      g.fillStyle='#edeae6';g.fillRect(0,0,W,H)
      text(g,String(j||12),W/2,H/2,W-6,'bold 38px sans-serif',black)
    },x,y,.039,.194,.176)
  }
  f.rod(black,0,1.872,.037,.089,.06,.089,0,0,turn)
  f.box(black,.293,1.932,.061,.612,.019,.016,0,.204)
  f.box(black,-.17,1.718,.067,.486,.028,.017,0,.732)
}
function studio(r){
  const {kit:k,zCounter:z}=r
  desk(r,white,white,2.175)
  const wall=display(r,0,-r.depth*.5)
  wall.label('portraits57',472,193,portraits,-.611,1.947,.046,3.407,1.561)
  const sign=display(r,-1.47,z+.08)
  sign.box(white,0,1.393,0,.608,2.76,.49)
  sign.block(0,.01,.625,.495)
  for(let i=0;i<4;i++)sign.label('letter57-'+i,64,69,(g,W,H)=>{
    g.fillStyle='#efebe7';g.fillRect(0,0,W,H)
    text(g,'ФОТО'[i],W*.5,H*.5,W-4,'bold 55px Arial',steel)
  },0,2.547-i*.423,.26,.441,.437)
  sign.label('mania57',273,93,(g,W,H)=>{
    g.fillStyle='#eeece7';g.fillRect(0,0,W,H)
    text(g,'Mania',W*.5,H*.5,W-9,'italic bold 77px Georgia',red)
  },1.414,.552,.323,1.913,.511)
  k.box(lime,.663,1.253,z,.614,.413,.041)
  k.box(black,.663,1.055,z,.057,.091,.121)
  const light=display(r,-r.width*.5+.247,.63,turn)
  light.rod(black,0,.699,0,.061,1.398,.061)
  light.box(black,0,1.62,0,.832,.859,.207)
  light.lamp(0xfff0de,0,1.621,.111,.797,.819,.045)
  light.block(0,0,.849,.383)
  for(const s of both)light.box(black,s*.249,.262,0,.03,.619,.049,0,s*.967)
  const f=display(r,r.width*.5-.057,.087,-turn)
  clock(f)
  for(const s of both)f.box(white,s*1.471,1.328,.124,.134,2.656,.153)
  f.box(white,0,.34,.15,2.916,.676,.109)
  const tripod=display(r,r.width*.5-.971,.588,-turn)
  tripod.block(0,0,.943,.881)
  for(const s of both)tripod.box(black,s*.177,.615,0,.046,1.224,.046,0,s*.297)
  tripod.box(steel,0,.602,-.213,.036,1.266,.036,0,0,.334)
  tripod.rod(black,0,1.202,0,.272,.07,.272)
  tripod.box(black,0,1.33,0,.392,.237,.194)
  tripod.rod(black,0,1.33,.154,.212,.244,.212,0,0,turn)
  tripod.rod(0x36466a,0,1.33,.281,.151,.02,.151,0,0,turn)
  marker(r,"ФОТО НА ДОКУМЕНТЫ",...light.point(0,2.44,.102),1.947,.334,turn,red)
}

function repairs(r){
  const {kit:k,zCounter:z}=r
  desk(r,0xb8875a,0xf0e3c9,2.052)
  marker(r,'РЕМОНТ ОБУВИ',0,2.395,-r.depth*.5+.092,2.542,.488,0,brown)
  marker(r,'КЛЮЧИ',0,.474,z+.396,1.378,.354,0,0x2a5b43)
  const l=display(r,-r.width*.5+.035,.316,turn)
  l.block(0,.355,2.78,.76)
  l.box(0x7d5633,0,.495,.344,2.722,.856,.676)
  l.box(0xc69d79,0,.945,.345,2.771,.054,.691)
  l.box(0x926443,0,1.779,.082,2.67,1.368,.116)
  for(let j=0;j<3;j++)for(let i=0;i<15;i++){
    const x=(i-7)*.164,y=2.228-.408*j,c=(i+j)%3?gold:chrome
    l.box(black,x,y+.015,.153,.021,.029,.081)
    l.box(c,x,y-.029,.2,.093,.076,.027)
    l.box(c,x,y-.127,.2,.024,.139,.034)
    l.box(c,x+.024,y-.187,.201,.052,.043,.039)
  }
  l.box(0x2c626b,-.591,1.099,.409,.795,.239,.455)
  l.rod(steel,-.611,1.302,.393,.249,.673,.249,0,turn)
  l.box(0x669386,-.591,1.452,.411,.734,.098,.292)
  const f=display(r,r.width*.5-.035,.213,-turn)
  f.block(0,.305,2.703,.625)
  for(const s of both)f.box(steel,s*1.311,1.086,.278,.043,2.171,.543)
  for(let j=0;j<4;j++){
    const y=.244+j*.515
    f.box(wood,0,y,.287,2.667,.054,.546)
    for(let i=0;i<6;i++){
      const u=(i-2.5)*.406,c=[brown,0x373231,0x8d6146][(i+j)%3]
      f.box(black,u,y+.066,.331,.222,.052,.372)
      f.ball(c,u,y+.155,.347,.231,.17,.381)
      f.rod(c,u,y+.213,.252,.181,i%2?.309:.207,.181)
      f.box(white,u,y+.234,.408,.121,.023,.04)
    }
  }
  k.box(0xa28661,.561,1.063,z,.44,.071,.357)
  k.box(0x593625,.541,1.109,z,.366,.021,.34)
}

function knitting(r){
  desk(r,white,0xe1c0b2,2.398)
  marker(r,'Рукодельница',0,2.223,-r.depth*.5+.086,3.26,.683,0,r.accent,'ПРЯЖА  ·  ФУРНИТУРА')
  for(const s of both){
    const f=display(r,s*(r.width*.5-.029),.347,-s*turn)
    f.block(0,.286,3.33,.583)
    f.box(white,0,1.286,.028,3.312,2.432,.052)
    for(let j=0;j<6;j++){
      const y=.317+j*.398
      f.box(white,0,y,.3,3.311,.038,.557)
      if(j===5)continue
      for(let i=0;i<9;i++){
        const u=(i-4)*.355
        f.rod(pastel[(i+2*j+(s>0?3:0))%6],u,y+.179,.321,.313,.408,.313,0,0,turn)
        f.rod(white,u,y+.179,.326,.319,.094,.319,0,0,turn)
        f.box(gold,u,y,.584,.167,.056,.013)
      }
    }
  }
}
function games(r){
  const {kit:k,zCounter:z,depth:d,width:w}=r
  desk(r,0x8c6390,white,2.31)
  marker(r,'ЗАБАВА',0,2.423,-d*.5+.106,3.541,.786,0,green,'ИГРОВАЯ КОМНАТА')
  // An interlocking mat changes from green and yellow around the kitchen
  // to charcoal and red beside the football and air-hockey tables.
  for(const s of both)for(let i=0;i<5;i++)for(let j=0;j<11;j++){
    const x=s*(.847+i),u=j-5,odd=(i+j)%2
    k.box(s>0?odd?0xd9443f:0x57595b:odd?0xe7d31f:0x5ca519,x,.018,u,.992,.021,.992)
    if(i>0)k.box((i+j)%3?0xf9eed6:0x9c4471,x,3.176,u,.984,.036,.984)
  }
  const f=display(r,-w*.5+.017,-.574,turn)
  f.block(0,.415,2.893,.84)
  f.box(0x54b1ae,0,.381,.423,2.817,.736,.759)
  f.box(0xeeccdf,0,.822,.419,2.84,.102,.794)
  f.box(white,0,1.461,.091,2.808,1.268,.123)
  f.box(white,0,1.485,.254,2.651,.055,.409)
  for(let i=0;i<7;i++){
    const x=(i-3)*.361
    f.box(pastel[i%6],x,1.625,.276,.254,.239,.243)
    f.ball(pastel[(i+2)%6],x,1.874,.253,.227,.221,.191)
  }
  f.box(black,-.32,.428,.822,.57,.386,.033)
  f.box(0x729194,-.32,.428,.841,.481,.316,.012)
  for(const u of [-.349,.332])f.rod(black,u,.876,.473,.331,.035,.331)
  for(let i=0;i<3;i++)for(let j=0;j<=i;j++)
    k.box(pastel[(i+j)%6],-4.702+j*.582,.334+(2-i)*.594,3.666,.572,.572,.592)
  r.block(-4.122,3.666,1.809,.643)
  const table=display(r,-2.698,.654)
  table.rod(wood,0,.591,0,1.329,.087,1.329)
  for(const s of both)for(const a of both)table.box(white,.427*s,.302,.317*a,.093,.588,.089)
  table.block(0,0,1.401,1.4)
  for(const s of both){
    table.rod(0x9bba44,0,.324,1.073*s,.523,.088,.523)
    table.box(white,0,.474,1.291*s,.389,.681,.083)
    table.block(0,1.117*s,.55,.561)
    const a=display(r,3.554,s*2.88)
    a.block(0,0,1.776,2.965)
    for(const t of both)for(const u of both)a.box(black,t*.658,.426,u*1.184,.162,.849,.158)
    a.box(black,0,.843,0,1.695,.262,2.805)
    a.box(s===1?0x27704d:0xf3e3bf,0,.998,0,1.562,.04,2.604)
    for(const t of both){
      a.box(s===1?gold:red,t*.802,1.044,0,.071,.133,2.737)
      a.box(white,0,1.045,t*1.354,1.601,.132,.066)
    }
    a.box(white,0,1.024,0,1.543,.013,.028)
    if(s===1){
      for(let i=0;i<6;i++){
        const u=(i-2.5)*.387
        a.box(chrome,0,1.156,u,1.958,.022,.021)
        for(let l=-1;l<=1;l++)a.rod(i%2?red:blue,l*.44,1.158,u,.086,.207,.086)
      }
    }else{
      a.rod(red,.22,1.052,-.816,.121,.066,.121)
      a.rod(blue,-.291,1.052,1.109,.121,.066,.121)
      a.rod(black,.374,1.028,.138,.093,.026,.093)
    }
  }
  const wall=display(r,w*.5-.08,-1.178,-turn)
  wall.label('graffiti57',525,199,(g,W,H)=>{
    g.fillStyle='#eee5cf';g.fillRect(0,0,W,H)
    for(let j=0;j<3;j++){
      g.fillStyle=['#a2bf9e','#348d65','#196172'][j]
      g.beginPath();g.moveTo(0,H)
      for(let i=0;i<11;i++)g.lineTo(i*53,43+j*36+27*Math.sin(i*3+.6*j))
      g.lineTo(W,H);g.fill()
    }
    text(g,'ЕЩЁ ПАРТИЯ?',W/2,H*.58,W*.91,'italic 900 61px Arial',white)
  },0,1.78,.017,4.611,1.825)
}

export function medUnitRoom(r){
  const c=r.profile.code
  if(c==='cobbler57')repairs(r)
  if(c==='mania57')studio(r)
  if(c==='knit57')knitting(r)
  if(c==='zabava57')games(r)
}
