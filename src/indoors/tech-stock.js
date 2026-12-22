import {css,text} from './press.js'

export const dark=0x1b2029,iron=0x70767c,snow=0xece9e5,silver=0xbbc5c8
const shades=[0x92a6c1,0xc77844,0xd8604b,0x569888,0xb6bac3,0x445470,0x282731,0xe8c170]
const pale=[0xc9d7e5,0xf2bc9e,0xdbcac6,0xc2ded6,0xedece9,0xc9c9de,0xd7d1ca,0xf5d9bb]
const tau=2*Math.PI

// All screens share the shop's existing canvas atlas. Even a wall of
// monitors with different images needs just one unlit atlas draw.
function scenery(c,W,H,i){
  const sunset=i===1,sea=i===2
  const g=c.createLinearGradient(0,0,0,H)
  g.addColorStop(0,['#19204d','#974b7b','#114d7f','#492085'][i])
  g.addColorStop(.59,['#72cbfb','#ffbd6d','#16d8cb','#ce62b7'][i])
  g.addColorStop(1,['#0f74ae','#c45c45','#2677ae','#2836b5'][i])
  c.fillStyle=g;c.fillRect(0,0,W,H)
  c.beginPath();c.arc(W*(sea?.72:.38),H*.37,H*(sunset?.213:.142),0,tau)
  c.fillStyle=sunset?'#ffebc5':'#fffdf3bf';c.fill()
  for(let n=0;n<3;n++){
    c.fillStyle=['#4237668f','#2b326bbf','#171e38'][n]
    c.beginPath();c.moveTo(0,H)
    for(let j=0;j<=32;j++){
      const u=j/32,b=Math.sin(6*u+i+n*2.7),v=Math.abs(Math.sin(j*.65+i*n))
      c.lineTo(u*W,(.52+.166*b+.086*v+.123*n)*H)
    }
    c.lineTo(W,H);c.fill()
  }
  c.fillStyle='#ffecdb66'
  for(let j=0;j<20;j++)c.fillRect((.03+j*.021)*W,H*(.84+.12*Math.sin(j*4.9)),W*(.18+.131*Math.sin(j*8.9)),.98)
}

const levels={phones:3,pads:1,speaker:2,tv:4,pc:4,washer:4,refrigerator:4,vacuum:3,laptop:4,router:1}
export function price(g,u,y,v,index,kind){
  const n=(levels[kind]||0)+index%3
  g.label('cost-'+n,80,40,(c,W,H)=>{
    c.fillStyle='#fff9e5';c.fillRect(0,0,W,H);c.fillStyle='#d53521';c.fillRect(0,0,W,7)
    text(c,['490','1 490','3 990','10 490','24 900','38 990','49 990'][n],W/2,23,W*.92,'bold 21px Arial','#181817')
  },u,y,v,.136,.065)
}

export function phone(g,u,y,v,i){
  const n=i%4,lean=-.42
  g.box(iron,u,y+.016,v,.086,.029,.103)
  g.box(silver,u,y+.065,v-.013,.054,.084,.013,0,0,lean)
  g.box(dark,u,y+.112,v+.011,.083,.167,.015,0,0,lean)
  g.label('handset-'+n,64,126,(c,W,H)=>{
    scenery(c,W,H,n)
    text(c,'12:26',W/2,31,W*.89,'bold 19px Arial','#ffffff')
    c.fillStyle='#1b1b1b';c.fillRect(21,3,22,6)
    for(let j=0;j<4;j++){
      c.fillStyle=css(shades[(j+n)%8]);c.beginPath();c.arc(10+14*j,H-16,5.6,0,tau);c.fill()
    }
  },u,y+.116,v+.019,.074,.15,false,lean)
  // Slack demo cable.
  g.box(snow,u,y+.026,v+.094,.007,.012,.106)
  g.box(dark,u,y+.027,v+.147,.025,.014,.021)
}

export function headphones(g,u,y,v,i){
  const color=i%3===0?0xd46454:i%3===1?dark:0x9ca1aa
  g.box(iron,u,y+.022,v,.131,.034,.101)
  g.rod(silver,u,y+.17,v,.018,.282,.018)
  for(let j=-4;j<=4;j++){
    const a=j*.355
    g.box(color,u+.099*Math.sin(a),y+.232+.099*Math.cos(a),v,.039,.018,.052,0,-a)
  }
  for(const s of [-1,1]){
    g.ball(color,u+.096*s,y+.18,v,.068,.142,.111)
    g.ball(0x3d3f43,u+.067*s,y+.18,v,.047,.142,.118)
  }
}

