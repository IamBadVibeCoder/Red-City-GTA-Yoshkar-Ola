import {text,css} from './press.js'
import {pan} from './food-line.js'
import {glass,closeGlass} from './food-cases.js'
import {localMenu} from './refreshment.js'
import {board} from './food-supermarket-front.js'
import {display} from './retail-fixtures.js'
import {register,bottle} from './food-display.js'
import {tableService} from './restaurant-meal.js'

const pi=Math.PI,both=[-1,1]
const red=0xb42b22,poppy=0xb7242a,peach=0xc26437,milk=0xfcf5e1,oak=0xcc894e
const steel=0x9ca6a6,black=0x2d2726,charcoal=0x454547,grass=0x618035
export function cafeteriaProfile(d,t){
  if(t?.name!=='Народная столовая'||t.type!=='cafe')return
  if(t.mashin63==='canteen')return {family:'food',code:'narod',menu:'canteen',route:'table',
    line:'canteen63',evidence:'hall',w:11.83,d:15.774,h:3.287,accent:0x758953,grid:.602,linear:true,blind:false,
    rib:0xbdb7a9,color:0xe9e5d6,tiles:0xd9cfaf,ceiling:0xf2f1e9}
  const bottom=d.id===1087
  return {family:'food',code:'narod',menu:'canteen',route:'table',evidence:'chain',w:bottom?11.27:14.36,
    d:bottom?15.57:16.86,h:bottom?3.245:3.644,accent:red,grid:.629,linear:true,blind:bottom,
    rib:0xbdb7a9,color:0xe9dab2,tiles:0xe2dbce,ceiling:0xedece2}
}

function card(f,items,x,y,v,title,index,green){
  const w=2.399
  f.box(black,x,y,v,w+.114,.982,.065)
  f.label('narod'+index,364,151,(g,W,H)=>{
    g.fillStyle=green?'#262b31':'#feeed8';g.fillRect(0,0,W,H)
    g.fillStyle=green?'#526b3e':'#a5211f';g.fillRect(0,0,W,37)
    text(g,title,19,21,W-44,'bold 24px Arial',milk,'left')
    for(let i=0;i<4;i++){
      const row=items[i],dy=i*26
      if(!row)continue
      text(g,row.title,19,54+dy,W*.688,'bold 18px Arial',green?milk:black,'left')
      text(g,row.price+' ₽',W-14,54+dy,W*.213,'bold 19px Arial',green?0xf8d75d:red,'right')
    }
  },x,y,v+.036,w,.911,false)
}

function service(r){
  const {kit:k,width:w,depth:d,zCounter:z}=r
  const green=r.profile.line==='canteen63',red=green?0x637b49:0xb42b22,poppy=green?0x49543d:0xb7242a
  const wall=-d/2,range=Math.min(5.017,w*.5-1.42),f=display(r,0,z)
  const items=localMenu({room:r,tenant:r.tenant})
  const caseWidth=(range-.68)*.5
  const stock=[
    ['Салаты',['Салаты'],[6,5,7,2],-1,1],['К чаю',['Чай и морс','Из печи'],[4,10,4,10],-1,0],
    ['Супы и второе',['Обеды'],[8,1,0,3],1,0],['Горячее',['Обеды'],[2,0,1,3],1,1]
  ]
  f.box(red,0,.453,0,range*2,.851,.872)
  f.box(steel,0,.865,0,range*2+.041,.06,.925)
  f.box(steel,0,.099,0,2*range,.139,.911)
  for(let i=0,n=Math.round(range*3.1);i<n;i++){
    const u=((i+.5)/n-.5)*range*2
    f.box(green?0xa9aea9:0x9b2622,u,.497,.444,range*2/n-.008,.622,.016)
    f.box(green?0x727978:0xc14c3a,u,.169,.452,range*2/n-.006,.048,.009)
  }
  f.block(0,.039,2*range,.974)
  f.box(steel,0,.917,.001,1.365,.197,.884)
  register(k,-.263,1.017,z-.077)
  for(let i=0;i<6;i++)f.box(poppy,.397,1.025+i*.026,.104,.366,.032,.458)
  board(r,'КАССА',0,.513,z+.471,1.318,.35,red,0,'#fff',true)
  const rear=display(r,0,wall+.076)
  for(const s of both){
    const u=s*(range-.223)
    for(let j=0;j<4;j++){
      const y=.516+j*.381
      rear.box(steel,u,y,.163,1.21,.035,.347)
      for(let i=0;i<6;i++)bottle(k,u+(i-2.5)*.167,y+.021,wall+.281,i+j)
    }
    rear.block(u,.164,1.22,.397)
    for(const offset of [.51,.641,.764])f.box(steel,s*(range+.68)*.5,.809,offset,range-.68,.025,.023)
    for(const a of [.769,range*2/3,range-.082]){
      f.box(steel,a*s,.794,.611,.041,.039,.368)
      f.box(steel,a*s,1.17,.304,.028,.688,.031)
    }
    f.block(s*(range+.68)*.5,.613,range-.68,.366)
  }
  for(const [i,[name,sections,choices,s,col]] of stock.entries()){
    const x=s*(.68+caseWidth*(.5+col))
    const rangeOf=items.filter(o=>sections.includes(o.section)).slice(i===3?4:0)
    const n=4,gap=caseWidth/n
    for(let a=0;a<n;a++){
      pan(f,x+(a-1.5)*gap,.197,gap,choices[a])
      pan(f,x+(a-1.5)*gap,-.184,gap,choices[(a+2)%n])
    }
    card(rear,rangeOf,(i-1.5)*2.557,2.273,.229,name,i,green)
    f.box(steel,x,1.498,.031,caseWidth-.019,.053,.817)
    f.lamp(0xffefd7,x,1.456,.321,caseWidth-.028,.019,.082)
    const a=caseWidth*.5-.023
    glass(r,[[-a,.926,.391],[a,.926,.391],[a,1.474,.374],[-a,1.474,.374]].map(([u,y,v])=>f.point(u+x,y,v)))
    board(r,name,x,.628,z+.483,caseWidth-.18,.166,red,0,'#fff',true)
    if(i===3)continue
    // Keep service points clear of each other and of the main cashier.
    const u=i===2?range*.645:s*(.931+caseWidth*(.574+col))
    ;(r.objects??=[]).push({x:u,z:z+1.548,ground:0,station:'screen',menu:'cafeteria',sections,
      seller:r.tenant,prompt:'Раздача · '+name,read(g){g.ui.counter(this);return ''}})
  }
  closeGlass(r)
}

