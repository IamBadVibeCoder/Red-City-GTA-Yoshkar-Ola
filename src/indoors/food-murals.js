import {print,css,text} from './press.js'
import {rect} from './food-print.js'
import {black,ivory,oak} from './food-display.js'

function stroke(ctx,points){
  ctx.beginPath()
  ctx.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
  ctx.stroke()
}
function oval(ctx,x,y,r,s,fill){
  ctx.beginPath()
  ctx.ellipse(x,y,r,s,0,0,Math.PI*2)
  if(fill){ctx.fillStyle=css(fill);ctx.fill()}
  else ctx.stroke()
}
function hen(ctx,x,y,flip=1){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(flip,1)
  stroke(ctx,[-27,-7,-43,-18,-38,-2,-44,1,-29,6])
  oval(ctx,-4,0,26,19)
  oval(ctx,-5,0,14,9)
  oval(ctx,19,-18,11,12)
  stroke(ctx,[10,-26,9,-33,15,-32,19,-37,25,-30])
  stroke(ctx,[30,-20,38,-16,30,-15])
  oval(ctx,22,-21,2,2,ivory)
  for(const s of [-1,1])stroke(ctx,[s*9,19,s*9,31,s*9+7,31])
  ctx.restore()
}

// Original line illustration. The reference establishment has a mill, birds,
// an orchard and wheat, drawn in chalk against a green wall.
export function farm(room,x,y,z,w,h,yaw,wood=false){
  print(room,'fresh-farm'+wood,688,320,(ctx,W,H)=>{
    rect(ctx,wood?0x66412a:0x9cba3a,0,0,W,H)
    if(wood)for(let i=0;i<16;i++){
      rect(ctx,'#2c201a52',0,i*20,W,2)
      rect(ctx,'#e1af5725',0,i*20+5,W,1)
    }
    ctx.lineWidth=2.7
    ctx.strokeStyle='#fff5d5'
    ctx.lineCap=ctx.lineJoin='round'
    stroke(ctx,[0,242,164,242,205,204,290,204,344,227,526,227,612,248,688,248])
    stroke(ctx,[287,209,309,134,332,105,356,134,382,227])
    stroke(ctx,[317,212,317,187,344,187,344,219])
    for(let i=0;i<4;i++){
      ctx.save()
      ctx.translate(333,133)
      ctx.rotate(.661+i*Math.PI/2)
      stroke(ctx,[0,0,106,0,106,21,24,21,24,0])
      for(let j=1;j<=6;j++)stroke(ctx,[24+j*12,0,24+j*12,21])
      ctx.restore()
    }
    oval(ctx,333,133,6,6,ivory)
    for(const [x,y,a] of [[73,86,1],[475,79,.75],[594,113,.57]]){
      ctx.beginPath()
      ctx.moveTo(x-31*a,y)
      ctx.bezierCurveTo(x-48*a,y,x-45*a,y-23*a,x-21*a,y-15*a)
      ctx.bezierCurveTo(x-18*a,y-46*a,x+19*a,y-40*a,x+18*a,y-16*a)
      ctx.bezierCurveTo(x+44*a,y-19*a,x+46*a,y,x+30*a,y)
      ctx.closePath()
      ctx.stroke()
    }
    for(const a of [142,151,160,169,593,602,611]){
      const b=a<200?222:234
      stroke(ctx,[a,b,a,b-72])
      for(let j=0;j<4;j++)stroke(ctx,[a-4,b-66+9*j,a,b-61+9*j,a+4,b-66+9*j])
    }
    hen(ctx,73,209,1)
    hen(ctx,219,168,-.76)
    hen(ctx,477,195,1)
    for(let i=0;i<5;i++)oval(ctx,398+18*i,257+(i%2)*9,6,9)
    text(ctx,wood?'МАРИЙ ЭЛ':'С ФЕРМЫ',551,38,195,'bold 21px Arial',ivory)
  },x,y,z,w,h,yaw)
}

