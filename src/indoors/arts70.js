import {display} from './retail-fixtures.js'
import {etudes} from './music-room.js'
import {lecture} from './campus-slides.js'
import {text} from './press.js'

const ivory=0xefe9db,gold=0xaf904e,navy=0x394b66,oak=0xcfad7d,ink=0x262529,black=0x1e1e21,chrome=0x999495
const half=Math.PI*.5

// The rounded, blue upholstered seats of the September 2026 hall.
// Leave a centre aisle and both side aisles unobstructed. A continuous
// collider for each row also avoids catching a visitor on each metal leg.
function seats(r){
  const k=r.kit
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const z=-.43+1.052*i
    for(let n=0;n<6;n++){
      const x=s*(1.448+n*.609)
      k.box(navy,x,.438,z,.493,.091,.488)
      k.box(0x272d38,x,.373,z,.467,.041,.453)
      k.box(navy,x,.662,z+.216,.453,.429,.073,0,0,.052)
      k.rod(gold,x,.85,z+.232,.508,.049,.485,0,0,half)
      k.rod(navy,x,.85,z+.231,.453,.063,.436,0,0,half)
      for(const a of [-1,1]){
        k.box(gold,x+a*.235,.463,z+.216,.025,.845,.025,0,0,.037)
        k.box(gold,x+a*.217,.209,z-.203,.024,.401,.024,0,0,-.071)
        k.box(gold,x+a*.22,.29,z,.019,.018,.409)
      }
    }
    r.block(s*2.965,z,3.575,.517)
  }
}
function noteBook(f,u){
  f.box(ivory,u,1.065,.219,.211,.32,.021,0,0,-.164)
  for(let i=0;i<4;i++){
    const y=.968+i*.056
    f.box(ink,u,y,.242-(y-1.065)*.161,.175,.006,.003)
    for(let j=0;j<4;j++)f.box(ink,u+.037*(j-1.5),y+.008,.247-(y-1.065)*.161,.009,.017,.003)
  }
}
function grand(r){
  const {width:w,depth:d}=r
  // Local +v faces the central aisle. Keep the existing animated 88-note
  // keyboard basis and the same interaction distance as the upright.
  const f=display(r,w*.5-1.934,-d*.5+4.945,-half)
  f.block(0,-.554,1.568,2.284)
  f.block(0,.965,.695,.461)
  f.box(black,0,.684,.336,1.548,.227,.543)
  f.box(gold,0,.758,.611,1.429,.019,.009)
  f.box(ink,0,.655,-.223,1.538,.326,.761)
  f.box(0x955734,0,.824,-.222,1.48,.013,.73)
  for(let j=0;j<20;j++){
    const t=j/19,span=.727+.808*Math.pow(1-t,1.675),v=-.636-.043*j
    f.box(black,(span-1.538)*.5,.673,v,span,.348,.052)
    f.box(0xc49956,(span-1.549)*.5,.85,v,span-.071,.016,.051)
  }
  f.rod(black,-.403,.679,-1.444,.727,.338,.514)
  for(let j=0;j<19;j++){
    const x=(j-9)*.071,len=.717+.774*(1-j/19)
    f.box(j%3?0xb68b49:0x76511f,x,.869,.099-.5*len,.014,.017,len)
  }
  for(const s of [-1,1]){
    f.box(ink,s*.735,.801,.32,.103,.071,.504)
    f.box(ink,s*.661,.833,-.208,.062,.131,.866)
    noteBook(f,s*.114)
  }
  for(const [u,v]of [[-.666,.332],[.666,.332],[-.385,-1.238]]){
    f.box(ink,u,.326,v,.103,.553,.107)
    f.rod(gold,u,.072,v,.107,.079,.115)
    f.rod(ink,u,.033,v,.067,.071,.071,0,0,half)
  }
  // Lid slopes across the string bed, narrowing towards the tail.
  for(let i=0;i<23;i++){
    const t=i/22,v=.184-t*1.713,width=t<.436?1.536:.702+.834*Math.pow((1-t)/.564,1.42)
    f.box(black,-.757+.413*width,.896+.276*width,v,width,.037,.089,0,.589)
  }
  f.box(chrome,.336,1.25,-.578,.026,.833,.026,0,-.212)
  f.box(black,0,.906,.191,.624,.029,.107)
  for(const j of [-1,0,1])f.box(gold,j*.073,.092,.393,.038,.019,.191,0,0,-.182)
  for(const s of [-1,1])f.box(black,.106*s,.291,.291,.027,.483,.055)
  f.box(black,0,.413,.959,.642,.077,.367)
  f.box(0x392c2b,0,.491,.959,.658,.102,.382)
  for(const s of [-1,1])for(const a of [-1,1])f.box(black,.262*s,.202,.961+.131*a,.047,.397,.051)
  etudes(r,f)
}
function studio(r){
  const w=r.width*.5,d=r.depth*.5
  const side=display(r,w,d-2.112,-half)
  for(const u of [-.614,.614]){
    side.block(u,.382,1.078,1.037)
    for(const s of [-1,1]){
      side.box(oak,u+s*.374,.842,.444,.057,1.705,.055,0,0,.182)
      side.box(oak,u+s*.349,.847,.692,.057,1.611,.056,0,0,-.128)
    }
    side.box(oak,u,1.518,.363,1.011,.818,.054)
    side.box(0xb0875a,u,.941,.454,1.025,.058,.239)
    side.label('art70'+u,214,177,(c,W,H)=>{
      c.fillStyle='#efe4c8'
      c.fillRect(0,0,W,H)
      c.fillStyle=u<0?'#d6a467':'#7199be'
      c.fillRect(12,12,W-24,H-24)
      for(let j=0;j<3;j++){
        c.fillStyle=['#a6a897','#638164','#3d684d'][j]
        c.beginPath()
        c.moveTo(12,H-12)
        for(let x=12;x<W-11;x+=2)c.lineTo(x,76+j*25+Math.cos(x*.033+j)*17)
        c.lineTo(W-12,H-12)
        c.fill()
      }
      c.fillStyle='#f6d875'
      c.beginPath()
      c.arc(u>0?144:68,39,14,0,2*Math.PI)
      c.fill()
    },u,1.518,.399,.985,.788)
    for(let j=0;j<6;j++)side.box([0x4b617c,0x985140,0xe5dbb1][j%3],u+(j-2.5)*.084,.995,.521,.063,.041,.059)
  }
  const cabinet=display(r,-w+.084,d-2.192,half)
  cabinet.block(0,.204,2.121,.496)
  cabinet.box(oak,0,1.23,.049,2.097,2.462,.077)
  for(let i=0;i<4;i++)cabinet.box(0xc9a675,0,.461+.608*i,.244,2.121,.041,.485)
  for(const x of [-1.04,1.04])cabinet.box(0xe4cda9,x,1.23,.223,.048,2.476,.49)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const u=(i-1)*.683,y=.753+j*.61,paint=[0x9d251e,ink,ivory][(i+j)%3]
    cabinet.box(ink,u,y,.226,.536,.381,.269)
    for(let v=-4;v<=4;v++)cabinet.box(0x97857b,u+v*.035,y,.374,.012,.383,.017)
    for(const s of [-1,1]){
      cabinet.box(paint,u+s*.217,y,.263,.136,.438,.273)
      for(let b=-3;b<4;b++)cabinet.rod(chrome,u+s*.211,y+b*.037,.411,.013,.011,.014,0,0,half)
    }
  }
}
export function arts70(r,workbench){
  const {width:w,depth:d,zCounter:z}=r
  lecture(r,-1.153,-d*.5+.12,'sound')
  const f=display(r,0,-d*.5)
  f.label('arts70',358,120,(c,W,H)=>{
    c.fillStyle='#354762'
    c.fillRect(0,0,W,H)
    text(c,'ШКОЛА ИСКУССТВ № 6',W*.5,H*.33,W*.92,'bold 25px Arial')
    text(c,'КОНЦЕРТНЫЙ ЗАЛ',W*.5,H*.67,W*.85,'18px Arial')
  },2.133,2.106,.094,2.586,.832)
  r.hosts=[{x:1.955,z:z+1.723,yaw:-Math.PI+.268,variant:24,job:'presenter',speed:0}]
  grand(r)
  seats(r)
  // Two workbenches recall the light oak classroom furniture. The
  // activity zones are combined for the game's open school day.
  for(const s of [-1,1])workbench(r,s*3.114,d*.5-3.854,0,s,-s,2.44)
  studio(r)
  const right=display(r,w,0,-half)
  for(const u of [-.4,1.547]){
    right.box(navy,u,1.842,.031,1.673,2.482,.071)
    for(let i=0;i<16;++i)right.box(i%2?0x8c9fb4:ivory,u+(i-7.5)*.101,1.841,.116,.099,2.364,.086,.051*i)
    for(const s of [-1,1]){
      for(let i=0;i<4;i++)right.box(i%2?navy:0x324466,u+s*(.741-.075*i),1.658,.228,.088,2.881,.151,.282*i)
    }
  }
}
