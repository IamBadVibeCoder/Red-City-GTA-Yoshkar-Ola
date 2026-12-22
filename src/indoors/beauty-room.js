import {radugaLights,radugaBay} from './raduga69.js'
import {display,desk} from './retail-fixtures.js'
import {black,steel,plant,ivory,brass} from './food-display.js'
import {glass,closeGlass} from './food-cases.js'
import {toiletries,marker} from './beauty-stock.js'
import {lights,nameplate,poster} from './beauty-signs.js'
import {vanity} from './fashion-mirror.js'
import {seasonal,aisleEnds} from './beauty-podium.js'
import {branchLights,cosmeticBay,branchEntry} from './cosmetic41.js'

const wall=Math.PI/2,ink=0x323340,white=0xf5f2e9
const labels={home:'ДЛЯ ДОМА',scent:'АРОМАТЫ',soap:'МЫЛО',care:'УХОД'}
const groups={
  home:['home','soap','care','home','home','soap','care','scent'],
  botanical:['soap','care','scent','care','soap','care','soap','care'],
  perfume:['scent','care','scent','soap','scent','care','scent','scent'],
  makeup:['care','soap','scent','care','soap','care','soap','scent'],
  island:['scent','scent','care','scent','scent','care','care','scent']
}

function row(f,stock,span,y,v,kind,seed,large=false,narrow=false){
  const n=Math.max(2,Math.floor(span/(kind==='home'?.201:narrow?.196:.154)))
  for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*span
    const index=(seed+(i>>1))%8
    if((narrow&&i%3!==1)||((seed+i)%5<2&&kind!=='soap'))stock.carton(f,u,y,v,kind,index,large)
    else stock.bottle(f,u,y,v,kind,index,large)
    if(i%2===0)marker(f,u,y-.037,v+.156,index,kind)
  }
}
function shelves(f,p,stock,width,kind,seed){
  f.box(p.shelf,0,1.235,.108,width,2.369,.122)
  f.box(p.accent,0,.187,.241,width,.328,.478)
  for(const s of [-1,1])f.box(p.shelf,s*(width*.5-.026),1.348,.225,.052,2.198,.448)
  f.block(0,.239,width+.017,.489)
  const title=p.semyonovka&&kind==='scent'?'ПАРФЮМ':kind==='home'&&seed%2?'ЧИСТОТА':kind==='care'&&seed%2?'ДЛЯ ВОЛОС':labels[kind]
  nameplate(f,p,0,2.299,.447,width,.283,title,true)
  const steps=4
  for(let j=0;j<steps;j++){
    const y=.415+j*.423
    f.box(p.shelf,0,y,.294,width,.055,.419)
    f.box(p.trim,0,y,.484,width,.058,.027)
    f.lamp(p.glow,0,y+.336,.39,width-.051,.018,.079)
    row(f,stock,width-.099,y+.027,.349,kind,seed+j*3,false,true)
  }
  f.box(ink,0,2.103,.298,width,.082,.424)
  f.box(steel,0,2.103,.517,width,.021,.011)
}
function accessories(f,p,width){
  // Metal pegboard, cards with hair ties and a narrow birch drawer below.
  f.box(0xd0c8b7,0,.224,.24,width,.413,.493)
  f.box(p.shelf,0,1.281,.121,width,1.89,.062)
  nameplate(f,p,0,2.299,.26,width,.283,'АКСЕССУАРЫ',true)
  f.block(0,.239,width+.017,.489)
  const shades=[0x39343b,0x645740,0x7d3777,0x2a5b74,0xcf6a7c]
  for(let j=0;j<6;j++){
    const y=.562+j*.283
    f.box(steel,0,y+.116,.159,width,.017,.024)
    for(let i=0;i<10;i++){
      const u=width*((i+.5)/10-.5)
      f.box(steel,u,y+.115,.265,.017,.017,.221)
      f.box((i+j)%3===0?0xe0a1ae:0xe6e1d3,u,y,.341,.167,.228,.048)
      f.box(shades[(3*i+j)%5],u,y-.027,.378,.132,.107,.041)
      marker(f,u,y-.113,.387,i%8,'care')
    }
  }
}