export function plankSign(room,x,y,z,w,h,yaw,title,color,regular=false){
  print(room,'fresh-name'+title+color+regular,Math.min(544,Math.round(100*h+106*w)),104,(ctx,W,H)=>{
    rect(ctx,color,0,0,W,H)
    text(ctx,title,W/2,H*.511,W-.073*W,regular?'bold 57px Georgia':'800 56px Arial',ivory)
  },x,y,z,w,h,yaw,false)
}

export function leafBand(room,x,y,z,w,yaw,color=0x9c2026){
  const n=Math.max(1,Math.ceil(w/1.53))
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    print(room,'fresh-leaves'+color,246,32,(ctx,W,H)=>{
      rect(ctx,color,0,0,W,H)
      rect(ctx,0x307039,0,H*.5,W,2)
      for(let j=0;j<8;j++){
        ctx.save()
        ctx.translate(j*31+17,16)
        for(const s of [-1,1]){
          ctx.save();ctx.translate(s*3,s*7);ctx.rotate(-s*.41)
          oval(ctx,0,0,11,4,0x49943e)
          ctx.restore()
        }
        ctx.restore()
      }
    },x+Math.cos(yaw)*u,y,z-Math.sin(yaw)*u,w/n,.14,yaw)
  }
}

export function chalkboard(room,x,y,z,name,second,yaw=0){
  const k=room.kit,c=Math.cos(yaw),s=Math.sin(yaw)
  k.box(oak,x,y+.329,z,.144,.171,.037,yaw)
  k.box(oak,x,y,z,.621,.534,.043,yaw)
  k.box(black,x+s*.02,y,z+c*.02,.594,.505,.039,yaw)
  print(room,'fresh-chalk'+name+second,180,158,(ctx,W,H)=>{
    rect(ctx,0x242522,0,0,W,H)
    text(ctx,name,90,54,164,'bold italic 33px Georgia',0xf3da91)
    text(ctx,second,90,99,162,'bold 25px Arial',ivory)
    stroke(ctx,[21,72,155,72])
    ctx.strokeStyle='#f8efd2';ctx.lineWidth=2.6
    stroke(ctx,[20,127,42,132,147,132,159,127])
  },x+.044*s,y,z+.044*c,.57,.485,yaw)
}

export function milkCrate(room,x,y,z,w){
  const n=Math.max(1,Math.ceil(w/2.351))
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    print(room,'fresh-milk-strip',384,84,(ctx,W,H)=>{
      rect(ctx,0xbe1880,0,0,W,H)
      for(let i=0;i<19;i++){
        const a=i%2?0xfdc632:0x51b19b
        oval(ctx,(i*101)%W,(i*29+12)%H,7,9,a)
      }
      rect(ctx,0xbe1880,85,12,212,62)
      text(ctx,'ХЛЕБ   И   СДОБА',W/2,44,213,'bold 25px Arial')
    },u,y,z,w/n,.286,0,false)
  }
}

export function pasture(room,x,y,z,w,h,yaw=0){
  print(room,'farm-cattle',541,318,(ctx,W,H)=>{
    rect(ctx,0x693b29,0,0,W,H)
    for(let i=1;i<13;i++){
      rect(ctx,'#40200a78',0,i*25,W,2)
      rect(ctx,'#ae653579',0,i*25+2,W,2)
    }
    ctx.lineWidth=3.4
    ctx.strokeStyle='#ffefcb'
    ctx.lineJoin=ctx.lineCap='round'
    text(ctx,'МАРИЙ ЭЛ',W/2,36,W-68,'bold 32px Arial',0xffefcb)
    stroke(ctx,[0,219,72,211,91,193,172,184,212,202,281,213,330,210,405,180,541,219])
    stroke(ctx,[31,197,31,112,83,84,135,112,135,188])
    stroke(ctx,[56,189,56,136,106,136,106,191])
    stroke(ctx,[56,137,104,188])
    stroke(ctx,[104,137,56,188])
    for(let i=0;i<4;i++){
      const u=155+i*24
      stroke(ctx,[u,193,u,134])
      for(let j=0;j<4;j++)stroke(ctx,[u-8,134+j*12,u,143+j*12,u+8,134+j*12])
    }
    stroke(ctx,[264,188,264,111,294,95,402,95,426,121,420,181,409,181,400,151,287,151,278,188,264,188])
    oval(ctx,427,119,24,29)
    oval(ctx,430,134,17,9)
    for(const s of [-1,1]){
      oval(ctx,427+s*11,116,2,2,ivory)
      stroke(ctx,[427+s*22,104,427+s*38,96,427+s*24,115])
      stroke(ctx,[427+s*12,94,427+s*12,83,427+s*18,78])
    }
    oval(ctx,320,120,23,11)
    stroke(ctx,[264,114,252,131,252,173,246,184])
    text(ctx,'МОЛОКО   •   СЫР   •   ХЛЕБ',W/2,273,W-94,'bold 23px Arial',0xffefcb)
  },x,y,z,w,h,yaw)
}

