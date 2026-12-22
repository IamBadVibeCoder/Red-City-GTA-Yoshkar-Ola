import {anglingRoom53} from './angling53.js'
import {display} from './retail-fixtures.js'
import {black,steel,plant,ivory,brass,oak,nut} from './food-display.js'
import {counter,plaque,rest,samples,ticket} from './hardware-desk.js'
import {windows,doorModel,sampleRack} from './hardware-windows.js'
import {lightsRoom} from './hardware-lamps.js'
import {finishes} from './hardware-finish.js'
import {productWall,warehouseRack,drill,mug,pot} from './hardware-goods.js'

const wall=Math.PI/2,white=0xece9df,slate=0x323642,stone=0xb3ada1
const labels={
  pickup:'ЗАБРАТЬ ЗАКАЗ',tools:'ТЕХНИКА • ИНСТРУМЕНТ',fixings:'КРЕПЁЖ',garden:'ТЕХНИКА ДЛЯ ДАЧИ',
  doors:'ДВЕРИ И ФУРНИТУРА',steel:'МЕТАЛЛОПРОКАТ',angling:'РЫБАЛКА',timber:'ДРЕВЕСИНА',
  climate:'КЛИМАТ И ТЕПЛО',home:'ТОВАРЫ ДЛЯ ДОМА',wares:'ХОЗТОВАРЫ',sewing:'ШВЕЙНЫЕ ПРИНАДЛЕЖНОСТИ'
}

function bayLights(room){
  const {kit:k,depth:d,width:w,height:h}=room
  const lines=Math.max(2,Math.floor(w/3.37))
  for(let i=0;i<lines;i++){
    const x=w*((i+.5)/lines-.5)
    k.box(0x474952,x,h-.241,0,.068,.218,d)
    const n=Math.floor(d/2.327)
    for(let j=0;j<n;j++){
      const z=d*((j+.5)/n-.5)
      k.box(black,x,h-.372,z,.309,.137,2.117)
      k.lamp(0xf6fff9,x,h-.451,z,.257,.027,2.021)
    }
  }
}

function trolley(f,c){
  f.block(0,.431,.68,1.046)
  for(const s of [-1,1]){
    for(const n of [-1,1]){
      const x=.232*s,z=.434+.353*n
      f.rod(black,x,.123,z,.205,.048,.205,0,wall)
      f.rod(steel,x,.123,z,.076,.064,.076,0,wall)
      f.box(steel,x,.52,z,.021,.733,.021)
    }
    f.box(steel,s*.236,.206,.437,.052,.044,.791)
    f.box(c,s*.256,.984,.823,.029,.251,.032,0,0,.237)
    for(let i=0;i<5;i++){
      f.box(steel,s*.239,.487+i*.091,.434,.022,.021,.723)
      f.box(steel,0,.487+i*.091,.435+s*.37,.488,.019,.027)
    }
  }
  f.box(steel,0,.468,.434,.477,.042,.729)
  f.box(c,0,1.102,.863,.573,.063,.071)
}
function hang(f,h,color,title){
  for(const s of [-1,1])f.rod(steel,s*1.028,h-.566,0,.03,1.129,.032)
  plaque(f,0,h-1.071,.058,2.627,.562,title,color)
}

