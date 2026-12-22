import {display} from './retail-fixtures.js'
import {plant,pendant} from './food-display.js'
import {counter,plaque,cabinet} from './hardware-desk.js'
import {cabinets} from './hardware-room.js'
import {sampleRack} from './hardware-windows.js'
import {plankRack} from './hardware-finish.js'
import {fabricsFor,wood,honey,ink,metal,linen,rug,panel,printWall,cushion,fabrics} from './decor-soft.js'
import {bedroom,wrapped,sofa,settee,dining,showcase} from './decor-suite.js'
import {fabricWall,fittings,drapes,textiles,carpet,sewDesk,household} from './decor-textile.js'

const half=Math.PI*.5,paper=0xece9df,walnut=0x613d29
const signs={sofa:'ДИВАНЫ И КРЕСЛА',classic:'МЕБЕЛЬ ИЗ МАССИВА',living:'МЕБЕЛЬ ДЛЯ ДОМА',bedding:'МАТРАСЫ • ПОДУШКИ',
  kitchen:'ПРОЕКТИРОВАНИЕ КУХНИ',workshop:'МЕБЕЛЬНАЯ МАСТЕРСКАЯ',fittings:'МЕБЕЛЬНАЯ ФУРНИТУРА',
  timber:'ИЗДЕЛИЯ ИЗ ДЕРЕВА',textile:'ТКАНИ И НИТКИ',sewing:'ШВЕЙНЫЕ МАШИНЫ',curtain:'САЛОН ШТОР',
  rug:'КОВРЫ И ДОРОЖКИ',linen:'ТЕКСТИЛЬ ДЛЯ ДОМА',crockery:'ПОСУДА И ДЕКОР'}
function notice(f,p,w,word){
  const color=p.code==='pinsk'?0x72422d:p.accent
  plaque(f,0,2.567,.106,w,.318,word,color)
}
function stool(f,x,z,c){
  f.rod(ink,x,.095,z,.427,.088,.427)
  f.rod(metal,x,.417,z,.057,.707,.057)
  f.rod(c,x,.768,z,.427,.093,.422)
  f.rod(metal,x,.27,z,.258,.024,.264)
}
function island(g,f,live){
  const c=g.room.profile.code==='viteks'?0x363839:paper
  f.box(ink,0,.112,.53,1.872,.163,.933)
  f.box(c,0,.542,.522,1.935,.828,.991)
  f.box(honey,0,.988,.506,2.103,.076,1.092)
  f.box(ink,0,.634,1.017,1.483,.467,.017)
  for(let i=0;i<5;i++){
    const u=(i-2)*.295
    f.box(walnut,u,.281,1.021,.285,.236,.037)
    panel(g,f,u,.279,1.043,.266,.221,c,live)
  }
  for(const s of [-1,1]){
    stool(f,.574*s,1.419,walnut)
    f.rod(paper,.553*s,1.055,.759,.359,.039,.357)
    f.rod(0xcfd4d2,.553*s,1.081,.759,.277,.021,.273)
  }
  f.rod(ink,0,1.161,.326,.124,.266,.124)
  f.ball(ink,0,1.036,.324,.132,.102,.136)
  for(let i=0;i<6;i++)f.ball(i%2?0xa35f62:0xd19b7c,.063*Math.sin(i),1.335+(i%3)*.039,.332+.059*Math.cos(i),.126,.132,.119)
  f.block(0,.808,2.202,1.697)
}

