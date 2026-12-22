import {display} from './retail-fixtures.js'
import {plant} from './food-display.js'
import {board} from './food-supermarket-front.js'
import {text} from './press.js'
import {sangritaEntry66} from './bar-stairs66.js'
import {tables66,rack66,lounge66} from './bar-dining66.js'

const pi=Math.PI,sides=[-1,1],blue=0x203e94,wood=0x78503a,red=0xb03733,ivory=0xffeed9
const accents=[0xcd3962,0x1e80b1,0xf5c332,0x299e63,0xe06e2b,0x77458d]

function desert(c,w,h){
  c.fillStyle='#ed9583';c.fillRect(0,0,w,h)
  c.fillStyle='#ffda65';c.beginPath();c.arc(.636*w,.323*h,.211*h,0,2*pi);c.fill()
  c.lineCap='round'
  for(let i=0;i<8;i++){
    const x=(i+.5)*w/8,y=(.162+.428*Math.abs(Math.sin(i*2.7)))*h
    c.strokeStyle=['#306d39','#829c3c','#426b4c'][i%3]
    c.lineWidth=.066*h
    c.beginPath();c.moveTo(x,h);c.lineTo(x,y);c.stroke()
    for(const s of sides){
      c.beginPath();c.moveTo(x,y+.293*h);c.lineTo(x+s*.092*h,y+.247*h)
      c.lineTo(x+s*.092*h,y+(.124-.056*s)*h);c.stroke()
    }
    for(let n=0;n<6;n++){
      c.fillStyle='#c13f45';c.beginPath()
      c.arc(x+.033*h*Math.sin(n*pi/3),y-h*.065+.033*h*Math.cos(n*pi/3),h*.026,0,pi*2);c.fill()
    }
  }
}
function tile(c,w,h){
  const side=w/16
  c.fillStyle='#293b82';c.fillRect(0,0,w,h)
  for(let y=0;y<3;y++)for(let x=0;x<16;x++){
    c.strokeStyle='#e3b58a';c.lineWidth=1.6
    c.strokeRect(x*side,y*side,side,side)
    for(let j=0;j<4;j++){
      c.fillStyle=(x+y)%2?'#fdc656':'#e0e8e7'
      c.beginPath()
      c.arc(side*(x+.5+Math.cos(j*pi*.5)*.24),side*(y+.5+Math.sin(j*pi*.5)*.24),side*.111,0,pi*2);c.fill()
    }
    c.fillStyle='#de6546';c.fillRect(side*(x+.4),side*(y+.4),side*.2,side*.2)
  }
}
function line(c,w,h){
  c.fillStyle='#f6edd7';c.fillRect(0,0,w,h)
  text(c,'С А Н Г Р И Т А',w*.5,h*.415,w*.963,'900 69px sans-serif','#dc7027')
  c.beginPath()
  c.moveTo(w*.033,h*.75)
  for(let i=1;i<=26;i++)c.lineTo(w*(.033+i*.036),h*(i%2?.894:.751))
  c.strokeStyle='#304f95';c.lineWidth=7;c.stroke()
}
function counter(r){
  const rear=-r.depth*.5,f=display(r,0,rear)
  const bar=lounge66(r,0,r.zCounter,5.668,blue,0xffba24)
  bar.label('talavera',480,90,tile,0,.495,.387,5.576,.868)
  for(let i=0;i<4;i++){
    const u=1.038+i*.312
    bar.rod(0xeec55a,u,1.103,.024,.195,.19,.185)
    bar.rod(0xaf2b21,u,1.208,.024,.176,.04,.177)
  }
  f.box(0xe6951e,0,1.216,.061,5.631,2.428,.122)
  f.box(0xe66b24,0,2.834,.837,5.752,1.111,1.659)
  f.lamp(0xffeaaa,0,2.265,1.453,5.479,.026,.057)
  board(r,'T  A  C  O  S',0,2.888,rear+1.671,3.8,.734,0xe66b24,0,'#fffada',true)
  rack66(f,-1.936,1.555,0xb33e24,0xffdf8b,.746)
  rack66(f,1.936,1.555,0x9b4431,0xffdaf5,.746)
  f.box(0x69757a,0,.497,.232,2.193,.994,.442)
  f.box(0x303743,0,1.016,.251,2.197,.06,.478)
  for(let i=0;i<6;i++){
    const x=.327*(i-2.5)
    f.box(0xd0cdc0,x,1.079,.242,.292,.068,.323)
    for(let j=-1;j<2;j++)f.box([0x739c42,0xa53026,0xf2bd3a][i%3],x+.068*j,1.119,.241,.059,.053,.164,.174*j)
  }
  f.box(0xc5c2b6,0,1.977,.204,2.133,.419,.371)
  f.lamp(0xffecad,0,1.756,.263,2.097,.031,.061)
  f.block(0,.239,2.227,.472)
}
function party(r){
  const k=r.kit,w=r.width,h=3.47
  for(let j=0;j<4;j++){
    const z=-.694-j*2.113
    k.box(wood,0,h-.065,z,w,.12,.166)
    for(let i=0;i<24;i++){
      const phase=(i+.5)/24,x=w*(phase-.5)
      const y=h-.235-Math.sin(phase*pi)*.287,color=accents[(i*5+j)%6]
      k.box(color,x,y,z,w/25,.231,.031,0,-.093*Math.cos(phase*pi))
      k.box(color,x,y-.125,z,.144,.146,.028,0,pi/4)
      if(i%4===0){
        k.rod(0x604836,x+.106,h-.161,z-.128,.018,.305,.018)
        k.lamp(0xffefb5,x+.106,h-.351,z-.128,.118,.123,.119)
      }
    }
  }
}
function highTable(r){
  const f=display(r,2.691,-2.262)
  f.box(blue,0,1.017,0,2.058,.09,.859)
  for(let j=-4;j<=4;j++)f.box(ivory,j*.208,1.064,0,.011,.005,.858)
  for(let j=-1;j<=1;j++)f.box(ivory,0,1.064,j*.21,2.056,.005,.009)
  for(const s of sides)for(const t of sides){
    f.box(0x222029,s*.916,.486,t*.324,.061,.974,.052)
    const u=s*.527,v=t*.827
    f.rod(t<0?0xc64f60:0x206aaf,u,.742,v,.45,.067,.441)
    f.rod(0x292a2f,u,.358,v,.065,.705,.063)
    f.rod(0x28272d,u,.027,v,.419,.054,.419)
    f.rod(0xd4e1eb,u,1.192,t*.222,.115,.246,.115)
    f.rod(t>0?0xc63625:0xe69612,u,1.168,t*.222,.118,.183,.118)
    f.rod(0xcee39e,u+.027,1.351,t*.222,.018,.186,.018,0,-.157)
  }
  f.block(0,0,2.117,2.118)
}
export function sangrita66(r){
  r.lighting.color.set(0xffc984)
  const base=sangritaEntry66(r)
  counter(r)
  const {width:w,kit:k}=r
  const right=display(r,w*.5,-3.351,-pi/2),left=display(r,-w*.5,-3.351,pi/2)
  right.label('letters66',488,132,line,.045,2.073,.022,4.936,1.39)
  left.label('desert66',468,192,desert,-.272,1.682,.029,5.736,2.527)
  for(const s of sides){
    const f=s<0?left:right
    for(const off of [-3.762,3.771]){
      f.rod(0xba7c3d,off,2.1,.105,1.043,.093,1.043,0,0,pi/2)
      f.rod(s<0?0xc73342:0xe4b323,off,2.1,.198,.84,.098,.84,0,0,pi/2)
      f.flare(0xf3cb76,off,2.1,.318,.491,.302,.436,0,0,pi/2)
    }
    const x=s*(w*.5-.518)
    plant(k,x,0,base-.707,.996)
    r.block(x,base-.707,.63,.625)
  }
  for(const [x,z,busy] of [[-3.311,-4.801,true],[-3.307,-1.77,false],[2.942,-4.994,true]])
    tables66(r,x,z,2,busy)
  highTable(r)
  party(r)
  // Two-colour border around the stair portal and painted tiles toward
  // the entrance. The centre of the passage remains open to the ceiling.
  for(const s of sides){
    k.box(red,s*1.345,1.521,base-.052,.135,3.03,.095)
    k.box(0xeca33b,s*1.49,1.521,base-.054,.137,3.02,.081)
    const f=display(r,s*3.088,base,pi)
    f.label('talavera',480,90,tile,0,.412,.07,2.822,.673)
  }
}