function checker(f,p,stock,station){
  f.box(p.shelf,0,.431,0,1.717,.844,.853)
  f.box(ink,0,.049,0,1.743,.097,.87)
  f.box(p.shelf,0,.886,0,1.761,.073,.92)
  for(let i=0;i<18;i++)f.box(i%2?ink:p.shelf,(i-8.5)*.094,.413,.427,.088,.695,.032)
  f.lamp(p.glow,0,.109,.445,1.758,.016,.027)
  const title=station?'ПРОБНИКИ':p.mode==='makeup'?'ПАЛИТРЫ':'ПОПРОБУЙТЕ'
  nameplate(f,p,0,.517,.467,1.142,.347,title,true)
  f.block(0,.014,1.82,.972)
  if(station){
    f.box(p.trim,0,.983,-.217,1.624,.112,.329)
    for(let i=-5;i<=5;i++){
      const u=i*.143
      stock.carton(f,u,1.044,-.235,'scent',i+6)
      stock.bottle(f,u,.922,.068,'scent',i+6,true)
      marker(f,u,.888,.466,(i+6)%8,'scent')
    }
    const x=-.634
    for(let j=0;j<6;j++)f.rod(j===5?p.trim:ink,x,.93+.021*j,.302,.109,.025,.113)
    for(let j=0;j<15;j++){
      const angle=Math.sin(j*3.813)
      f.box(white,x+.04*angle,1.112,.297+.021*Math.cos(j*.81),.023,.197,.007,0,-.262*angle)
    }
    for(let j=0;j<7;j++)f.box(white,-.16+.059*j,.929,.293,.023,.009,.203,-.419+.137*j)
    for(let j=0;j<3;j++){
      const x=.362+j*.16
      f.rod(j===1?ivory:p.trim,x,.969,.288,.109,.071,.108)
      f.rod(brass,x,1.011,.288,.112,.027,.111)
    }
  }else{
    stock.lipstickStand(f,-.381,.924,.151,10)
    stock.makeup(f,.401,.924,.18,4)
    for(let i=0;i<5;i++)stock.bottle(f,.109+i*.148,.927,-.136,'care',i+2)
  }
}
function powder(f,p,stock){
  const light=0xfff0cc
  f.box(p.shelf,0,.489,.312,1.992,.967,.612)
  f.block(0,.324,2.011,.651)
  f.box(ink,0,1.012,.333,2.093,.079,.651)
  stock.lookingGlass(f)
  for(let i=0;i<12;i++){
    const a=2*Math.PI*i/12
    f.rod(light,.598*Math.sin(a),1.721+.598*Math.cos(a),.219,.082,.051,.081,0,0,wall,false)
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const u=s*.836
    f.box(brass,u,1.32+i*.396,.191,.287,.019,.269)
    stock.bottle(f,u,1.331+i*.396,.187,'care',i+3,true)
  }
  stock.lipstickStand(f,-.443,1.056,.474,11)
  stock.makeup(f,.419,1.056,.467,4)
  nameplate(f,p,0,.651,.646,1.488,.346,'МАКИЯЖ',true)
}