export function tower(g,u,y,v,i,lit=true){
  g.box(dark,u,y+.231,v,.196,.462,.405)
  g.box(0x353942,u,y+.236,v+.205,.178,.441,.012)
  for(const dir of [-1,1]){
    g.rod(iron,u,y+.241+.105*dir,v+.217,.142,.018,.142,0,0,Math.PI/2)
    if(lit)g.rod([0x559df3,0xf04e48,0x1ab6bd][i%3],u,y+.241+.105*dir,v+.227,.118,.008,.118,0,0,Math.PI/2,false)
    g.rod(dark,u,y+.241+.105*dir,v+.232,.088,.007,.088,0,0,Math.PI/2)
  }
  g.lamp(0xe6ecff,u+.047,y+.439,v+.214,.026,.008,.006)
}

export function keyboard(g,u,y,v,rgb=false,w=.377){
  g.box(dark,u,y+.012,v,w,.024,w*.39)
  g.label('keys-'+rgb,132,48,(c,W,H)=>{
    c.fillStyle='#17181e';c.fillRect(0,0,W,H)
    for(let j=0;j<5;j++)for(let i=0;i<16;i++){
      c.fillStyle=rgb?['#ec283f','#ef7248','#ffca68','#8bea55','#61ffe2','#54a9fb','#966fff','#f079df'][i>>1]:'#9c9aa4'
      c.fillRect(i*8+2,3+j*9,6,6)
      c.fillStyle=rgb?'#202433':'#3e424b'
      c.fillRect(i*8+3,4+j*9,4,4)
    }
  },u,y+.025,v,w*.97,w*.359,!rgb,-Math.PI/2)
}

export function laptop(g,u,y,v,i){
  const tone=i%2?silver:0x575766
  g.box(tone,u,y+.013,v,.354,.026,.234)
  keyboard(g,u,y+.015,v-.035,false,.321)
  g.box(iron,u,y+.03,v+.073,.125,.006,.064)
  g.box(dark,u,y+.118,v-.132,.352,.211,.013,0,0,-.183)
  g.label('screen-'+i%4,194,110,(c,W,H)=>scenery(c,W,H,i%4),u,y+.119,v-.124,.335,.188,false,-.183)
}

export function lcd(g,u,y,v,i,w=.545,arena=false){
  const h=w*.576
  if(w<.92){
    g.box(iron,u,y+.018,v,w*.53,.036,.193)
    g.box(dark,u,y+.109,v-.038,.047,.182,.056)
  }else{
    for(const s of [-1,1])g.box(dark,u+s*.33*w,y+.062,v,.04,.12,.171,s*-.2)
  }
  const py=y+h/2+(w>.91?.091:.132)
  g.box(dark,u,py,v,w,h,.056)
  if(arena){
    g.label('hard-mode',208,120,(c,W,H)=>{
      const glow=c.createRadialGradient(W/2,H*.63,0,W/2,H*.63,W*.6)
      glow.addColorStop(0,'#274c69');glow.addColorStop(1,'#0c101c')
      c.fillStyle=glow;c.fillRect(0,0,W,H)
      c.fillStyle='#ff4d24'
      for(let j=-3;j<=3;j++)c.fillRect(W/2+j*9-3,H*.42,6,-(44-j*j*3))
      text(c,'HARDMODE',W/2,H*.56,W*.8,'900 23px Arial','#ff7047')
      c.fillStyle='#d9edff';c.fillRect(48,92,112,4)
    },u,py,v+.03,w-.027,h-.027,false)
  }else g.label('screen-'+i%4,194,110,(c,W,H)=>scenery(c,W,H,i%4),u,py,v+.03,w-.027,h-.027,false)
  g.lamp(0x7affdb,u+.37*w,py-h*.476,v+.03,.01,.004,.004)
}

