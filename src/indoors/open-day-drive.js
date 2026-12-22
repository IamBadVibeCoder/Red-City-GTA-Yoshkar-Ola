import {display} from './retail-fixtures.js'
import {text,css} from './press.js'
import {plant} from './food-display.js'
import {drivingRig} from './drive-rig.js'

const pi=Math.PI,black=0x26292f,white=0xf5f3e9,red=0xc6432d,blue=0x245399
const along=[-1,1]
function lineArt(ctx,w,h,live){
  ctx.fillStyle=live?'#69799a':'#efece6'
  ctx.fillRect(0,0,w,h)
  if(live){
    ctx.strokeStyle='#e2e8ef';ctx.lineWidth=3.5
    for(const [x,y,a,b] of [[0,0,391,272],[0,183,371,0],[89,272,228,0],[414,272,412,0],[156,272,0,122]]){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
    }
    return
  }
  ctx.save()
  ctx.translate(155,96);ctx.rotate(.409)
  ctx.fillStyle='#444549';ctx.fillRect(-94,-142,253,422)
  for(const x of [-60,-53,51]){ctx.fillStyle='#f9f8f2';ctx.fillRect(x,-41,3,378)}
  for(let y=-27;y<388;y+=62)ctx.fillRect(-136,y,3,29)
  for(let x=-92;x<137;x+=63){
    ctx.fillStyle='#f5b11d';ctx.fillRect(x,-124,32,63)
    ctx.fillStyle='#f5f5ec';ctx.fillRect(x+32,-124,29,63)
  }
  ctx.fillRect(-91,-51,249,7)
  const arrow=(x,y)=>{
    ctx.beginPath();ctx.moveTo(x,y-33);ctx.lineTo(x-16,y-3);ctx.lineTo(x-4,y-8);ctx.lineTo(x-4,y+35)
    ctx.lineTo(x+4,y+35);ctx.lineTo(x+4,y-8);ctx.lineTo(x+16,y-3);ctx.fill()
  }
  arrow(107,73);arrow(1,73)
  ctx.fillRect(-22,73,28,8)
  ctx.fillRect(-22,54,8,24)
  ctx.restore()
}
function codes(c,w,h){
  c.fillStyle='#eeeee9';c.fillRect(0,0,w,h)
  text(c,'ДОРОЖНЫЕ ЗНАКИ',w/2,23,w-15,'bold 21px Arial',0x1d343f)
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const x=22+36*i,y=58+j*45,col=j%2?blue:red
    c.fillStyle=css(col);c.strokeStyle=css(col);c.lineWidth=3.3
    c.beginPath()
    if(j===0){
      c.moveTo(x,y-14);c.lineTo(x+14,y+11);c.lineTo(x-14,y+11);c.closePath();c.stroke()
      text(c,['!','↗','↕','+','↔','↑','↖','!'][i],x,y+4,13,'bold 13px Arial',black)
    }else if(j===3){
      c.fillRect(x-13,y-13,26,26)
      text(c,['P','↪','!','↑','↔','↘','↑','P'][i],x,y,19,'bold 17px Arial',white)
    }else{
      c.arc(x,y,13,0,pi*2);j===1?c.fill():c.stroke()
      text(c,j===1?['↑','↗','→','←','↖','↗','↔','↘'][i]:10+i*10,x,y,18,'bold 13px Arial',j===1?white:black)
    }
  }
}

function timepiece(f,x,y){
  for(let i=0;i<12;i++){
    const a=pi*i/6
    f.box(black,x+.373*Math.cos(a),y+.373*Math.sin(a),.037,.101,.027,.014,0,a)
  }
  f.rod(black,x,y,.048,.077,.034,.077,0,0,pi/2)
  f.box(black,x+.113,y+.074,.048,.288,.021,.023,0,.591)
  f.box(black,x-.061,y+.078,.055,.214,.029,.021,0,-.896)
}

