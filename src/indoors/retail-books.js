import {coliseumBooks62} from './coliseum-units62.js'
import {secondHand47} from './secondhand47.js'
import {css,text} from './press.js'
import {pattern,rect} from './food-print.js'
import {steel,black,oak,nut} from './food-display.js'
import {glass,closeGlass} from './food-cases.js'
import {display,desk} from './retail-fixtures.js'

const pi=Math.PI,half=pi/2,paper=0xfff9ea,white=0xf4f3ea,red=0xad242e
const colors=[0x304c73,0x126b6e,0x276d9e,0xbe353c,0x86263c,0x397d4a,0x3c3643,0xe0b05a,
  0x7d463a,0x267bab,0x975e83,0x313947,0xc17a39,0x387f89,0xe8792c,0x6a2d68,0x25364b]
const titles=['Алгебра','География','Русский язык','Учимся читать','История','Физика','Биология',
  'Математика','Дороги Марий Эл','Кокшага','Волга','Лесные сказки','Загадки','Наша республика']
const shelfColor=code=>code==='mashin77'||code==='second61'||code==='plus62'?0x834326:code==='planeta16'?0x382a23:white
const tone=(i)=>colors[i%colors.length]

function cover(ctx,x,y,w,h,id){
  const c=tone(id),title=titles[id%titles.length]
  rect(ctx,c,x,y,w,h)
  rect(ctx,paper,x+w*.043,y+h*.048,w*.911,h*.187)
  text(ctx,title,x+w*.5,y+h*.14,w*.85,'bold '+Math.ceil(h*.139)+'px Arial',c)
  rect(ctx,'#ffffff2e',x+w*.091,y+h*.302,w*.816,h*.456)
  if(id%titles.length<8){
    text(ctx,String(id%8+2),x+w*.49,y+h*.578,w*.551,'bold '+Math.ceil(h*.437)+'px Georgia',paper)
    text(ctx,'КЛАСС',x+w*.5,y+h*.853,w*.656,'bold '+Math.ceil(h*.093)+'px Arial',paper)
  }else{
    ctx.fillStyle=css(0xfdeac3)
    ctx.beginPath();ctx.arc(x+w*.538,y+h*.487,h*.092,0,2*pi);ctx.fill()
    ctx.fillStyle=css(0x293d4b)
    for(let i=0;i<5;i++){
      const u=x+w*(.154+i*.145),v=y+h*.734
      ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+w*.061,v-h*(.214+i%3*.045))
      ctx.lineTo(u+w*.151,v);ctx.closePath();ctx.fill()
    }
    rect(ctx,paper,x+w*.091,y+h*.786,w*.816,h*.028)
  }
  rect(ctx,'#0000004b',x,y,w*.052,h)
}

function books(k,u,y,v,w,seed,face){
  const depth=.198+.008*(seed%4)
  const h=face?.268:.248+(seed%5)*.009
  const c=face?tone(seed):0x573a28
  k.box(c,u,y+h/2,v-depth/2,w,h,depth)
  k.box(paper,u,y+h+.004,v-depth*.5,w-.02,.008,depth-.023)
  const id=seed%12
  if(face){
    const qty=w>.627?4:3
    k.label('front-list'+id+'-'+qty,qty*64,94,(ctx,W,H)=>{
      for(let f=0;f<qty;f++)cover(ctx,f*64,0,64,H,id*7+f)
    },u,y+h/2,v+.004,w,h)
  }else{
    k.label('bound-list'+id,334,92,(ctx,W,H)=>{
      let x=0,i=0
      while(x<W){
        const n=id*57+i*13,sw=11+(n%13),color=tone(n+(id%3?0:Math.floor(i/3)))
        rect(ctx,color,x,0,sw,H)
        rect(ctx,'#0000007a',x,0,2,H)
        rect(ctx,'#ffefe354',x+2,0,1,H)
        rect(ctx,paper,x+2,7,sw-4,2)
        rect(ctx,i%3?paper:0xffbb39,x+3,H-16,sw-6,9)
        ctx.save();ctx.translate(x+sw*.577,H*.416);ctx.rotate(-half)
        text(ctx,titles[(n+id)%titles.length],0,0,H*.546,'bold '+(sw>15?11:8)+'px Arial',paper)
        ctx.restore()
        x+=sw;i++
      }
    },u,y+h/2,v+.004,w,h)
  }
}

function exercise(k,u,y,v,id){
  const c=tone(id)
  for(let i=0;i<3;i++){
    const ox=u+.008*i
    k.box(i===2?c:tone(id+i),ox,y+.011+i*.028,v,.224,.022,.28,.044*i)
    k.box(paper,ox,y+.011+i*.028,v,.211,.015,.29,.044*i)
  }
}