function coffee(f,seed){
  const c=seed%2?0xc09265:walnut
  if(seed%3===0){
    f.rod(ink,0,.242,.337,.214,.419,.214)
    f.rod(ink,0,.057,.337,.453,.053,.452)
    f.rod(c,0,.446,.338,.809,.061,.799)
  }else{
    f.box(c,0,.447,.321,1.053,.066,.633)
    for(const s of [-1,1])for(const v of [.076,.59])f.box(ink,s*.426,.213,v,.042,.444,.042,0,.138*s)
  }
  f.box(paper,0,.491,.397,.291,.034,.268,-.238)
  f.box(0x567775,0,.511,.397,.281,.008,.258,-.238)
  f.block(0,.325,1.073,.717)
}
function rocker(f,seed){
  const c=seed%2?wood:honey
  // Curved rockers and the angled back follow the local catalogue type.
  for(const s of [-1,1]){
    for(let j=-4;j<=4;j++){
      const a=j*.145
      f.box(c,s*.287,.039+.751*(1-Math.cos(a)),.566+.87*Math.sin(a),.068,.057,.142,0,0,-a)
    }
    f.box(c,s*.284,.406,.31,.061,.647,.06,0,0,.194)
    f.box(c,s*.284,.407,.797,.064,.582,.068,0,0,-.196)
    f.box(c,s*.289,.709,.539,.106,.064,.711,0,0,-.121)
  }
  for(let j=0;j<8;j++){
    f.box(c,0,.487-.059*j*.182,.884-.081*j,.521,.048,.077,0,0,-.127)
    f.box(c,0,.484+.088*j,.343-.038*j,.546,.079,.047,0,0,-.396)
  }
  f.block(0,.549,.73,1.126)
}
function islandPair(g,f,seed,side){
  const {mode,code}=g.room.profile
  if(mode==='bedding'){
    if(side<0)wrapped(g,f,seed)
    else bedroom(g,f,seed+1,false,false,false,code==='matras')
  }else if(mode==='classic'||mode==='living'){
    if(side<0)sofa(g,f,seed,false,false)
    else dining(g,f,seed)
  }else if(mode==='kitchen'){
    if(side<0){
      dining(g,f,seed)
      const [x,,z]=f.point(0,0,.966)
      pendant(g.room.kit,x,g.room.height,z,honey,2.041,true)
    }else island(g,f,false)
  }else if(mode==='workshop'){
    const c=seed%2?0xb39772:0xd0b694
    f.box(0x656963,0,.406,.488,1.718,.81,.79)
    f.box(0x313836,0,.852,.49,1.907,.089,.924)
    for(let i=0;i<5;i++){
      f.box(c,0,.911+i*.039,.51,1.689,.038,.761)
      f.box(paper,.469,.91+i*.039,.891,.256,.025,.02)
    }
    f.block(0,.491,1.937,.979)
  }else if(mode==='sofa'){
    sofa(g,f,seed,false,false,side<0)
    if(side>0)rug(f,0,1.892,2.371,1.278,seed)
  }else if(mode==='timber'){
    if(side<0)rocker(f,seed)
    else dining(g,f,seed)
  }else if(mode==='curtain'||mode==='linen'){
    if(side<0)coffee(f,seed)
    else sofa(g,f,seed,false,true)
  }else if(mode==='sewing'||mode==='textile')sewDesk(g,f,seed,false)
  else if(mode==='crockery')dining(g,f,seed)
  else if(mode==='rug')carpet(g,f,seed,false)
  else sampleRack(f)
}

function expo(g,side,seed){
  const {width:w,depth:d,profile:p}=g.room
  const x=side*w/2,live=side<0
  const start=d/2-(live?2.667:1.027)
  const span=start+d/2-1.583
  const {mode,code}=p
  const home=mode==='classic'||mode==='living'
  const extra=mode==='kitchen'||mode==='workshop'
  const fabric=['sewing','textile','curtain','linen','rug','fittings','crockery'].includes(mode)
  const size=code==='nagorny'?4:home?3.23:mode==='kitchen'?3.996:mode==='bedding'?1.993:mode==='sofa'?2.501:mode==='curtain'?2.436:2.182
  const n=Math.max(1,Math.floor(span/size))
  for(let i=0;i<n;i++){
    const active=live&&i===0
    const z=start-span*(i+.5)/n,index=seed+i
    const f=display(g.room,x,z,-side*half)
    const sitter=side>0&&i===0
    if(code==='big113'){
      sofa(g,f,live?i%3:4-i%3,active,sitter,i===1)
      if(i%2===0)printWall(f,0,1.949,.067,1.838,.811,index)
    }else if(code==='big53'){
      if(i===0)sofa(g,f,live?0:3,active,sitter)
      else if(i===1)showcase(g,f,index,false,false)
      else{
        cabinets(f,1)
        notice(f,p,2.52,'МОДУЛЬНЫЕ КУХНИ')
      }
    }else if(code==='nagorny'){
      const shade=i===0?0xd9d3ca:live?0x7297aa:i===1?0x727d86:0xd9adaa
      f.box(shade,0,1.521,.021,span/n-.022,3.027,.041)
      if(i===0){
        sofa(g,f,live?1:4,active,sitter,active)
        printWall(f,0,1.853,.074,1.481,.722,index)
      }else if(live)bedroom(g,f,4,false)
      else if(i===1){
        cabinets(f,2)
        notice(f,p,2.52,'МОДУЛЬНЫЕ КУХНИ')
      }else showcase(g,f,index,false,false)
    }else if(mode==='bedding'){
      if(code==='matras'&&i===1){
        if(live)wrapped(g,f,index)
        else bedroom(g,f,index,false,false,false,true)
      }else if(code==='matras'&&i===n-1){
        const narrow=display(g.room,x,z+.298,-side*half)
        bedroom(g,narrow,index,false,true)
        const sideStand=display(g.room,x,z-.664,-side*half)
        cabinet(sideStand,.54,white)
      }else bedroom(g,f,index,active)
    }else if(mode==='sofa'){
      sofa(g,f,index,active,sitter,i===0||index%3===1)
      if(i%2===0)printWall(f,0,1.784,.051,1.241,.684,index)
      if(i===0)rug(f,0,1.832,2.343,1.273,index)
    }else if(home){
      const formal=mode==='classic'
      if(active&&formal||!active&&!sitter&&(index%3===1||i===n-1))showcase(g,f,index,active,formal)
      else if(!active&&!sitter&&index%3===0)bedroom(g,f,index,false,false,formal)
      else{
        sofa(g,f,index,active,sitter,active)
        printWall(f,0,1.808,.067,1.726,.817,index)
        rug(f,0,1.479,2.513,1.423,index)
      }
    }else if(extra){
      if(mode==='workshop'){
        if(i%2===0)plankRack(f,index)
        else fittings(g,f,index,false)
        if(active)panel(g,f,0,.16,.68,1.55,.18,wood,true)
      }else{
        const shade=code==='viteks'?side<0?4:2:code==='white6'?2:code==='verona'?side<0?2:1:index
        cabinets(f,shade)
        if(active){
          for(let j=-2;j<=2;j++){
            const u=j*.748
            if(j!==1)panel(g,f,u,.476,.814,.709,.546,wood,true)
            panel(g,f,u,1.982,.488,.702,.544,wood,true)
          }
        }
        notice(f,p,2.477,index%2?'КУХНИ НА ЗАКАЗ':'ОБРАЗЦЫ ФАСАДОВ')
      }
    }else if(mode==='timber'){
      if(!active&&index%2===0)rocker(f,index)
      else settee(g,f,index)
      printWall(f,0,1.787,.089,1.266,.652,index)
    }else if(fabric){
      if(mode==='sewing'&&(i%2===0||i===1)){
        sewDesk(g,f,index,active)
        printWall(f,0,1.877,.086,1.423,.51,index)
      }else if(mode==='linen')textiles(g,f,index,active)
      else if(mode==='curtain')drapes(g,f,index,active,code==='silk120'&&i%2===1)
      else if(mode==='rug')carpet(g,f,index,active)
      else if(mode==='fittings'||g.room.tenant.type==='haberdashery')fittings(g,f,index,active)
      else if(mode==='crockery')household(g,f,index,active)
      else fabricWall(g,f,index,active)
    }
  }
}

