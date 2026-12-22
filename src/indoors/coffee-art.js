import {CanvasTexture,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three'
import {display} from './retail-fixtures.js'
import {prop} from './sport-trial.js'
import {text} from './press.js'
import {ivory,ink,walnut,both} from './inn-fit.js'
import {plaque} from './hardware-desk.js'

const pi=Math.PI
const history=[
  ['1584','Царев город','на Кокшаге','У деревянной крепости на Кокшаге вырос город. Со временем за ним закрепилось имя Царевококшайск.'],
  ['1919','Новое имя','Краснококшайск','С 17 февраля 1919 года город назывался Краснококшайском. Название реки осталось и в новом имени.'],
  ['1928','Йошкар-Ола','Красный город','23 января 1928 года за городом официально закрепили марийское название Йошкар-Ола.'],
]
const works=[
  ['Вышли на рассвете','На обороте написано «С первым автобусом договорились. Он теперь сам ждёт меня у моста».'],
  ['Кофе на двоих','На столе две чашки. Одной хозяин ещё едет с левого берега. Судя по пару, уже свернул с моста.'],
  ['Минута тишины','Записка автора. «Писал в воскресенье. Серый штрих на воде — моя шапка. И ветер здесь настоящий».'],
]

// A small paper-cut city. The same geometry is reused as a sepia timeline
// illustration or a single autumn print, with no external picture files.
function painting(c,i,then){
  const colors=[['#eaaf86','#ffebc5','#6a4e52','#526a76'],['#74929c','#efdbb2','#553946','#5c8b91'],
    ['#995977','#f8c679','#423149','#375477']][i]
  const [a,b,e,f]=colors
  const sky=c.createLinearGradient(0,0,0,198)
  sky.addColorStop(0,a);sky.addColorStop(1,b)
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(color,x,y,r,l=r){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,l,0,0,pi*2);c.fill()
  }
  rect(sky,0,0,324,235)
  oval('#ffe8b9',76+84*i,60,35)
  for(let j=0;j<68;j++)oval(i===1?'#768784':'#a97553',j*5,143-(23*j%18),11,19)
  function roof(x,y,w,r){
    c.fillStyle=e;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.5,y-r);c.lineTo(x+w,y);c.fill()
  }
  function tower(x,h,clock=false){
    rect(e,x,151-h,32,h)
    rect(clock?'#ac4939':'#914e39',x+2,151-h,21,h)
    for(let n=0;n<3;n++)rect('#e3ab6b',x+4+n*8,158-h,4,9)
    if(clock){
      oval('#ede3c3',x+16,169-h,11)
      rect(e,x+15,161-h,2,9);rect(e,x+15,168-h,7,2)
    }
    roof(x-4,151-h,40,41)
    rect(e,x+15,101-h,2,15)
  }
  if(then&&i===0){
    for(let n=0;n<35;n++){
      const x=45+7*n
      rect(n%2?e:'#764833',x,117,6,36);roof(x,117,7,10)
    }
    tower(31,68);tower(249,72);tower(132,91)
  }else{
    for(let n=0;n<7;n++){
      const x=n*47-2,h=25+n*17%37
      rect(n%2?'#b55f4d':'#ac744a',x,154-h,45,h);roof(x,154-h,44,21+n*7%12)
      for(let j=0;j<3;j++)rect('#efcf9b',x+6+j*13,162-h,7,14)
    }
    if(!then||i===2)tower(175,99,true)
  }
  rect(e,0,150,324,7);rect(f,0,157,324,78)
  for(let n=0;n<73;n++)rect(n%3?b:a,(n*89)%315,159+n*37%75,4+n*77%27,1.58)
  if(then)return
  if(i===1){
    rect(e,0,202,324,33)
    for(const x of [57,139]){
      oval('#311e20',x,222,39,7);rect('#fcdbb1',x-24,190,48,29)
      oval('#e3c9b1',x,190,24,7);oval('#56382a',x,190,21,5)
      c.strokeStyle='#fff3d4';c.lineWidth=2;c.beginPath();c.moveTo(x,181);c.bezierCurveTo(x-15,166,x+16,164,x,145);c.stroke()
    }
  }else{
    for(let n=0;n<18;n++){
      const x=310+n*11%44-22
      oval(n%2?'#bd6339':'#daad56',x,128+n*19%94,12)
    }
  }
}

