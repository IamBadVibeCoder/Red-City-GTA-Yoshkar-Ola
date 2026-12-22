import {text} from './press.js'
import {display} from './retail-fixtures.js'
import {glass,closeGlass} from './food-cases.js'
import {seat} from './food-seats.js'
import {black,steel,ivory,register,espresso,plant,bottle} from './food-display.js'
import {autumn} from './graphics.js'

const maple=0xdebd8f,ink=0x293030,bone=0xfaf7e7,red=0xad302c
const pi=Math.PI
const tags=['Котлеты','Подкоголи','Овощи','Плов','Пирог','Винегрет','Салат с тыквой','Оливье','Борщ','Пицца','Морс']
const prices=[195,285,145,185,140,110,155,135,205,285,85]
function sign(f,x,y,z,width,height,id,words,sub,base,shade){
  const W=words.length>9?288:158,H=Math.round(W*height/width)
  f.label('hot'+id,W,H,(ctx,w,h)=>{
    ctx.fillStyle=base
    ctx.fillRect(0,0,w,h)
    text(ctx,words,w/2,h*(sub?.373:.5),w*.9,'bold '+Math.floor(h*(sub?.419:.627))+'px Georgia',shade)
    if(sub)text(ctx,sub,w/2,h*.787,w*.937,'bold '+Math.floor(h*.226)+'px Arial',shade)
  },x,y,z,width,height)
}

// Small portions are individual garnishes. Deep pans share an opaque
// stainless rim and a single transparent front with the refrigerated case.
export function pan(f,u,v,w,i){
  const pastry=i===4
  f.box(0x687777,u,.939,v,w-.015,.098,.341)
  f.box(steel,u,.982,v,w-.009,.021,.347)
  f.box(0x434c48,u,.994,v,w-.047,.015,.296)
  if(i===8){
    const r=Math.min(w-.079,.277)
    f.rod(steel,u,1.077,v,r,.151,r)
    f.rod(0x8e211e,u,1.146,v,r-.016,.028,r-.016)
    f.ball(ivory,u,1.16,v,.089,.025,.092)
    f.rod(steel,u+.074,1.218,v,.013,.175,.013,0,-.416)
    for(let n=0;n<6;n++)f.box(0x5c852a,u+.056*Math.cos(n),1.164,v+.056*Math.sin(n),.031,.006,.014,n)
    return
  }
  if(i===10){
    for(let j=0;j<4;j++){
      const x=u+(j-1.5)*(w-.052)/4
      f.flare(0x962325,x,1.092,v,.103,.188,.103,0,pi)
      f.rod(ivory,x,1.188,v,.109,.013,.109)
      f.box(ivory,x+.015,1.25,v,.013,.135,.014,0,-.166)
    }
    return
  }
  if(i===9){
    f.box(0xc78233,u,1.026,v,w-.067,.039,.266)
    for(let j=0;j<3;j++){
      const x=u+(j-1)*(w-.079)/3
      f.box(0xf9cf63,x,1.043,v,(w-.106)/3,.036,.233)
      for(let n=-1;n<2;n++){
        f.rod(0xc0371d,x+.016*n,1.062,v+.07*n,.066,.015,.066)
        f.box(0x598441,x+.019,1.081,v+.07*n,.052,.016,.027,n)
      }
    }
    return
  }
  const c=[0x863e15,0xedd59b,0x6a8a35,0xdb8b34,0xd78b3c,0x8e3542,0xa7ba55,0xebd697][i]
  const cols=Math.max(2,Math.min(4,Math.floor(w/.095)))
  if(i>=2&&!pastry)f.box(c,u,1.008,v,w-.063,.019,.271)
  for(let row=0;row<3;row++)for(let j=0;j<cols;j++){
    const a=3.76*(j*2+row),x=u+(w-.072)*((j+.5)/cols-.5),z=v+.09*(row-1)+.007*Math.cos(a)
    if(i===0||pastry||i===1){
      f.ball(c,x,1.029,z,.952*(w-.065)/cols,.073,.085,.15*Math.sin(a))
      if(pastry||i===1)f.box(i===1?ivory:0xffc057,x,1.061,z,.724*(w-.065)/cols,.012,.008)
    }else f.box(j%2?c:[0,0xf5d290,0xaec368,0xecc769,0,0xb0405c,0x93af3e,0xffe6be][i],
      x,1.029,z,.76*(w-.073)/cols,.044,.068,a,.21,.17)
    if((i+j+row)%3===1)f.box(i<2||pastry?0x54772f:0xd54d25,x,1.068,z,.046,.017,.024,a)
  }
}
function island(room,side,range,take){
  const width=range-.682,cx=side*(range-width/2)
  const f=display(room,cx,room.zCounter)
  f.box(steel,0,.849,0,width,.124,.89)
  const count=Math.max(2,Math.round(width/.527)),step=width/count
  const stock=side===1?(take?[9,10,0,3,2]:[8,1,2,3,0,1,2,3]):(take?[4,6,7,5,4]:[4,5,6,7,9,5,6,7])
  for(let j=0;j<count;j++){
    const x=(j+.5)*step-width/2
    const i=stock[j%stock.length]
    pan(f,x,.187,step,i)
    pan(f,x,-.177,step,i<8?(i+2)%4+(i>=4?4:0):i)
    sign(f,x,.853,.472,.274,.101,i,tags[i],prices[i]+' ₽','#ffe95d',ink)
  }
  for(const s of [-1,1]){
    const x=s*width/2
    f.box(steel,x,1.19,.319,.03,.627,.027,0,0,-.335)
    f.box(steel,x,1.463,-.087,.031,.037,.531)
  }
  f.box(steel,0,1.467,.195,width,.032,.046)
  f.lamp(0xffecb6,0,1.437,.19,width-.024,.018,.012)
  const q=width/2
  glass(room,[[q,.931,.412],[q,1.46,.209],[-q,1.46,.209],[-q,.931,.412]].map(p=>f.point(...p)))
  glass(room,[[q,1.46,.209],[q,1.46,-.317],[-q,1.46,-.317],[-q,1.46,.209]].map(p=>f.point(...p)))
  f.box(steel,0,.763,.594,width,.032,.271)
  for(let j=0;j<3;j++)f.rod(0x585f62,0,.785,.493+j*.083,.016,width,.016,0,pi/2)
}

