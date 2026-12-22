import {CanvasTexture,LatheGeometry,Mesh,MeshBasicMaterial,PlaneGeometry,SphereGeometry,SRGBColorSpace,Vector2} from 'three'
import {display} from './retail-fixtures.js'
import {text} from './press.js'

const pi=Math.PI,dark=0x323336,steel=0x747673,oak=0xd3984b,bone=0xf5eddc,red=0xc22b2e
const spectrum=[0xc6322b,0xf18437,0xf1ba1b,0x7cab3b,0x35a48f,0x4871b8,0x7742a4,0xb63d6e]
const score=[
  ['Ветер с реки',[0,2,4,2,5,7,5,4]],
  ['Белка в парке',[2,3,2,5,2,4,2,0]],
  ['Лужи во дворе',[7,4,5,2,4,3,2,0]],
  ['Тень от ветки',[5,4,2,3,4,1,2,0]]
]

function bead(room,size,color,name){
  const mesh=new Mesh(new SphereGeometry(size,10,7),new MeshBasicMaterial({color}))
  mesh.name=name
  room.scene.add(mesh)
  room.extra.push(mesh)
  return mesh
}

// Demonstration pieces stay at table height. Only one mesh moves, and
// only while a visitor has actually started the exhibit.
function chimes(room,f){
  const shape=[[0,-.031],[.025,-.019],[.033,0],[.025,.023],[.009,.03],[.008,.324],[0,.327]]
  const bell=new Mesh(new LatheGeometry(shape.map(([x,y])=>new Vector2(x,y)),10),
    new MeshBasicMaterial({color:0x753414}))
  bell.name='Палочка металлофона'
  room.scene.add(bell)
  room.extra.push(bell)
  const steps=[0,2,4,5,7,9,11,12]
  for(const s of [-1,1])f.box(oak,0,.692,.681+s*.081,.719,.068,.036)
  for(let i=0;i<8;i++){
    const u=(i-3.5)*.084
    f.box(spectrum[i],u,.728,.69,.077,.022,.343-.016*i)
    for(const s of [-1,1])f.rod(bone,u,.749,.681+s*.081,.014,.028,.014)
  }
  let g=null,t=0,cursor=0,index=room.seed%4
  const rest=()=>{
    bell.position.set(...f.point(.379,.694,.733))
    bell.rotation.z=1.627
  }
  function stop(){
    rest()
    g=null
    globalThis.document?.removeEventListener('visibilitychange',hide)
  }
  const hide=()=>{if(globalThis.document?.hidden)stop()}
  const advance=dt=>{
    if(!g)return
    if(globalThis.document?.hidden||g.settings?.audio===false||g.room?.alarm)return stop()
    t+=dt
    const unit=.22,b=Math.floor(t/unit)
    if(b>=8)return stop()
    const melody=score[index][1],note=melody[b],u=t/unit-b
    if(b>=cursor){
      g.sound?.piano?.(steps[note]+12)
      cursor=b+1
    }
    const next=melody[Math.min(7,b+1)]
    const x=(note+(next-note)*u-3.5)*.084
    bell.position.set(...f.point(x,.778+.136*Math.sin(u*pi),.691))
    bell.rotation.z=1.166-.237*Math.sin(u*pi)
  }
  const obj={x:f.point(0,0,1.862)[0],z:f.point(0,0,1.862)[2],ground:0,prompt:'Сыграть на металлофоне',
    get caption(){return '«'+score[index][0]+'» · восемь нот.'},
    read(game){
      if(g)return this.caption
      if(game?.settings?.audio===false||globalThis.document?.hidden)return 'Звук выключен'
      if(!game)return this.caption
      index=(index+1)%score.length
      g=game;t=0;cursor=0
      globalThis.document?.addEventListener('visibilitychange',hide)
      advance(0)
      return this.caption
    }}
  rest()
  room.objects=[obj]
  room.demonstration={advance,stop}
}

