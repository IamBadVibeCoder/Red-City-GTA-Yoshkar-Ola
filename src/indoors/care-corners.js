import {display} from './retail-fixtures.js'
import {seat,monitor,cabinet,plaque,files} from './hardware-desk.js'
import {glass} from './food-cases.js'
import {css,text} from './press.js'
import {plant} from './food-display.js'

const pi=Math.PI,paper=0xf5f2ea,ink=0x30405a,coal=0x384043,steel=0xa7b2b9
const sheet=[0xefe9dc,0xc0e2e8,0xacc4d6,0xe3edda],leaf=[0x699148,0x9ca954,0x477f64]
const formal=new Set(['clinic','donor'])
export function receptionWing(r){
  return formal.has(r.profile.mode)&&r.width>10.23&&r.depth>10.67
}

function administration(r){
  const {profile:p,width:w,depth:d,height:h}=r
  const x=w/2-1.096,z=-d/2+2.452
  const f=display(r,x,z),color=0xc4bba6
  f.box(p.color,0,h-.291,.336,2.214,.578,.163)
  f.box(p.color,-1.092,h-.279,-.981,.136,.558,2.713)
  f.box(0xd9d3c4,-1.092,1.121,-1.119,.126,2.228,2.64)
  for(const s of [-1,1]){
    f.box(color,s*1.019,.389,.262,.064,.75,.541)
    f.box(paper,s*1.049,h*.5,.356,.074,h,.084)
  }
  f.box(color,0,.739,.011,2.139,.083,.792)
  f.box(0xd8d1c0,0,.361,.371,2.093,.717,.065)
  f.box(0x606a6e,0,.076,.409,2.092,.107,.019)
  monitor(f,-.454,.792,.051,coal)
  for(let i=0;i<5;i++)f.box(sheet[i%4],.593,.794+i*.041,.006,.327,.04,.252,i*.059)
  f.rod(paper,.433,.892,-.166,.134,.207,.135)
  for(let i=0;i<4;i++)f.rod(i<3?ink:0x9e4d32,.402+.016*i,1.008,-.15,.016,.147,.019,0,.33-i*.156)
  f.block(0,.026,2.194,.82)
  f.block(-1.082,-1.091,.163,2.78)
  seat(r,x,z-.664,0,0x516374,steel)
  r.block(x,z-.433,.738,.591)
  // Register this person early so the seated conversation remains visible
  // when the low-detail renderer limits waiting visitors to two.
  r.waiting.unshift({x,z:z-.664,variant:17,yaw:pi,seated:.477,speed:0,phase:1.524,classmate:'type'})
  for(let j=0;j<4;j++)f.box(0xadaea7,0,1.201+j*.348,-2.246,1.886,.059,.244)
  for(let i=0;i<3;i++)files(f,(i-1)*.579,1.231,-2.239)
  f.box(paper,0,2.231,.352,2.056,.059,.049)
  glass(r,[f.point(-1.039,1.044,.342),f.point(1.043,1.044,.342),f.point(1.043,2.224,.342),f.point(-1.039,2.224,.342)])
  plaque(f,0,h-.298,.441,1.937,.258,'СПРАВОЧНАЯ',p.accent)
  f.lamp(0xfafdfb,0,h-.121,-1.201,.904,.027,.905)
}