function pastry(room,x,z){
  const f=display(room,x,z)
  f.block(0,.01,1.125,.781)
  f.box(black,0,1.077,-.218,1.09,2.127,.277)
  f.box(0xe5ac4a,0,1.196,-.066,1.027,1.458,.038)
  f.box(ink,0,.249,0,1.106,.478,.73)
  for(const s of [-1,1])f.box(black,s*.537,1.208,.091,.048,1.448,.544)
  for(let i=0;i<5;i++){
    const y=.475+.356*i
    f.box(i===4?black:steel,0,y,.147,1.102,.031,.442)
    if(i>0)f.lamp(0xffd685,0,y-.029,.34,1.035,.037,.025)
    if(i===4)break
    for(let n=-2;n<=2;n++){
      const u=n*.19
      f.rod(bone,u,y+.026,.169,.182,.015,.184)
      f.rod((i+n)%2?0x76351d:0xf1a755,u,y+.093,.169,.158,.138,.158)
      f.rod(bone,u,y+.152,.169,.163,.032,.163)
      for(let j=-1;j<2;j++)f.ball(i%2?0xad3f2a:0x532c23,u+.044*j,y+.176,.179-.037*Math.abs(j),.046,.048,.045)
    }
  }
  sign(f,0,2.022,-.074,.985,.176,'cakes','К чаю','','#292f2f',ivory)
  glass(room,[[-.52,.484,.378],[.52,.484,.378],[.52,1.91,.378],[-.52,1.91,.378]].map(p=>f.point(...p)))
}