export function instruments(room){
  const k=room.kit,x=room.width/2-1.339,z=-.701
  const f=display(room,x,z,-pi/2)
  f.block(0,.012,2.218,2.108)
  // Six rounded segment tables in the form of a flower.
  for(let i=0;i<6;i++){
    const a=pi*i/3+pi/6,u=Math.sin(a)*.662,v=Math.cos(a)*.662
    const c=i%2?0xf9d93d:0xcad953
    k.rod(c,...f.point(u,.619,v),.937,.077,.937)
    k.rod(0x9ea17d,...f.point(u,.314,v),.073,.601,.073)
    k.rod(0x67684f,...f.point(u,.046,v),.298,.066,.298)
    k.flare(c,...f.point(u*.553,.624,v*.553),.551,.063,.551)
  }
  f.rod(0xd1a13d,0,.631,0,.322,.059,.322)
  // Drum and crossed sticks, maracas, handbells, bells and tambourine.
  f.rod(blue,-.669,.786,.077,.41,.247,.41)
  f.rod(oak,-.669,.906,.077,.433,.039,.434)
  f.rod(bone,-.669,.931,.077,.411,.018,.411)
  for(let i=0;i<8;i++){
    const a=pi*i/4
    f.box(0xd2a14e,-.669+.208*Math.sin(a),.778,.077+.208*Math.cos(a),.021,.239,.023,a,i%2?-.23:.23)
  }
  for(const s of [-1,1]){
    f.rod(oak,-.66,.946+.013*s,.085,.014,.424,.014,s*.591,0,pi/2)
    f.rod(0xb64522,.637+.108*s,.704,.107,.042,.339,.042,-.264*s,0,pi/2)
    f.ball(0xeb5338,.637+.162*s,.736,-.117,.151,.158,.226,-.264*s)
    f.rod(0xf6bf2e,.637+.155*s,.735,-.085,.162,.022,.162,-.264*s,0,pi/2)
  }
  f.rod(oak,.294,.721,-.489,.458,.114,.458)
  f.rod(bone,.294,.779,-.489,.416,.017,.416)
  for(let j=0;j<7;j++){
    const a=pi*j/3.5
    f.rod(steel,.294+.224*Math.cos(a),.726,-.489+.224*Math.sin(a),.058,.026,.057)
    const x=(j-3)*.116-.351
    f.flare(spectrum[j],x,.704,-.646,.101,.092,.101)
    f.rod(spectrum[j],x,.766,-.646,.022,.058,.022)
    f.ball(bone,x,.798,-.646,.045,.045,.044)
  }
  chimes(room,f)
}
const blue=0x315c9b

