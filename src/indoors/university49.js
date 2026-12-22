import {display} from './retail-fixtures.js'
import {lecture} from './campus-slides.js'
import {plaque,seat} from './hardware-desk.js'
import {plant} from './food-display.js'
import {text} from './press.js'

const sides=[-1,1],pi=Math.PI,cream=0xece3d6,steel=0x5a5a55,metal=0xa69b88,slate=0x5e6354
const white=0xf5f2eb,navy=0x203c64,green=0x23615a
export function university49(door,t){
  if(t?.type!=='university')return
  const addr=t.addr||door.b?.addr,ma=addr==='площадь Ленина, 1'&&t.name==='МарГУ, корпус А, Юридический факультет'
  const pg=addr==='площадь Ленина, 3'&&t.name==='Поволжский государственный технологический университет'
  const wing=courses[t.university49]
  if(wing&&addr===wing[0]){
    const [,,mode,w,d,color,accent,evidence]=wing
    return {family:'campus',code:'campus-'+t.university49,mode,w,d,h:3.331,evidence,wing:t.university49,
      color,desk:0xe2c6a9,accent,tiles:0xd9cdae,frame:0xf9f6ec,smart:mode==='lab',chair:0x544e41,grid:.605}
  }
  if(ma||pg)return {family:'campus',code:ma?'marsu49':'volga49',mode:ma?'lecture':'lab',evidence:'part',
    atrium:true,w:ma?15:16.5,d:ma?12:13.5,h:ma?3.53:3.85,grid:40,linear:true,wood:false,accent:ma?navy:green,
    desk:ma?white:0xb28555,tiles:ma?0xcfc6b4:0xd9c7aa,color:ma?0xf9f1e4:0xe9e5d2,ceiling:0xf9f6ec}
}

function route(room,mar){
  const {kit:k,width:w,depth:d}=room
  const color=mar?0x868876:0x81796f
  const n=mar?1.5:3
  for(const s of sides){
    const x=s*n
    k.box(color,x,.002,0,.739,.004,d)
    k.box(color,0,.006,s*(d/2-1.5),w,.004,.739)
    for(let i=0;i<d/.75;i++)k.box(steel,x,.006,-d/2+.75*i,.74,.003,.012)
    for(let i=0;i<w/.75;i++)k.box(steel,-w/2+.75*i,.01,s*(d/2-1.5),.012,.003,.74)
  }
}

