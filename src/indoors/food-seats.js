import {black,brass,nut,oak,ivory,plant,pendant} from './food-display.js'
import {pattern,cuisine} from './food-print.js'

const pi=Math.PI
const upholstery={
  simple:0xf0f0ea,home:0xf8cd28,africa:0x48322f,inspector:0xd9ac75,maniloff:0x221f1c,terroir:0xe9c9a0,rosemary:0x494647,izba:0xa56531,pod:0x17181a,blin:0xaac6c7,five:0x303738,deep:0x67335f,castle:0x37211e,
  mari:0x8e695b,guests:0x833438,chicago:0x21533d,croissant:0x9c3031,
  khleb:0x73432a,flour:0xc39c43,sandal:0xb79573,sitora:0x3e261c,
}

function chair(k,x,z,side,color,code){
  const round=code==='pod',formal=code==='mari'||code==='inspector'
  if(code==='simple'){
    const c=side===1?color:black
    for(const a of [-1,1])for(const b of [-1,1])
      k.box(black,x+a*.165,.224,z+b*.161,.023,.454,.022,0,-a*.193,b*.163)
    k.box(c,x,.457,z,.425,.054,.428)
    k.box(c,x,.696,z+.221*side,.317,.457,.039,0,0,.157*side)
    for(const a of [-1,1])k.box(c,x+.181*a,.696,z+.195*side,.092,.457,.039,-a*side*.433,0,.152*side)
    k.ball(c,x,.899,z+.249*side,.416,.128,.043)
  }else if(formal){
    k.box(color,x,.225,z,.489,.45,.489)
    k.box(color,x,.711,z+.191*side,.453,.645,.137)
    k.rod(color,x,1.017,z+.191*side,.455,.14,.455,0,0,pi/2)
    k.box(code==='mari'?0x986f5c:0xdcbf9a,x,.377,z+.243*side,.475,.099,.063)
    for(let i=0;i<4;i++)k.box(code==='mari'?0x785143:0xcf9862,x+(i-1.5)*.117,.18,z+.244*side,.043,.363,.045)
  }else{
    for(const a of [-1,1])for(const b of [-1,1])
      k.box(round?black:nut,x+a*.175,.222,z+b*.171,.029,.457,.029,0,-a*.083,b*.102)
    if(round){
      k.rod(black,x,.447,z,.409,.05,.409)
      for(const s of [-1,1])k.box(black,x+s*.159,.674,z+.191*side,.022,.472,.022,0,-s*.156,side*.098)
      for(let i=0;i<9;i++){
        const a=pi*(i+.5)/9
        k.box(black,x+Math.cos(a)*.194,.89+.098*Math.sin(a),z+.219*side,.023,.072,.022,0,a)
      }
    }else{
      const gold=code==='five'||code==='blin'
      k.box(gold?0xe0b584:color,x,.441,z,.427,.094,.427)
      for(const s of [-1,1])k.box(gold?0xe0b584:nut,x+s*.177,gold?.557:.704,z+.198*side,.038,gold?.231:.517,.039,0,0,.099*side)
      if(code==='maniloff'||code==='rosemary'){
        for(let l=0;l<3;l++)k.box(color,x,.687+l*.119,z+.216*side,.394,.037,.036)
      }else if(code==='izba'){
        for(const s of [-1,1])k.box(color,x,.745,z+.212*side,.052,.538,.036,0,s*.724)
      }else k.box(gold?0xe0b584:color,x,.795,z+.216*side,.42,gold?.371:.243,.061,0,0,.123*side)
    }
  }
}

function coffee(k,x,z,code){
  k.rod(ivory,x,.823,z,.174,.017,.174)
  k.flare(code==='croissant'?0xaa2434:ivory,x,.88,z,.122,.099,.122,0,pi)
  k.rod(0x633722,x,.928,z,.098,.005,.098)
  k.box(ivory,x+.059,.883,z,.055,.017,.016)
}