export function pingPong(room){
  const w=room.width
  const z=-.686,f=display(room,w/2,z,-pi/2),top=.785
  for(const i of [0,1]){
    const v=.957+1.365*i
    f.box(0x2a6673,0,top-.036,v,1.516,.066,1.362)
    f.box(bone,0,top,v,.016,.006,1.363)
    for(const s of [-1,1]){
      f.box(bone,s*.748,top,v,.02,.005,1.366)
      f.box(dark,s*.644,.381,v,.045,.752,.048)
      f.box(steel,s*.644,.107,v,.051,.056,1.055)
      for(const j of [-1,1])f.rod(dark,s*.644,.055,v+j*.417,.099,.063,.101,0,0,pi/2)
    }
  }
  f.block(0,1.636,1.661,2.746)
  f.box(bone,0,top+.158,1.639,1.726,.017,.013)
  for(let i=0;i<49;i++)f.box(dark,(i-24)*.034,top+.079,1.639,.006,.153,.008)
  for(let i=0;i<5;i++)f.box(dark,0,top+.028*i,1.639,1.684,.006,.007)
  for(const s of [-1,1]){
    f.rod(s>0?red:dark,s*.573,top+.019,1.632+s*.874,.171,.025,.201)
    f.box(oak,s*.573,top+.021,1.632+s*1.019,.051,.023,.135)
    f.box(dark,s*.837,.821,1.639,.022,.238,.024)
  }
  const ball=bead(room,.038,0xffac20,'Мяч в клубе')
  const state=ball.userData
  const tip={x:w/2-3.872,z,ground:0}
  let clock=0,stage='idle',score=0,game=null,best=0
  let launch=.502,lateral=0,landing=2.959,aim=.317,lift=.192
  function rebound(end,u){
    launch=w/2-ball.position.x
    lateral=ball.position.z-z
    lift=ball.position.y-.83
    landing=end
    aim=u
  }
  function move(t){
    // Two parabolic arcs meet on the far half of the tabletop. An early
    // return starts at the actual contact point, preserving continuity.
    const v=launch+(landing-launch)*t,u=lateral+(aim-lateral)*t
    const bounce=.782
    const a=t/bounce,b=(t-bounce)/(1-bounce)
    const y=.83+(t<bounce?(1-a)*(lift+1.116*a):.184*b*(2-b))
    ball.position.set(...f.point(u,y,v))
    state.gap=1-t
  }
  function stop(){
    game=null
    stage=state.phase='idle'
    ball.position.set(...f.point(.077,.83,2.911))
  }
  stop()
  const tone=key=>{
    if(game?.settings?.audio&&!globalThis.document?.hidden)game.sound?.piano?.(key)
  }
  const advance=(dt,p)=>{
    if(stage==='idle'||!(dt>0))return
    if((p&&(p.ragdoll||Math.hypot(p.x-tip.x,p.z-z)>1.55))||game?.room?.alarm)return stop()
    clock+=dt
    const duration=Math.max(.774,1.553-score*.126)
    if(stage==='out'&&clock>=duration){
      move(1)
      rebound(2.959,.343*Math.sin(score*1.392))
      stage='in'
      clock-=duration
      tone(22)
    }
    const t=Math.min(1,clock/duration)
    if(stage==='in'&&t>=.751&&state.phase!=='hit')tone(12)
    state.phase=stage==='in'&&t>=.751?'hit':stage
    move(t)
    if(stage==='in'&&clock>duration+.158){
      game?.hint?.('Мимо! Серия · '+score+'. Лучшая за визит · '+best,2900)
      stop()
    }
  }
  room.objects=[{...tip,get prompt(){
    return state.phase==='idle'?'Настольный теннис':state.phase==='hit'?'Отбить мяч!':'Подождать мяч'
  },read(g){
    if(stage==='idle'){
      ball.position.set(...f.point(.043,1.022,.502))
      rebound(2.959,.293)
      game=g;score=0;clock=0;stage='in';state.phase='in';move(0)
      return 'Подожди, пока мяч пересечёт сетку. Жми действие, когда он окажется у ближнего края.'
    }
    if(state.phase!=='hit'){stop();return 'Рано! Серия · '+score+'. Лучшая за визит · '+best}
    best=Math.max(best,++score)
    rebound(.502,-.301*Math.sin(1.882*score))
    stage=state.phase='out'
    clock=0
    tone(19)
    return 'Удар · '+score+'   Лучшая серия · '+best
  }}]
  room.demonstration={advance,stop}
}
const lessons={
  baby:[
    ['ЛИ · СА','Рыжая охотница','После дождя на опушке рыжие следы. Два слога. Кто оставил?'],
    ['БЕЛ · КА','Хозяйка орешков','Лиса! А кто скачет по сосне, пока та принюхивается к следам?'],
    ['ВЕТ · КА','Под лапами','Белка перепрыгнула на соседнюю ель. Что у неё под лапами?'],
    ['ШИШ · КА','Семена ели','Ветку угадали. Что на ней растёт, кроме иголок? Возвращаемся к лисе.']
  ],
  english:[
    ['THE RIVER','across the bridge','Where to? На другой берег. Across the bridge, please.'],
    ['THE FARE','five hundred','How much? Пятьсот. Five hundred. Пассажир явно не в восторге.'],
    ['THE METER','one fifty','One fifty on the meter! А по счётчику всего сто пятьдесят.'],
    ['THE CHANGE','three fifty','Three fifty back. Сдача — триста пятьдесят. За урок английского благодарю.']
  ],
  sports:[
    ['Лента','Мягкая и длинная','Есть на ручке и на финише. Что это?'],
    ['Мяч','Прыгает','Лента! Следующий. Без ног, а с пола подскакивает.'],
    ['Обруч','Кольцо','Мяч, конечно. Теперь назови то, что крутится на талии.'],
    ['Скакалка','Две ручки','Угадали обруч. Через что прыгать можно, а пролезть трудно?']
  ],
  forest:[
    ['Гость','Кто там шуршит?','Тропинка в листьях. Впереди зашуршал мешок.'],
    ['Рыжий хвост','Кто-то вышел из леса','Рядом ещё один мешок, а за ним рыжий хвост.'],
    ['Без хозяина','Что-то знакомое','Он шёл за мной до самого подъезда. На шее у него висел знакомый ключ.'],
    ['Домой','Знакомый старый пёс','Это пёс дяди Вити! Пока тот собирал листья на даче, его сторож собрался домой.']
  ],
  picture:[
    ['Одна точка','С чего начать?','На чистом листе оставь одну точку. Пусть за окном идёт дождь.'],
    ['Рябь','Разбегаются круги','Два круга вокруг точки. Капля упала в воду.'],
    ['Есть течение','Лист поплыл вправо','Прямо на рябь положим жёлтый лист. Теперь видно, куда течёт река.'],
    ['Отражение','Башня вверх ногами','Подрисуем отражение башни. Дальше не рисуй. Пускай зритель сам найдёт берег.']
  ],
  folk:[
    ['Узор','Красный и белый','Первая полоска — от края до края, ровная, как тропа над рекой.'],
    ['Шаг','Две клетки','На каждые два шага в сторону по одному вверх или вниз. Пошли холмы.'],
    ['Симметрия','Ещё два шага','За одним холмом другой. Повтори рисунок внизу, как отражение.'],
    ['Салфетка','Своя мастерская','Узоры встретились. Вышла салфетка под чашку. Осталось вскипятить чайник.']
  ]
}