function marsu(room){
  const {kit:k,height:h,zCounter:z,depth:d,width:w}=room
  route(room,true)
  const columns=[[-1.53,z-.02],[1.53,z-.02]]
  for(const s of sides)for(const y of [z,.28,4.35])columns.push([s*5.31,y])
  for(const [x,v] of columns){
    k.rod(cream,x,h/2,v,.771,h,.771)
    k.rod(slate,x,.081,v,.802,.162,.802)
    k.rod(cream,x,h-.074,v,2.52,.144,2.52)
    k.rod(0xfffaf3,x,h-.149,v,2.21,.013,2.21,0,0,0,false)
    room.block(x,v,.688,.688)
  }
  // The railing follows an arc behind the welcome point. No open drop.
  for(const s of sides){
    for(let j=0;j<9;j++){
      const a=s*(.355+j*.158),x=3.62*Math.sin(a),v=z-1.32+Math.cos(a)*1.61
      const angle=Math.atan(.445*Math.tan(a))
      k.box(slate,x,.117,v,.629,.231,.193,angle)
      if(j%2===0)k.rod(metal,x,.65,v,.06,.923,.06)
      for(const y of [.435,.699,1.091])k.box(steel,x,y,v,.619,y>1?.067:.027,.045,angle)
      room.block(x,v,.53,.2)
    }
    const f=display(room,s*w/2,1,-s*pi/2)
    for(let j=0;j<3;j++){
      const u=(j-1)*3.1
      f.box(0xd8d5ca,u,1.55,.051,2.65,1.61,.099)
      info(f,u,1.55,.108,['ИСТОРИЯ','НАУКА','СТУДЕНЧЕСКАЯ ЖИЗНЬ'][j],navy)
    }
    for(const v of [-2.4,2.35]){
      f.box(0x98633e,v,.468,.36,2.05,.075,.531)
      f.box(0x98633e,v,.82,.133,2.05,.431,.071)
      for(const i of sides)f.box(0x56514d,v+.762*i,.226,.36,.078,.462,.473)
      f.block(v,.34,2.05,.651)
    }
  }
  // Low curved reception counter in the opening of the round colonnade.
  for(let i=-5;i<=5;i++){
    const a=i*.084,x=Math.sin(a)*2.381,v=z+.394+2.381*(Math.cos(a)-1)
    k.box(white,x,.488,v,.21,.971,.117,a)
    k.box(0xfaf7ed,x,.997,v-.291,.266,.057,.69)
  }
  room.block(0,z,2.24,.947)
  const f=display(room,0,z)
  f.label('marsu-foyer',390,82,(c,W,H)=>{
    c.fillStyle='#f9f8f6';c.fillRect(0,0,W,H)
    text(c,'М А Р Г У',W*.5,H*.55,W*.88,'bold 41px Arial',0x6a685f)
  },0,.625,.463,.882,.184)
  k.rod(metal,0,h-.108,z+1.83,4.74,.19,4.74)
  k.rod(cream,0,h-.209,z+1.83,4.547,.022,4.547)
  for(let j=0;j<13;j++){
    const a=j*2*pi/13
    k.ball(0xb78a42,.47*Math.sin(a),h-.405,z+1.83+.47*Math.cos(a),.128,.221,.128)
  }
  k.rod(0xd5a058,0,h-.304,z+1.83,.24,.21,.24)
  k.rod(0xffefa9,0,h-.404,z+1.83,.936,.147,.936,0,0,0,false)
  const stand=display(room,3.54,z+1.296)
  for(const s of sides){
    stand.rod(steel,s*.98,1.016,0,.036,2.03,.036)
    stand.box(metal,s*.98,.037,0,.087,.059,.461)
  }
  info(stand,0,1.329,.029,'ИНСТИТУТ ЦИФРОВЫХ ТЕХНОЛОГИЙ',navy)
  stand.block(0,0,2.064,.467)
  plaque(display(room,0,-d/2),0,2.366,.081,2.577,.669,'МАРГУ',navy,'ПЛОЩАДЬ ЛЕНИНА, 1')
}

function info(f,u,y,v,title,accent){
  f.label('admission-'+title,453,268,(c,W,H)=>{
    c.fillStyle='#f3f5f2';c.fillRect(0,0,W,H)
    c.fillStyle='#183f64';c.fillRect(0,0,W,43)
    text(c,title,W/2,23,W*.938,'bold 19px Arial',white)
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const x=12+j*220,a=61+i*48
      c.fillStyle=['#a0412d','#338296','#987844','#4a6885'][i]
      c.fillRect(x,a,41,38)
      for(let m=0;m<4;m++){
        c.fillStyle='#758389'
        c.fillRect(x+48,a+3+8*m,95+Math.sin(j*5+i+m)*44,4)
      }
    }
  },u,y,v,2.039,1.179,true)
  f.box(accent,u,y,v-.017,2.095,1.225,.03)
}

// Abstract stained-glass composition using the blue, scarlet and turquoise
// palette of the memorial at Volgatech. No photograph is bundled or traced.
function stained(c,W,H){
  c.fillStyle='#171526';c.fillRect(0,0,W,H)
  const glass=['#1b377b','#223fa5','#046799','#187caf','#bb243c','#db2131','#e95d30','#e0312d','#1cc8b6','#bdf9e6','#64cfe3']
  const pane=(pts,color)=>{
    c.beginPath()
    for(const [x,y] of pts)c.lineTo(x*W,y*H)
    c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#160f20';c.lineWidth=2;c.stroke()
  }
  for(const s of sides)for(let i=0;i<10;i++){
    const a=.5+s*i/20,b=.5+s*(i+1)/20
    const grad=(low,i)=>.5+s*(i/20*(low?.657:1)+(!low?.016:0))
    const color=i<3?8:i<6?4:0
    pane([[a,0],[b,0],[grad(true,i),1],[grad(true,i+1),1]],glass[color+(i%3)])
    pane([[a,0],[grad(true,i),1],[grad(true,i+1),1]],glass[color+((i+1)%3)])
    if(i>5)pane([[a,0],[b,0],[b,1],[grad(true,i),1]],glass[i%4])
  }
  for(const s of sides){
    const v=s*.08
    pane([[.5,.861],[.5+v,.701],[.5+.23*v,.316]],s<0?'#ea5125':'#e32426')
    pane([[.5,.845],[.5+v*.49,.693],[.5,.483]],'#ffce4d')
    for(let j=0;j<7;j++){
      const x=.5+s*(.207+j*.025),y=.824-j*.097
      pane([[x,y],[x+s*.053,y+.018],[x+s*.078,y-.069],[x+s*.037,y-.038]],'#c4e1b5')
      pane([[x,y],[x+s*.017,y-.08],[x-s*.01,y-.111],[x-s*.018,y-.032]],'#5bd1c5')
    }
  }
  c.fillStyle='#121329';for(let j=1;j<10;j++)c.fillRect(j*W/10,0,2,H)
  for(let j=1;j<4;j++)c.fillRect(0,j*H/4,W,2)
}