function service(room,x,z,code,n,pair){
  const k=room.kit,kind=cuisine(code)
  if(code==='medelan'||code==='croissant'||code==='best')pattern(room,'plaid',x,.809,z,.416,.859,0,-pi/2)
  if(code==='sandal'||code==='mari'||code==='river'||code==='izba')pattern(room,'cloth',x,.809,z,.188,.84,0,-pi/2)
  const dining=kind==='dining'||kind==='local'||code==='terrace'
  if(dining){
    for(const s of [-1,1]){
      const a=z+s*.239
      k.rod(ivory,x,.824,a,.264,.021,.264)
      k.rod(0xedddba,x,.836,a,.19,.008,.19)
      k.box(code==='terrace'?0xc66431:0xf4ddaf,x+.258,.821,a,.128,.018,.213,0,.099)
      k.box(0xaca9a3,x+.24,.838,a,.018,.009,.184)
      k.rod(0xbfc6bf,x-.217,.884,a,.012,.137,.012)
      k.flare(0xdac99b,x-.217,.958,a,.069,.078,.069,0,pi)
    }
    if(n%2===0)plant(k,x+.336,.812,z,.281,true)
    else{
      k.rod(brass,x+.311,.838,z,.109,.046,.109)
      k.rod(ivory,x+.311,.958,z,.046,.197,.046)
      k.lamp(0xffdf83,x+.311,1.084,z,.02,.048,.02)
    }
  }else if(code==='pod'){
    if(n%2===0){
      k.rod(ivory,x,.832,z,.253,.022,.253)
      for(let i=0;i<3;i++)k.ball(0xd9b877,x+.059*Math.cos(2.094*i),.871,z+.059*Math.sin(2.094*i),.091,.056,.117)
    }
    k.rod(0xd4baba,x-.203,.861,z-.193,.087,.103,.087)
  }else{
    if(!pair)coffee(k,x-.184,z-.184,code)
    if(!pair&&n%2===0)coffee(k,x+.172,z+.188,code)
    if(code==='blin'||code==='crepes'){
      k.rod(ivory,x+.189,.82,z-.147,.238,.027,.238)
      for(let i=0;i<4;i++)k.rod(i%2?0xd89837:0xf2bc61,x+.189,.844+.014*i,z-.147,.191,.013,.191)
    }else{
      k.box(nut,x+.25,.847,z-.248,.157,.073,.048)
      k.box(ivory,x+.25,.94,z-.248,.125,.211,.014)
    }
  }
}

function table(room,x,z,code,n,booth,pair){
  const k=room.kit,round=code==='pod'||code==='africa'
  const color=upholstery[code]??room.accent
  const cloth=['mari','chalet','terrace'].includes(code)
  const shade=code==='maniloff'?black:code==='home'?ivory:cloth?0xfff0d7:['castle','sandal','guests'].includes(code)?nut:round?black:oak
  const span=cloth?1.412:round?.927:1.101
  const edge=booth?1.174:.965
  room.block(x,z,booth?Math.max(1.25,span):span,2*edge)
  k.rod(black,x,.052,z,.507,.064,.507)
  k.rod(round||code==='simple'?black:nut,x,.416,z,.087,.758,.087)
  if(round)k.rod(black,x,.772,z,span,.067,span)
  else k.box(code==='simple'?0xdebd8f:shade,x,.769,z,span,.072,.886)
  if(cloth){
    for(const s of [-1,1]){
      k.box(0xf4e1c4,x+s*(span*.5-.017),.609,z,.026,.316,.883)
      k.box(0xf4e1c4,x,.612,z+.42*s,span-.038,.318,.041)
    }
  }
  service(room,x,z,code,n,pair)
  for(const s of [-1,1]){
    if(booth){
      k.box(nut,x,.246,z+s*.819,1.233,.492,.556)
      k.box(color,x,.498,z+s*.819,1.245,.164,.607)
      k.box(color,x,.817,z+s*1.067,1.246,.761,.185,0,0,s*.081)
      if(code==='five')k.box(s===1?0xcb703d:0xf9b93c,x+.317,.797,z+s*.888,.476,.408,.206,0,.145,.2*s)
      if(code==='chicago'||code==='guests')for(let i=-2;i<=2;i++)
        k.ball(0x241c16,x+i*.237,.887,z+s*.973,.045,.045,.041)
    }else{
      if(cloth||code==='castle')for(const a of [-1,1])chair(k,x+a*.324,z+s*.706,s,color,code)
      else chair(k,x,z+s*.706,s,color,code)
    }
    if(pair){
      const u=x+(booth?-.092:cloth||code==='castle'?-.324:0)
      const kind=cuisine(code)
      const snack=kind!=='dining'&&kind!=='local'&&!['pod','terrace','blin'].includes(code)
      const height=booth?.563:code==='pod'?.468:code==='mari'||code==='inspector'?.45:.485
      const visitors=room.waiting??=[]
      visitors.push({x:u,z:z+s*(booth?.769:.686),yaw:s===1?0:pi,phase:u+s*2.7,
        seated:height,speed:0,variant:pair[s===1?1:0],table:{snack,side:s,height:.809,distance:booth?.769:.686}})
    }
  }
}