export function aislePlacard(room,x,y,z,brand,kind){
  const color=brand.accent
  print(room,'aisle-card'+kind+color,196,233,(ctx,W,H)=>{
    rect(ctx,color,0,0,W,H)
    rect(ctx,ivory,7,7,W-14,4)
    rect(ctx,ivory,7,H-11,W-14,4)
    text(ctx,'СЕГОДНЯ',W/2,36,W-21,'bold 28px Arial')
    oval(ctx,W/2,118,64,59,ivory)
    for(let i=0;i<5;i++){
      const c=[0xc84232,0xfa9b42,0x76a134,0x93492b,0xf7b12f][(i+kind)%5]
      const a=i%2?71+i*11:67+i*15,b=i%2?102:132
      oval(ctx,a,b,22,22,c)
      oval(ctx,a-6,b-23,7,4,0x587c38)
    }
    text(ctx,'Свежий урожай',W/2,202,W-24,'bold 19px Arial')
  },x,y,z,.855,.992)
}

export function assortment(room,x,y,z,w,h,kind){
  const stock={
    fish:['СЕГОДНЯ','Судак','Форель','Горбуша','Лещ'],
    fillet:['РАЗДЕЛКА','Филе','Стейки','Тушки','На уху'],
    cuts:['МЯСО','Карбонад','Вырезка','Фарш','Шея'],
    chicken:['ПТИЦА','Филе','Бедро','Голень','Грудка'],
    sausage:['ДЕЛИКАТЕСЫ','Сервелат','Докторская','Сосиски','Ветчина'],
  }
  print(room,'fresh-list'+kind,288,238,(ctx,W,H)=>{
    rect(ctx,0x222f30,0,0,W,H)
    ctx.strokeStyle='#f6d793'
    ctx.lineWidth=2
    stroke(ctx,[12,12,W-12,12,W-12,H-12,12,H-12,12,12])
    stroke(ctx,[22,102,W-22,102])
    ctx.save()
    ctx.translate(W/2,46)
    ctx.scale(.77,.77)
    if(kind==='fish'||kind==='fillet'){
      oval(ctx,0,0,54,23)
      stroke(ctx,[-52,-3,-85,-27,-81,21,-52,3])
      stroke(ctx,[-34,-19,0,-34,22,-21,18,-23])
      oval(ctx,35,-6,3,3,ivory)
      stroke(ctx,[12,-10,8,2,14,12])
    }else if(kind==='chicken')hen(ctx,0,3)
    else if(kind==='sausage'){
      for(const s of [-1,1]){
        stroke(ctx,[-52,s*14-9,43,s*14-9,43,s*14+9,-52,s*14+9])
        oval(ctx,43,s*14,8,9)
        stroke(ctx,[-52,s*14-9,-57,s*14,-52,s*14+9])
        stroke(ctx,[-18,s*14-9,-18,s*14+9,4,s*14+9,4,s*14-9])
      }
    }else{
      oval(ctx,0,0,51,24)
      oval(ctx,-13,-1,26,16)
      oval(ctx,33,-2,7,9)
      stroke(ctx,[-50,5,-45,17,-32,23,-12,28,16,28,34,23,48,13,51,2])
    }
    ctx.restore()
    const [title,...products]=stock[kind]
    text(ctx,title,W/2,86,W-55,'bold 21px Arial',0xf3da91)
    products.forEach((name,i)=>text(ctx,name,W/2,122+i*26,W-39,'italic 21px Georgia'))
  },x,y,z,w,h)
}