function polytech(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  route(room,false)
  for(const s of sides){
    k.box(0xe4ddcc,s*2.85,h-.092,0,.841,.182,d)
    k.lamp(0xe1e9fa,s*3.251,h-.142,0,.06,.108,d)
    for(let i=-2;i<=2;i++){
      k.rod(0xfaf8ed,s*2.796,h-.194,2.553*i,.265,.042,.265,0,0,0,false)
      k.box(0xd6d0bc,s*5.87,h-.064,2.553*i,1.16,.128,.732)
      for(let j=-2;j<=2;j++)k.lamp(white,s*5.87+.206*j,h-.135,2.553*i,.149,.019,.661)
    }
  }
  const front=display(room,0,-d/2)
  plaque(front,2.681,2.038,.169,3.69,1.161,'ВОЛГАТЕХ',green,'ПЛОЩАДЬ ЛЕНИНА, 3')
  front.box(0xc9c3aa,0,.63,.03,14.4,.098,.061,0,0,0)
  const desk=display(room,0,z)
  desk.box(0x998266,0,.524,0,2.375,1.043,.849)
  desk.box(0xe3d5bd,0,1.059,0,2.449,.081,.912)
  desk.block(0,0,2.449,.917)
  for(let i=-10;i<=10;i++)desk.box(0xbc9e79,i*.109,.499,.439,.081,.931,.028)
  plaque(desk,0,.632,.475,1.991,.436,'ДЕНЬ ОТКРЫТЫХ ДВЕРЕЙ',green)
  const wall=display(room,-w/2,0,pi/2)
  wall.box(0x605859,0,1.85,.074,6.392,2.858,.144)
  wall.label('mosaic',768,328,stained,0,1.85,.16,6.221,2.711,false)
  for(const s of sides){
    for(let i=0;i<2;i++){
      const x=s*(3.92+1.433*i)
      wall.box(0xba9c96,x,1.66,.102,1.346,3.32,.204)
      wall.box(0xf0dfcb,x,1.704,.253,.78,2.623,.087)
      wall.box(0x90614b,x,2.72,.321,.241,.234,.054,0,.765)
      for(let j=0;j<9;j++)wall.box(0x957666,x,2.378-j*.186,.305,.484+(j%3)*.033,.026,.019)
      wall.box(0xd6c4a8,x,.448,.57,.372,.891,.418)
      wall.box(0xead8b8,x,.904,.57,.429,.073,.491)
    }
    plant(k,6.921,.02,s*5.461,1.288)
    room.block(6.921,s*5.461,.841,.841)
  }
  wall.block(0,.348,d-.4,.812)
  const side=display(room,w/2,0,-pi/2)
  for(let i=-1;i<=1;i++)info(side,3.289*i,1.948,.058,['ЛЕСНОЕ ДЕЛО','ИНЖЕНЕРИЯ','АРХИТЕКТУРА'][i+1],green)
  for(const s of sides){
    const f=display(room,5.631,s*2.332,-pi/2)
    f.box(0xd4b287,0,.853,0,2.747,.118,1.251)
    for(let i of sides)for(let j of sides)f.box(steel,1.166*i,.411,.436*j,.078,.824,.076)
    f.block(0,0,2.74,1.25)
    f.box(s<0?0xc9bd9d:0x9dae68,0,.928,0,2.556,.088,1.125)
    for(let i=0;i<6;i++){
      const u=i*.414-1.056
      if(s>0){
        f.box(cream,u,1.135,.121,.241,.343,.412)
        f.box(0xa56651,u,1.327,.121,.265,.066,.421)
        for(let j=0;j<3;j++)f.box(0x535f64,u,1.049+.103*j,.337,.149,.047,.012)
        for(let j=0;j<2;j++)f.flare(0x63814d,u+.086*j,1.147,-.292,.135,.329,.135)
      }else{
        const r=.063+i*.009
        for(let j of sides){
          f.rod(steel,u,1.119,.185*j,r*1.521,.335,r*1.521,0,0,pi/2)
          for(let l of sides)f.rod(metal,u,1.119,.187*j+l*.084,r*2.969,.044,r*2.969,0,0,pi/2)
        }
      }
    }
  }
}