function upright(k,u,y,v,id){
  k.box(paper,u,y+.147,v,.188,.294,.041)
  k.label('school-book'+id,89,129,(ctx,W,H)=>cover(ctx,0,0,W,H,id),
    u,y+.147,v+.023,.194,.295)
}

function globe(k,u,y,v){
  k.rod(black,u,y+.019,v,.18,.038,.18)
  k.rod(steel,u,y+.107,v,.018,.213,.018,0,-.224)
  k.ball(0x2a8ebd,u,y+.21,v,.3,.3,.3)
  for(let i=0;i<7;i++){
    const a=pi*.348*i
    k.ball(i%2?0xa9ce66:0xe9b653,u+Math.sin(a)*.1,y+.23+.047*Math.sin(2*a),
      v+Math.cos(a)*.098,.131,.139,.104,a)
  }
}

function pegboard(k,u,y,w,seed){
  const ix=seed%4
  k.label('stationery-peg'+ix,260,184,(ctx,W,H)=>{
    rect(ctx,0xf3edda,0,0,W,H)
    for(let j=0;j<20;j++)for(let i=0;i<30;i++)rect(ctx,0xb6b0a7,i*9,j*9,2,2)
    for(let j=0;j<2;j++)for(let i=0;i<7;i++){
      const x=i*36+7,y=j*89+12,id=i+ix*3+j*5
      rect(ctx,'#00000053',x+4,y+2,26,69)
      rect(ctx,tone(id),x,y,26,69)
      rect(ctx,paper,x+1,y+1,24,12)
      rect(ctx,black,x+10,y-5,6,9)
      for(let f=0;f<5;f++)rect(ctx,tone(f+8),x+2+4*f,y+19,4,36)
      rect(ctx,'#ffffff66',x+2,y+49,22,9)
    }
  },u,y+.354,.064,w-.033,.693)
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=u+(i-1)*w*.301,b=y+.182+.339*j
    k.box(steel,x,b+.116,.132,.026,.026,.151)
    k.box(tone(seed+j*5+i),x,b,.184,.131,.237,.046)
    k.box(paper,x,b+.087,.212,.126,.04,.011)
    k.box(0xfcb649,x,b-.028,.213,.078,.115,.016)
    packet(k,x,b,.223,seed+i+j)
  }
}

function packet(k,x,y,v,id){
  const c=tone(id),qty=id%3===0?6:9
  k.label('pencils-'+c+qty,74,116,(ctx,W,H)=>{
    rect(ctx,c,0,0,W,H)
    rect(ctx,paper,3,6,W-6,23)
    text(ctx,qty+' цветов',W*.5,18,W-11,'bold 15px Arial',black)
    for(let i=0;i<qty;i++){
      const step=(W-18)/qty
      rect(ctx,tone(i+3),9+i*step,42,step,54)
      rect(ctx,'#ffffff3d',9+i*step,42,1.3,54)
    }
    rect(ctx,0xf5c245,6,96,W-12,9)
  },x,y,v,.131,.223)
}

function shelves(room,k,w,seed,style,supplies=false,low=false){
  const frame=shelfColor(style),rows=low?4:6,h=.164+.363*rows
  const bays=Math.max(1,Math.round(w/1.125)),span=w/bays
  k.box(frame,0,h*.5,.027,w,h,.053)
  k.box(frame,0,.091,.221,w,.176,.441)
  for(let b=0;b<=bays;b++)k.box(frame,w*(b/bays-.5),h*.5,.213,.032,h,.426)
  for(let i=0;i<=rows;i++)k.box(frame,0,.157+i*.363,.226,w,.034,.443)
  k.block(0,.224,w+.042,.469)
  for(let b=0;b<bays;b++){
    const x=w*((b+.5)/bays-.5),j=seed+11*b
    for(let r=0;r<rows;r++){
      const y=.178+r*.363,n=j+r*7
      if(supplies&&r===rows-2){pegboard(k,x,y,span,n);break}
      if((!r||supplies)&&n%3===0){
        for(let i=0;i<3;i++)exercise(k,x+span*(i-1)*.28,y,.278,n+i)
      }else{
        const steps=span>.824?2:1
        for(let i=0;i<steps;i++){
          const u=x+span*((i+.5)/steps-.5)
          books(k,u,y,.339+.012*(n%6),span/steps-.036,n+i,(n+r)%5<2)
        }
      }
    }
    if(!low&&style!=='planeta16'&&style!=='second61'){
      if(!b&&(style==='petrova23'||style==='mashin77'))globe(k,x,h+.018,.235)
      else if((b+j)%3===0){
        for(let i=0;i<3;i++)upright(k,x+(i-1)*.225,h+.018,.251,(i+j)%14)
      }
    }
  }
}