export function seat(room,code,seed){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const half=w*.5,available=d-4.299
  const narrow=half<3.86
  const near=['khleb','bread','terroir','favorite'].includes(code)
  const cols=half>5.08&&!near?2:1
  const rows=Math.max(1,Math.min(cols===2?3:5,Math.floor(available/2.686)))
  const booths=['blin','five','deep','chicago','guests','sandal','africa','little'].includes(code)
  const guests=[[1,4],[12,17],[24,11],[26,1],[9,0],[4,24],[25,3],[11,1],[30,25]]
  const pair=guests[seed%guests.length]
  let n=seed%2
  for(const side of [-1,1]){
    for(let i=0;i<cols;i++){
      if(side>0&&code==='terroir')continue
      const gap=(half-1.427)/cols
      const offset=cols===1?Math.max(1.884,Math.min(3.676,half*.556)):
        i===0?Math.min(2.352,1.083+gap*.479):half-(code==='castle'?2.536:1.175)
      const x=side*(narrow?half-.946:offset)
      for(let j=0;j<rows;j++){
        const u=(j+.5)/rows,b=z+1.489+available*u
        if(code==='africa'&&side>0&&i===0)continue
        if(near&&side<0&&j===0&&rows>1)continue
        const booth=booths&&i===cols-1&&j%2===0&&available/rows>2.546
        if(near&&code==='khleb'&&side<0&&w>7.72&&d>8.38&&b-1<z+3.18)continue
        const busy=side===(code==='terroir'?-1:1)&&i===0&&j===Math.floor(rows/2)&&!room.waiting?.length
        table(room,x,b,code,n++,booth,busy?pair:null)
        if(booth||(!room.profile&&!narrow&&j%2===1))pendant(k,x,h,b,code==='blin'?black:ivory,2.1)
      }
    }
  }
  if(!narrow&&d>8.6&&rows>1){
    for(const s of [-1,1]){
      const x=s*(half-.683),b=d/2-.936
      if(s===1&&room.profile?.line==='brugge'){
        const u=x-.927
        room.block(u,b,2.526,1.012)
        k.box(0x509baa,u,.049,b,2.51,.055,.987)
        k.rod(0xe5901b,u,.487,b,.775,.046,.775)
        for(const a of [-1,1]){
          k.rod(0xffd25a,u+.773*a,.157,b,.391,.311,.391)
          for(const j of [-1,1])k.rod(0x4467ac,u+.207*a,.243,b+.188*j,.059,.461,.059)
        }
        for(let i=0;i<8;i++)k.box([0x4ab275,0xbd5041,0x528fd3,0xede179][i%4],
          u+.183*Math.cos(i),.562+Math.floor(i/6)*.103,b+.183*Math.sin(i),.106,.102,.107,1.92*i)
        continue
      }
      plant(k,x,0,b,1.42,code==='mari'||code==='blin')
      room.block(x,b,.634,.634)
    }
  }
}
