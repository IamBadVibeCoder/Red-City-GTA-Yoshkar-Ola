import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {autumn} from './graphics.js'
import {arc,line,pi,sides,segment,ink,white,blue,chrome,red,tan} from './sport-floor.js'

function stand(r,f,x,n,rows,colors,watch){
  for(let j=0;j<rows;j++){
    const y=.302*j,v=.384+.682*(rows-1-j)
    if(j)f.box(0xaca59d,x,y/2,v,.512*n,y,.68)
    for(let i=0;i<n;i++){
      const u=x+.512*(i-(n-1)/2),c=colors[j%colors.length]
      f.box(c,u,y+.409,v,.485,.088,.383)
      f.box(c,u,y+.657,v-.192,.464,.486,.057,0,0,-.12)
      f.box(ink,u,y+.215,v,.072,.426,.089)
      if(watch&&j===0&&(i===3||i===n-5)){
        const [a,,b]=f.point(u,0,v)
        r.waiting.push({x:a,z:b,yaw:f.yaw,variant:i===3?4:11,seated:.449,speed:0,phase:.67*i,cheer:true})
      }
    }
  }
  f.block(x,.342*rows,.513*n,.685*rows)
}

function skylights(r,wall,count,size,y,h,view=true){
  for(let i=0;i<count;i++){
    const u=(i-(count-1)*.5)*size
    wall.box(0xb0c3cd,u,y,.072,size-.096,h,.109)
    if(view)autumn(r,...wall.point(u,y,.133),size-.101,h,i%2?1:-1,wall.yaw)
    for(const s of [-1,0,1]){
      wall.box(white,u+size*.483*s,y,.159,.079,h+.04,.063)
      wall.box(white,u,y+h*.491*s,.158,size,.083,.061)
    }
  }
}

// The smaller Spartak halls have a pale bottom half and a continuous
// timber ceiling. Their courts face along the short axis of the complex.
function smallHall(r,s){
  const x=s*28.676
  const k=r.kit,g=display(r,x,0)
  const wall=display(r,x+s*7.546,0,-s*pi/2)
  wall.box(0xa6c9bf,0,2.127,.059,30.18,4.237,.116)
  skylights(r,wall,10,2.737,4.783,.937)
  stand(r,wall,0,40,1,[s>0?blue:red],false)
  const base=5.81
  for(let i=0;i<18;i++){
    const a=pi*i/18,b=pi*(i+1)/18,u=-7.55*Math.cos(a),v=-7.55*Math.cos(b)
    const y=base+3.73*Math.sin(a),z=base+3.73*Math.sin(b)
    g.box(i%2?0xb9844c:0xb8824b,(u+v)*.5,(y+z)*.5,0,Math.hypot(u-v,y-z)+.03,.115,30.44,0,Math.atan2(z-y,v-u))
    g.box(0xd19c65,u,y-.048,0,.053,.064,30.42)
  }
  for(const a of sides){
    const wall=display(r,x,a*15.184,a===1?pi:0)
    wall.box(0x9fc8be,0,2.122,.095,15.166,4.224,.106)
    wall.box(tan,0,4.93,.074,15.166,1.477,.116)
    for(let i=-5;i<=5;i++){
      const u=i*1.376,h=3.73*Math.sqrt(1-(u/7.57)**2)
      wall.box(0xc7925f,u,5.63+h/2,.083,1.376,h+.239,.124)
    }
    for(const l of sides){
      for(let j=0;j<9;j++)wall.box(j%2?white:red,1.505*l,.113+j*.223,.324,.083,.225,.083)
      wall.box(white,1.505*l,2.034,.177,.081,.078,.304)
    }
    for(let j=-6;j<=6;j++)wall.box(j%2?red:white,.236*j,2.038,.324,.238,.084,.085)
    for(let j=-9;j<=9;j++)wall.box(white,.16*j,.98,.227,.013,1.952,.013)
    for(let j=0;j<11;j++)wall.box(white,0,.163+j*.163,.23,2.96,.017,.017)
    wall.block(0,.226,3.126,.428)
    for(const c of [-10.26,0,10.26])g.lamp(0xfffbe4,a*4.426,8.589,c,.287,.094,6.364)
    line(k,white,x+a*6.002,-14.42,x+a*6.002,14.42)
    line(k,white,x-6,a*14.42,x+6,a*14.42)
    arc(k,white,x,a*14.42,4.25,a===1?pi:0,a===1?2*pi:pi)
    line(k,0xe7be54,x-5.01,a*9,x+5.01,a*9,.039)
    line(k,0xe7be54,x+a*5.01,-9,x+a*5.01,9,.039)
  }
  line(k,white,x-6,0,x+6,0)
  arc(k,white,x,0,1.83)
}