function bigStore(room){
  const {width:w,depth:d,height:h,profile:p}=room
  const back=-d/2,wares=p.mode==='home',supply=p.mode==='warehouse'
  const color=p.accent
  counter(room,wares?'КАССА':supply?'СТРОЙМАТЕРИАЛЫ':'ОФОРМЛЕНИЕ')
  for(const side of [-1,1]){
    const x=side*(w*.5-.062),shelves=p.code==='galamart113'?4:wares?3:supply?6:3
    for(let i=0;i<shelves;i++){
      const z=back+2.663+i*2.761
      if(z+1.442>d/2-2.821)break
      const f=display(room,x,z,-side*wall)
      if(supply&&i%3===0)productWall(f,p,i+2,'tools')
      else warehouseRack(f,p,i+p.variation,wares)
    }
    if(supply){
      for(let j=0;j<3;j++){
        const f=display(room,side*(3.836+j*2.737),back)
        warehouseRack(f,p,2+j)
      }
    }
    const inner=supply?2:1,span=supply?4:p.code==='galamart113'?3:2
    for(let j=0;j<inner;j++){
      const u=side*(3.577+j*3.921),edge=back+6.477
      if(Math.abs(u)>w/2-2.13)continue
      for(let i=0;i<span;i++){
        const v=edge+i*2.767
        if(v>d/2-4.018)break
        const f=display(room,u,v,-side*wall)
        const opposite=display(room,u,v,side*wall)
        warehouseRack(f,p,i+j+(side>0?4:1),wares,true)
        if(supply||(i+j)%2===0)warehouseRack(opposite,p,j+i+7,wares,true)
        else productWall(opposite,p,i+1,'wares')
      }
      hang(display(room,u,edge+span*2.69-1.161),h,color,
        (supply?['КРАСКИ','САД','ИНСТРУМЕНТ','ДЛЯ ДОМА']:['КУХНЯ','ХОЗТОВАРЫ'])[j+(side>0?inner:0)])
    }
    const xBasket=Math.min(w/2-1.54,supply?4.741:2.673)
    trolley(display(room,side*xBasket,d*.5-2.574),color)
    if(supply)trolley(display(room,side*(xBasket+.841),d*.5-2.574),color)
    if(wares){
      const till=display(room,side*2.494,room.zCounter-.019)
      till.box(color,0,.504,0,1.877,.953,.791)
      till.box(ink,0,1.019,0,1.935,.078,.847)
      till.box(ink,-.372,1.252,0,.423,.271,.063)
      till.lamp(0x7eaa84,-.372,1.259,.034,.338,.127,.013)
      till.box(steel,-.372,1.115,0,.076,.135,.041)
      till.block(0,0,2.039,.944)
      plaque(till,0,.662,.422,1.418,.287,'КАССА 0'+(side<0?'1':'3'),color)
    }
  }
}
const ink=0x272929
function booth(room,p){
  const f=display(room,-room.width*.5,room.zCounter+.397,wall)
  f.box(p.accent,0,.511,.32,1.774,.977,.61)
  f.box(p.accent,0,1.381,.085,1.774,.824,.161)
  f.box(steel,0,1.038,.311,1.806,.041,.641)
  plaque(f,0,1.557,.178,1.731,.318,'ПРОВЕРКА',p.accent)
  for(const s of [-1,1]){
    f.box(white,s*.491,1.232,.177,.299,.138,.049)
    f.box(steel,s*.491,1.232,.203,.081,.069,.028)
  }
  drill(f,-.359,1.059,.391,0xd18f25)
  f.block(0,.356,1.868,.707)
  const tool=display(room,-room.width/2+.294,room.zCounter+1.836,wall)
  tool.box(white,0,.511,.13,.442,.996,.421)
  tool.box(slate,0,.752,.331,.312,.264,.051)
  tool.rod(0x75b1ca,0,1.229,.128,.362,.466,.362)
  tool.block(0,.117,.459,.471)
  // The left-hand aisle ends at a rack between the cooler and the colour stand.
  if(room.depth>8.54)productWall(display(room,-room.width/2,.854,wall),p,3,'fixings')
  for(const side of [-1,1]){
    const f=display(room,side*(room.width/2-1.094),-room.depth/2)
    productWall(f,p,side+3,'tools')
  }
}
function frontStand(room,x,z,mode,seed=1){
  const f=display(room,x,z)
  f.box(0x4a4b50,0,.472,0,1.484,.868,.917)
  f.box(0xf0f0ea,0,.947,0,1.526,.089,.924)
  f.block(0,0,1.557,.956)
  if(mode==='garden'||mode==='tools'||mode==='fixings'){
    for(let j=0;j<3;j++)drill(f,(j-1)*.477,1.008,.111,seed%2?0x2a667e:0xcb5a23)
  }else if(mode==='sewing'){
    f.box(ivory,0,1.063,.033,.753,.118,.398)
    f.box(ivory,.259,1.349,.024,.195,.518,.326)
    f.box(ivory,-.023,1.592,.024,.731,.204,.309)
    f.rod(steel,-.281,1.326,.051,.017,.427,.02)
    f.box(0xb05963,.046,1.599,.189,.263,.083,.01)
    f.rod(steel,.391,1.529,.041,.141,.129,.15,0,wall)
  }else if(mode==='angling'){
    f.box(oak,0,1.036,.143,1.34,.116,.327)
    for(let i=-5;i<=5;i++){
      const u=i*.11
      f.rod(i%2?brass:ivory,u,1.201,.136,.04,.329,.043)
      f.rod(0xea3c17,u,1.359,.136,.047,.061,.045)
    }
  }else{
    for(let i=0;i<4;i++)pot(f,.331*(i-1.5),1.004,-.178,i)
    for(let i=0;i<7;i++)mug(f,.18*(i-3),1.004,.27,i)
  }
  plaque(f,0,.617,.476,1.289,.287,'ПРЕДЛОЖЕНИЕ',room.profile.accent)
}
function regular(room){
  const {profile:p,depth:d,width:w}=room
  const mode=p.mode,pick=mode==='pickup',back=-d/2
  counter(room,p.code==='rus70'?'РУСКЛИМАТ':labels[mode],pick)
  if(pick)booth(room,p)
  for(const s of [-1,1]){
    if(pick&&s===-1)continue
    const front=d/2-(s>0?1.165:2.611)
    const rear=back+1.196
    const span=front-rear,n=Math.max(1,Math.floor(span/2.232))
    const row=(i)=>display(room,s*w/2,rear+span*((i+.5)/n),-s*wall)
    for(let i=0;i<n;i++){
      const seed=i+2+(s>0?4:0)+p.variation
      if(pick&&i===n-1){
        rest(room,1,w*.5-.389,rear+span*((i+.5)/n)+.123,p.accent,12)
        continue
      }
      const kind=mode==='pickup'?'tools':mode==='garden'&&s>0&&i!==1?'tools':mode
      productWall(row(i),p,seed,kind)
    }
    if(!pick){
      const rear=display(room,s*(w*.5-1.586),back)
      productWall(rear,p,(s>0?3:2)+p.variation,mode==='garden'?'tools':mode)
    }
  }
  if(!pick&&w>7.398){
    const type=['timber','climate','steel'].includes(mode)?'tools':mode
    frontStand(room,-2.36,.71,type,p.variation)
    if(w>9.231&&mode!=='angling'){
      if(mode==='garden')productWall(display(room,2.524,.563,-wall),p,p.variation,mode)
      else frontStand(room,2.373,.814,type,p.variation+1)
    }
  }
}
function doors(room){
  const {width:w,depth:d,profile:p}=room
  const back=-d/2
  counter(room,labels.doors)
  for(const s of [-1,1]){
    const start=back+1.067,n=Math.floor((d-3.676)/1.452)
    for(let i=0;i<n;i++){
      const f=display(room,s*w/2,start+1.461*(i+.5),-s*wall)
      doorModel(f,i+p.variation+(s<0?2:0))
    }
    for(let i=0;i<2;i++){
      const f=display(room,s*(w/2-1.137-i*1.476),back)
      doorModel(f,i+p.variation+(s<0?1:0))
    }
    sampleRack(display(room,s*2.53,1.128))
    plant(room.kit,s*2.717,.013,.024,1.212)
    room.block(s*2.717,.024,.529,.541)
  }
}
export function cabinets(f,seed=0){
  const colors=[0x3c4746,0xc0ad95,0xe1e0d9,0x44332f,0x686f75,0x495747]
  const color=colors[seed%6],work=seed%2?stone:oak
  const trim=seed%2?steel:brass
  f.box(0x4c4946,0,.089,.398,3.713,.138,.671)
  f.box(ink,0,.493,.422,3.761,.775,.697)
  f.box(work,0,.917,.432,3.811,.09,.781)
  f.box(white,0,1.243,.096,3.751,.553,.181)
  f.lamp(0xffeaac,0,1.562,.321,3.653,.022,.137)
  for(let i=-2;i<=2;i++){
    const u=i*.748
    if(i===1){
      f.box(black,u,.489,.791,.731,.697,.065)
      f.box(0x41494b,u,.492,.829,.656,.468,.012)
      f.box(steel,u,.685,.849,.618,.024,.032)
      for(let j=-1;j<=1;j++)f.rod(steel,u+.21*j,.773,.836,.042,.039,.037,0,0,wall)
      for(const s of [-1,1])for(const a of [-1,1]){
        f.rod(ink,u+.168*s,.976,.43+a*.16,.257,.031,.253)
        f.rod(steel,u+.168*s,.999,.43+a*.16,.215,.014,.206)
      }
      pot(f,u+.161,1.011,.568,4)
    }else{
      f.box(color,u,.505,.792,.734,.699,.039)
      f.box(trim,u,.771,.839,.281,.021,.042)
    }
    f.box(color,u,1.926,.274,.734,.703,.422)
    f.box(trim,u,1.672,.492,.309,.019,.037)
  }
  f.box(steel,-.641,.978,.429,.612,.048,.517)
  f.box(0x677577,-.641,.998,.434,.569,.019,.486)
  f.rod(steel,-.641,1.177,.172,.028,.403,.029)
  f.rod(steel,-.641,1.368,.271,.029,.214,.027,0,0,wall)
  f.rod(steel,-.641,1.338,.376,.029,.079,.027)
  for(let i=0;i<3;i++)mug(f,.02+.155*i,.972,.326,i+2)
  f.block(0,.445,3.844,.941)
}
function kitchen(room){
  const {width:w,depth:d,profile:p}=room
  counter(room,'ПРОЕКТ КУХНИ')
  for(const s of [-1,1]){
    cabinets(display(room,s*w/2,-.373,-s*wall),p.variation+(s>0?3:0))
    sampleRack(display(room,s*(w/2-1.434),-d/2))
    if(s>0)rest(room,1,w/2-.514,d/2-1.658,0x80695d,16)
    else frontStand(room,-2.136,.767,'wares')
  }
}
export function hardwareRoom(room){
  const {mode,code}=room.profile
  if(room.profile.angling)return anglingRoom53(room)
  if(room.profile.linear&&mode!=='lamps')bayLights(room)
  if(mode==='window')windows(room)
  else if(mode==='lamps')lightsRoom(room)
  else if(mode==='finish'||mode==='paint'||mode==='bath')finishes(room)
  else if(mode==='doors')doors(room)
  else if(mode==='kitchen')kitchen(room)
  else if(mode==='warehouse'||mode==='home')bigStore(room)
  else regular(room)
  samples(room,mode,-room.width/2,room.depth/2-1.722)
  if(code==='p11'||code==='k34')room.waiting[0].phone=true
}