function deskStock(f,mode,seed){
  if(mode==='lab'){
    for(let i=0;i<11;i++){
      const c=[0x459fa3,0xa983ba,0xdfa33c][Math.floor(i/4)]
      f.box(paper,(i-5)*.084,1.021,.18,.079,.173,.141)
      f.box(c,(i-5)*.084,1.059,.258,.081,.064,.036)
      f.rod(paper,(i-5)*.084,.965,.383,.063,.1,.063)
      f.rod(c,(i-5)*.084,1.027,.383,.077,.034,.077)
    }
  }else if(mode==='rural'||mode==='pets'||mode==='groom'||mode==='vetshop'){
    for(let i=0;i<4;i++){
      const u=(i-1.5)*.221
      f.box(sheet[i],u,1.113,.296,.203,.388,.162)
      f.box([0x459f8a,0xcd524b][i%2],u,1.12,.389,.152,.087,.011)
      f.rod(paper,u+.03,.979,.457,.092,.116,.088)
    }
  }else {
    f.box(0xe4e5e3,.104,1.063,.231,.609,.302,.388)
    f.box(0x848786,.104,1.237,.236,.643,.056,.337)
    f.box(coal,.106,1.026,.442,.492,.108,.043)
    f.box(paper,.112,1.011,.466,.311,.012,.204)
    f.box(0xe6e5d8,.113,1.363,.121,.323,.248,.021,0,0,-.331)
    for(let j=0;j<6;j++)f.box(sheet[(seed+j)%4],-.329,.926+j*.022,.226,.237,.019,.298,j*.038)
  }
}

function catCase(f){
  // A locked pet carrier waiting on the shelf. All parts stay inside it.
  f.box(0x3e7d77,.028,.994,.267,.683,.163,.449)
  f.box(0x408e8f,.028,1.358,.267,.675,.063,.445)
  f.box(0x7bb6a5,.028,1.172,.083,.672,.353,.068)
  for(const s of [-1,1]){
    f.box(0x88aa9b,.028+s*.312,1.193,.262,.059,.276,.416)
    f.box(ink,.028+s*.061,1.429,.269,.026,.097,.026)
  }
  f.box(ink,.028,1.473,.269,.139,.031,.029)
  const coat=0xd38c46
  f.ball(coat,-.039,1.127,.295,.375,.18,.183)
  f.ball(coat,.119,1.187,.362,.206,.204,.169)
  for(const s of [-1,1]){
    f.flare(coat,.119+s*.067,1.271,.353,.063,.079,.048,0,-s*.149)
    f.box(ink,.119+s*.031,1.194,.435,.027,.012,.019)
    f.ball(paper,.119+s*.02,1.166,.437,.045,.034,.029)
  }
  f.ball(0xaa5e55,.12,1.173,.451,.026,.021,.015)
  for(let i=0;i<11;i++)f.rod(steel,.026+.051*(i-5),1.201,.482,.008,.258,.008)
}

function ortho(f){
  for(const s of [-1,1]){
    const x=s*.295
    for(const z of [.252,.686]){
      f.rod(steel,x,.416,z,.032,.812,.034,0,s*.081)
      f.rod(coal,x+s*.031,.041,z,.047,.067,.048)
    }
    f.rod(steel,x,.825,.473,.029,.454,.033,0,0,pi/2)
    f.rod(ink,x,.833,.519,.056,.246,.053,0,0,pi/2)
    f.rod(steel,x,.217,.477,.026,.417,.027,0,0,pi/2)
  }
  for(const h of [.477,.612])f.rod(steel,0,h,.266,.027,.596,.027,0,pi*.5)
  f.block(0,.466,.768,.676)
}
function ear(f){
  f.box(steel,-.045,1.083,.23,.357,.313,.037)
  for(let i=0;i<13;i++){
    const a=pi*(i/12-.5)
    f.box(ink,-.045+.117*Math.sin(a),1.057+.143*Math.cos(a),.289,.046,.026,.02,0,-a)
  }
  for(const s of [-1,1])f.rod(coal,-.045+s*.102,1.029,.302,.143,.06,.153,0,pi*.5)
}