function show(room,objects,draw){
  let active,game,last=0,time=0
  room.objects=objects.map(([x,z,prompt,camera,line])=>({
    x,z,ground:0,prompt,read(g){
      if(g?.room?.alarm)return 'Встреча прервана'
      active=camera
      game=g
      last++
      time=5.341
      const result=line?line:history[(last-1)%3][3]
      draw?.((last-1)%3)
      if(g?.settings?.audio&&!globalThis.document?.hidden)g.sound?.fx?.('click')
      return result
    }
  }))
  room.demonstration={
    advance(dt,p){
      if(time<=0)return
      time-=dt
      if(p.ragdoll||Math.abs(p.speed||0)>.55||!room.objects.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<1.55))time=0
    },
    stop(){time=0;game=null}
  }
  room.drill=(c,p)=>{
    if(!active||time<=0||game?.room?.alarm||Math.abs(p.speed||0)>.5)return false
    const [x,y,z,look,h,v,fov]=active
    c.position.set(x,y,z);c.lookAt(look,h,v)
    c.fov=fov*Math.max(1,1.56/c.aspect)
    return true
  }
}

export function prints(room){
  const w=room.width*.5
  const f=display(room,w,0,-pi/2)
  const objects=[]
  for(let i=0;i<3;i++){
    const u=(i-1)*2.864+.261
    f.box(walnut,u,1.732,.064,2.025,1.581,.094)
    f.box(ivory,u,1.732,.121,1.944,1.506,.032)
    f.label('Город на бумаге '+i,324,235,c=>painting(c,i,false),u,1.735,.141,1.816,1.309)
    plaque(f,u,.8,.091,1.143,.211,works[i][0],0x594334)
    const camera=[w-2.442,1.657,u,w-.081,1.992,u,57]
    objects.push([w-1.189,u,'Рассмотреть · '+works[i][0],camera,works[i][1]])
    f.rod(ink,u,2.822,.331,.033,.636,.033,0,0,pi/2)
    f.rod(0x5c5143,u,2.742,.641,.168,.267,.168,0,0,.389)
    f.lamp(0xffedb5,u,2.601,.586,.076,.067,.067)
  }
  show(room,objects)
}

// Small club lecture. One canvas is uploaded only on changing slides.
// The period illustrations are stylised, not historical reconstructions.
export function lectures(room){
  const w=room.width/2
  const f=display(room,w,.801,-pi*.5)
  f.box(0x2b2d33,0,1.829,.639,2.648,1.631,.058)
  f.box(0xece7df,0,1.829,.677,2.562,1.518,.023)
  for(const s of both){
    f.rod(0xd0cdc2,0,1.829+s*.803,.718,.057,2.779,.057,0,pi/2)
    f.rod(0xa6a6a6,s*.297,.193,.631,.043,.697,.043,0,-s*1.092)
  }
  f.rod(0xcfcfcb,0,.688,.586,.051,1.37,.051)
  f.rod(ivory,0,.194,.899,.048,.671,.048,0,0,-1.041)
  f.block(0,.622,2.695,.366)
  f.block(0,.864,1.319,.619)
  let panel,canvas,map
  if(typeof document!=='undefined'){
    canvas=document.createElement('canvas')
    canvas.width=626;canvas.height=364
    map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace
    panel=prop(room,'Имена города',new PlaneGeometry(2.545,1.487),new MeshBasicMaterial({map}))
    panel.position.set(...f.point(0,1.829,.694));panel.rotation.y=f.yaw
  }
  function draw(i){
    const c=canvas?.getContext('2d',{alpha:false})
    if(!c)return
    c.fillStyle='#efe5ba';c.fillRect(0,0,626,364)
    c.fillStyle='#32475b';c.fillRect(0,0,626,68)
    text(c,'Пока остывает кофе   /   Имена города',313,33,598,'bold 26px Georgia')
    c.save();c.translate(21,101);c.scale(.93,.93);painting(c,i,true);c.restore()
    const [year,l1,l2]=history[i]
    text(c,year,470,151,257,'bold 64px Georgia',0x973423)
    text(c,l1,470,221,263,'bold 32px Georgia',0x3e3231)
    text(c,l2,470,267,265,'28px Georgia',0x3e3231)
    text(c,(i+1)+'   /   3',470,325,195,'bold 19px Arial',0x6a462c)
    panel.userData.slide=year
    map.needsUpdate=true
  }
  draw(0)
  const camera=[w-4.39,1.695,.466,w-.479,2.136,.801,40]
  show(room,[[w-2.075,.801,'Лекция · Имена города',camera]],draw)
}