function pencils(k,u,y,v,n){
  k.box(n?red:black,u,y+.063,v,.142,.126,.149)
  for(let i=0;i<12;i++){
    const c=tone(i+n),x=u+(i%4-1.5)*.03,z=v+Math.floor(i/4)*.03-.032
    const h=.173+i%5*.011
    k.box(c,x,y+h*.5,z,.017,h,.017,0,(i%3-1)*.147)
    k.box(paper,x,y+h,z,.019,.016,.018)
  }
}

function booksDesk(room,style){
  const {kit:k,zCounter:z}=room
  const mahogany=style==='mashin77',deskWhite=style==='chavaina14'
  const blackCase=style==='planeta16'
  const color=mahogany?nut:blackCase?black:deskWhite?white:0xc2a987
  desk(room,color,mahogany?0xffdda1:white,2.035,mahogany)
  const row=display(room,0,z)
  pencils(row,.231,1.012,.094,0)
  pencils(row,.41,1.012,.097,3)
  exercise(row,.733,1.012,.068,1)
  if(blackCase||mahogany)return
  const span=Math.min(room.width/2-1.822,1.743)
  const s=deskWhite?1:-1,x=(1.074+span/2)*s
  const front=display(room,x,z)
  const caseColor=deskWhite?oak:white
  front.block(0,.04,span,.882)
  front.box(caseColor,0,.139,.022,span,.276,.719)
  front.box(caseColor,0,.719,-.322,span,.903,.043)
  for(const a of [-1,1])front.box(caseColor,a*(span-.041)*.5,.695,.026,.039,1.017,.732)
  for(let r=0;r<4;r++){
    const y=.274+.297*r
    front.box(caseColor,0,y,.034,span,.036,.761)
    if(r===3)continue
    const n=Math.max(1,Math.floor(span/.31))
    for(let i=0;i<n;i++)exercise(front,span*((i+.5)/n-.5),y+.02,.223,r*n+i)
    front.lamp(0xfff6d5,0,y+.269,.124,span-.086,.024,.021)
  }
  const a=span*.5
  glass(room,[[x-a,.292,z+.428],[x+a,.292,z+.428],[x+a,1.159,z+.428],[x-a,1.159,z+.428]])
  closeGlass(room)
  for(let i=-1;i<=1;i++)upright(front,i*span*.277,1.188,.117,i+4)
  if(style==='books45'){
    for(let i=0;i<3;i++)upright(row,.374+i*.206,1.014,-.224,2+i)
  }
}

function endStand(room,style){
  const {width:w,depth:d}=room
  const wire=style==='mashin77'||style==='petrova23'
  const angled=style==='stroiteley13'
  if(!(wire||angled))return
  const x=Math.min(w*.275,2.426)
  const k=display(room,x,d*.064,-.247)
  const color=wire?style==='mashin77'?0xbe2431:0x9e2445:white
  k.block(0,.098,1.147,.992)
  k.box(color,0,.108,.096,.988,.186,.624)
  k.box(color,0,1.047,-.136,1.014,1.981,.083)
  for(const s of [-1,1])k.box(color,s*.489,1.052,.023,.034,1.968,.378)
  for(let r=0;r<5;r++){
    const y=.215+r*.36,v=angled?.35-r*.067:.121
    k.box(color,0,y,v-.072,.971,.037,.319)
    if(angled){
      for(let j=0;j<4;j++)upright(k,(j-1.5)*.216,y+.022,v,(j*3+r+1)%14)
    }else{
      for(let j=0;j<6;j++){
        const u=(j-2.5)*.144
        k.box(tone(r+j),u,y+.166,v,.132,.239,.116)
        packet(k,u,y+.166,v+.065,r*17+j)
      }
    }
    k.box(angled?white:steel,0,y+.045,v+.091,.96,.027,.02)
  }
  title(k,0,2.121,-.018,.996,wire?'Творчество':'Детям',wire?color:0xb26d38)
}

