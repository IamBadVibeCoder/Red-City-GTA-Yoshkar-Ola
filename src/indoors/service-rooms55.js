import {desk,display} from './retail-fixtures.js'
import {marker} from './essen-displays54.js'

const brass=0xd2a452,ash=0xbeb9b0,white=0xefe9de,ink=0x272a30,steel=0x75797c
const yellow=0xf1ba38,wood=0x94613c,brown=0x593e32,green=0x315338,blue=0x324967
const turn=Math.PI/2
// Only the key counter and the engraving kiosk have an interior reference.
// Other rooms reproduce the kind of service listed in the office directory.
const plans={
  'Сервис дом':['keys',5.49,6.45,yellow,'part'],
  'Студия гравировки':['laser',5.27,6.42,green,'part'],
  'Мастерская по заточке':['wheel',5.51,6.55,0x275468],
  'ФотоDom':['portraits',6.412,7.36,0x71354d],
  'Магазин черенков и саженцев винограда':['vine',5.888,6.705,0x456637],
  'Взгляд':['editor',6.25,7.178,blue],
  'Центр бизнеса':['business',5.825,6.846,0x683824],
  'Сфера':['law',5.79,7.161,0x664327],
  'Рай':['travel',6.141,7.413,0x305984]
}
export function servicePlan55(door,t){
  const item=plans[t.name]
  if(!item||door.b?.id!==(t.service55==='dom'?29900:29876))return
  const [code,w,d,accent,evidence='analogue']=item
  const high=t.service55==='smena'
  return {family:'serviceUnit55',code,w,d,accent,evidence,h:3.21,
    color:high?0xf0dfc2:0xe9e9de,tiles:high?0xb18a6b:0xd9d3c7,
    ceiling:0xefece7,grid:.618,rib:0xbcb8b0}
}
function bench(f,length=2.7,c=wood){
  f.block(0,.381,length,.762)
  f.box(c,0,.427,.373,length,.836,.703)
  f.box(ash,0,.867,.382,length+.042,.076,.742)
  for(const s of [-1,1]){
    f.box(c,s*length*.25,.419,.733,length*.5-.057,.703,.023)
    f.box(steel,s*.106,.623,.761,.092,.032,.054)
  }
}
function shelves(f,c=wood){
  bench(f,2.673,c)
  f.box(c,0,1.596,.045,2.66,1.472,.053)
  for(const s of [-1,1])f.box(c,s*1.322,1.608,.205,.048,1.443,.41)
  for(const y of [.884,1.364,1.844,2.324])f.box(c,0,y,.222,2.661,.041,.44)
}
function keys(f){
  // Rows of uncut keys, alternating brass and nickel. Dark hooks are shared
  // with the board to avoid many tiny cylinders against the wall.
  bench(f,2.845)
  f.box(0x756451,0,1.579,.102,2.784,1.306,.137)
  for(let i=0;i<16;i++)for(let j=0;j<4;j++){
    const u=(i-7.5)*.167,y=2.147-j*.305,c=(i+j)%3?ash:brass
    f.box(ink,u,y+.031,.203,.018,.036,.091)
    f.box(c,u,y,.224,.081,.072,.022)
    f.box(c,u,y-.086,.22,.022,.114,.019)
    f.box(c,u+.016,y-.135,.221,.044,.026,.015)
    if(i%2)f.box(c,u+.021,y-.09,.221,.048,.018,.014)
  }
  f.lamp(0xffedc4,0,2.287,.171,2.701,.032,.079)
}
function machine(f,laser){
  bench(f,2.295,0x767669)
  if(laser){
    f.box(0x508090,0,1.168,.371,1.153,.513,.663)
    f.box(ink,0,1.264,.683,.989,.188,.052)
    f.box(0x425754,0,1.436,.371,.782,.047,.55)
    for(const s of [-1,0,1])f.box(s?ink:0xb13937,s*.072,1.055,.705,.049,.048,.02)
  }else{
    for(const s of [-1,1]){
      f.box(ink,s*.535,.973,.461,.493,.104,.395)
      f.rod(blue,s*.535,1.166,.429,.237,.422,.237,0,turn)
      for(const i of [-1,1]){
        const x=s*.535+i*.204
        f.rod(steel,x,1.166,.429,.34,.081,.34,0,turn)
        f.rod(ash,x,1.166,.429,.12,.099,.12,0,turn)
        f.box(ink,x,1.082,.625,.135,.021,.063)
      }
    }
    for(let i=-5;i<=5;i++){
      f.box(steel,i*.174,1.732,.082,.038,.303,.018)
      f.box(i%2?brown:0xb44832,i*.174,1.972,.081,.081,.179,.067)
    }
  }
}
function trophies(f){
  shelves(f,0x815e3e)
  for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
    const y=.904+j*.48,u=i*.277
    if(j===0){
      f.box(i%2?0xa82f26:green,u,y+.105,.303,.222,.201,.039)
      f.box(brass,u,y+.105,.326,.164,.125,.012)
    }else if(j===1){
      f.box(ink,u,y+.039,.296,.166,.078,.115)
      f.rod(brass,u,y+.147,.296,.033,.162,.033)
      f.flare(brass,u,y+.269,.296,.18,.171,.189)
    }else{
      f.rod(i%3?steel:brass,u,y+.103,.279,.153,.201,.15)
      f.rod(ink,u,y+.224,.279,.111,.051,.115)
    }
  }
}
function vines(f,short){
  bench(f,3.346,0x684d35)
  const n=short?9:6,step=3.115/n
  for(let i=0;i<n;i++){
    const u=step*(i-(n-1)*.5),h=(short?.4:.76)+.087*(i%4)
    f.flare(i%3?0x543b32:0x9b5937,u,1.052,.389,step*.703,.298,step*.702)
    f.rod(0x483027,u,1.206,.389,step*.688,.016,step*.688)
    f.rod(brown,u,1.2+h*.5,.389,.022,h,.021)
    for(let j=0;j<4;j++){
      const s=(j%2?1:-1),y=1.234+h*(j+1)*.193
      f.box(brown,u+.049*s,y+.047,.389,.014,.156,.014,0,-s*.826)
      f.ball(j%2?0x7d9138:0x557331,u+.119*s,y+.091,.388,.146,.025,.173,.17,s*.321)
    }
    f.box(white,u,1.076,.394+step*.351,.11,.067,.017)
  }
}
function camera(f){
  const z=.819
  f.block(0,z,.784,.884)
  for(let j=0;j<3;j++){
    const a=2*Math.PI*j/3
    f.rod(ink,Math.sin(a)*.151,.606,z+Math.cos(a)*.151,.026,1.232,.026,a,0,-.249)
  }
  f.box(ink,0,1.283,z,.232,.149,.136)
  f.rod(ink,0,1.28,z+.124,.126,.159,.126,0,0,turn)
  f.rod(blue,0,1.28,z+.21,.084,.013,.084,0,0,turn)
  f.box(steel,0,1.392,z,.096,.065,.062)
}
function studio(l,r){
  camera(l)
  r.block(0,.125,1.914,.269)
  r.box(ash,0,1.297,.113,2.035,2.588,.141)
  r.box(white,0,1.258,.213,1.991,2.479,.093)
  r.rod(steel,0,2.563,.233,.082,2.068,.082,0,turn)
  r.block(0,.861,.51,.51)
  r.rod(ink,0,.033,.861,.399,.051,.399)
  r.rod(steel,0,.269,.861,.047,.455,.047)
  r.rod(ink,0,.511,.861,.395,.078,.395)
}
function office(r,f,code){
  const editorial=code==='editor',travel=code==='travel'
  shelves(f,code==='law'?brown:wood)
  for(let j=0;j<3;j++){
    const y=.905+j*.48
    for(let i=0;i<16;i++){
      const u=(i-7.5)*.152
      if(editorial&&i%4===0){
        for(let k=0;k<6;k++)f.box(k%2?0xd9d3cd:white,u+.214,y+.018+k*.045,.262,.536,.036,.267)
        continue
      }
      if(editorial)continue
      const c=[blue,0x475447,0xb4804b,brown,0x90352e][(i+j*2)%5]
      f.box(c,u,y+.179,.274,.13,.348,.236)
      f.box(white,u,y+.193,.398,.089,.237,.014)
      f.box(steel,u,y+.107,.408,.047,.026,.009)
    }
  }
  const screen=display(r,r.width*.5-.04,.541,-turn)
  bench(screen,2.526,0x876349)
  screen.box(ink,-.294,.94,.331,.424,.04,.235)
  screen.box(ink,-.294,1.058,.331,.077,.269,.082)
  screen.box(ink,-.294,1.379,.342,.721,.425,.058)
  screen.box(blue,-.294,1.379,.376,.682,.386,.017)
  screen.box(white,-.261,1.375,.388,.405,.362,.008)
  for(let j=0;j<7;j++)screen.box(steel,-.272,1.508-j*.041,.395,j%2?.278:.336,.008,.005)
  screen.box(ink,-.294,.922,.596,.514,.032,.155)
  screen.box(ash,.696,1.051,.323,.592,.286,.479)
  screen.box(ink,.696,1.051,.561,.489,.073,.018)
  screen.box(white,.696,1.027,.612,.371,.012,.137)
  if(travel||editorial)marker(r,editorial?'СВЕЖИЙ НОМЕР':'БРОНИРОВАНИЕ ТУРОВ',
    ...f.point(0,2.532,.231),2.152,.361,turn,r.accent)
}
export function serviceRoom55(r){
  const {code}=r.profile,t=r.tenant,c=r.accent
  desk(r,code==='keys'?wood:0xb69b77,white,2.396)
  const l=display(r,-r.width*.5+.039,.353,turn)
  const right=display(r,r.width*.5-.039,.353,-turn)
  const title=code==='vine'?'Черенки винограда':t.name
  const subtitle=t.suite55?'КАБИНЕТ  '+t.suite55:t.type==='craft'?r.shop.label.toUpperCase():''
  marker(r,title,0,2.328,-r.depth*.5+.116,3.706,.712,0,c,subtitle)
  if(code==='keys'){
    keys(l)
    shelves(right)
    marker(r,'Изготовление ключей',0,.52,r.zCounter+.397,1.924,.33,0,yellow)
    for(let i=-5;i<=5;i++)for(let j=0;j<3;j++){
      const y=1.041+j*.48
      right.box(i%3?0x37536e:0x91452d,i*.208,y,.257,.16,.265,.194)
      right.box(white,i*.208,y+.065,.366,.112,.073,.018)
    }
  }else if(code==='laser'){
    trophies(l)
    machine(right,true)
    marker(r,'НАГРАДЫ И СУВЕНИРЫ',0,.53,r.zCounter+.393,1.636,.312,0,green)
  }else if(code==='wheel'){
    machine(l,false)
    keys(right)
  }else if(code==='vine'){
    vines(l,false)
    vines(right,true)
  }else if(code==='portraits')studio(l,right)
  else office(r,l,code)
}