function line(room,take){
  const {width:w,depth:d,height:h,zCounter:z,kit:k}=room
  const range=Math.min(4.834,w/2-(take?.546:1.923)),f=display(room,0,z)
  f.block(0,.044,range*2,.988)
  for(const s of [-1,1])f.block(s*(range+.682)*.5,.616,range-.682,.265)
  f.box(ink,0,.397,0,range*2,.787,.881)
  const span=range*2/Math.ceil(range*2/.567)
  for(let x=span/2-range;x<range;x+=span){
    f.box(maple,x,.423,.425,span-.016,.632,.058)
    f.box(0xd0a76e,x+.122,.432,.458,.013,.599,.009)
  }
  f.box(maple,0,.878,.017,1.379,.257,.967)
  f.box(ink,0,1.002,.015,1.384,.056,1.002)
  register(k,-.412,1.031,z-.129)
  for(let i=0;i<7;i++)f.rod(ivory,.437,1.049+i*.016,.02,.225,.017,.225)
  sign(f,0,.592,.466,1.124,.301,'cash','КАССА','','#253437',bone)
  for(const side of [-1,1])island(room,side,range,take)
  if(!take)pastry(room,range+.796,z)
  const wall=display(room,0,-d/2)
  wall.box(0xf4eee2,0,h*.5,.041,range*2,h-.044,.082)
  wall.block(0,.166,range*2,.332)
  wall.box(maple,0,.524,.179,range*2,.867,.332)
  wall.box(black,0,.976,.186,range*2,.048,.39)
  espresso(k,1.03,1,-d/2+.24,0x4d958c)
  for(const side of [-1,1]){
    const u=side*(range*.51+.614)
    const length=range-.986,center=side*(.852+length*.5)
    for(const j of [-1,1])wall.box(ink,center+length*j/2,1.902,.358,.039,1.832,.039)
    for(let n=0;n<3;n++){
      const y=1.023+.461*n
      wall.box(black,center,y,.201,length,.042,.318)
      wall.lamp(0xf7e4c2,center,y-.023,.338,length,.012,.017)
      const cols=Math.floor(length/.144)
      for(let i=0;i<cols;i++){
        const x=center+length*((i+.5)/cols-.5)
        if(n===0&&Math.abs(x)<1.972||n===1&&Math.abs(x-.99)<.337)continue
        if(i%6>3&&n<2)for(let l=0;l<=3;l++)wall.flare(l%3?bone:0x156c63,x,y+.091+l*.038,.232,.111,.134,.111,0,pi)
        else bottle(k,x,y+.023,-d/2+.235,n*3+Math.floor(i/4))
      }
    }
    sign(wall,center,2.573,.391,length,.387,'dessert'+side,side>0?'Мороженое':'Выпечка','','#243132',bone)
    const drops=take?1:3
    for(let n=0;n<drops;n++){
      const x=drops===1?u:side*(1.134+n*(range-1.383)/(drops-1)),low=2.066+.062*n
      f.rod(ink,x,(h+low)/2,0,.014,h-low,.014)
      f.rod(black,x,low+.247,0,.074,.144,.074)
      f.flare(0x15958c,x,low+.119,0,.389,.24,.389)
      f.lamp(0xffe5a5,x,low-.006,0,.237,.015,.197)
    }
  }
  sign(wall,0,2.443,.105,1.641,.821,'title','Простая еда',take?'КУЛИНАРМАРКЕТ':'ДОМАШНИЕ ОБЕДЫ','#266252',bone)
  closeGlass(room)
}
// Pen-and-ink river walk on the wall and on a rack of postcards.
// One original drawing for the atlas, reused at three scales.
function canal(c,w,h){
  c.fillStyle='#eee9da'
  c.fillRect(0,0,w,h)
  c.strokeStyle='#514736'
  c.lineWidth=1.6
  c.lineJoin='round'
  const line=(...p)=>{
    c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.stroke()
  }
  for(let i=0;i<11;i++){
    const x=i*w/11,t=52+19*Math.sin(i*3.925)
    line(x,125,x,t+10,x+5,t+10,x+5,t,x+19,t-19,x+33,t,x+33,t+8,x+39,t+8,x+39,125)
    for(let j=0;j<3;j++)for(let y=t+19;y<119;y+=20){
      const X=x+8+j*11
      c.strokeRect(X,y-7,5,11)
      line(X,y-4,X+5,y-4)
    }
    const a=132+i%3*13
    line(x,a,x+34,a+.8,x+8,a+4)
    line(x+6,h-16-i%4*6,x+35,h-17-i%4*6)
  }
  line(0,124,w,126)
  // Two riverside tables, a lamp and a windswept parasol.
  for(const x of [92,348]){
    c.fillStyle='#eee9da'
    c.fillRect(x-54,96,108,32)
    line(x-62,100,x,68,x+63,99,x-62,100)
    line(x,69,x,191,x-11,200,x+10,199,x,192)
    line(x-39,133,x+39,133)
    for(const s of [-1,1]){
      const p=x+s*43
      line(p+13*s,126,p+9*s,158,p-12*s,158,p+10*s,195)
      line(p+9*s,158,p-13*s,195)
    }
  }
  line(216,189,228,175,228,47,218,46,213,23,229,8,244,23,239,46,232,46,232,175,245,189,217,189)
  line(212,24,244,24)
}

