import {text,css} from './press.js'
import {display} from './retail-fixtures.js'
import {black,brass,ivory} from './food-display.js'

const white=0xfffefa,ink=0x20202f
export function nameplate(f,p,u,y,v,w,h,title,small=false){
  const front=small?p.trim:p.accent
  const plain=p.code==='blue'||p.code==='perfume'||p.code==='milk'
  const color=plain||front===0xf7c829?p.accent:white
  f.box(front,u,y,v,w,h,.064)
  f.label('beauty-title-'+title,small?243:439,small?44:78,(c,W,H)=>{
    c.fillStyle=css(plain?white:front);c.fillRect(0,0,W,H)
    text(c,title,W*.5,H*.536,W*.91,small?'bold 27px Arial':'bold 47px Arial',color)
  },u,y,v+.034,w-.024,h-.024,false)
}
function scene(c,w,h,p){
  const pale=p.code==='blue'||p.mode==='botanical'
  const color=pale?0xc19454:0x9c5844
  const fill=(color)=>{c.fillStyle=css(color);c.fill()}
  const grad=c.createLinearGradient(0,0,w,h)
  grad.addColorStop(0,css(p.accent));grad.addColorStop(.71,css(pale?0xe2c799:0xda99aa))
  grad.addColorStop(1,css(0xf1d1b3));c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.save()
  c.scale(w/256,h/374)
  c.beginPath();c.arc(165,165,102,0,Math.PI*2);fill(pale?0xf9dfac:0xf4c6ad)
  if(p.mode==='makeup'){
    // An original profile illustration. Products and prices are diegetic.
    c.beginPath();c.moveTo(248,372);c.bezierCurveTo(216,277,172,286,187,209)
    c.bezierCurveTo(136,197,122,199,112,206);c.lineTo(99,259)
    c.bezierCurveTo(96,289,11,308,-11,364);c.lineTo(-8,378);fill(0xc87856)
    c.beginPath();c.moveTo(139,42);c.bezierCurveTo(214,49,169,94,189,129)
    c.bezierCurveTo(198,146,231,157,197,160);c.lineTo(206,171);c.lineTo(200,177)
    c.bezierCurveTo(207,181,192,185,194,198)
    c.bezierCurveTo(200,224,142,221,115,203);c.bezierCurveTo(88,174,79,54,139,42)
    fill(0xe5a075)
    c.beginPath();c.moveTo(205,171);c.lineTo(192,168);c.lineTo(174,172);c.lineTo(184,180)
    c.bezierCurveTo(198,185,208,182,200,177);fill(0xac2341)
    c.beginPath();c.moveTo(138,121);c.quadraticCurveTo(169,137,178,121)
    c.quadraticCurveTo(165,150,138,121);fill(ink)
    c.beginPath();c.moveTo(140,113);c.quadraticCurveTo(166,99,180,111)
    c.quadraticCurveTo(158,108,140,119);fill(ink)
    c.beginPath();c.moveTo(199,84);c.bezierCurveTo(145,53,117,127,110,165)
    c.quadraticCurveTo(69,224,101,278);c.lineTo(0,324);c.lineTo(-6,175)
    c.bezierCurveTo(-3,-16,199,8,199,84);fill(0x302339)
    c.strokeStyle='#f6d688';c.lineWidth=5
    c.beginPath();c.ellipse(111,196,10,27,-.11,0,Math.PI*2);c.stroke()
  }else if(p.mode==='home'){
    for(let i=0;i<5;i++){
      c.save();c.translate(132,272);c.rotate(-.97+i*.469)
      c.beginPath();c.moveTo(-2,0);c.bezierCurveTo(-65,-184,94,-173,0,0);fill(i%2?0x926330:0xe9a957)
      c.restore()
    }
    const colors=[black,0xbd8668,0xd18e6d]
    for(let i=0;i<3;i++){
      const y=178+21*(i%2),x=37+i*63
      c.fillStyle=css(ink);c.fillRect(x+20,y-29,23,34);c.fillRect(x+19,y-32,59,9)
      c.fillStyle=css(colors[i]);c.fillRect(x,y,60,95)
      c.fillStyle=css(ivory);c.fillRect(x+5,y+21,50,53)
      text(c,['ЛЁН','ХВОЯ','ЛИПА'][i],x+30,y+47,39,'bold 12px Georgia',black)
    }
  }else{
    for(let i=0;i<16;i++){
      c.save();c.translate(163,141);c.rotate(i*2.39)
      c.beginPath();c.moveTo(0,9);c.bezierCurveTo(-86,-121,71,-136,0,9)
      fill(i%2?0xe87732:0xf9b446)
      c.restore()
    }
    c.beginPath();c.arc(163,141,25,0,Math.PI*2);fill(color)
    for(let i=0;i<4;i++){
      c.save();c.translate(149,306);c.rotate(-1.1+i*.429)
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-52,-29,0,-169)
      c.quadraticCurveTo(34,-79,0,0);fill(i%2?0x7d8d45:0x4e6637);c.restore()
    }
    c.fillStyle='#563829';c.fillRect(62,202,17,40)
    c.fillStyle='#815421';c.fillRect(36,221,68,76)
    c.fillStyle='#ffecc6';c.fillRect(43,227,54,59)
    text(c,'ЛИПА',70,254,45,'bold 17px Georgia',color)
    c.fillStyle='#202339';c.fillRect(53,186,35,25)
  }
  c.fillStyle=css(p.accent);c.fillRect(0,311,256,63)
  const word=p.mode==='botanical'?'ТРАВЫ':p.mode==='home'?'ДЛЯ ДОМА':p.mode==='makeup'?'КРАСКИ':'КОЛЛЕКЦИЯ'
  text(c,word,128,337,234,'bold 28px Arial')
  text(c,'О С Е Н Ь    2 0 2 6',128,359,206,'13px Arial')
  c.restore()
}
export function poster(f,p,u,y,v,w,h){
  f.box(p.trim,u,y,v,w+.093,h+.093,.06)
  f.label('beauty-poster',266,386,(c,W,H)=>scene(c,W,H,p),u,y,v+.034,w,h,false)
}

