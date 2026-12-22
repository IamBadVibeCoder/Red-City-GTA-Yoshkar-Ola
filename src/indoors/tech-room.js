import {css,text} from './press.js'
import {display,desk} from './retail-fixtures.js'
import {arena} from './tech-arena.js'
import {dark,silver,snow,stock,lcd} from './tech-stock.js'
import {bay,island,header} from './tech-showcase.js'

const ranges={
  mobile:[['cases','phones','boxes','pads'],['boxes','pads','cases','phones']],
  cable:[['router','boxes','phones'],['tv','router','boxes']],
  vacuum:[['vacuum','boxes','vacuum'],['vacuum','vacuum','boxes']],
  parts:[['components','boxes','pads'],['service','components','boxes']],
  repair:[['service','components','boxes'],['phones','cases','boxes']],
  computer:[['laptop','pc','speaker','boxes'],['boxes','pc','laptop','pads']],
  large:[['refrigerator','washer','vacuum','pc','laptop','cases'],['tv','speaker','laptop','pc','washer','refrigerator']],
  appliances:[['vacuum','washer','refrigerator'],['tv','speaker','laptop']],
}
const centreStock={
  computer:['laptop','pc'],mobile:['phones','pads'],cable:['router','phones'],repair:['phones','boxes'],
  parts:['boxes','pads'],vacuum:['vacuum','vacuum'],appliances:['speaker','laptop'],
}
function overhead(room){
  const {width:w,depth:d,height:h,profile:p,kit:k}=room
  if(p.round){
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const radius=.638+.15*((i+j)%3),y=h-.34-.137*((2*i+j)%3)
      const x=(i-1)*w*.31,z=(j-1)*d*.315
      for(let m=0;m<24;m++){
        const a=m*Math.PI/12
        if(m%8===0)k.rod(0x444749,x+radius*Math.sin(a),y+(h-y)/2,z+radius*Math.cos(a),.017,h-y,.017)
        k.lamp(0xfffaf0,x+radius*Math.sin(a),y,z+radius*Math.cos(a),radius*.268,.052,.044,a)
      }
    }
  }else if(p.linear){
    for(let j=0;j<5;j++){
      const z=(j-2)*d*.192
      k.box(dark,0,h-.149,z,w-.6,.148,.115)
      k.lamp(0xedf6ff,0,h-.224,z,w-.657,.02,.065)
    }
  }else if(p.code==='beeline'){
    for(let i=0;i<7;i++){
      const x=1.6*Math.sin(i*1.173),z=1.161*Math.cos(i*1.173),y=h-.54-(i%3)*.131
      k.rod(dark,x,(h+y)/2,z,.018,h-y,.018)
      k.rod(0xffdc49,x,y,z,.218,.44,.218,0,0,0,false)
      for(const s of [-1,1])k.rod(0xb78a2a,x,y+s*.223,z,.143,.029,.143)
    }
  }else if(p.oak){
    for(let i=-1;i<=1;i++){
      const z=d*i*.262
      k.box(dark,0,h-.089,z,w-.33,.073,.06)
      for(let j=-3;j<=3;j++)k.rod(dark,w*.124*j,h-.173,z,.072,.149,.072)
    }
  }
}