function botanical(f,base){
  f.box(0xb59064,0,1.734,.079,.812,1.066,.054)
  f.box(paper,0,1.734,.106,.768,1.022,.028)
  f.label('leaves',121,166,(c,W,H)=>{
    c.fillStyle=css(base);c.fillRect(0,0,W,H)
    c.fillStyle='#efe1b1';c.beginPath();c.arc(57,62,43,0,pi*2);c.fill()
    for(let i=0;i<11;i++){
      const side=i%2?1:-1
      c.fillStyle=css(leaf[i%3])
      c.beginPath();c.ellipse(59+side*25,33+12*i,23,11,side*(-.54),0,pi*2);c.fill()
    }
    c.fillRect(57,19,3,155)
  },0,1.734,.126,.754,1.002)
}
function eyeField(f,accent){
  f.box(steel,0,1.764,.068,.733,.989,.085)
  f.label('testing-eye',138,183,(c,W,H)=>{
    c.fillStyle='#f9f6ec';c.fillRect(0,0,W,H)
    const words=['П Ш','Ш К М','Б М О К','К Н С Б','С К Е П М','М Б П Ш К']
    for(let i=0;i<6;i++)text(c,words[i],69,29+27*i,116,'bold '+(33-3.68*i)+'px Arial',i<4?ink:accent)
  },0,1.764,.117,.702,.96,false)
}

function sampleTicket(r){
  const {profile:p,width:w,zCounter:z}=r
  if(w<9.3)return
  const f=display(r,-w/2+.909,z+.996)
  f.box(0xa6abad,0,.053,0,.656,.077,.559)
  f.box(paper,0,.702,0,.452,1.28,.376)
  f.box(0x52565a,0,1.218,.072,.583,.483,.397,0,0,-.067)
  f.box(0x194263,0,1.211,.286,.514,.393,.029,0,0,-.067)
  for(let j=0;j<4;j++)f.box(j===1?0x55cdd5:0xbdcdce,0,1.049+j*.097,.306,.41,.059,.012,0,0,-.067,false)
  f.box(ink,0,.788,.201,.232,.057,.044)
  f.box(paper,0,.737,.247,.152,.129,.012,0,0,-.315)
  plaque(f,0,1.651,.034,.812,.207,'ТАЛОНЫ',p.accent)
  f.box(steel,0,1.49,.044,.052,.171,.033)
  f.block(0,.061,.713,.659)
}
export function cabinets(r){
  const {width:w,depth:d,profile:p}=r
  const {mode:m,code:c}=p
  if(receptionWing(r))administration(r)
  if(formal.has(m))sampleTicket(r)
  const back=display(r,-w/2+.824,-d/2)
  if(c==='mtk'||m==='optics')eyeField(back,p.accent)
  const canExtend=w>7.72||w>6.9&&!formal.has(m)&&m!=='family'&&c!=='medal'
  if(canExtend&&c!=='belaya'&&c!=='marx'&&c!=='lobach'){
    const left=display(r,-w/2+.77,-d/2+.024)
    cabinet(left,1.159,p.front)
    deskStock(left,m,r.seed)
  }
  const right=display(r,w/2-.823,-d/2)
  if(['pets','vetshop','groom'].includes(m)){
    cabinet(right,1.234,paper)
    catCase(right)
  }else if(m==='ortho')ortho(right)
  else if(m==='audio'){
    cabinet(right,1.201,p.front)
    ear(right)
  }
  if(m==='dental'||c==='aibolit'){
    const f=display(r,-w/2,-1.917,pi*.5)
    if(d>8.564)botanical(f,paper)
  }
  if(c==='medal'){
    const g=display(r,0,-d/2)
    for(let i=0;i<5;i++){
      const u=-.98+i*.491
      g.box(0xd1cdc9,u,.984,.046,.488,1.92,.088)
      g.box(paper,u,.986,.103,.461,1.879,.075)
      g.box(steel,u+.161,1.061,.158,.017,.201,.028)
    }
  }
  if(c==='lobach'||c==='petrov'||c==='mrt'){
    for(const s of [-1,1]){
      const f=display(r,s*(w/2-.724),-d/2)
      if(s>0||c==='lobach')cabinet(f,1.117,p.front)
      if(s>0)plant(r.kit,s*(w/2-.724),.917,-d/2+.263,.605,true)
    }
  }
}
