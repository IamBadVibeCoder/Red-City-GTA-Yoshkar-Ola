import {surface} from './retail-surface.js'
import {desk,display} from './retail-fixtures.js'
import {text} from './press.js'
import {sign} from './finish.js'
import {instruments,studio} from './gallery-music.js'
import {study,triptych} from './gallery-art.js'
import {cabinets} from './gallery-crafts.js'
import {artsSalon} from './gift-toys.js'

const pi=Math.PI,ivory=0xfff8ea,brass=0xb48a54,walnut=0x5e3b2a,red=0x803330
const titles=['Листопад','Рябина','Лодки','Мотив','Опушка',
  'Оттепель','Ягоды','Тихо','Золотая лента','Каникулы','Рассвет',
  'К сентябрю','Стрежень','Дорога','Край села','Поздний снег']
function spotlight(c,w,h){
  c.fillStyle='#efece7';c.fillRect(0,0,w,h)
  const g=c.createRadialGradient(w/2,h*.431,0,w/2,h*.5,h*.683)
  g.addColorStop(0,'#fffdec')
  g.addColorStop(.59,'#eee8df')
  g.addColorStop(1,'#c6c2bd')
  c.fillStyle=g;c.fillRect(0,0,w,h)
}
function frame(k,x,y,z,w,h,id,portrait,light,trim=brass){
  // Raised shadow edge, moulding, mount and thin wire hung from the rail.
  const pad=.06*w,top=y+h*.5
  const onPaper=trim===walnut
  if(light)k.label('wall-beam',131,191,spotlight,x,1.77+y%1,z+.001,1.317*w,1.93*h)
  k.box(0x302721,x+.011,y-.021,z+.006,w+.043,h+.046,.009)
  k.box(walnut,x,y,z+.039,w+.012,h+.009,.064)
  k.box(trim,x,y,z+.073,w-.009,h-.009,.027)
  k.box(onPaper?0xf9eed8:0xe1b774,x,y,z+.088,w-.052,h-.052,.009)
  k.box(trim,x,y,z+.096,w-(onPaper?.192:.08),h-(onPaper?.187:.08),.009)
  const radius=onPaper?.118:Math.max(.05,pad*.58)
  const rw=w-2*radius,rh=h-2*radius
  k.label(portrait?'triptych'+id:'study'+id,portrait?300:156,portrait?321:192,
    portrait||study(id),x,y,z+.103,rw,rh)
  if(!portrait){
    const mount=y-(y>3?3.72:0),dy=2.78-mount-.5*h
    if(dy>0)k.box(0x948471,x,top+dy*.5,z+.022,.009,dy,.011)
    const side=onPaper?-.038:.09
    const px=x+w*.5+side-(onPaper?.117:0)
    const py=y-h*.5+(onPaper?.079:.042),pz=z+(onPaper?.118:.049)
    k.box(0xfaf8ef,px,py,pz,.276,.106,.017)
    k.label('cap'+id+onPaper,103,42,(c,W,H)=>{
      c.fillStyle='#fffef8';c.fillRect(0,0,W,H)
      text(c,titles[id],W/2,13,W-7,'bold 14px Georgia','#2d2726')
      text(c,onPaper?'Бумага, гуашь':'Холст, масло',W/2,29,W-9,'11px Georgia','#5e4433')
    },px,py,pz+.014,.267,.098)
  }
}
function series(room,level,x,z,yaw,items,onPaper,divider=false){
  const k=display(room,x,z,yaw)
  const h=onPaper?.947:1.55,w=onPaper?.799:1.294
  const step=onPaper?.968:2.186
  const span=items.length*step+.317
  const base=level?.rise||0, back=divider?.089:.039
  if(divider){
    k.box(0xecebe0,0,base+1.505,0,span,2.911,.176)
    for(let i=0;i<items.length;i++){
      const u=(i-(items.length-1)*.5)*step
      k.box(0x6a6561,u,base+.073,0,.139,.132,.308)
      k.label('wall-beam',131,191,spotlight,u,base+1.517,.092,step-.012,2.841)
    }
  }else {
    k.box(0xe7ded3,0,base+1.475,0,span,2.927,.078)
  }
  k.box(0xaea898,0,base+2.807,back+.015,span,.042,.062)
  for(let i=0;i<items.length;i++){
    const u=(i-(items.length-1)*.5)*step
    frame(k,u,base+1.596,back+.012,w,h,items[i],null,false,onPaper?walnut:brass)
  }
  const along=Math.abs(Math.sin(yaw))>.5
  const block=level?level.block:room.block
  block(x,z,along?.484:span,along?span:.484)
}
function line(k,x,y,z,len,yaw,count,dir){
  k.box(0xb9b6ab,x,y-.109,z,len,.049,.043,yaw)
  for(let j=0;j<count;j++){
    const a=len*((j+.5)/count-.5)
    const u=x+Math.cos(yaw)*a,v=z-Math.sin(yaw)*a
    k.box(0xc3bcae,u,y-.173,v,.071,.168,.061,yaw)
    k.rod(0x998e7c,u,y-.286,v,.132,.201,.132,yaw,0,dir*.382)
    k.rod(0xfff4db,u,y-.387,v-.039*dir*Math.cos(yaw),.118,.029,.118,yaw,0,dir*.382,false)
  }
}
function bench(room,level,x,z,turn=false){
  const h=level?.rise||0,k=display(room,x,z,turn?pi/2:0)
  for(const s of [-1,1]){
    k.box(0x59505a,s*1.151,h+.219,0,.119,.403,.542)
    k.box(0x594844,s*1.151,h+.041,0,.379,.078,.577)
  }
  k.box(0x8b552f,0,h+.387,0,2.713,.091,.627)
  for(let i=0;i<6;i++)k.box(0x754533+(i%3)*0x070402,(i-2.5)*.443,h+.474,0,.432,.084,.631)
  const block=level?level.block:room.block
  block(x,z,turn?.709:2.724,turn?2.724:.709)
  if(level)room.contacts.spot(x,h+.007,z,3.664,1.035,.52,turn?pi/2:0)
}
function north(room,level){
  const back=-room.depth*.5
  const k=display(room,0,back+.043)
  const h=level.rise
  const slice=triptych()
  for(let i=0;i<3;i++){
    const x=(i-1)*2.354
    k.label('wall-beam',131,191,spotlight,x,h+1.867,.009,2.344,3.669)
    frame(k,x,h+1.816,.034,2.205,2.38,i,slice(i),false,0x775139)
  }
  k.label('triptych-name',201,74,(c,w,h)=>{
    c.fillStyle='#fbf5eb';c.fillRect(0,0,w,h)
    text(c,'Смена',w/2,23,w-8,'bold italic 33px Georgia','#43322f')
    text(c,'ТРИПТИХ    •    2026',w/2,54,w-8,'16px Arial','#665452')
  },0,h+.376,.045,.821,.287)
  level.block(0,back+.108,7.044,.25)
  for(const s of [-1,1]){
    const x=s*9.953
    series(room,level,x,back+.059,0,s===1?[14,12,10,9]:[6,1,7,0],false)
    bench(room,level,x,back+3.717)
  }
  line(room.kit,0,room.height,back+1.094,29.3,0,14,1)
  // Preserve the straight approach from the landing to the triptych.
  for(const x of [-4.9,4.9])bench(room,level,x,back+4.951)
}
function exhibitions(room,level){
  const {kit:k,height:h}=room
  const y=level.rise
  north(room,level)
  series(room,level,7.03,1.819,-pi/2,[1,11,6,9,13,2],true,true)
  series(room,level,7.03,1.819,pi/2,[12,4,0],false,true)
  series(room,level,12.1,.814,-pi/2,[14,7,15],false,true)
  series(room,level,12.1,.814,pi/2,[5,6,8,7,9,10],true,true)
  series(room,level,16.158,1.426,-pi/2,[1,3,6,13],false)
  for(const x of [6.039,8.071,11.153,13.153,14.946])line(k,x,h,1.319,7.754,pi/2,4,x%1>.5?1:-1)
  series(room,level,-16.138,-.186,pi/2,[15,2,5,8,9,11],false)
  series(room,level,-9.613,7.375,pi,[3,2,1,10,11,4,9,15],true,true)
  series(room,level,-9.613,7.375,0,[0,13,7,6],false,true)
  line(k,-14.92,h,-.5,14.332,pi/2,6,-1)
  line(k,-9.5,h,6.2,8.029,0,4,-1)
  line(k,-9.5,h,8.5,8.029,0,4,1)
  series(room,level,1.54,10.318,pi,[5,3,13,10,9],false)
  line(k,1.6,h,8.948,11.276,0,5,-1)
  bench(room,level,1.509,6.818)
  for(const x of [9.034,12.362,15.055]){
    k.box(0x8c8275,x,y+1.882,10.307,2.25,2.887,.086)
    k.lamp(0xe8ecf1,x,y+1.882,10.255,2.141,2.723,.054)
    for(let i=0;i<9;i++)
      k.box(i%2?0xd4cdc1:ivory,x-.96+i*.24,y+1.882,10.186,.234,2.727,.083,(i%2?.466:-.466))
    k.box(0x9a8d75,x,y+.51,10.247,2.359,.064,.293)
  }
}
function lobby(room,level){
  const {kit:k,zCounter:z}=room
  desk(room,0x864032,0x874c32,4.538,true)
  for(let j=0;j<20;j++)k.box(0x673325,(j-9.5)*.221,.546,z+.381,.024,.764,.024)
  k.box(brass,0,.136,z+.389,4.166,.021,.017)
  sign(room,0,.548,z+.405,1.784,.516,0,red,'Касса')
  const s=display(room,0,-10.296)
  s.box(0x945439,0,1.548,0,5.133,3.096,.148)
  s.label('logo-art',455,126,(c,w,h)=>{
    c.fillStyle='#80312b';c.fillRect(0,0,w,h)
    text(c,'НАЦИОНАЛЬНАЯ',w/2,24,w-15,'bold 20px Arial','#f3d9aa')
    text(c,'Художественная галерея',w/2,67,w-20,'italic bold 40px Georgia','#fff9de')
    text(c,'Й О Ш К А Р - О Л А',w/2,105,w-13,'17px Georgia','#f1c893')
  },0,2.319,.089,4.44,1.16)
  for(let i=0;i<3;i++){
    const a=i*.351+.94
    k.box(ivory,a,1.037,z,.297,.056,.321)
    s.label('study'+i,156,192,study(i),a,1.069,z+10.296,.271,.313,true,-pi/2)
  }
  sign(room,-9.45,3.435,4.865,2.795,.33,0,red,'Выставка  ·  2 этаж')
  sign(room,-9.445,level.rise+2.736,-2.682,2.365,.316,pi,red,'Вниз  ·  1 этаж')
  // Hanging sign faces visitors arriving from the exhibition hall.
  for(const dx of [-.947,.947])k.box(0xb5ac96,-9.45+dx,level.rise+3.331,-2.64,.018,1.171,.017)
  for(const [x,z] of [[-6.97,4.713],[4.937,4.711],[-6.976,-2.911],[4.948,-2.919]]){
    k.rod(0xac9474,x,.137,z,.822,.275,.822)
    k.rod(0xf2e5cf,x,1.834,z,.495,3.341,.495)
    k.rod(0xdac6af,x,3.34,z,.715,.217,.715)
    k.rod(0x876144,x,.272,z,.861,.043,.861)
    room.block(x,z,.835,.835)
  }
  for(const a of [-1,1]){
    series(room,null,a*16.136,1.312,-a*pi/2,a===1?[2,5,8,3,4,7]:[10,12,6,2,11,9],true)
    line(k,a*15.13,3.352,1.216,7.047,pi/2,4,a)
  }
  series(room,null,-10.59,-10.341,0,[13,15,12,14],false)
  line(k,-10.192,3.347,-9.244,8.669,0,4,1)
  bench(room,null,11.684,1.774,true)
  bench(room,null,-13.403,.073,true)
  bench(room,null,4.384,7.556)
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const x=(i-2.5)*4.971,z=(j-1.5)*4.701
    if(x<-7.77&&x>-11.122&&z<4.811&&z>-2.658)continue
    const y=x>-6.7&&x<4.6&&z<4.27&&z>-2.65?room.height:level.rise-.26
    k.box(0x928775,x,y-.059,z,1.741,.117,.353)
    k.lamp(0xfff8ea,x,y-.126,z,1.693,.024,.307)
  }
  line(k,10.204,3.345,-8.32,8.99,0,5,1)
  line(k,-.4,3.347,-6.61,4.174,0,3,1)
}
export function gallery(room,level){
  const relief=surface(room,'Сосуды с цветочной росписью и виолончель')
  exhibitions(room,level)
  lobby(room,level)
  artsSalon(room,relief)
  cabinets(room,relief)
  instruments(room,relief)
  studio(room)
  relief.finish()
  return {x:0,z:-8.923,labels:['Галерея · Касса','Выставка · «Смена»'],prompt:'Рассмотреть триптих',
    pages:['«Смена». По городу едут три одинаковых такси. Или это один водитель так долго на смене?',
      'На левой картине такси у берёз, на средней уже на мосту. Шашечки горят даже днём.',
      'У реки взошла луна. Водитель всё ещё ждёт. Время прибытия по приложению — две минуты.']}
}