function nameBoard(room){
  const {width:w,depth:d,height:h,profile:p}=room,back=display(room,0,-d/2)
  const span=Math.min(w-.41,p.kind==='large'?7.26:4.45)
  const accent=p.accent,bright=p.code==='beeline'||p.code==='cleaner'
  const name=room.scene.name
  const motto={cable:'Интернет   /   Телевидение',vacuum:'Техника для уборки',repair:'Сервисный центр',
    parts:'Электронные компоненты',large:'Выдача и оплата',mobile:'Смартфоны и аксессуары',
    computer:'Компьютеры и комплектующие',appliances:'Техника для дома'}
  if(p.code==='rafa55')motto.repair='Ремонт ноутбуков и телефонов'
  if(p.code==='mobi55')motto.repair='Аксессуары и запчасти'
  const y=p.kind==='large'?2.78:2.41
  const light=p.slats||p.code==='flash36'
  const tone=light||p.code==='apple61'?0xedece9:accent
  back.box(tone,0,1.58,.087,span,3.126,.165)
  if(p.slats)for(let i=-11;i<12;i++)
    back.box(0xd3c9b8,i*span/24,1.64,.173,.033,2.788,.024)
  back.label('tech-'+name,544,144,(c,W,H)=>{
    c.fillStyle=css(tone);c.fillRect(0,0,W,H)
    const ink=bright||light||p.code==='apple61'?0x202129:0xffffff
    if(p.code==='apple61')motto.mobile='ТВОЙ ЛУЧШИЙ ВЫБОР'
    text(c,name.toUpperCase(),W*.5,H*.378,W*.896,'900 59px Arial',ink)
    text(c,motto[p.kind],W*.5,H*.763,W*.857,'600 23px Arial',ink)
    if(p.slats)for(let j=-1;j<2;j++){
      c.fillStyle=['#285580','#daa01d','#b52b24'][j+1]
      c.fillRect(W*.5+j*35-14,H*.619,26,6)
    }
  },0,y,.192,span-.186,1.035,false)
  back.lamp(0xfff0cc,0,y-.584,.193,span-.048,.033,.036)
  if(p.oak)for(let i=-9;i<=9;i++)back.box(0xc69b71,i*.161,h-.162,1.336,.086,.146,2.354)
  if(p.code==='flash36'){
    back.box(silver,0,1.04,.217,span-.19,.041,.262)
    for(let i=-2;i<=2;i++)lcd(back,.697*i,1.071,.248,i+2,.517)
    const sign=display(room,2.013,room.zCounter+.44)
    sign.box(0xf4f5f2,0,h*.5,0,.68,h,.352)
    sign.block(0,.026,.728,.48)
    sign.box(dark,0,2.079,.177,1.1,.68,.069)
    sign.label('channel',192,108,(c,W,H)=>{
      c.fillStyle='#153865';c.fillRect(0,0,W,H)
      text(c,'Ждём вас',W*.5,28,W*.83,'700 21px Arial','#ffffff')
      for(let j=0;j<4;j++){
        c.fillStyle=j%2?'#a1cefc':'#e6bb76'
        c.fillRect(24,49+12*j,145-j*11,5)
      }
    },0,2.079,.218,1.043,.602,false)
    header(sign,dark,'Отдел продаж',0,1.49,.18,.653,.313)
  }
  if(p.kind==='large'){
    for(const s of [-1,1]){
      const x=s*w*.33
      back.box(dark,x,1.649,.056,w*.265,2.82,.094)
      const dns=p.code!=='mvideo'
      back.label('promo'+s,246,202,(c,W,H)=>{
        c.fillStyle=dns?'#272730':'#a42332';c.fillRect(0,0,W,H)
        c.strokeStyle='#c1ced2';c.lineWidth=5
        c.beginPath()
        if(s<0){
          c.rect(82,53,82,91);c.stroke()
          c.beginPath();c.arc(123,104,27,0,Math.PI*2);c.stroke()
          c.fillStyle=css(accent);c.fillRect(91,62,38,7)
        }else{
          c.rect(65,49,116,76);c.moveTo(123,126);c.lineTo(123,141);c.moveTo(90,141);c.lineTo(156,141);c.stroke()
          c.fillStyle=css(accent);c.fillRect(75,59,96,55)
        }
        text(c,s===-1?'Тихая стирка':'Большой экран',W/2,174,W*.8,'bold 22px Arial','#fff8e4')
        for(let i=0;i<9;i++){
          c.fillStyle=i%2?'#eb8b46':'#e6e9e9';c.fillRect(21+(i*49)%193,12+(i*5)%24,3,7)
        }
      },x,1.683,.109,w*.222,2.593,false)
    }
  }
}

function counter(room){
  const {profile:p,kit:k,zCounter:z}=room
  const length=p.kind==='large'?4.48:p.slats?2.391:2.603
  const body=p.slats?0xcbbaa4:p.oak?snow:p.base
  desk(room,body,p.slats?0xe8ddd0:snow,length,p.round)
  if(p.slats){
    for(let j=-10;j<=10;j++)k.box(0xe4ddca,j*.107,.508,z+.385,.043,.798,.046)
  }else header(display(room,0,z),p.accent,p.kind==='repair'?'Приём техники':p.kind==='cable'?'Подключение':'Касса',
    0,.462,.377,1.212,.282)
  if(p.kind==='large'){
    for(const s of [-1,1]){
      const x=s*length*.334
      k.box(0x42464c,x,1.131,z,.412,.233,.375)
      k.box(snow,x,1.228,z,.44,.041,.395)
      k.box(dark,x,1.121,z+.191,.34,.033,.012)
    }
  }
  if(p.kind==='mobile')stock(display(room,0,z),'phones',.778,1.008,.034,1)
  if(p.kind==='cable')stock(display(room,0,z),'router',.732,1.008,.034,1)
}

