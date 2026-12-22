import {display,desk} from './retail-fixtures.js'
import {black,ivory,steel,nut,oak,brass,bottle} from './food-display.js'
import {closeGlass} from './food-cases.js'
import {plankSign,pasture} from './food-murals.js'
import {css,text} from './press.js'
import {board,painting} from './sernur-art.js'
import {dairyCabinet,dairy} from './sernur-store.js'

const gold=0xbe8f38,wall=Math.PI/2,green=0x284339,carbon=0x28272b,wine=0x7d1e26,cream=0xffefda
const cheese=[0xf7c854,0xffd878,0xe9a332,0xffebbd,0xeee7c6]
const berries=[0x71273a,0x883b4b,0x6d8843]

function pendant(room,x,z,y=2.255,w=.591){
  const k=room.kit,h=room.height
  k.rod(black,x,(h+y)*.5,z,.016,h-y,.016)
  k.rod(black,x,h-.049,z,.109,.074,.108)
  k.rod(0x272429,x,y+.233,z,w,.464,w)
  k.rod(brass,x,y+.015,z,w*1.014,.055,w*1.014)
  k.rod(0xffe6b8,x,y-.015,z,.943*w,.021,.943*w,0,0,0,false)
  for(let i=0;i<17;i++){
    const a=2*Math.PI*i/17
    k.box(i%2?0x49443e:0x393431,x+Math.sin(a)*w*.471,y+.253,z+Math.cos(a)*w*.471,
      .028,.364,.02,a,.216)
  }
}
function tastingBoard(f,x,y,z){
  f.rod(0x99643c,x,y+.013,z,.373,.026,.373)
  f.rod(cream,x,y+.044,z,.098,.038,.098)
  f.rod(0xe5b33a,x,y+.064,z,.084,.013,.084)
  for(let i=0;i<14;i++){
    const angle=i*Math.PI/7
    f.box(cheese[Math.floor(i/3)],x+.13*Math.sin(angle),y+.061,z+.13*Math.cos(angle),
      .04,.068,.064,angle,0,-.224)
  }
  for(let i=0;i<9;i++){
    const angle=i*2.39
    f.ball(berries[i%3],x+.079*Math.cos(angle),y+.047,z+.079*Math.sin(angle),.037,.041,.039)
  }
}