function coffeeWall(room,f){
  f.box(0xf0f0ec,0,.47,.242,1.827,.934,.487)
  f.box(0x958172,0,.957,.247,1.889,.057,.513)
  f.box(black,-.163,1.234,.249,.454,.503,.362)
  f.box(0xa6a7a5,-.163,1.33,.435,.399,.253,.042)
  f.rod(black,-.164,1.184,.419,.072,.089,.073)
  f.rod(white,-.164,1.045,.379,.114,.111,.111)
  f.rod(0x78a9c5,.437,1.245,.235,.283,.518,.283)
  f.box(white,.436,1.53,.237,.309,.052,.319)
  for(let j=0;j<4;j++)f.flare(white,-.588,.993+.058*j,.27,.189,.19,.188,0,pi)
  f.label('coffee-stop',237,142,(c,w,h)=>{
    c.fillStyle='#f0ede7';c.fillRect(0,0,w,h)
    c.fillStyle='#b93128';c.beginPath()
    for(let i=0;i<8;i++)c.lineTo(117+66*Math.cos((i+.5)*pi/4),71+66*Math.sin((i+.5)*pi/4))
    c.fill();text(c,'КОФЕ',117,72,93,'bold 29px Arial',white)
    for(const s of along)for(const d of [14,33]){
      c.strokeStyle='#b93128';c.lineWidth=8
      c.beginPath();c.moveTo(117+(53+d)*s,45);c.lineTo(117+(72+d)*s,71);c.lineTo(117+(53+d)*s,97);c.stroke()
    }
  },0,1.943,.044,1.018,.607)
  f.block(0,.229,1.912,.518)
}

export function roadClass(room,small){
  const {width:w,depth:d,height:h,profile:p}=room
  const side=display(room,w/2,small?-.616:.669,-pi/2)
  if(!small&&(p.code.startsWith('jack')||p.code==='live')){
    const u=d/2-3.717
    side.label('roads',396,296,(c,w,h)=>lineArt(c,w,h,p.code==='live'),u,h*.5,.014,3.711,h-.138)
    if(p.code==='jack125'||p.code==='jack28'){
      const shades=[0xf7eed3,0xf2eee6,0xc3b88a]
      for(let j=0;j<3;j++){
        const x=u-2.214-.603*j
        side.box(black,x,2.447,.042,.497,.626,.061)
        side.label('testdrive'+j,119,145,(c,w,h)=>{
          c.fillStyle='#414144';c.fillRect(0,0,w,h)
          c.fillStyle=css(shades[j]);c.fillRect(14,32,89,6);c.fillRect(14,45,35,3)
          c.lineWidth=2;c.strokeStyle='#eee4d3';c.beginPath()
          c.moveTo(6,89);c.lineTo(27,79);c.lineTo(43,61);c.lineTo(74,61);c.lineTo(95,81);c.lineTo(112,84)
          c.lineTo(112,101);c.lineTo(6,101);c.stroke()
          for(const x of [25,85]){c.beginPath();c.arc(x,101,12,0,2*pi);c.stroke()}
          text(c,['НОВЫЙ СЕЗОН','УЧЕБНЫЙ ЗАЕЗД','СТАРЫЙ ГОРОД'][j],w/2,126,97,'bold 12px Arial',white)
        },x,2.447,.078,.469,.611)
      }
    }
  }
  const front=display(room,0,-d/2)
  const sheet=(f,u,y,w)=>{
    f.box(black,u,y,.064,w+.062,w*.752+.067,.102)
    f.label('road-poster',298,218,codes,u,y,.12,w,w*.752)
  }
  if(small){
    sheet(front,0,1.974,1.887)
    const f=display(room,-w/2,0,pi/2)
    timepiece(f,0,1.971)
    plant(room.kit,-w/2+.563,0,1.966,1.553)
    room.block(-w/2+.56,1.971,.664,.675)
  }else{
    sheet(front,1.618,2.053,1.967)
    timepiece(front,w/2-1.026,2.276)
    if(p.code==='jack78'){
      const f=display(room,w/2,d*.327,-pi/2)
      coffeeWall(room,f)
    }
    if(!['jack78','live','jack125','jack28'].includes(p.code)){
      const f=display(room,w/2,-d*.114,-pi/2)
      sheet(f,0,1.941,1.793)
    }
  }
  drivingRig(room,small)
}