const white=0xe7e2dc
function rear(g,side){
  const {profile:p,width:w,depth:d}=g.room
  const {mode:m,code}=p
  const seed=p.variation+(side>0?5:1)
  const x=side*Math.min(3.616,w*.252)
  const f=display(g.room,x,-d/2)
  if(code==='matras'){
    const frame=display(g.room,side*(w*.25+1.528),-d/2)
    printWall(frame,0,1.851,.117,1.831,1.166,seed)
    const u=side*1.939
    plaque(display(g.room,u,-d/2),0,1.445,.121,.855,.583,'СОН',0x1e5191,'ТОВАРЫ ДЛЯ СНА')
    cabinet(f,1.604,white)
    for(let j=0;j<4;j++)cushion(g,f,0,.987+.156*j,.28,.879,.146,.381,j===2?fabrics[seed%8]:linen)
  }else if(m==='bedding'){
    printWall(f,0,1.873,.164,1.629,.932,seed)
    cabinet(display(g.room,x,-d/2+.029),1.687,seed%2?ink:white)
    for(let j=0;j<3;j++)cushion(g,f,0,1.02+.184*j,.31,1.291,.164,.487,j===2?p.accent:white)
  }else if(m==='living'||m==='classic'){
    if(w>12.5)showcase(g,f,seed,false,m==='classic')
    else{
      cabinet(display(g.room,x,-d/2+.028),1.779,seed%2?wood:white)
      printWall(f,0,1.813,.115,1.491,.819,seed)
    }
  }else if(m==='curtain')fabricWall(g,f,seed)
  else if(m==='textile'||m==='sewing'||m==='fittings')fittings(g,f,seed,false)
  else if(m==='workshop'||m==='kitchen')sampleRack(f)
  else if(m==='sofa')drapes(g,f,seed)
  else if(m==='rug')carpet(g,f,seed,false)
  else if(m==='timber')plankRack(f,seed)
  else if(m==='crockery')household(g,f,seed,false)
  else if(m==='linen')textiles(g,f,seed,false)
}
function layout(g){
  const {width:w,depth:d,height:h,profile:p,zCounter:z,kit:k}=g.room
  const {mode,code}=p
  const long=mode==='classic'&&w>16&&d>18
  if(code==='nagorny'){
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const v=d*((i+.5)/4-.5),u=s*(w/2-2.423)
      k.box(0x28272a,u,h-.074,v,.069,.083,2.91)
      for(const q of [-1,1]){
        k.rod(0x303136,u,h-.184,v+q*.919,.102,.136,.102)
        k.lamp(0xfff9f0,u,h-.254,v+q*.919,.078,.018,.079)
      }
      k.box(0x90918f,s*3.431,h-.046,v,.681,.094,.681)
      k.lamp(0xf9fcff,s*3.431,h-.103,v,.635,.019,.635)
    }
  }
  if(code==='matras'){
    k.box(p.accent,0,2.971,-d/2+.088,w,.305,.154)
    for(const s of [-1,1]){
      k.box(p.accent,s*(w/2-.055),2.971,0,.116,.305,d)
      k.box(0xdac24b,s*(w/2-2.287),.017,0,.042,.012,d-.537)
    }
  }
  if(code==='ormatek')for(const s of [-1,1]){
    const f=display(g.room,s*2.703,d/2-3.891)
    for(const q of [-1,1])f.rod(metal,q*1.182,h-.269,0,.012,.539,.012)
    plaque(f,0,h-.674,0,2.933,.453,'ORMATEK',p.accent)
  }
  if(mode==='workshop'){
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const x=side*w*.269,z=d*((i+.5)/5-.5)
      k.box(ink,x,h-.216,z,.196,.154,2.412)
      k.lamp(0xfefffb,x,h-.295,z,.162,.024,2.301)
      for(const q of [-1,1])k.rod(ink,x,h-.095,z+q*.824,.016,.184,.016)
    }
  }
  for(const s of [-1,1]){
    const seed=p.variation+(s>0?4:2)
    rear(g,s)
    expo(g,s,seed)
    if(code==='big53'){
      const row=display(g.room,s*3.176,2.516)
      sofa(g,row,s>0?1:2)
      coffee(display(g.room,s*3.176,4.089),2)
    }
    if(code==='nagorny'){
      const row=display(g.room,s*3.47,2.041)
      sofa(g,row,s>0?3:6,false,false,s<0)
      const low=display(g.room,s*3.47,4.18)
      coffee(low,s>0?1:2)
      rug(row,0,1.842,2.93,2.366,seed)
    }
    const aisle=w-(mode==='bedding'?4.48:mode==='living'||mode==='classic'?4.312:2.31)
    const span=mode==='sofa'||mode==='living'||mode==='classic'?2.53:2.19
    const x=s*(long?3.96:Math.min(3.376,Math.max(2.262,w*.208)))
    const v=Math.max(z+2.927,Math.min(-.847,-d*.145))
    if(code==='big113'){
      for(const [i,t] of [-3.996,-.988,2.053,5.057].entries()){
        const row=display(g.room,s*3.771,t)
        sofa(g,row,i+(s<0?2:0),false,false,i===1)
        if(i!==3)coffee(display(g.room,s*3.77,t+1.548),i)
      }
    }else if(code==='ormatek'){
      const set=display(g.room,s*1.912,v)
      if(s===-1)wrapped(g,set,seed)
      else bedroom(g,set,seed)
    }else if(code==='matras'){
      const f=display(g.room,s*1.592,s<0?-.761:.353)
      if(s<0){
        f.box(0x29405a,0,.634,0,1.181,1.268,.53)
        for(let i=0;i<5;i++){
          const y=.17+i*.259
          f.box(white,0,y,.354,1.279,.043,.514)
          cushion(g,f,0,y+.116,.38,.831,.177,.483,i%2?0xa9bbc2:paper)
        }
        plaque(f,0,1.526,.101,1.261,.33,'ПОДУШКИ',0x214677)
        f.box(ink,0,1.35,.094,.096,.414,.075)
        f.block(0,.202,1.314,.966)
      }else bedroom(g,f,seed,false,true)
    }else if(aisle>2*(Math.abs(x)+span*.5)+1.342&&d>9){
      const displaySet=display(g.room,x,v)
      islandPair(g,displaySet,seed,s)
      if(long){
        const second=display(g.room,x,2.489)
        if(s<0)bedroom(g,second,seed+1,false,false,true)
        else sofa(g,second,seed,false,true)
        rug(displaySet,0,1.417,2.457,2.211,seed)
      }else if(d>=14.9&&mode==='sofa'&&s>0){
        coffee(display(g.room,x,.711),seed)
      }
    }
    if(w>9.75){
      const u=s*1.943
      plant(k,u,.01,z+.068,1.009,seed%3===1)
      g.room.block(u,z+.068,.474,.447)
    }
  }
}
export function decorRoom(room){
  counter(room,room.tenant?.druzhby68==='multi'?'КОНДИТЕРСКИЕ НАСАДКИ':room.profile.code==='nagorny'?'МЕБЕЛЬГРАД':signs[room.profile.mode],room.width<8.5)
  const cloth=fabricsFor(room)
  layout(cloth)
  cloth.finish()
}