function pot(f,u,v){
  const y=.943
  f.box(black,u,y,v,.486,.056,.442)
  f.rod(0x45474c,u,y+.028,v,.382,.018,.382)
  f.box(0xcc4832,u-.145,y+.032,v+.181,.131,.021,.037)
  f.rod(steel,u,y+.153,v,.351,.221,.348)
  f.rod(0xe1e6e3,u,y+.266,v,.369,.035,.369)
  f.rod(0x696b6c,u,y+.282,v,.338,.011,.338)
  f.rod(0xfff0cc,u,y+.289,v,.331,.007,.331)
  f.box(steel,u+.223,y+.211,v,.114,.032,.031)
  f.box(black,u+.259,y+.211,v,.103,.057,.127)
  f.box(steel,u-.133,y+.211,v+.161,.035,.032,.138,-.694)
  f.box(black,u-.161,y+.211,v+.212,.088,.052,.109)
  for(let j=0;j<7;j++){
    const a=j*2.398
    f.ball(0xe7d2a4,u+.112*Math.sin(a),y+.292,v+.108*Math.cos(a),.019,.008,.024)
  }
}
function utensils(f,u,v,i){
  const y=.913
  f.box(oak,u,y+.014,v,.383,.028,.282)
  f.rod(0xffedda,u,y+.094,v,.126,.133,.124)
  f.rod(0xe2c792,u,y+.166,v,.097,.016,.097)
  f.rod(nut,u,y+.058,v+.106,.058,.356,.057,0,wall)
  for(const s of [-1,1])f.rod(oak,u+.197*s,y+.058,v+.106,.021,.087,.028,0,wall)
  dairy(f,u-.114,y+.029,v-.069,i,3)
}
function workshop(room){
  const {width:w,depth:d}=room
  const x=-3.342,z=.404
  const f=display(room,x,z,wall)
  f.box(carbon,0,.868,0,4.493,.089,1.311)
  f.box(nut,0,.807,0,4.472,.046,1.298)
  for(const s of [-1,1])for(const a of [-1,1]){
    f.box(black,s*2.104,.424,a*.501,.062,.827,.076)
    f.box(0x49413b,s*2.104,.818,a*.501,.117,.037,.119)
  }
  f.block(0,0,4.494,1.36)
  for(let i=-1;i<=1;i++){
    const position=i*1.412
    pot(f,position,.286)
    utensils(f,position-.034,-.423,i+1)
    dairy(f,position+.383,.922,-.013,i+3)
    f.rod(steel,position+.518,.985,-.331,.122,.152,.122)
    for(let j=0;j<4;j++)f.rod(j%2?steel:brass,position+.483+.021*j,1.089,-.345,
      .011,.232,.011,0,.119-.078*j)
    pendant(room,x,z-position)
  }
  // The host and the student face each other across the same counter.
  room.hosts=[
    {x:x+1.142,z,yaw:-wall,job:'cheesemaker',variant:17,clerkName:'Ведущая',speed:0},
    {x:x-1.144,z:z+.184,yaw:wall,job:'student',variant:24,speed:0}
  ]
  const right=display(room,w/2,-1.682,-wall)
  const left=display(room,-w/2,-.512,wall)
  painting(left,'goat',1.646,3.519,2.918)
  painting(right,'moon',1.528,2.683,2.631)
  right.box(nut,3.497,1.658,.035,3.382,1.862,.069)
  pasture(room,w*.5-.076,1.658,1.815,3.239,1.725,-wall)
  for(const s of [-1,1]){
    const u=s*.559
    right.rod(0x95734a,u,1.886,.711,.024,3.062,.024)
    right.box(nut,u,.442,.711,.121,.071,.586)
  }
  right.box(wine,0,.438,.712,1.236,.089,.42)
  right.block(0,.691,1.296,.626)
  for(const s of [-1,1]){
    const x=s*3.539
    for(const a of [-1,1]){
      const px=x+a*1.507
      for(let j=0;j<7;j++)room.kit.box(j%2?wine:0xa32a35,px+j*.081,1.617,d*.5-.256-.038*(j%2),
        .104,2.788,.082,0)
      room.block(px+.23,d/2-.264,.593,.176)
    }
    room.kit.rod(black,x+.211,3.013,d*.5-.331,.027,3.748,.027,0,wall)
  }
}
function tasting(room){
  const x=3.046,z=.923
  const {kit:k}=room
  const f=display(room,x,z)
  f.box(nut,0,.771,0,1.251,.072,.895)
  f.box(0x573827,0,.738,0,1.176,.059,.841)
  f.rod(black,0,.389,0,.103,.736,.103)
  f.rod(black,0,.051,0,.538,.076,.537)
  f.block(0,0,1.269,1.916)
  tastingBoard(f,0,.809,0)
  for(const s of [-1,1]){
    const v=s*.686
    for(const a of [-1,1])for(const b of [-1,1]){
      f.box(nut,.154*a,.231,v+.159*b,.031,.451,.033,0,-a*.061,.063*b)
    }
    f.box(ivory,0,.445,v,.481,.081,.433)
    f.box(green,0,.739,v+s*.225,.432,.492,.043,0,0,.093*s)
    for(let i=0;i<4;i++)f.box(0x446454,(i-1.5)*.084,.751,v+s*.251,.035,.357,.014,0,0,.094*s)
    f.rod(ivory,.039*s,.821,.287*s,.196,.016,.196)
    f.box(cheese[s>0?1:4],.031*s,.846,.273*s,.067,.042,.049,-.27)
    f.rod(0x7d333e,.074*s,.847,.319*s,.023,.047,.021)
    for(let i=0;i<2;i++)f.box(cream,.441*s,.815,.192*s,.193,.011,.176,-i*.132)
  }
  room.waiting=[-1,1].map((s,i)=>({
    x,z:z+s*.686,yaw:s>0?0:Math.PI,seated:.485,phase:1.824*i,speed:0,variant:i?25:0,
    table:{snack:true,side:s,height:.809,distance:.686,lemon:true}
  }))
  pendant(room,x,z,2.209)
  // Low shelf for tasting guides and a stylised cut cheese model.
  const g=display(room,x,3.407)
  g.box(nut,0,.485,0,1.735,.899,.512)
  g.box(oak,0,.944,0,1.782,.057,.532)
  const colors=[wine,green,nut,0x4c6037,0xa48a58]
  for(let j=0;j<18;j++){
    const h=.29+.013*(j%4)
    g.box(colors[j%5],(j-8.5)*.081,.601,.268,.067,h,.088)
    g.box(gold,(j-8.5)*.081,.691,.321,.047,.018,.018)
  }
  for(let i=-1;i<=1;i++)tastingBoard(g,.512*i,.976,.011)
  g.block(0,0,1.816,.654)
  const goldShade=0xbe8f38
  k.box(goldShade,x,1.335,3.192,.02,.69,.035)
  k.box(green,x,1.539,3.192,1.227,.348,.039)
  g.label('tasting',238,69,(c,W,H)=>{
    c.fillStyle=css(green);c.fillRect(0,0,W,H)
    text(c,'ДЕГУСТАЦИЯ',W*.5,H*.59,W*.932,'bold 28px Georgia')
  },0,1.539,-.191,1.206,.342,false)
}
function counter(room){
  const {height:h,depth:d,width:w,kit:k}=room
  const back=-d/2
  desk(room,nut,0x3c3028,2.659)
  const f=display(room,0,back)
  for(let j=0;j<29;j++)k.box(j%2?0x744030:nut,(j-14)*.089,.451,room.zCounter+.39,.079,.593,.028)
  board(f,0,1.677,.093,1.537,1.219,'studio')
  const side=w*.5
  const title=room.scene.name.toLocaleUpperCase('ru')
  plankSign(room,0,2.783,back+.151,3.31,.602,0,title,green)
  for(const s of [-1,1]){
    const x=s*(side-2.861)
    dairyCabinet(room,display(room,x,back),1.983,s+1,s<0?1:0)
    const f=display(room,s*(side-.936),back)
    f.box(green,0,1.574,.106,1.594,2.967,.177)
    for(let i=0;i<4;i++){
      const y=.603+.497*i
      f.box(nut,0,y,.248,1.495,.049,.289)
      for(let j=-2;j<=2;j++)bottle(f,j*.258,y+.028,.267,j+i+3)
    }
    f.block(0,.24,1.631,.435)
    for(let j=0;j<6;j++){
      const z=back+.726+j*1.813
      k.rod(steel,1.341*s,h-.078,z,.156,.085,.156)
      k.lamp(0xfff4dd,1.341*s,h-.131,z,.101,.031,.101)
    }
  }
  for(let i=0;i<2;i++){
    const f=display(room,-.945+i*1.745,room.zCounter)
    tastingBoard(f,0,1.011,.092)
  }
}
export function cheeseClass(room){
  counter(room)
  workshop(room)
  tasting(room)
  room.objects=[
    {x:-1.33,z:.321,ground:0,prompt:'Прочитать о сыре',caption:'«Горный орёл» делают из коровьего молока. Это молодой сыр. До старости он у гостей обычно не доживает.'},
    {x:1.51,z:2.77,ground:0,prompt:'Заглянуть в меню',caption:'Дегустация у стойки. В меню мягкий сыр, твёрдый сыр и одно очень трудное решение.'},
    {x:room.width/2-1.863,z:-1.681,ground:0,prompt:'Прочитать записку',caption:'На качелях кто-то оставил записку. «Увидимся завтра в семь. Если качели заняты, буду ждать у козы».'}
  ]
  closeGlass(room)
}