function littleTable(r,x,z,guests,hero){
  const {kit:k}=r,green=r.profile.line==='canteen63'
  const peach=green?(z<0?0xcbb994:0xf7f5eb):0xc26437
  const oak=green?((z>0)===(x>0)?0x699248:0xc4c6bf):0xcc894e
  const steel=green?0x414342:0x9ca6a6,poppy=green?0x5e733b:0xb7242a
  k.box(peach,x,.772,z,1.085,.066,.813)
  k.box(oak,x,.739,z,1.094,.019,.819)
  for(const s of both){
    for(const a of both)k.rod(steel,x+.452*s,.373,z+.332*a,.054,.744,.054)
    const q=z+.695*s
    for(const b of both){
      k.rod(steel,x+.191*b,.237,q-.16*s,.026,.477,.026)
      k.rod(steel,x+.191*b,.476,q+.17*s,.026,.96,.026)
      k.rod(steel,x+.191*b,.448,q,.023,.387,.023,0,0,pi/2)
    }
    k.box(oak,x,.457,q,.39,.042,.389)
    k.box(oak,x,.757,q+.173*s,.363,.353,.054)
    k.ball(oak,x,.906,q+.171*s,.352,.177,.054)
    if(guests){
      k.box(poppy,x,.82,z+s*.196,.51,.027,.369)
      k.rod(milk,x-.043,.842,z+s*.191,.258,.019,.258)
      k.ball(s>0?0xc78337:0xb33824,x-.043,.874,z+s*.201,.188,.064,.186)
      k.rod(cream,x+.149,.896,z+s*.199,.093,.132,.093)
      k.rod(0x9c5e22,x+.149,.964,z+s*.199,.082,.008,.082)
      ;(r.waiting??=[]).push({x,z:z+s*.673,yaw:s>0?0:pi,seated:.477,speed:0,
        phase:z*1.94+s,variant:guests[s===1?1:0],table:{snack:false,side:s,height:.828,distance:.673}})
    }
  }
  if(hero){
    k.box(poppy,x,.814,z+.169,.489,.018,.394)
    tableService(r,x,z,.824,true)
  }
  if(!hero){
    k.box(0xb7272a,x+.399,.887,z,.142,.159,.124)
    k.box(milk,x+.399,.953,z,.139,.064,.099)
    for(let i=0;i<2;i++){
      const u=x+.379+i*.083
      k.rod(i===1?0x655245:milk,u,.861,z+.141,.065,.114,.065)
      k.rod(steel,u,.921,z+.141,.063,.029,.063)
    }
  }
  r.block(x,z,1.11,1.941)
}
const cream=0xf5ebdf
function ribbon(k,x,y,z,w,h){
  k.box(red,x,y,z,w,h,.032)
  for(let i=-1;i<=1;i++){
    const u=x+w*.291*i
    for(const side of both)k.box(milk,u,y+.051*side,z+.021,.111,.111,.014,0,pi*.25)
  }
}