// Low, tilted public display at an operator's sample stand. The ornament is
// static and does not create an alternate interaction point.
function samples(room,x,z){
  const g=display(room,x,z,-.406),color=room.accent
  g.box(0xc8caca,0,.045,0,.542,.076,.465)
  g.box(snow,0,.498,.037,.365,.956,.136,0,0,-.196)
  g.box(snow,0,1.012,0,.759,.446,.113,0,0,-.643)
  g.box(dark,0,1.051,.051,.718,.414,.021,0,0,-.643)
  g.label('services',249,134,(c,W,H)=>{
    c.fillStyle='#e7e7ea';c.fillRect(0,0,W,H)
    text(c,'Услуги связи',W/2,24,W*.82,'bold 20px Arial',color)
    for(let i=0;i<4;i++){
      const x=10+116*(i%2),y=43+42*Math.floor(i/2)
      c.fillStyle='#ffffff';c.fillRect(x,y,111,37)
      c.fillStyle=css(color);c.fillRect(x+6,y+9,4,19)
      text(c,['Тарифы','ТВ и кино','Роуминг','Интернет'][i],x+58,y+19,83,'bold 15px Arial','#394152')
    }
  },0,1.059,.063,.67,.377,false,-.643)
  g.block(0,.019,.78,.51)
}

function displayColumn(room,x,z,index){
  const g=display(room,x,z),height=room.height-.171
  g.box(0x28272d,0,height*.5,0,.857,height,.482)
  g.lamp(0xd8eff9,0,height-.412,.258,.804,.048,.083)
  g.label('tech-side-'+index,122,246,(c,W,H)=>{
    c.fillStyle='#29292f';c.fillRect(0,0,W,H)
    c.strokeStyle='#e9e9ee';c.lineWidth=3
    c.beginPath()
    if(index){
      c.rect(23,39,80,54);c.moveTo(16,102);c.lineTo(109,102)
      c.stroke();c.beginPath();c.arc(61,67,13,0,Math.PI*2);c.stroke()
    }else{
      c.arc(62,95,34,Math.PI,0);c.moveTo(35,90);c.lineTo(35,112);c.moveTo(87,90);c.lineTo(87,112)
      c.stroke();c.strokeRect(22,88,17,28);c.strokeRect(84,88,17,28)
    }
    c.fillStyle=css(room.accent);c.fillRect(9,148,104,53)
    text(c,index?'Картинка':'Громче',61,164,92,'bold 16px Arial')
    text(c,index?'в деталях':'дождя',61,184,92,'bold 16px Arial')
    c.fillStyle='#e5e3e1'
    for(let i=0;i<17;i++)c.fillRect(16+i*5,220-Math.abs(8-i)*1.6,2,Math.abs(8-i)*2.65+2)
  },0,1.953,.246,.81,1.796,false)
  g.block(0,0,.898,.498)
}

function fixtures(room){
  const {profile:p,width:w,depth:d,zCounter:z}=room
  const kinds=ranges[p.kind],large=p.kind==='large',broad=p.kind==='appliances'
  const length=d-2.355
  const count=Math.max(2,Math.min(6,Math.round(length/(large?3.297:broad?2.874:2.373))))
  for(let side=0;side<2;side++)for(let j=0;j<count;j++){
    const plan=kinds[side]
    const n=(j+(p.variant%plan.length))%plan.length
    const kind=p.code==='apple61'&&j>0||p.slats&&j===0?'cases':plan[n]
    const center=-d*.5+1.071+length*(j+.5)/count
    bay(room,side?1:-1,center,length/count-.032,kind,side+j)
  }
  if(large&&w>13){
    const rows=d>20?4:3
    for(let i=0;i<rows;i++){
      const Z=z+3.731+(d-9.57)*i/(rows-1)
      for(const side of [-1,1]){
        const kinds=side===1?['pc','laptop','phones','speaker']:['washer','speaker','laptop','pads']
        const span=Math.min(4.26,w*.276)
        island(room,side*(span*.5+1.45),Z,0,span,kinds[i],i)
        if(w>16&&p.code!=='mvideo'&&i===rows-2)
          displayColumn(room,side*(span+2.01),Z,side>0?0:1)
      }
    }
  }else if(w>=6.75&&d>=7.61){
    for(const s of [-1,1]){
      const kind=centreStock[p.kind]?.[s===1?1:0]||'phones'
      const span=p.round?1.334:Math.min(d*.252,2.382)
      const center=z+(d-3.42)*.58
      island(room,s*(p.round?2.338:w*.255),center,-s*Math.PI/2,span,kind,p.variant+1)
      if(p.round)island(room,s*2.761,center+2.332,-s*Math.PI/2,1.231,'phones',1)
    }
    if(p.oak||p.kind==='cable')samples(room,w*.23,d*.5-1.339)
  }
}

export function techRoom(room){
  if(room.profile.kind==='arena')return arena(room)
  nameBoard(room)
  counter(room)
  fixtures(room)
  overhead(room)
}