function postcards(room){
  const u=-room.width/2+.776,z=room.zCounter
  const f=display(room,u,z)
  f.block(0,.008,1.26,.734)
  f.box(maple,0,.465,0,1.232,.936,.622)
  for(const s of [-1,1])f.box(ink,s*.611,1.215,-.18,.041,1.458,.041)
  for(let n=0;n<3;n++){
    const y=.957+.324*n
    f.box(ink,0,y,0,1.256,.034,.567)
    for(let j=-1;j<2;j++){
      const x=j*.374
      if(n===0){
        f.rod(bone,x,y+.153,0,.284,.029,.284,0,0,1.395)
        f.rod(red,x,y+.16,.025,.253,.017,.253,0,0,1.395)
        f.rod(bone,x,y+.16,.032,.223,.016,.223,0,0,1.395)
        f.label('canal',432,224,canal,x,y+.16,.075,.174,.098)
      }else if(n===1){
        f.flare(j===0?red:ivory,x,y+.108,.131,.171,.179,.171,0,pi)
        f.rod(ink,x,y+.195,.131,.155,.023,.155)
        f.box(bone,x+.085,y+.106,.131,.064,.067,.042)
      }else{
        f.box(bone,x,y+.124,.092,.331,.197,.025)
        f.label('canal',432,224,canal,x,y+.124,.106,.315,.174)
      }
    }
  }
  sign(f,0,1.995,.155,1.227,.216,'city','Из Йошкар-Олы','','#9f332a',bone)
  let i=0
  const cards=[
    '«Мама, я всё-таки съездил в Брюгге. Дошёл пешком. На сэкономленное взял тебе две банки варенья».',
    '«Папа, от тебя письмо шло неделю. Почтальон говорит, в адресе не хватало двух слов. Малую Кокшагу нашёл сразу, а вот синюю лодку — только вчера».',
    '«Лена, квартира с видом на Амстердам нашлась. По ночам слышно, как бьют часы. И как ты на другом берегу учишься играть на трубе».',
  ]
  room.objects=[{x:u+.195,z:z+1.204,ground:0,prompt:'Почитать открытки',read(){return cards[i++%cards.length]}}]
}

function printWalls(room,take,brugge){
  const {width:w,depth:d,height:h,profile:p}=room
  const k=room.kit
  for(const side of [-1,1]){
    const f=display(room,side*w/2,1.1,-side*pi/2)
    if(side===-1){
      const panes=take?1:3,step=(d-4.1)/panes
      for(let i=0;i<panes;i++){
        const x=step*(i-(panes-1)/2)
        f.box(0xd0cec0,x,1.843,.044,step-.385,2.088,.077)
        autumn(room,...f.point(x,1.847,.093),step-.516,1.93,side,f.yaw)
        f.box(bone,x,1.826,.111,.063,2.064,.057)
        f.box(bone,x,2.371,.114,step-.424,.063,.071)
        f.box(maple,x,.815,.146,step-.261,.066,.288)
        plant(f,x-.22,.853,.139,.457)
      }
    }else{
      const length=Math.min(6.93,d-3.464)
      f.label('canal',432,224,canal,0,h*.519,.013,length,Math.min(h-.421,.486*length))
      if(!brugge)for(const s of [-1,1]){
        f.box(red,s*(length*.5+.132),1.791,.034,.047,2.616,.034)
        f.box(red,0,1.791+s*1.295,.034,length+.261,.047,.034)
      }
    }
    k.lamp(0xffe6ae,side*(w/2-.138),h-.137,0,.067,.046,d-.41)
    k.box(bone,side*(w/2-.227),h-.137,0,.136,.171,d-.41)
  }
  if(take)return
  const hue=brugge?0x746eaa:p.line==='nikonov'?0x71a348:0xb8352a
  const x=brugge?2.492:0,z=brugge?1.31:.328
  k.box(bone,x,h-.078,z,3.722,.135,3.519)
  for(const s of [-1,1]){
    k.lamp(hue,x+1.739*s,h-.16,z,.072,.054,3.411)
    k.lamp(hue,x,h-.161,z+1.67*s,3.554,.057,.072)
    k.box(bone,x+1.814*s,h-.217,z,.097,.225,3.47)
    k.box(bone,x,h-.217,z+1.699*s,3.722,.219,.124)
  }
  k.rod(steel,x,h-.334,z,.117,.378,.117)
  k.rod(steel,x,h-.544,z,1.048,.038,1.048)
  for(let i=0;i<26;i++){
    const a=2*pi*i/26,amp=i%2?.449:.286,v=amp*Math.sin(a),u=amp*Math.cos(a)
    k.rod(steel,x+u,h-.678,z+v,.013,.253,.013)
    k.flare(brugge?0xc1dbdf:0x9e201a,x+u,h-.802-.061*(i%2),z+v,.143,.199,.139,0,pi)
    k.lamp(brugge?0xfef5ff:0xf78e63,x+u,h-.773-.061*(i%2),z+v,.026,.097,.126,a)
  }
}

export function simpleLine(room,seed){
  const take=room.profile.line==='take',brugge=room.profile.line==='brugge'
  line(room,take)
  printWalls(room,take,brugge)
  if(brugge)postcards(room)
  if(!take){
    seat(room,'simple',seed)
    for(const n of room.waiting||[])if(n.table)n.table.snack=false
  }else if(room.width>=7.32){
    const x=room.width/2-.652,z=room.depth/2-1.071
    plant(room.kit,x,0,z,1.408,true)
    room.block(x,z,.677,.616)
  }
}
