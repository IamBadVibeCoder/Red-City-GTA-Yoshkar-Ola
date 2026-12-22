import {css,text} from './press.js'
import {display} from './retail-fixtures.js'
import {dark,iron,silver,snow,lcd,washer,fridge,price,stock,tower,vacuum} from './tech-stock.js'

export const title={
  cost:'Оформление',phones:'Смартфоны',pads:'Наушники',router:'Для дома',speaker:'Акустика',boxes:'Аксессуары',
  refrigerator:'Холодильники',washer:'Стирка',tv:'Телевизоры',laptop:'Ноутбуки',vacuum:'Уборка',components:'Радиодетали',
  service:'Диагностика',pc:'Компьютеры',cases:'Чехлы',network:'Интернет • ТВ',panel:'Электроника',
}

export function header(g,tone,label,u,y,v,w,h=.271){
  const light=tone===0xffcb13||tone===0xffcc18
  g.label('shelf-'+label,234,44,(c,W,H)=>{
    c.fillStyle=css(tone);c.fillRect(0,0,W,H)
    text(c,label,W/2,H*.54,W*.91,'700 27px Arial',light?'#171822':'#ffffff')
  },u,y,v,w,h,false)
}

// Recessed pegs and actual covers in the foreground, printed back cards
// for the smaller accessories. The accessory silhouettes are original.
export function cases(g,w,tone){
  const count=Math.max(4,Math.min(11,Math.floor(w/.177)))
  const shades=[0x25354b,0xacc7c3,0xa12d40,0xb69460,0xe5e2e0,0x454451,0x80768e,0x38594b]
  for(let j=0;j<5;j++){
    const y=.647+j*.332
    g.box(iron,0,y+.142,.146,w-.074,.025,.054)
    for(let i=0;i<count;i++){
      const u=(i-(count-1)*.5)*(w-.143)/count,n=(i+3*j)%8
      g.box(j%2?snow:tone,u,y,.197,.143,.254,.067)
      g.box(shades[n],u,y-.012,.237,.106,.183,.022)
      if(i%3!==1)g.box(0x1e2025,u-.022,y+.045,.249,.043,.039,.005)
      if((j+i)%3===1)g.box(silver,u,y+.111,.233,.061,.012,.007)
    }
  }
}

function drawer(g,w){
  const cols=Math.floor((w-.11)/.285)
  const span=(w-.11)/cols
  for(let i=0;i<cols;i++){
    const x=(i-(cols-1)/2)*span
    for(let j=0;j<10;j++){
      const y=.496+j*.18
      g.box([0x73949d,0x627885,0xa49b90][(j/3|0)%3],x,y,.287,span-.02,.162,.353)
      g.box(snow,x,y+.023,.466,.189,.069,.015)
      g.box(0x273b4d,x,y+.023,.476,.108,.013,.012)
      g.box(0xc9d2d6,x,y-.038,.497,.104,.018,.052)
    }
  }
}

// A wall of spare parts, the workbench and the testing instrument all
// belong to the same static batch as the rest of the store.
function bench(g,w){
  g.box(0x777e84,0,.386,.36,w-.12,.762,.568)
  g.box(0xb39472,0,.817,.406,w-.084,.079,.644)
  const u=w*.207
  g.box(0xa6a7a5,u,1.061,.355,.596,.397,.355)
  g.box(dark,u-.087,1.061,.538,.331,.277,.026)
  g.label('scope',176,132,(c,W,H)=>{
    c.fillStyle='#061d24';c.fillRect(0,0,W,H);c.fillStyle='#125045'
    for(let j=0;j<12;j++){c.fillRect(0,13*j,W,1.5);c.fillRect(16*j,0,1.5,H)}
    c.strokeStyle='#6cfcb5';c.lineWidth=3;c.beginPath()
    for(let j=0;j<172;j++)c.lineTo(j,H/2+33*Math.sin(j/9)+6*Math.sin(j/3.8))
    c.stroke()
  },u-.087,1.061,.555,.312,.258,false)
  for(const s of [-1,1])for(let i=-1;i<=1;i++)g.rod(silver,u+.184+.041*s,1.063+i*.106,.544,.064,.045,.064,0,0,Math.PI/2)
  g.box(0x225d54,-.205,.87,.49,.436,.017,.282)
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)g.box(0x313236,-.343+i*.059,.886,.393+j*.078,.041,.018,.052)
  for(let i=-3;i<=3;i++){
    const x=i*.213
    g.rod(iron,x,1.86,.163,.024,.314,.024)
    g.rod(i<1?0x2d515c:0xdb5a3c,x,1.681,.17,.077,.166,.077)
  }
  g.box(iron,0,2.025,.148,w-.18,.06,.114)
  g.lamp(0xe4fafc,0,2.072,.22,w-.231,.029,.045)
}