function island(f,p,stock,width,kind,seed){
  f.box(p.shelf,0,.267,0,width,.47,.731)
  f.box(ink,0,.071,0,width,.112,.77)
  f.box(p.shelf,0,.957,0,width,1.024,.066)
  f.block(0,0,width+.087,.971)
  for(const s of [-1,1]){
    f.box(p.trim,s*(width-.043)*.5,.936,0,.041,1.163,.742)
    f.box(p.shelf,s*(width-.051)*.5,1.491,0,.09,.119,.774)
  }
  for(let j=0;j<3;j++){
    const y=.487+.37*j
    f.box(p.shelf,0,y,0,width,.049,.743)
  }
  f.box(p.shelf,0,1.622,0,width,.045,.749)
  f.lamp(p.glow,0,1.587,.296,width-.131,.022,.097)
  f.lamp(p.glow,0,1.587,-.296,width-.131,.022,.097)
  for(let j=0;j<3;j++){
    const y=.512+j*.37
    row(f,stock,width-.194,y,.232,kind,seed+j+5,false,true)
  }
}
function toiletryRow(room,stock,side,x,z,span){
  const p=room.profile
  const sideA=p.branch?'home':side<0?'scent':'care'
  const kind=p.mode==='home'?side<0?'home':'care':sideA
  const f=display(room,x,z,-side*wall)
  island(f,p,stock,span,kind,p.variation)
  const back=display(room,x,z,side*wall)
  for(let j=0;j<3;j++)row(back,stock,span-.194,.512+j*.37,.232,kind,j+1,false,true)
  const edge=display(room,x,z+span*.5)
  edge.box(p.shelf,0,1.008,.023,.789,1.199,.035)
  poster(edge,p,0,1.033,.056,.665,.948)
  if(p.mode==='makeup'){
    for(let j=0;j<3;j++)edge.box(j===1?p.trim:p.accent,0,1.589+.046*j,.051,.83,.035,.075)
  }
  const cap=display(room,x,z-span*.5,Math.PI)
  nameplate(cap,p,0,1.395,.044,.784,.246,labels[kind],true)
}
function shopping(room,stock){
  const {depth:d,width:w,profile:p,zCounter:z}=room
  const start=z-1.94
  const seed=p.variation
  const counter=display(room,0,start)
  const title=p.code==='blue'?'ЛЭТУАЛЬ':room.scene.name.replace(/[;]$/,'').toUpperCase()
  const premium=p.mode==='perfume'||p.mode==='botanical'
  desk(room,p.mode==='botanical'||p.branch?p.shelf:p.accent,premium?brass:white,premium?2.387:2.79,premium)
  const paint=p.mode==='home'?p.shelf:p.accent
  const gate=Math.min(w-2.67,3.187)
  counter.box(paint,0,1.459,.094,gate,2.801,.181)
  nameplate(counter,p,0,2.439,.219,gate-.064,.481,title)
  if(p.mode==='home'){
    counter.box(p.accent,0,1.579,.208,1.081,1.252,.061)
    poster(counter,p,0,1.585,.243,.782,1.106)
  }else{
    for(let i=0;i<17;i++){
      const u=(i-8)*.124
      counter.box(i%2?p.trim:p.accent,u,1.061,.188,.064,1.926,.079)
    }
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const u=s*.893,y=1.109+.367*i
      counter.box(brass,u,y,.246,.624,.029,.229)
      for(let j=0;j<3;j++)stock.carton(counter,u+.151*(j-1),y+.015,.271,'scent',3*i+j)
    }
  }
  const pad=display(room,0,z)
  stock.bottle(pad,.771,1.013,.028,'soap',3)
  stock.bottle(pad,.926,1.013,.034,'soap',5)
  stock.carton(pad,.845,1.013,-.118,'care',1)
  if(w>6.04){
    const len=Math.min(2.537,(w-gate)*.5-.243)
    for(const s of [-1,1]){
      const x=s*(gate*.5+.086+len*.5)
      const right=s>0
      const f=display(room,x,start)
      const kind=right?'care':p.mode==='home'?'home':'scent'
      shelves(f,p,stock,len,kind,right?2:1)
      if(w>10.23)plant(room.kit,s*(w/2-.748),.009,start+1.013,1.284,p.mode==='makeup')
      if(w>10.23)room.block(s*(w/2-.748),start+1.013,.572,.564)
    }
  }
  for(const s of [-1,1]){
    const x=s*w/2
    const n=Math.min(4,Math.max(1,Math.floor((d-2.665)/2.403)))
    const slot=(d-2.665)/n,span=Math.min(slot-.041,2.62)
    for(let i=0;i<n;i++){
      const z=start+1.731+(i+.5)*slot
      const f=display(room,x,z,-s*wall)
      if(p.branch&&cosmeticBay(f,p,stock,s,i,n,span))continue
      if(p.code==='raduga'&&(s<0||i!==n-1)){
        radugaBay(f,p,stock,s,i,n,span)
        continue
      }
      if(p.semyonovka){
        if(i===n-1&&s>0)accessories(f,p,span)
        else shelves(f,p,stock,span,s===-1&&i===1?'scent':i===2?'soap':'care',i+1)
        continue
      }
      const kind=p.branch&&i===0&&s<0?'home':groups[p.mode][(seed+i+3*(s+1))%8]
      // In narrow units the mirror faces the short gondola. A tester
      // counter at the entrance would otherwise overlap the viewing spot.
      const mirrorBay=p.branch&&w<10.86?n-2:n-1
      if(p.mode==='makeup'&&s>0&&i===mirrorBay){
        powder(f,p,stock)
        if(w>=9.6)vanity(room,x-.211,z)
      }
      else if(n>=3&&i===1&&(s===p.side||p.mode==='home')){
        poster(f,p,0,1.566,.117,1.325,1.914)
        const box=display(room,x-s*.582,z,-s*wall)
        const top=1.069
        box.box(p.shelf,0,.531,0,span-.316,1.061,.741)
        box.box(p.accent,0,1.018,0,span-.257,.081,.773)
        box.block(0,0,span-.226,.836)
        row(box,stock,span-.316,top,.123,kind,2,true)
        for(let j=0;j<4;j++)stock.carton(box,(j-1.5)*.232,top,-.128,kind,j+3,true)
      }else shelves(f,p,stock,span,kind,seed+i+1)
    }
  }
}
function kiosk(room,stock){
  const {profile:p,depth:d,width:w,zCounter:z}=room
  const back=display(room,0,-d*.5)
  const title=room.scene.name.toUpperCase()
  desk(room,p.shelf,ink,2.38)
  const len=Math.min(2.278,w*.5-1.42)
  for(const s of [-1,1]){
    const x=s*(1.231+len*.5)
    const f=display(room,x,z)
    f.box(p.shelf,0,.419,0,len,.791,.768)
    f.box(ink,0,.054,0,len,.085,.782)
    f.lamp(p.glow,0,.098,.396,len,.018,.019)
    f.box(p.accent,0,.787,0,len,.076,.754)
    for(let i=0;i<14;i++){
      const u=len*((i+.5)/14-.5)
      f.box(i%2?p.shelf:p.accent,u,.442,.397,len/14,.601,.051)
    }
    const half=len*.5
    for(const j of [-1,1]){
      const u=j*(half-.021)
      f.box(steel,u,.992,0,.033,.401,.739)
      const g=v=>f.point(u,.815,v),h=v=>f.point(u,1.202,v)
      glass(room,[g(-.378),g(.378),h(.378),h(-.378)])
    }
    glass(room,[f.point(-half,.818,.381),f.point(half,.818,.381),f.point(half,1.209,.381),f.point(-half,1.209,.381)])
    glass(room,[f.point(-half,1.199,-.376),f.point(half,1.199,-.376),f.point(half,1.199,.376),f.point(-half,1.199,.376)])
    f.lamp(p.glow,0,1.185,.361,len,.024,.024)
    f.box(p.accent,0,1.214,.38,len,.036,.034)
    f.box(p.shelf,0,.854,-.143,len-.084,.063,.364)
    const kind=p.code==='milk'?'care':'scent'
    row(f,stock,len-.116,.826,.179,kind,3)
    const count=Math.floor((len-.11)/.137)
    for(let i=0;i<count;i++)stock.carton(f,(i-(count-1)*.5)*.136,.891,-.081,kind,i)
    f.block(0,.01,len+.061,.835)
    const q=display(room,s*w/2,.653,-s*wall)
    poster(q,p,0,1.699,.146,1.326,1.986)
    q.box(p.accent,0,.457,.176,1.626,.881,.372)
    q.box(p.shelf,0,.894,.192,1.684,.057,.414)
    q.block(0,.201,1.699,.434)
    for(let j=0;j<7;j++)stock.carton(q,(j-3)*.204,.924,.221,kind,j)
    if(d<=8.893){
      const rack=display(room,s*(w/2-1.071),-d/2)
      for(let i=0;i<4;i++){
        rack.box(brass,0,.861+.331*i,.176,1.546,.041,.354)
        for(let j=0;j<7;j++)stock.carton(rack,(j-3)*.188,.882+.331*i,.223,'scent',j+i)
      }
      rack.block(0,.201,1.542,.46)
    }
  }
  nameplate(back,p,0,2.338,.214,Math.min(w-2.37,3.669),.479,title)
  for(let i=0;i<12;i++){
    back.box(i%2?p.trim:p.accent,(i-5.5)*.192,1.137,.077,.148,2.207,.128)
  }
  const till=display(room,0,z)
  nameplate(till,p,0,.449,.429,1.835,.407, p.code==='perfume'?'ПАРФЮМЕРИЯ':'КОСМЕТИКА',true)
  for(let i=0;i<4;i++)stock.bottle(till,.582+.146*i,1.021,.031,'scent',i+4)
  closeGlass(room)
}

