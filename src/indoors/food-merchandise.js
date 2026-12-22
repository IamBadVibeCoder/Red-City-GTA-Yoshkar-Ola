import {css,text} from './press.js'

const graphite=0x303335,cream=0xf5ebd7,snow=0xf5faf0,chip=0xd6c4a0
const dairy=[0x639aba,0xaf552d,0x498849,0x465180,0x876b1e,0x89639a]
const wrap=[0x3e773c,0x875530,0x82923c,0x764d37,0x326398,0x8e3938]
const bold=[0xc6322d,0xdc9c29,0x68a543,0x2e5899,0x883b49,0x643229]
const fruit=[0x82b639,0xce3320,0x418432,0xe68827,0xd6442b,0xe3c83c]
const pop=[0x402821,0xdb9e2e,0x583219,0x369642,0x903d2b,0xc18922]
const oven=[0xc28838,0xc58339,0x96521d,0xf2bc68,0x79391c,0xc6854d]
// Stock rows are rectangles in the room's print sheet. The shelving,
// ticket holders, dividers and a few individual products have depth.
const packs={
  lager:['bottle',16,[0x382117,0x552513,0x502e19,0x3c3613,0x5c2d12,0x3d240f],'ЛАГЕР ХМЕЛЬ ПИВО ТЁМНОЕ БАРХАТ СВЕТЛОЕ'],
  vintage:['bottle',13,[0x303728,0x40252d,0x233326,0x422624,0x262b16,0x43332a],'ВИНО БРЮТ ШАРДОНЕ МЕРЛО КАБЕРНЕ ВИНО'],
  spirits:['bottle',12,[0x955523,0x899f9d,0x658690,0xa05d27,0x603516,0x9ca49a],'ВИСКИ ВОДКА ДЖИН КОНЬЯК БОЧКА ВОДКА'],
  jerky:['wrap',10,[0xb9523e,0x2a667e,0xedc36e,0xa43f2d,0x578ba8,0xda9a3b],'ГОРБУША КАЛЬМАР ЧИПСЫ КОЛБАСКИ РЫБА СЫР'],
  goat:['cup',9,dairy,'ТВОРОГ КЕФИР ТВОРОГ СЫР МОЛОКО ТВОРОГ'],
  tub:['cup',10,dairy,'ТВОРОГ СМЕТАНА ЙОГУРТ СЫРОК СМЕТАНА ТВОРОГ'],
  milk:['carton',13,dairy,'МОЛОКО КЕФИР 3,2% ЙОГУРТ МОЛОКО СНЕЖОК'],
  sides:['tray',8,fruit,'РИС ОБЕД ОВОЩИ САЛАТ СУП ЛАНЧ'],
  meat:['tray',8,[0xc97358,0xda947a,0xd09585,0x91453a,0xe8a9a1,0x9f4f50],'ФИЛЕ СТЕЙК РЫБА МЯСО ФИЛЕ ФАРШ'],
  bread:['bun',8,oven,'ХЛЕБ БАТОН ЗЛАКИ РЖАНОЙ ХЛЕБ БУЛКА'],
  nuts:['wrap',10,wrap,'СЕМЕЧКИ ТЫКВА ОРЕХИ КУРАГА ОРЕХИ ИЗЮМ'],
  crisps:['wrap',10,bold,'КРАБ ГРИЛЬ ЛУК ЧИПСЫ СЫР ХРУСТ'],
  cans:['tin',11,wrap,'ТОМАТ ГОРОХ ИКРА ТУНЕЦ ГОРОХ ТУНЕЦ'],
  juice:['carton',14,fruit,'ЯБЛОКО ВИШНЯ СОК СОК ГРАНАТ АПЕЛЬСИН'],
  cola:['bottle',16,pop,'КОЛА ЛИМОН КВАС ТАРХУН КВАС ДЮШЕС'],
  dark:['bottle',19,[0x483a26,0x665126,0x44481b,0x3b3426,0x4a4919,0x453123],'ЛЁД СОЛОД ХМЕЛЬ 0,0% ХОЛОД ВОДА'],
  water:['bottle',16,[0x75a3b8,0x82b5be,0x5e9198,0x76a8af,0x709aaf,0x438e9e],'РОСА ВОДА ИСТОК ВОЛНА ВОДА ГАЗ'],
  leaf:['box',11,[0x1e4631,0x684433,0x832220,0x244d38,0xc0a259,0x404029],'ЧАЙ ЦЕЙЛОН АССОРТИ ЛАЙМ ЛИСТОВОЙ МЯТА'],
  candy:['box',8,bold,'ВАФЛИ ШОКО ИРИС КАКАО АССОРТИ ТОРТ'],
  cookies:['wrap',8,oven,'ХРУСТ ОРЕХ ВАФЛИ МЁД МАК ГАЛЕТЫ'],
}
function sheet(g,W,H,kind,variant){
  const [form,n,colors,titles]=packs[kind],words=titles.split(' ')
  const count=n+variant,pitch=W/count
  const rect=(c,x,y,w,h)=>{g.fillStyle=css(c);g.fillRect(x,y,w,h)}
  const oval=(c,x,y,a,b)=>{g.fillStyle=css(c);g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()}
  const background=g.createLinearGradient(0,0,0,H)
  background.addColorStop(0,'#262422');background.addColorStop(.7,'#6d6053');background.addColorStop(1,'#2a211d')
  g.fillStyle=background;g.fillRect(0,0,W,H)
  const l=g.createLinearGradient(0,0,pitch,0)
  for(const [x,c] of [[0,'#0000006f'],[.21,'#ffffff3b'],[.43,'#00000003'],[.8,'#00000011'],[1,'#00000062']])l.addColorStop(x,c)
  for(let i=0;i<count;i++){
    const slot=(Math.floor((i+variant)/2.64)+3*variant)%6
    const paint=colors[slot],word=words[slot],span=pitch-.77
    g.save()
    g.translate(i*pitch+.38,H)
    let h=H*(.78+(slot%4)*.036)+Math.cos(i*9)*1.3
    if(form==='cup'){
      const rows=slot%3===0?2:1,step=(rows===2?h*.98:h*.836)/rows
      for(let j=0;j<rows;j++){
        const y=-(j+1)*step
        g.beginPath();g.moveTo(0,y+3);g.lineTo(span,y+3)
        g.lineTo(span-3,y+step);g.lineTo(3,y+step);g.closePath();g.fillStyle='#e7e2d6';g.fill()
        rect(snow,0,y,span,5)
        rect(paint,1,y+5,span-2,2)
        text(g,word,span/2,y+step*.51,span-5,'bold 6px Arial',graphite)
        rect(paint,span*.36,y+step*.7,span*.28,step*.175)
      }
    }else if(form==='bottle'){
      const neck=slot%2===0?.37:.43
      rect(paint,.6,-h*.769,span-1.2,h*.768)
      oval(paint,span/2,-h*.769,span*.461,h*.096)
      rect(paint,span*neck,-h+2,span*(1-2*neck),h*.243)
      rect(slot%3?chip:graphite,span*.285,-h,span*.43,5)
      rect(slot%2?cream:snow,.7,-h*.633,span-1.4,h*.388)
      rect(bold[slot],.7,-h*.638,span-1.4,h*.073)
      text(g,word,span/2,-h*.454,span-2,'bold 6px Arial',graphite)
      oval(bold[slot],span*.5,-h*.336,2.1,2.1)
      rect('#fff7',span*.16,-h*.727,1.1,h*.68)
    }else if(form==='tray'){
      h*=.686
      rect(snow,0,-h,span,h)
      rect(paint,2,-h+2,span-4,h-4)
      for(let a=0;a<8;a++)oval(colors[(slot+(a%2))%6],span*.5+span*.245*Math.cos(i+a),-h*.613+Math.sin(7*a)*h*.19,span*.153,h*.137)
      rect(cream,3,-h*.42,span-6,h*.32)
      text(g,word,span*.5,-h*.246,span-6,'bold 6px Arial',graphite)
    }else if(form==='bun'){
      h*=.928
      const w=span*.43
      g.fillStyle='#eee3bd8f';g.beginPath()
      g.moveTo(span*.43,-h*.76);g.lineTo(span*.33,-h);g.lineTo(span*.71,-h);g.lineTo(span*.56,-h*.76);g.fill()
      oval(paint,span*.5,-h*.4,w,h*.4)
      rect(paint,span*.5-w,-h*.414,w*2,h*.404)
      for(let a=0;a<6;a++)rect('#f8eb9e54',span*.247+a*span*.096,-h*.696,1.29,h*.57)
      oval(cream,span*.5,-h*.417,span*.387,h*.168)
      text(g,word,span/2,-h*.401,span*.652,'bold 6px Arial',graphite)
      rect(bold[slot],span*.4,-h*.833,span*.188,3)
    }else if(form==='tin'){
      for(let j=0;j<2;j++){
        const y=-h*(j+1)*.471
        rect('#d9d4c9',0,y,span,h*.471)
        rect(paint,0,y+2,span,h*.471-4)
        text(g,word,span*.5,y+h*.176,span-3,'bold 6px Arial')
        oval(0xffbf4b,span*.5,y+h*.33,span*.183,2.42)
      }
    }else{
      const pale=kind==='milk',liquid=form==='carton'
      const body=pale?snow:paint
      rect(body,0,-h,span,h)
      rect(pale?paint:chip,0,-h+.55,span,form==='wrap'?3:1.55)
      if(liquid)rect(paint,span*.55,-h-3,span*.34,4)
      rect(pale?paint:snow,0,-h*.81,span,h*.293)
      text(g,word,span/2,-h*.65,span-2,'bold 7px Arial',pale?snow:graphite)
      oval(pale?paint:cream,span*.485,-h*.311,span*.317,h*.151)
      oval(pale?snow:fruit[slot],span*.434,-h*.285,span*.161,h*.09)
      if(form==='wrap')rect(cream,0,-3,span,1.3)
    }
    g.fillStyle=l;g.fillRect(0,-h,span,h)
    g.restore()
  }
}