function spartak(r){
  const k=r.kit
  for(const s of sides){
    smallHall(r,s)
    const f=display(r,s*21.047,0,-s*pi/2)
    for(const a of sides){
      f.box(0xf1dfae,13.589*a,5.06,0,3.256,10.128,.128)
      f.box(0x93b5a7,13.589*a,1.524,-.063,3.255,3.049,.143)
      f.block(13.589*a,0,3.27,.203)
      f.box(white,10.961*a,6.28,0,2.041,7.672,.133)
      plaque(f,10.961*a,2.762,.081,1.541,.381,s===1?'ЗАЛ  2':'ЗАЛ  3',blue)
    }
    f.box(0xe4d9a1,0,5.06,0,19.92,10.13,.14)
    f.box(0x99b3a5,0,1.533,-.076,19.924,3.057,.151)
    f.block(0,0,19.96,.25)
    for(let i=-3;i<=3;i++){
      const z=4.539*i
      k.box(0xf2eee3,s*20.85,5.015,z,.25,10.09,.269)
      k.box(red,s*20.83,.947,z,.32,1.89,.356)
    }
    const back=display(r,0,s*15.193,s===1?pi:0)
    skylights(r,back,14,2.893,7.918,3.153)
    for(const a of sides){
      stand(r,back,a*12.21,28,4,[red,0x243b84,white,red],a===1&&s===-1)
      for(let i=0;i<3;i++)back.box([white,blue,red][i],a*11.83,5.028-i*.621,.216,3.46,.632,.09)
    }
    if(s===-1)plaque(back,0,4.611,.231,8.783,.969,'СПАРТАК',red)
    line(k,0xd39829,-20.061,11.948*s,20.061,11.948*s,.059,.013)
    line(k,0xd39829,20.061*s,-11.948,20.061*s,11.948,.059,.013)
    arc(k,0xd39829,20.061*s,0,5.114,s>0?.5*pi:1.5*pi,s>0?1.5*pi:2.5*pi,.055,.013)
  }
  for(let i=-3;i<=3;i++){
    const z=i*4.539
    k.box(0xf3da9f,0,10.072,z,42.1,.173,.231)
    k.box(white,0,9.313,z,42.1,.1,.152)
    for(let j=0;j<28;j++)segment(k,white,j*1.5-21,j%2?10:9.33,z,j*1.5-19.5,j%2?9.33:10,z,.097)
    for(let j=-3;j<=3;j++)k.lamp(0xfff8d9,j*5.964,9.189,z,1.46,.099,.6)
  }
  r.canopy=x=>Math.abs(x)>20.62?Math.min(8.9,5.24+3.52*Math.sqrt(Math.max(0,1-((Math.abs(x)-28.67)/7.54)**2))):8.98
}