export function washer(g,u,y,v,i){
  const tone=[snow,0xbfc4c6,0x646873,0xfafafa][i%4]
  g.box(tone,u,y+.423,v,.587,.846,.559)
  g.box(dark,u+.133,y+.762,v+.281,.266,.078,.012)
  g.lamp(0x5daac8,u+.194,y+.762,v+.287,.103,.033,.005)
  g.box(iron,u-.173,y+.762,v+.281,.203,.08,.011)
  g.box(tone,u-.173,y+.755,v+.287,.199,.065,.016)
  g.rod(iron,u-.005,y+.759,v+.292,.074,.044,.074,0,0,Math.PI/2)
  for(const [j,color] of [iron,dark,0x445462].entries())g.rod(color,u,y+.403,v+.284+.019*j,.445-j*.061,.038,.445-j*.061,0,0,Math.PI/2)
  g.box(0x93a0a7,u-.066,y+.467,v+.344,.033,.134,.009,0,-.65)
  g.box(0xadb5bc,u-.018,y+.499,v+.344,.012,.088,.009,0,-.65)
}

export function fridge(g,u,y,v,i){
  const tone=[0xc2c5c9,snow,0x858796,0xe5ddd0][i%4],h=[1.93,1.826,1.96][i%3]
  g.box(iron,u,y+h/2,v,.635,h,.61)
  g.box(tone,u,y+.308,v+.289,.633,.568,.091)
  g.box(tone,u,y+.613+(h-.613)*.5,v+.289,.633,h-.613,.091)
  g.box(dark,u-.226,y+.99,v+.354,.031,.531,.04)
  g.box(dark,u-.226,y+.434,v+.354,.031,.159,.04)
  g.box(dark,u+.139,y+1.53,v+.339,.21,.091,.012)
  g.lamp(0x98c0cc,u+.143,y+1.53,v+.347,.121,.043,.005)
}

export function vacuum(g,u,y,v,i){
  const yellow=0xf5bf15,h=i%2?.54:.69
  g.box(dark,u,y+.112,v,.379,.158,.315)
  g.box(yellow,u,y+h*.54,v,.321,h*.71,.297)
  g.box(0x393736,u,y+h*.67,v+.151,.272,h*.238,.023)
  g.box(yellow,u,y+h*.67,v+.167,.102,.049,.012)
  g.box(dark,u,y+h*.898,v,.376,.064,.291)
  for(const s of [-1,1]){
    g.box(dark,u+s*.137,y+h*.96,v-.086,.034,h*.582,.038)
    g.rod(0x272426,u+s*.176,y+.109,v,.197,.057,.197,0,Math.PI/2)
    g.rod(iron,u+s*.205,y+.109,v,.093,.017,.093,0,Math.PI/2)
  }
  g.box(dark,u,y+h*1.25,v-.086,.304,.035,.038)
  // Curled pressure hose at the front of each washer.
  for(let j=0;j<14;j++){
    const a=j*tau/14
    g.box(dark,u+.148*Math.sin(a),y+.225+.148*Math.cos(a),v+.195,.078,.018,.018,0,-a)
  }
}

export function stock(g,kind,u,y,v,i){
  if(kind==='phones')phone(g,u,y,v,i)
  else if(kind==='pads')headphones(g,u,y,v,i)
  else if(kind==='laptop')laptop(g,u,y,v,i)
  else if(kind==='speaker'){
    g.box(dark,u,y+.251,v,.228,.504,.23)
    for(const m of [0,1]){
      g.rod(iron,u,y+.145+m*.218,v+.117,.185,.021,.185,0,0,Math.PI/2)
      g.rod(0x222431,u,y+.145+m*.218,v+.133,.162,.024,.162,0,0,Math.PI/2)
      g.ball(0x51555d,u,y+.145+m*.218,v+.146,.096,.096,.042)
    }
  }else if(kind==='router'){
    g.box(snow,u,y+.03,v,.228,.06,.17)
    for(let j=-1;j<2;j++)g.box(0xc0c8cc,u+j*.083,y+.123,v-.073,.013,.222,.017,0,-j*.184)
    for(let j=-2;j<3;j++)g.lamp(j===1?0x163342:0x6fff72,u+j*.019,y+.032,v+.086,.01,.005,.004)
  }else if(kind==='boxes'){
    const a=i%8
    g.box(pale[a],u,y+.102,v,.143,.204,.149)
    g.box(shades[a],u,y+.095,v+.076,.095,.105,.006)
    g.box(dark,u,y+.175,v+.076,.078,.012,.006)
  }
}