export function bay(room,side,z,w,kind,id){
  const {profile:p,width:W}=room
  const g=display(room,side*W/2,z,-side*Math.PI/2)
  const deep=['washer','refrigerator','vacuum','service'].includes(kind),d=deep?.786:.646
  const base=p.base,accent=p.accent,h=p.kind==='large'?2.86:2.61
  const shaft=p.code==='beeline'||p.kind==='large'?0x343338:p.oak?0xcaaa88:base
  g.block(0,d*.5,w,d)
  g.box(shaft,0,h*.5,.082,w,h,.113)
  g.box(base,0,.142,d*.5,w-.02,.277,d-.044)
  g.box(iron,0,.05,d*.5,w-.063,.1,d)
  g.box(base,0,.296,d*.5,w,.055,d)
  for(const s of [-1,1])g.box(shaft,s*(w*.5-.028),h*.5,.244,.056,h,.42)
  g.box(accent,0,h-.19,.236,w,.38,.414)
  header(g,accent,title[kind],0,h-.183,.449,Math.min(2.42,w-.074),.351)
  g.lamp(0xfff7ea,0,h-.389,.365,w-.11,.026,.057)
  if(kind==='cases'){cases(g,w,p.slats||p.code==='apple61'?0xedece7:0x393c43);return}
  if(kind==='components'){drawer(g,w);return}
  if(kind==='service'){bench(g,w);return}
  if(kind==='tv'){
    const n=w>3.18?2:1,span=(w-.189)/n
    const size=Math.min(1.34,span-.05)
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){
      const u=span*(i-(n-1)/2),y=.324+j*.999
      g.box(iron,u,y-.025,.341,span,.05,.534)
      lcd(g,u,y,.347,id+i+j*2,size)
      price(g,u,y+.008,.61,i+j+2,kind)
    }
    return
  }
  if(deep){
    const n=Math.max(1,Math.floor((w-.1)/(kind==='refrigerator'?.685:kind==='vacuum'?.486:.635)))
    const span=(w-.112)/n,y=kind==='refrigerator'?.252:.324
    for(let i=0;i<n;i++){
      const u=span*(i-(n-1)/2)
      if(kind==='refrigerator')fridge(g,u,y,.445,id+i)
      else if(kind==='washer'){
        washer(g,u,y,.428,i+id)
        if(id%2===0&&i!==1)washer(g,u,y+.857,.428,i+id+1)
        else stock(g,'boxes',u,y+.852,.367,i+id)
      }else vacuum(g,u,y,.457,id+i)
      price(g,u,.254,.792,i,kind)
    }
    return
  }
  const slots={laptop:.436,pads:.315,router:.369,boxes:.192,phones:.228,speaker:.303,pc:.694}
  const n=Math.max(1,Math.min(Math.floor((w-.118)/slots[kind]),kind==='boxes'?10:kind==='router'?4:6))
  const span=(w-.117)/n,rows=kind==='pads'||kind==='router'?2:3
  for(let j=0;j<rows;j++){
    const y=.394+j*(h-.673)/rows
    g.box(base,0,y-.029,.34,w-.09,.058,.576)
    g.lamp(0xdce9fa,0,y-.004,.63,w-.1,.015,.013)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*span
      if(kind==='pc'){
        if(i%2)tower(g,u,y,.367,i+j)
        else lcd(g,u,y,.339,id+i+j)
      }else stock(g,kind,u,y,.389,id+i+2*j)
      if(i%2===0)price(g,u,y-.044,.65,i,kind)
    }
  }
}

export function island(room,x,z,yaw,w,kind,i){
  const {profile:p}=room
  const g=display(room,x,z,yaw),top=p.code==='mts'||p.code==='mtsForum'?snow:p.base
  const slab=kind==='washer'?.18:kind==='vacuum'?.489:.917
  g.block(0,0,w,.93)
  if(p.round&&w<1.53){
    g.rod(iron,0,.07,0,.689,.111,.689)
    g.rod(silver,0,.443,0,.107,.788,.107)
    g.rod(p.base,0,.875,0,w,.074,.927)
    g.rod(snow,0,.921,0,w,.029,.927)
  }else if(p.oak){
    for(const s of [-1,1]){
      g.box(snow,s*(w/2-.078),.05,0,.096,.1,.821)
      for(const a of [-1,1])g.box(snow,s*(w/2-.078),.445,a*.371,.071,.89,.073)
    }
    g.box(snow,0,.379,-.016,w-.126,.482,.065)
    g.box(snow,0,.85,0,w,.141,.931)
    g.box(0xc6a681,0,.888,-.444,w,.074,.06)
  }else{
    g.box(dark,0,.117,0,w-.177,.203,.768)
    g.box(p.slats?0x262831:p.base,0,slab*.5,0,w-.066,slab*.86,.874)
    g.box(top,0,slab-.045,0,w,.09,.931)
    if(kind!=='washer'){
      for(const s of [-1,1])g.lamp(p.code==='beeline'?p.accent:0xe6f4fb,0,slab-.092,.445*s,w-.073,.03,.021)
      const label=title[kind]||title.panel
      header(g,p.accent,label,0,slab*.616,.441,w*.737,slab*.421)
    }
  }
  const spacing={phones:.226,laptop:.48,pc:.735,washer:.637,vacuum:.592,speaker:.478}
  const count=Math.max(1,Math.floor((w-.12)/(spacing[kind]||.345)))
  for(let j=0;j<count;j++){
    const u=(j-(count-1)*.5)*(w-.134)/count,y=p.round?.936:slab
    if(kind==='pc'){
      lcd(g,u,y,-.101,i+j)
      stock(g,'boxes',u-.232,y,.226,j+1)
    }else if(kind==='washer')washer(g,u,y,0,i+j)
    else if(kind==='vacuum')vacuum(g,u,y,0,i+j)
    else stock(g,kind,u,y,.051,i+j)
    const py=kind==='washer'?.19:y-.043
    if(!p.round)price(g,u,py,.471,i+j,kind)
    if(kind==='phones')stock(g,j%2?'phones':'boxes',u,y,-.245,i+j+1)
  }
}