function design(c,w,h,kind,i){
  const [a,b]=lessons[kind][i]
  c.fillStyle='#fffae7';c.fillRect(0,0,w,h)
  c.fillStyle='#345668';c.fillRect(0,0,w,57)
  text(c,a,w*.5,32,w*.85,'bold 34px Arial',0xfffdf3)
  text(c,b,w*.5,253,w*.86,'bold 21px Arial',dark)
  const circle=(x,y,r,fill)=>{
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
  }
  if(kind==='picture'){
    c.fillStyle='#a5d1d6';c.fillRect(0,57,w,172)
    c.save();c.translate(186,134);c.scale(1,.441)
    if(i===3){
      c.fillStyle='#57737c';c.fillRect(72,-171,51,186)
      c.beginPath();c.moveTo(64,7);c.lineTo(131,7);c.lineTo(96,132);c.fill()
    }
    for(let n=i?3:1;n>=0;n--){
      circle(0,0,7+n*36,'#416c83')
      if(n>0)circle(0,0,4+n*36,'#a5d1d6')
    }
    c.restore()
    if(i>1){
      c.fillStyle='#e99c2d';c.beginPath()
      c.moveTo(118,166);c.quadraticCurveTo(160,118,233,158)
      c.quadraticCurveTo(171,184,118,166);c.fill()
    }
  }else if(kind==='folk'){
    c.fillStyle='#b13930'
    c.fillRect(22,91,340,9);c.fillRect(22,189,340,9)
    for(let x=0;x<37;x++){
      const d=9*Math.abs(x%8-4)
      if(i)c.fillRect(25+9*x,141-d,9,9)
      if(i>1)c.fillRect(25+9*x,141+d,9,9)
      if(i===3)c.fillRect(25+9*x,x%2?78:201,9,9)
    }
  }else if(kind==='forest'){
    c.fillStyle='#afd5dc';c.fillRect(0,57,w,159)
    c.fillStyle='#e0ab5a';c.fillRect(0,173,w,43)
    for(let j=0;j<7;j++){
      const x=j*29+23+(j>3?134:0)
      c.fillStyle='#884323';c.fillRect(x-2,113,6,78)
      circle(x,j%2?146:118,29,j%3?'#7b982c':'#d2842a')
    }
    if(i){
      circle(191,157,39,'#9b542e')
      circle(163,138,24,'#653f2d');circle(224,138,24,'#653f2d')
      circle(184,146,5,'#342c25');circle(203,146,5,'#342c25')
      circle(194,170,13,'#cb8d50');circle(194,166,7,'#342c25')
    }
    if(i>1)circle(194,197,7,'#e1d865')
    if(i===3)text(c,'ГАВ!',253,91,87,'bold 24px Arial',dark)
  }else if(kind==='english'){
    c.fillStyle='#d5ded2';c.fillRect(20,86,344,128)
    text(c,['1  км','500 ₽','150 ₽','350 ₽'][i],192,153,314,'bold 67px Arial',0x245b39)
  }else if(kind==='sports'){
    circle(191,146,70,'#425f8f');circle(191,146,58,'#dc6443')
    text(c,String(i+1),191,153,84,'bold 78px Arial',bone)
  }else{
    for(const [j,l] of Array.from(a.replace(' · ','')).entries()){
      const x=194+(j-(a.length-4)/2)*55
      c.fillStyle=j%2?'#376277':'#bd5031'
      c.fillRect(x-23,121,46,54)
      text(c,l,x,151,35,'bold 34px Arial',bone)
    }
  }
}