export function shelfRows(f,width,kinds,opts={}){
  const {height=2.016,base=.211,frame=graphite,trim=graphite,back=.45,
    doors=false,rail=true,cold=false,offset=0,labels=false}=opts
  const bays=Math.max(1,Math.ceil(width/2.39)),span=width/bays
  const pitch=(height-base)/kinds.length
  f.box(frame,0,base/2,.45*back,width,base,back)
  f.box(frame,0,height*.5,0,width,height,.104)
  for(let i=0;i<=bays;i++)f.box(frame,(i-bays*.5)*span,height*.5,back*.5,.036,height+.017,back)
  for(let j=0;j<kinds.length;j++){
    const y=base+pitch*j,kind=kinds[j]
    for(let i=0;i<bays;i++){
      const variant=(i+j+offset)%3
      const x=span*(i+.5-bays*.5)
      f.label('merch'+kind+variant,288,68,(g,W,H)=>sheet(g,W,H,kind,variant),
        x,y+pitch*.523,back-.071,span-.036,pitch-.023,!cold)
    }
    f.box(frame,0,y,.5*back,width,.032,back+.068)
    f.box(trim,0,y,back+.047,width,.06,.021)
    if(rail){
      f.box(frame,0,y+.082,back+.034,width,.012,.013)
      f.box(frame,0,y+.116,back+.032,width,.009,.012)
    }
    if(labels){
      for(let i=0;i<bays*5;i++){
        const x=(i+.5-bays*2.5)*span/5
        f.box((i+j)%9?0xf9f4e3:0xfccc55,x,y,back+.066,span/6,.066,.013)
        f.box(0x515557,x+.036,y+.005,back+.075,span*.051,.023,.004)
      }
    }
  }
  f.box(frame,0,height+.045,.5*back,width+.064,.089,back+.176)
  if(cold)f.lamp(0xe4fdff,0,height-.007,back-.035,width-.035,.039,.037)
  if(doors)for(let i=0;i<bays;i++)for(const s of [-1,1]){
    const x=(i+.5-bays*.5)*span+s*span*.25
    f.box(0x717777,x+span*.25,height*.5,back+.079,.041,height,.047)
    f.box(0xd0d5d4,x+s*(span*.25-.072),1.121,back+.129,.028,.499,.039)
    f.lamp(0xcde3e6,x-span*.25+.037,height*.51,back+.041,.019,height*.932,.014)
  }
}