export function mainHall(room){
  const {zCounter:z,profile:p}=room
  const mar=p.code==='marsu49'
  if(mar)marsu(room)
  else polytech(room)
  if(mar){
    // Freestanding roll-up screen to the left of the round columns.
    for(const s of sides){
      const x=-3.231+s*1.436
      room.kit.rod(steel,x,.613,z+1.031,.057,1.209,.057)
      room.kit.box(steel,x,.04,z+1.031,.139,.074,.294)
    }
    room.block(-3.231,z+1.031,3.184,.294)
  }
  lecture(room,mar?-3.231:-1.242,mar?z+1.031:-room.depth/2+.19)
  room.hosts=[{x:1.689,z:z+1.923,yaw:-pi+.27,variant:mar?24:9,job:'presenter',speed:0}]
  for(const s of sides){
    const x=s*2.721,v=.234
    for(let j=-1;j<=1;j++){
      const px=x+j*.584
      seat(room,px,v,pi,mar?0x785346:green)
      if(j===0)(room.waiting??=[]).push({x:px,z:v,yaw:0,phase:2.177+s,variant:s<0?4:17,speed:0,seated:.477,classmate:'seminar'})
    }
  }
}

// The equipment inventory identifies the subjects, not the physical
// dimensions of each classroom. Open-day displays share the lecture aisle.
const courses={
  mp:['Кремлёвская улица, 44','ПЕДАГОГИЧЕСКИЙ ИНСТИТУТ','lecture',10.91,12.67,0xf1d390,0x754136,'part'],
  ml:['Кремлёвская улица, 44','УЧЕБНО-ЛАБОРАТОРНЫЙ КОРПУС','lab',10.74,11.67,0xe3e9d8,0x205d61,'part'],
  mb:['улица Осипенко, 60','ЗООЛОГИЧЕСКАЯ КОЛЛЕКЦИЯ','lecture',12.889,13.624,0xb6d5bd,green,'part'],
  md:['улица Осипенко, 62','МЕДИЦИНА И ЕСТЕСТВЕННЫЕ НАУКИ','lecture',11.629,12.147,0xe7eeed,0x385779,'part'],
  me:['улица Машиностроителей, 15','ОБЩАЯ ФИЗИКА','lab',11.779,12.933,0xdedbc3,0x405e88,'equipment']
}
function fauna(f,off){
  // The study collection has tall glass cabinets and a fish above them.
  f.box(0x918575,0,1.228,.12,3.37,2.369,.063)
  f.box(0xd8dacf,0,1.212,.159,3.212,2.235,.016)
  for(const s of sides)f.box(0x8e9293,s*1.642,1.228,.438,.051,2.401,.699)
  for(let j=0;j<3;j++){
    const y=.18+.732*j
    f.box(steel,0,y,.43,3.337,.057,.679)
    for(let i=0;i<5;i++){
      const u=(i-2)*.563+.038*Math.cos(i*j+off)
      const tone=[0x865532,0x664a38,0xb58861,0x493729,0x526962][(i+j+off)%5]
      f.box(0xa67247,u,y+.062,.404,.365,.061,.335)
      for(const s of sides)f.rod(steel,u+s*.061,y+.157,.414,.019,.182,.023)
      f.ball(tone,u,y+.336,.421,.329,.297,.303,0,.4)
      f.ball(tone,u+.112,y+.452,.445,.187,.178,.189)
      f.ball(0xebaf54,u+.199,y+.457,.471,.117,.05,.077)
      f.ball(steel,u+.145,y+.473,.522,.031,.033,.031)
      f.ball(0x5f4b39,u-.159,y+.302,.413,.264,.094,.181,0,-.339)
      f.box(white,u,y+.121,.629,.189,.08,.008)
    }
  }
  for(const u of [-.838,.838])f.box(0x969da0,u,1.228,.784,.033,2.376,.043)
  f.box(0xa7a6a0,0,2.413,.42,3.351,.072,.766)
  f.block(0,.41,3.391,.871)
  const tone=off?0x5d706b:0x618b92
  f.ball(tone,-.038,2.827,.326,1.808,.427,.401)
  f.ball(0xeeeecc,.111,2.766,.391,1.543,.178,.292)
  for(const s of sides)f.ball(tone,1.003,2.824+s*.122,.318,.593,.098,.213,0,s*.543)
  f.ball(steel,-.618,2.882,.434,.071,.056,.073)
}
export function courseWing(room){
  const {width:w,depth:d,profile:p}=room
  const side=display(room,w/2,0,-pi/2)
  const title=courses[p.wing][1]
  if(p.wing==='mb'){
    for(let i=0;i<3;i++)fauna(display(room,w/2,(i-1)*3.544,-pi/2),i)
    plaque(display(room,0,-d/2),2.394,2.984,.119,3.517,.376,title,p.accent)
    return
  }
  plaque(side,0,2.634,.142,3.527,.477,title,p.accent)
  for(const s of [-1,0,1]){
    const u=s*3.014
    const names=p.wing==='me'?['МЕХАНИКА','ОПТИКА','ЭЛЕКТРИЧЕСТВО']:
      p.wing==='mp'?['КНИЖНЫЙ КЛУБ','ДЕНЬ ЗНАНИЙ','КАЛЕНДАРЬ']:
      p.wing==='md'?['АНАТОМИЯ','ФИЗИОЛОГИЯ','ЛЕКЦИИ']:['ЛЕКЦИИ','СЕМИНАРЫ','ПРАКТИКА']
    info(side,u,1.671,.081,names[s+1],p.accent)
    side.box(0xbd995c,u,.428,.32,2.88,.838,.621)
    side.box(0xe4c38e,u,.879,.32,2.974,.083,.696)
    side.block(u,.32,2.967,.696)
    for(let j=-1;j<=1;j++){
      const x=u+j*.771
      if(p.wing==='md'){
        side.box(0x515553,x,.969,.463,.241,.077,.237)
        side.rod(0x8e8f91,x+.083,1.09,.461,.057,.222,.069)
        side.box(0x353b38,x,1.067,.558,.176,.02,.158)
        side.box(white,x+.04,1.216,.462,.179,.063,.078)
        side.rod(0x474846,x-.061,1.271,.464,.052,.213,.051,0,.108)
      }else if(p.wing==='me'){
        side.box(steel,x,.954,.46,.467,.043,.236)
        side.rod(0x655454,x,1.182,.465,.025,.452,.025)
        if(s===0){
          side.ball(0x9ac4ce,x,1.383,.492,.263,.263,.043)
          for(let a=0;a<15;a++)side.ball(0x222726,x+.136*Math.sin(a*.419),1.383+.136*Math.cos(a*.419),.493,.061,.052,.044)
        }else if(s<0){
          side.box(steel,x+.075,1.413,.462,.232,.029,.045)
          side.rod(steel,x+.17,1.279,.466,.014,.241,.014)
          side.ball(0x7d613d,x+.17,1.115,.466,.086,.084,.085)
        }else{
          for(let a=0;a<7;a++)side.rod(0xa96a47,x,1.073+.045*a,.466,.198,.025,.198)
          side.box(white,x,1.396,.488,.241,.174,.059)
          side.box(0x3e3a34,x,1.402,.522,.113,.028,.019)
        }
      }else{
        side.box(p.accent,x,.962,.467,.307,.045,.268)
        side.box(0xfaf3dd,x,.986,.467,.296,.025,.255)
        side.box(0x73845f,x+.06,1.016,.512,.296,.035,.238,.138)
      }
    }
  }
}