function poster(room,side,style,accent){
  const k=display(room,side*(room.width/2-.022),-room.depth/2+2.041,-side*half)
  const c=style==='planeta16'?0xdc793e:accent
  k.box(c,0,1.646,.047,1.387,2.062,.083)
  k.label('book-poster-'+side,228,324,(ctx,W,H)=>{
    rect(ctx,paper,0,0,W,H)
    text(ctx,side>0?'МАРИЙ ЭЛ':'ЙОШКАР-ОЛА',W/2,36,W-24,'bold 27px Georgia',c)
    rect(ctx,c,16,63,W-32,173)
    ctx.fillStyle=css(0xffce8d)
    ctx.beginPath();ctx.arc(136,122,35,0,2*pi);ctx.fill()
    if(side>0){
      ctx.fillStyle=css(0x263e40)
      for(let i=0;i<16;i++){
        const x=17+i*11
        ctx.beginPath();ctx.moveTo(x,231);ctx.lineTo(x+10,143+(i*53)%47)
        ctx.lineTo(x+21,231);ctx.closePath();ctx.fill()
      }
    }else{
      for(let i=0;i<7;i++){
        const x=26+i*26,h=42+(i*17)%47
        rect(ctx,0x793334,x,231-h,24,h)
        rect(ctx,0xfff8cc,x+6,241-h,7,18)
        rect(ctx,0xffdb9e,x+17,241-h,4,18)
        ctx.fillStyle=css(0x243b53)
        ctx.beginPath();ctx.moveTo(x-1,231-h);ctx.lineTo(x+12,205-h)
        ctx.lineTo(x+25,231-h);ctx.closePath();ctx.fill()
      }
    }
    text(ctx,side>0?'Путеводители':'Истории города',W/2,275,W-24,'italic bold 23px Georgia',c)
  },0,1.646,.093,1.306,1.986)
}

function title(k,u,y,v,w,label,accent){
  k.box(accent,u,y,v,w,.433,.063)
  k.label('library-title'+label+accent,434,79,(ctx,W,H)=>{
    rect(ctx,accent,0,0,W,H)
    text(ctx,label,W/2,H*.51,W-25,'bold 44px Arial',paper)
  },u,y,v+.034,w-.04,.396,false)
}

export function bookRoom(room){
  const {kit:k,width:w,depth:d,height:h}=room
  const {code,accent}=room.retailStyle
  const plan=code==='planeta16',office=room.tenant.type==='stationery'&&code!=='chavaina14'
  const back=-d/2
  const threshold=back+3.683
  const rear=display(room,0,back+.128)
  const L=Math.min(11.45,w-.428),brand=room.scene.name
  if(code==='plus62'||code==='dom62')return coliseumBooks62(room,shelves,title)
  if(code==='second61')return secondHand47(room,shelves,title)
  if(code==='stroiteley13'){
    const cols=Math.ceil(w/1.986)
    for(let i=0;i<cols;i++)for(let j=0;j<2;j++)
      pattern(room,'brick',w*((i+.5)/cols-.5),h*(j+.5)/2,back+.04,w/cols,h/2)
  }
  shelves(room,rear,L,1,code,office)
  title(rear,0,h-.427,.389,Math.min(w-.871,4.528),brand,accent)
  booksDesk(room,code)
  endStand(room,code)
  const len=d-4.734
  const racks=w>=8.22&&len>=4.21?(w>15.4?2:1):0
  for(const s of [-1,1]){
    poster(room,s,code,accent)
    const span=Math.min(len,racks>1?8.21:11.2)
    const z=threshold+span*.5
    const side=display(room,s*(w/2-.078),z,-s*half)
    shelves(room,side,span,7+s,code,s===1||office)
    const label=s===1?'Канцтовары':plan?'Новинки':office?'Для школы':'Учебники'
    if(span>2.212)title(side,0,h-.413,.401,Math.min(span-.127,3.456),label,
      s>0&&plan?0xcf6226:accent)
    if(len>span+1.314){
      const middle=threshold+(len+span)/2
      k.box(accent,s*(w/2-.155),1.221,middle,.266,2.421,len-span-.09)
      const extension=display(room,s*(w/2-.299),middle,-s*half)
      const qty=Math.floor((len-span)/.719)
      for(let j=0;j<qty;j++){
        const u=(len-span)*((j+.5)/qty-.5),n=(j+5)%14
        extension.label('book-large'+n,117,166,(ctx,W,H)=>cover(ctx,0,0,W,H,n),
          u,1.586,.021,.582,.837)
      }
      extension.block(0,0,len-span,.39)
    }
    for(let i=0;i<racks;i++){
      const x=s*(i+1)*(w/2)/(racks+1)
      const span=Math.min(d-6.871,racks>1?3.622:4.826)
      const z=threshold+1.146+span*.5
      for(const f of [-1,1]){
        const aisle=display(room,x,z,f*half)
        shelves(room,aisle,span,19+i+f+s,code,office&&s===1,true)
      }
      const end=display(room,x,z+.5*span+.018)
      const color=code==='mashin77'||office?red:plan?black:accent
      end.box(color,0,.808,.013,.946,1.607,.033)
      for(let b=0;b<3;b++){
        const y=.193+b*.405
        end.box(white,0,y,.118,.886,.041,.201)
        for(let j=-1;j<=1;j++)upright(end,j*.264,y+.025,.115,(j+b+2)%14)
      }
      title(end,0,1.466,.064,.897,banner(s,i,office),color)
      end.block(0,.092,.974,.251)
    }
  }
}

function banner(side,index,office){
  return office?'Для школы':index?'История':side>0?'Новинки':'Выбор недели'
}