function olymp(r){
  const k=r.kit
  for(const s of sides){
    const wall=display(r,-5.65,8.971*s,s>0?pi:0)
    skylights(r,wall,10,3.076,5.271,2.422)
    const f=display(r,16.205,-4.562)
    const z=s===1?4.649:-5.34
    f.box(0xf1ddc2,-5.681,3.745,z+4.562,.125,7.465,s===1?8.703:7.284)
    f.block(-5.681,z+4.562,.145,s===1?8.703:7.284)
    const row=display(r,16.205+2.848*s,-8.818)
    for(let j=-3;j<=3;j++){
      row.box(j%3?blue:0xd9aa47,.654*j,1.052,.373,.638,2.058,.617)
      row.box(chrome,.654*j+.186,1.027,.69,.031,.173,.04)
      row.box(white,.654*j,1.761,.69,.163,.068,.011)
    }
    row.block(0,.385,4.633,.661)
    row.box(tan,0,.419,2.48,4.08,.085,.429)
    for(const a of sides){
      row.box(chrome,a*1.713,.211,2.48,.112,.419,.319)
      row.box(0xddcfab,a*1.884,1.528,7.147,1.933,3.054,.129)
      row.block(a*1.884,7.147,1.951,.15)
    }
    row.block(0,2.48,4.108,.456)
    row.box(0xe0ceab,0,2.817,7.146,1.89,.519,.124)
    plaque(row,0,2.807,7.218,1.51,.324,s>0?'РАЗДЕВАЛКА 2':'РАЗДЕВАЛКА 1',blue)
  }
  k.box(0xdccbaa,16.211,1.519,-5.265,.122,3.036,7.209)
  r.block(16.211,-5.265,.149,7.229)
  k.box(0xdccbaa,10.524,5.012,-.667,.131,4.978,2.026)
  k.box(white,16.205,3.127,0,11.34,.116,17.963)
  // Low studio on the side of the main hall, with two sets of barres,
  // soft mats and the roll-out carpet described in the school's inventory.
  const studio=display(r,16.206,.31,pi)
  for(const s of sides){
    studio.box(0xc8caab,s*3.393,1.531,0,4.593,3.067,.14)
    studio.block(s*3.393,0,4.615,.152)
  }
  studio.box(0xd7d1b3,0,2.795,0,2.342,.577,.145)
  plaque(studio,0,2.761,.084,1.89,.32,'ХОРЕОГРАФИЯ',blue)
  for(let j=-1;j<=1;j++){
    k.lamp(0xfffedf,16.208+j*3.661,3.041,4.347,2.071,.058,.325)
    k.lamp(0xfffedf,16.208+j*3.661,3.041,-4.539,2.071,.058,.325)
  }
  k.box(0xa5ad87,16.206,.007,4.667,10.901,.012,8.19)
  for(const s of sides){
    const side=display(r,16.205+5.574*s,4.58,-s*pi/2)
    for(let j=-2;j<=2;j++)side.box(chrome,j*1.775,.473,.321,.047,.945,.047)
    for(const y of [.744,1.015])side.box(tan,0,y,.327,7.757,.053,.051)
    side.block(0,.156,7.798,.437)
  }
  for(let i=0;i<4;i++)k.box(i%2?0xa64a57:0x9b373f,19,.096+.193*i,8.164,2,.191,1.136)
  r.block(19,8.164,2.043,1.176)
  const rear=display(r,-14.236,-8.872)
  for(let j=-4;j<=4;j++){
    for(const s of sides)rear.box(tan,j*1.132+.465*s,1.466,.191,.069,2.932,.111)
    for(let k=0;k<11;k++)rear.box(0xd6b581,j*1.132,.382+k*.23,.18,.92,.061,.061)
  }
  rear.block(0,.136,10.259,.321)
  stand(r,display(r,-21.849,0,pi/2),0,23,1,[0x394977],true)
  for(let i=-3;i<=3;i++){
    const x=-5.689+i*4.73
    k.box(white,x,7.36,0,.227,.222,17.92)
    k.box(white,x,6.81,0,.161,.137,17.92)
    for(let j=-4;j<4;j++)segment(k,white,x,j%2?6.85:7.34,j*2.236,x,j%2?7.34:6.85,(j+1)*2.236,.079)
    for(const z of [-5,0,5])k.lamp(0xfffddd,x,6.723,z,1.842,.099,.386)
  }
  r.canopy=x=>x>10.23?2.846:6.548
}

export function pairedCourts(r){
  const k=r.kit,x=r.profile.goalPlane
  const a=x-28.721
  r.waiting=[]
  if(r.profile.code==='spartak')spartak(r)
  else olymp(r)
  for(const [u,kd] of [[x,-1],[a,1]]){
    const f=display(r,u,0,kd*pi/2)
    f.block(0,-.399,1.097,1.152)
    f.box(ink,0,.318,-.538,1.076,.561,.852)
    f.box(blue,0,1.542,-.578,.279,3.086,.266)
    segment(f,ink,0,2.148,-.472,0,3.435,.328,.132)
    f.box(ink,0,3.467,-.112,.087,.089,1.212)
    if(kd===-1)continue
    f.box(blue,0,3.414,.507,1.84,1.12,.12)
    f.box(white,0,3.393,.583,1.711,.993,.062)
    f.box(red,0,3.223,.696,.119,.133,.28)
    for(let j=0;j<14;j++){
      const t=pi*j/7
      f.box(red,.236*Math.cos(t),3.051,.962+.236*Math.sin(t),.039,.042,.118,-t)
    }
    arc(k,white,u+1.423,0,6.69,-pi/2,pi/2)
    arc(k,white,u+5.84,0,1.81)
    line(k,white,u+5.84,-2.447,u+5.84,2.447)
    for(const s of sides)line(k,white,u+.36,2.447*s,u+5.84,2.447*s)
  }
  arc(k,white,x-14.36,0,1.83)
}