// A blue ring with separate faces follows the curved service desk. The
// brand name stays readable at the two main approaches to the counter.
export function halo(room){
  const {height:h,zCounter:z,profile:p}=room
  const r=1.664,y=h-.765
  const n=20
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n
    const f=display(room,r*Math.sin(a),z+r*Math.cos(a)-.153,a)
    const span=r*2*Math.tan(Math.PI/n)+.008
    f.box(p.accent,0,y,0,span,.436,.075)
    f.lamp(0xf3eeff,0,y,.041,span,.318,.018)
    f.box(brass,0,y-.173,.046,span,.023,.013)
    f.box(brass,0,y+.171,.046,span,.023,.013)
    if(i===2||i===6||i===10||i===14||i===18)f.rod(black,0,y+.436,0,.022,.672,.022)
    const title='ЛЭТУАЛЬ'
    const j=i>10?i-n:i
    if(Math.abs(j)<4)f.label('ring'+j,106,65,(c,W,H)=>{
      c.fillStyle='#f3eeff';c.fillRect(0,0,W,H)
      text(c,title[j+3],W*.5,H*.55,78,'bold 53px Arial',p.accent)
    },0,y,.052,span-.021,.311,false)
  }
}

export function lights(room){
  const {kit:k,profile:p,height:h,width:w,depth:d}=room
  const spot=p.mode!=='home'
  const n=spot?Math.max(3,Math.floor(w/2.95)):Math.ceil(w/4.18)
  const m=Math.max(2,Math.floor(d/(spot?2:2.37)))
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    if(spot)k.box(black,x,h-.049,0,.077,.081,d-.176)
    for(let j=0;j<m;j++){
      const z=d*((j+.5)/m-.5)
      if(!spot){
        k.box(0x9cacc6,x,h-.067,z,.376,.112,1.683)
        k.lamp(p.glow,x,h-.126,z,.303,.021,1.611)
        continue
      }
      k.rod(black,x,h-.163,z,.161,.192,.161,0,Math.sign(x)*.163)
      k.rod(p.glow,x,h-.246,z,.141,.032,.141,0,Math.sign(x)*.163,0,false)
    }
  }
  if(p.mode==='makeup'){
    for(const s of [-1,1]){
      const x=w*.234*s
      k.rod(black,x,h-.347,0,.034,.627,.034)
      k.rod(black,x,h-.565,0,.692,.123,.692)
      k.rod(p.glow,x,h-.625,0,.622,.045,.622,0,0,0,false)
    }
  }
  if(p.code==='blue')halo(room)
}