function sample(room,stock){
  const {profile:p,width:w,depth:d}=room
  const broad=w>8.38&&d>=9.36
  const booth=p.mode==='island'
  const center=broad?2.611:Math.max(1.862,Math.min(2.438,w*.5-1.539))
  const z=d/2-2.611
  const stand=broad||w>7.385&&d>8.28&&!booth
  if(stand){
    for(const s of [-1,1]){
      const x=center*s
      checker(display(room,x,z),p,stock,s>0||p.mode==='home')
      if(broad&&d>=10.76){
        const span=Math.min(3.558,d-8.458)
        const edge=z-1.779
        if(!aisleEnds(room,stock,s,x,edge-span*.5))toiletryRow(room,stock,s,x,edge-span*.5,span)
      }
    }
  }
  if(stand&&(p.mode!=='home'||p.variation%2===1)){
    // Position the guest at the tester end facing the samples.
    room.hosts=[{x:center-1.361,z,yaw:wall,job:'sampler',speed:0,variant:[27,19,12,9,24,17,3,16][p.variation],
      offset:(p.variation+5)%8*1.551}]
    if(center-1.361<1.064)room.hosts[0].x=center
    if(room.hosts[0].x===center){
      room.hosts[0].z=z-1.127
      room.hosts[0].yaw=Math.PI
    }
  }
  const samples=p.mode==='home'?[
    '«Чистая рубашка». План был купить только мыло. Теперь в корзине восемь губок и свеча с запахом рубашки.',
    '«Хвоя». Пахнет так, будто во дворе поставили ёлку. На календаре октябрь.',
    '«Мёд и липа». У мамы всегда пахнет так, когда она говорит, что к чаю дома ничего нет.'
  ]:[
    '«Сумерки». Сначала чёрная смородина, потом мокрый асфальт. Ещё чуть-чуть, и подъедет последний троллейбус.',
    '«Озеро». Хвоя, холодная вода и немного дыма. На секунду показалось, что сегодня выходной.',
    '«Пион». Такой же аромат был в салоне после выпускного. Пассажир забыл букет, а я весь вечер возил его по городу.'
  ]
  let i=p.variation%3
  const anchor=stand?{x:center,z:z+1.102}:{x:Math.min(2.744,w/2-(p.wood?1.884:.957)),z:d/2-1.575}
  room.objects=[{...anchor,ground:0,prompt:'Оценить аромат',caption:samples[i],read(){
    const sample=samples[i]
    i=(i+1)%samples.length
    return this.caption=sample
  }}]
}

export function beautyRoom(room){
  const stock=toiletries(room)
  if(room.profile.code==='raduga')radugaLights(room)
  else if(room.profile.branch){
    branchLights(room)
    branchEntry(room,stock)
  }
  else lights(room)
  if(room.profile.mode==='island')kiosk(room,stock)
  else shopping(room,stock)
  seasonal(room,stock)
  sample(room,stock)
  stock.finish()
}