export function buffet(r){
  service(r)
  if(r.profile.line==='canteen63')return greenHall(r)
  const {kit:k,width:w,height:h,depth:d}=r
  const narrow=w<12.5
  const cols=narrow?5:6,rows=narrow?6:7
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=w*((i+.5)/cols-.5),z=d*((j+.5)/rows-.5)
    k.box(steel,x,h-.039,z,.713,.067,.712)
    k.lamp(0xfffefa,x,h-.078,z,.654,.024,.657)
  }
  k.box(steel,0,h-.121,0,.648,.242,d-.138)
  for(const s of both){
    const side=s*(w/2-.063)
    k.box(red,side,.481,0,.083,.891,d-.241)
    k.box(milk,side,.938,0,.122,.083,d-.237)
    for(let i=0;i<4;i++){
      const p=1.722+i*1.472
      k.box(milk,side,1.954,p,.098,.983,1.259)
      board(r,['Супы','Салаты','К чаю','Выпечка'][i],side-.073*s,1.957,p,1.194,.82,red,-s*pi/2,'#fff',true)
    }
    const half=w*.5,edge=half-.983
    for(let j=0;j<3;j++){
      const z=2.799*j-.598
      littleTable(r,s*edge,z,j===0&&s===1?[2,7]:null,false)
    }
    const x=s*2.39
    for(let j=0;j<3;j++){
      const z=2.818*j-.822
      littleTable(r,x,z,j===1&&s===-1?[22,29]:null,s===1&&j===1)
    }
    const u=s*(half-1.955)
    k.box(0xe9e0ca,u,h*.5,-1.89,.412,h,.497)
    k.box(0xc1352a,u,.587,-1.89,.423,1.174,.51)
    k.box(0xc1352a,u,1.942,-1.89,.422,.822,.506)
    ribbon(k,u,1.935,-1.619,.457,.28)
  }
}

// Машиностроителей, 79. The service line is continuous. A patterned
// dado, pale greens and two zig-zag strips distinguish this dining room.
function greenHall(r){
  const {kit:k,width:w,height:h,depth:d}=r
  const wall=-d/2,green=0x789565,plank=0x99765d
  k.box(0xb4c59f,0,h*.5,wall+.017,w-.106,h-.083,.034)
  const ceramic=[0x99978c,0xcebba8,0xa9a8a0,0xeee7d7,0xbdb5ad]
  for(let j=0;j<4;j++)for(let i=0;i<31;i++){
    const pitch=(w-.16)/31,x=(i-15)*pitch
    k.box(ceramic[(3*i+j*i+j)%5],x,.184+j*.364,wall+.048,pitch-.006,.357,.026)
  }
  for(const s of both){
    const x=s*(w/2-.078),yaw=-s*pi*.5
    k.box(0xb5c59f,x,h/2,-d*.327,.098,h-.05,d*.336)
    for(let i=0;i<11;i++)for(let j=0;j<4;j++){
      const c=ceramic[(Math.round(i*i*.483)+j*2)%5],z=wall+.321+i*.449
      k.box(c,x-s*.067,.196+j*.388,z,.031,.381,.443)
    }
    const f=display(r,x,2.427,yaw)
    for(const i of [-1,0,1]){
      const u=i*2.86,paint=i===0?green:plank
      f.box(0x645b49,u,1.881,.006,1.803,1.571,.079)
      for(let j=-9;j<=9;j++)f.box(j%2?(i===0?0x607a58:0xb49170):paint,u,1.88+j*.078,.066,1.746,.068,.071)
      for(const a of both)f.box(0xd0bda6,u+a*.872,1.882,.089,.059,1.606,.057)
    }
    const u=s*3.436,z=-2.347
    k.box(0xb9c7aa,u,h/2,z,1.137,h,.386)
    for(let j=0;j<14;j++){
      const c=ceramic[(j+(s>0?1:0))%5]
      for(const a of both)k.box(c,u+.267*a,.519+.158*j,z+.221,.471,.117,.086,0,-.339*a)
    }
    k.box(plank,u,1.961,z+.312,.821,.869,.134)
    k.box(0x654730,u,1.979,z+.394,.743,.761,.042)
    for(const v of [-1,1])k.box(0xb99c7e,u,1.914+v*.154,z+.448,.773,.038,.086)
    // Paired diagonal LED strips with a dark channel behind the diffuser.
    const n=9,run=(d-.684)/n,span=1.281,theta=Math.atan2(span,run)
    for(let j=0;j<n;j++){
      const v=-d/2+.342+run*(j+.5),turn=theta*(j%2?-1:1)*s,len=Math.hypot(run,span)
      k.box(0x494848,s*2.093,h-.089,v,.105,.093,len+.031,turn)
      k.lamp(0xfff9d4,s*2.093,h-.141,v,.084,.026,len+.027,turn)
    }
    for(let j=0;j<5;j++){
      const v=d*(j-2)/5
      k.box(0xc4c6bc,s*4.479,h-.049,v,.598,.068,.621)
      k.lamp(0xe4eff7,s*4.479,h-.093,v,.562,.026,.574)
    }
    for(let j=0;j<3;j++){
      littleTable(r,s*(w*.5-.996),.026+j*2.73,j===0&&s===1?[2,7]:null,false)
      littleTable(r,s*2.179,-.201+j*2.754,j===1&&s===-1?[22,29]:null,s===1&&j===1)
    }
    r.block(u,z,1.164,.632)
  }
}