export function painting(room,kind){
  const z=kind==='english'?-room.depth/2+3.673:-.749
  const f=display(room,room.width/2,z,-pi/2)
  const w=1.665,y=1.466
  f.block(0,.499,w,.941)
  for(const s of [-1,1]){
    f.box(oak,s*.587,.797,.492,.069,1.623,.076,0,0,.191)
    f.box(oak,s*.587,.797,.692,.069,1.623,.076,0,0,-.171)
  }
  f.box(oak,0,y,.697,w+.097,1.318,.074)
  f.box(oak,0,.851,.827,w+.176,.064,.387)
  for(let j=-1;j<2;j++)f.box(spectrum[j+4],.187*j,.914,.881,.128,.045,.045)
  const c=typeof document!=='undefined'&&document.createElement('canvas')
  let ctx,map
  if(c){
    c.width=384;c.height=280
    ctx=c.getContext('2d',{alpha:false})
    map=new CanvasTexture(c)
    map.colorSpace=SRGBColorSpace
  }
  const screen=new Mesh(new PlaneGeometry(w,1.218),new MeshBasicMaterial({map:map||null}))
  screen.position.set(...f.point(0,y,.743));screen.rotation.y=f.yaw
  screen.name='Сменные карточки'
  room.scene.add(screen);room.extra.push(screen)
  const next=i=>{
    screen.userData.page=i
    if(map){design(ctx,384,280,kind,i);map.needsUpdate=true}
  }
  next(0)
  ;(room.objects??=[]).push({x:room.width/2-2.084,z:kind==='english'?z-.826:z,ground:0,prompt:kind==='english'?'Повторить фразу':'Сменить карточку',
    read(){
      const i=screen.userData.page
      next((i+1)%4)
      return lessons[kind][i][2]
    }})
}
