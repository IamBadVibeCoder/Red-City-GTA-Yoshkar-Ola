import {surface} from './retail-surface.js'
import {desk,display} from './retail-fixtures.js'
import {bouquet} from './retail-flowers.js'
import {plant} from './food-display.js'
import {sign} from './finish.js'
import {text} from './press.js'
import {canopy,curtain} from './registry-drape.js'

const pi=Math.PI,tau=2*pi
const ivory=0xfff6df,oak=0x9e5d36,gold=0xd7b16a,sienna=0x783c23,rose=0xac687c
function escutcheon(c,w,h){
  c.save();c.scale(w/100,h/116)
  c.fillStyle='#ffeca1';c.fillRect(0,0,100,116)
  c.fillStyle='#ac2120';c.fillRect(2,2,96,112)
  // Small gilded bird relief on the coloured panel above the windows.
  for(let i=0;i<2;i++){
    c.save()
    if(i){c.translate(100,0);c.scale(-1,1)}
    c.fillStyle='#e7af45'
    for(let j=0;j<7;j++){
      c.beginPath();c.moveTo(49,72)
      c.lineTo(13-j*.5,27+j*7.7)
      c.lineTo(12-j*.5,39+j*7.7)
      c.lineTo(39,77-j*.6);c.fill()
    }
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(50,72);c.lineTo(24+j*8,91+j*4);c.lineTo(41+j*4,89+j*7);c.fill()
    }
    c.strokeStyle='#ffda65';c.lineWidth=7
    c.beginPath();c.moveTo(50,58);c.bezierCurveTo(49,43,33,45,33,33);c.stroke()
    c.fillRect(25,28,12,8);c.fillRect(20,33,7,3)
    c.beginPath();c.moveTo(22,19);c.lineTo(26,25);c.lineTo(36,25);c.lineTo(40,19);c.lineTo(31,21);c.lineTo(30,14);c.fill()
    c.restore()
  }
  c.fillStyle='#ffe999';c.fillRect(37,54,26,23)
  c.fillStyle='#cc3417';c.fillRect(40,57,20,17)
  c.fillStyle='#f8edd6';c.beginPath();c.ellipse(50,66,8,2.1,-.4,0,tau);c.fill()
  c.restore()
}
function sparkle(m,x,y,z,r,h,seed){
  const high=m.point(0xfff7ce,x,y+h*.54,z)
  const low=m.point(0xe4eff7,x,y-h*.46,z)
  const row=[]
  for(let j=0;j<4;j++){
    const a=pi*.5*j
    row.push(m.point([0xfff4e3,0xe3c7a6,0xc0b29d,0xc6d4dd][(seed+j)%4],x+r*Math.cos(a),y,z+r*Math.sin(a)))
  }
  for(let i=0;i<4;i++){
    m.tri(high,row[i],row[(i+1)%4])
    m.tri(low,row[(i+1)%4],row[i])
  }
}
function chandelier(k,m,x,y,z,w,style){
  const large=style===2,square=style!==0
  k.rod(0x916536,x,y-.062,z,.214,.124,.214)
  if(large)k.rod(0xaa8e68,x,y-.854,z,.029,1.682,.029)
  const count=large?3:2
  for(let j=0;j<count;j++){
    const span=w*(1-.33*j),rows=large?5:2
    const base=y-.095-j*(large?.609:.153)
    if(square)k.box(gold,x,base,z,span,.026,span)
    else k.rod(gold,x,base,z,span,.026,span)
    if(square)k.lamp(0xfff3d9,x,base-.043,z,span*.829,.066,span*.829)
    else k.ball(0xfff4dc,x,base-.038,z,span*.86,.131,span*.86,0,0,0,false)
    const n=large?32:16
    for(let i=0;i<n;i++){
      const a=i*tau/n,c=Math.cos(a),s=Math.sin(a)
      const r=span*.479/(square?Math.max(Math.abs(s),Math.abs(c)):1)
      const u=x+r*c,v=z+r*s,h=large?.489:span*.231+.072
      k.box(i%2?0xf9ebe3:0xf7dd98,u,base-h*.5,v,.009,h,.009)
      for(let t=0;t<rows;t++)sparkle(m,u,base-h*(t+1)/rows,v,h/rows*.252,h/rows,i+t)
    }
  }
}
function bench(room,k,y,wood=oak,upper=false){
  for(const s of [-1,1]){
    for(const f of [-1,1])k.box(wood,s*.732,y+.197,f*.227,.061,.419,.068,0,.042*s)
    k.box(wood,s*.781,y+.609,0,.071,.047,.551)
    k.box(wood,s*.781,y+.516,.216,.047,.22,.047)
    k.box(wood,s*.781,y+.731,-.246,.065,.566,.067,0,0,-.076)
    k.ball(gold,s*.781,y+1.031,-.28,.074,.116,.074)
  }
  k.box(wood,0,y+.399,0,1.633,.102,.573)
  k.box(0xe7d1b3,0,y+.456,.018,1.511,.057,.537)
  k.box(wood,0,y+.803,-.262,1.581,.373,.068)
  k.box(0xe2ceb6,0,y+.794,-.217,1.465,.292,.039)
  for(let i=0;i<7;i++)for(let j=0;j<2;j++)
    k.box(i%2?0xad8576:0xbda381,(i-3)*.199,y+.719+j*.136,-.192,.056,.055,.018,0,pi/4)
  k.block(0,.039,1.732,.688)
  if(!upper&&k.yaw===0){
    const [x,,z]=k.point(-.36,0,.096)
    room.waiting??=[]
    room.waiting.push({variant:25,x,z,yaw:pi,phase:.481,speed:0,seated:.481})
  }
}
function door(k,x,y){
  k.box(0x723e2a,x,y+1.136,.119,1.143,2.272,.162)
  k.box(oak,x,y+1.115,.209,.986,2.213,.068)
  for(const f of [-1,1]){
    k.box(0xb87544,x+f*.542,y+1.133,.203,.096,2.266,.119)
    for(const t of [.709,1.692]){
      k.box(0x76472f,x+f*.186,y+t,.246,.331,.763,.019)
      k.box(0xb77845,x+f*.186,y+t,.257,.311,.726,.025)
      k.box(oak,x+f*.186,y+t,.274,.261,.62,.024)
    }
  }
  k.box(gold,x+.387,y+.982,.29,.061,.159,.036)
  k.box(0xd0bb83,x+.334,y+.983,.332,.154,.034,.029)
}
function pond(room,m){
  const k=display(room,5.201,-5.911,-.82)
  k.rod(0x78999b,0,.129,0,3.027,.239,1.744)
  k.rod(0x638278,0,.254,0,2.893,.021,1.603)
  for(let i=0;i<18;i++){
    const a=i*tau/18,c=Math.cos(a),s=Math.sin(a)
    for(let j=0;j<3;j++){
      const b=a+j*.176
      const x0=1.6*Math.cos(b),x1=1.6*Math.cos(b+tau/18)
      const z0=.897*Math.sin(b),z1=.897*Math.sin(b+tau/18)
      const yaw=Math.atan2(z0-z1,x1-x0)
      k.box([0xba986a,0xe0c091,0xdac0a2][(i+j)%3],.5*(x0+x1),.065+j*.121,.5*(z0+z1),
        Math.hypot(x1-x0,z1-z0)+.036,.123,.205,yaw)
    }
    if(i%3===0)k.ball(0x244524,c*.963,.252,s*.486,.371,.038,.251,a)
    if(i%4===0){
      const x=.781*c,z=.417*s
      for(let j=0;j<8;j++){
        const angle=j*pi/4
        k.ball(j%2?ivory:0xf7d9de,x+.066*Math.sin(angle),.314,z+.066*Math.cos(angle),.068,.064,.139,angle,0,-.45)
      }
      k.ball(gold,x,.354,z,.089,.057,.089)
    }
  }
  for(let i=0;i<4;i++){
    const y=.342+i*.306
    k.rod(i%2?0x9b8162:0xb7af8c,-.33,y,-.326,.353,.342,.417)
    const u=-.44+i*.091
    k.box(0xb9c9b4,u,y+.172,-.309,.342,.095,.413)
    for(let s=0;s<4;s++)k.rod(0xa6c0b9,u-.136+s*.039,y+.002,-.092,.014,.361,.013)
  }
  bouquet(m,k,-.376,1.452,-.268,5,false,7)
  plant(k,1.15,.011,-.711,1.665)
  plant(k,-1.23,.011,-.745,1.284)
  room.block(5.192,-5.95,3.438,3.334)
}
function canopyWall(room,m){
  const k=display(room,6.925,-.414,-pi/2)
  canopy(m,k)
  plant(k,-2.208,.029,.21,1.43)
  plant(k,2.22,.029,.217,1.32,true)
  k.block(0,.205,5.29,.878)
}
function entrance(room,m,level){
  const {kit:k,zCounter:z}=room
  const side=display(room,0,-room.depth/2)
  desk(room,0xb67c53,0x85482a,2.743,true)
  k.box(0x513333,.246,1.014,z-.31,.414,.008,.251)
  k.box(0xfff5dc,.229,1.02,z-.306,.308,.006,.219)
  for(let i=0;i<5;i++)k.box(0x88816c,.226,1.0236,z-.351+i*.027,.219,.001,.003)
  for(let i=0;i<8;i++)k.box(0x985e3a,.329*(i-3.5),.54,z+.378,.034,.733,.033)
  k.box(gold,0,.861,z+.387,2.681,.018,.021)
  bouquet(m,display(room,0,z),.94,1.01,0,1,false,7)
  for(let j=0;j<3;j++)k.box(0xfaf0cd,.231,1.037+j*.044,z+.148,.358,.039,.249,.137*j)
  k.box(0x99604d,0,2.074,-7.571,2.707,.487,.13)
  sign(room,0,2.074,-7.494,2.645,.435,0,0x8c4855,'ЗАГС · Приёмная')
  door(side,-5.877,0)
  door(side,-2.313,0)
  door(side,2.302,0)
  bench(room,display(room,-4.133,-7.216),0)
  for(const dd of [-5.289,-4.277])side.box(0x91786e,dd,1.717,.132,.029,.546,.034,0,.135)
  side.label('wall-art',142,93,(c,w,h)=>{
    c.fillStyle='#efe3d5';c.fillRect(0,0,w,h)
    c.fillStyle='#886953';c.fillRect(0,h*.662,w,h)
    c.fillStyle='#dbc59f';c.fillRect(0,h*.734,w,h)
    c.strokeStyle='#66442d';c.lineWidth=2
    for(let j=0;j<12;j++){
      const x=j*10
      c.beginPath();c.moveTo(x,69);c.lineTo(x+4,17+j%3*3);c.stroke()
      c.fillStyle=j%3?'#dca454':'#c56027'
      c.beginPath();c.ellipse(x+3,25,11,15,0,0,tau);c.fill()
    }
  },-4.137,1.724,.144,1.086,.679)
  side.block(-2.307,.109,1.167,.419)
  side.block(-5.877,.109,1.167,.419)
  side.block(2.302,.109,1.167,.419)
  bench(room,display(room,6.52,4.163,-pi/2),0,ivory)
  const front=display(room,0,7.521,pi)
  for(let i=0;i<5;i++){
    const yy=1.077+.201*i
    front.box(0x916347,-5.67,yy,1.279,.049,.692,.051,0,.188)
    for(const s of [-1,1]){
      front.box(gold,-5.666+s*.116,yy-.033,1.279,.239,.023,.022,0,s*.533)
      front.ball(0xffedac,-5.666+s*.197,yy+.018,1.279,.071,.096,.071,0,0,0,false)
    }
  }
  plant(front,-5.677,0,1.277,1.587)
  front.block(-5.679,1.277,.871,.854)
  // Fasten to the guardrail instead of hanging across the camera path.
  k.box(0x916668,level.x,level.rise+.243,level.start+.073,1.98,.29,.061)
  sign(room,level.x,level.rise+.243,level.start+.108,1.915,.245,0,0x916668,'Регистрация  ·  2 этаж')
  chandelier(k,m,-2.488,room.height,.958,1.177,2)
  for(const x of [1.525,4.917])for(const z of [-3.23,1.306,4.911])
    chandelier(k,m,x,level.rise-.273,z,.674,1)
  for(const z of [-5.001,-2.257,4.821]){
    k.box(0xc8bca9,-4.052,level.rise-.287,z,.692,.048,.522)
    k.lamp(0xffefe0,-4.052,level.rise-.317,z,.619,.017,.441)
  }
}
function guestBook(k,y){
  k.box(0x753a2c,-.282,y+.031,.221,.61,.062,.36)
  const entries=['Счастья вам','Люби и береги']
  for(const s of [-1,1]){
    k.box(ivory,-.282+s*.142,y+.058,.223,.282,.066,.329,0,s*.032)
    k.label('wishes'+s,132,147,(c,w,h)=>{
      c.fillStyle='#f4eccf';c.fillRect(0,0,w,h)
      c.strokeStyle='#ba8c4d';c.lineWidth=1.8;c.strokeRect(4,4,w-8,h-8)
      text(c,entries[+(s>0)],w*.5,22,w-14,'italic bold 16px Georgia','#6a3641')
      c.strokeStyle='#3d405d';c.lineWidth=1
      for(let j=0;j<6;j++){
        const sy=47+j*13
        c.beginPath()
        for(let i=0;i<44-j%2*4;i++)c.lineTo(14+i*2.35,sy+Math.sin(j*.2+i*1.391)*2.74+Math.cos(i*.5)*2.16)
        c.stroke()
      }
    },-.282+s*.142,y+.104,.222,.271,.313,true,-pi/2)
  }
  k.rod(gold,.116,y+.027,.241,.168,.044,.168)
  k.rod(0x482229,.139,y+.157,.238,.021,.266,.021,0,-.182)
  k.rod(gold,.161,y+.262,.24,.022,.054,.022,0,-.182)
}
function marriage(room,m,level){
  const {kit:k}=room
  const cx=1.619,cz=-2.943,r=4.602,y=level.rise
  const arc=.547,span=2*r*Math.tan(arc*.5)
  // Facets match the rounded focus of the municipal ceremony room. Place
  // a draped window on each alternate wall and a pilaster between them.
  for(let i=-2;i<=2;i++){
    const a=i*arc
    const x=cx+Math.sin(a)*r,z=cz-Math.cos(a)*r
    const face=display({...room,block:level.block},x,z,-a)
    face.box(0xe4c077,0,y+1.643,0,span+.083,3.38,.116)
    face.box(0xfff7e9,0,y+3.263,.113,span+.063,.234,.181)
    face.box(ivory,0,y+3.084,.093,span+.119,.146,.204)
    face.box(0x895737,0,y+.155,.154,span+.067,.163,.149)
    face.block(0,.118,span+.028,.272)
    if(i%2===0)curtain(m,face,0,y+.172,.122,1.767,2.412,true)
    else{
      face.box(ivory,0,y+1.612,.133,.436,3.026,.167)
      for(let j=-3;j<=3;j++)face.box(0xf4eee4,j*.056,y+1.578,.231,.036,2.75,.056)
      for(const h of [.236,2.954]){
        face.box(0xffffff,0,y+h,.237,.695,.093,.239)
        face.box(0xf2e5d2,0,y+h-.056,.217,.551,.113,.177)
      }
      face.rod(0xb28c48,0,y+1.961,.312,.138,.141,.201)
      face.ball(0xffefb5,0,y+2.068,.359,.231,.139,.194,0,0,0,false)
    }
    if(!i){
      face.box(gold,0,y+2.938,.246,.482,.552,.046)
      face.label('gilded-panel',100,116,escutcheon,0,y+2.938,.273,.457,.535,false)
    }
  }
  const raised=.139,top=y+raised
  const center=display({...room,block:level.block},cx,-4.973)
  // A low oak dais, with square wings at the ends of the bowed step.
  const contour=[[-4,-2.61],[-4,.404]]
  for(let i=0;i<=24;i++)contour.push([-2.358*Math.cos(i*pi/24),.404+1.062*Math.sin(i*pi/24)])
  contour.push([4,.404],[4,-2.61])
  const stage=(dy,offset,tint)=>contour.map(([x,z])=>m.point(tint,...center.point(x,y+dy,z+offset)))
  let edge=stage(.004,.018,oak)
  for(const [dy,off,tint] of [[.023,.017,gold],[.039,.021,oak],[.106,0,sienna],[.119,.025,oak],[.139,0,0xd5a36d]]){
    const row=stage(dy,off,tint)
    m.strip(edge,row)
    edge=row
  }
  const hub=m.point(0xd2a16a,...center.point(0,top,-.84))
  for(let i=0;i<edge.length;i++)m.tri(hub,edge[i],edge[(i+1)%edge.length])
  level.block(cx,-6.134,10.05,3.126)
  for(let j=-4;j<=4;j++){
    const w=4.716/9,x=cx+j*w
    const front=1.063*Math.sqrt(1-(j/4.5)**2)
    level.block(x,-4.581+.5*front,w+.011,front+.037)
  }
  let lower
  for(const [dy,rx,rz,tint] of [[0,1.14,.45,sienna],[.093,1.14,.45,sienna],[.11,1.07,.426,oak],
    [.699,1.07,.426,0xb06539],[.706,1.341,.519,sienna],[.786,1.35,.527,0x985328],[.8,1.331,.511,oak]]){
    const row=[]
    for(let i=0;i<38;i++){
      const a=i*tau/38
      row.push(m.point(tint,...center.point(rx*Math.cos(a),top+dy,rz*Math.sin(a))))
    }
    if(lower)m.strip(lower,row)
    lower=row
  }
  const mid=m.point(0x9d542c,...center.point(0,top+.8,0))
  for(let i=0;i<lower.length;i++)m.tri(mid,lower[i],lower[(i+1)%lower.length])
  room.contacts.spot(...center.point(0,top,.04),3.272,1.38,.68)
  for(const x of [-2.047,2.047])room.contacts.spot(...center.point(x,top,-.094),.684,.559,.47)
  room.contacts.spot(...center.point(.532,top+.805,-.034),.702,.496,.499)
  room.contacts.spot(...center.point(-.282,top+.805,.223),.918,.539,.45)
  for(const s of [-1,1]){
    center.box(sienna,s*.932,top+.345,.223,.131,.709,.158)
    center.box(gold,s*.937,top+.678,.304,.15,.043,.039)
    bouquet(m,center,s*2.047,top,-.094,1,false,11)
  }
  bouquet(m,center,.538,top+.803,-.034,1,false,9)
  guestBook(center,top+.801)
  const chair=display(room,cx-1.493,-5.237,.448)
  room.contacts.spot(...chair.point(0,top,0),.894,.931,.491)
  for(const x of [-.168,.168])chair.box(0x69391e,x,top+.66,-.213,.043,.423,.037)
  chair.box(0x964b25,0,top+.442,0,.474,.086,.482)
  chair.box(0xd3a263,0,top+.496,0,.462,.056,.459)
  chair.ball(oak,0,top+.854,-.211,.522,.631,.076)
  chair.ball(0xeac288,0,top+.855,-.183,.444,.553,.063)
  for(const s of [-1,1])for(const a of [-1,1])
    chair.box(0x813819,s*.202,top+.247,a*.205,.051,.461,.054)
  for(let i=-1;i<=1;i++)chandelier(k,m,cx+2.284*i,room.height-.019,-4.016,i?.522:.993,0)
  return {x:cx-.276,z:-3.032}
}
export function registry(room,level){
  const m=surface(room,'Сиреневая арка, подвески и букеты')
  canopyWall(room,m)
  pond(room,m)
  entrance(room,m,level)
  const point=marriage(room,m,level)
  const up=display({...room,block:level.block},0,7.617,pi)
  for(let j=-2;j<=2;j++)door(up,2.669*j,level.rise)
  up.block(0,.162,13.512,.377)
  const rear=display({...room,block:level.block},-5.327,-7.615)
  rear.box(0xcdab83,0,1.501+level.rise,0,2.964,3.065,.169)
  rear.label('wall-art',142,93,()=>{},0,level.rise+1.666,.126,2.492,1.494)
  rear.block(0,.069,2.948,.262)
  for(const s of [-1,1]){
    up.label('wall-art',142,93,()=>{},s*3.996,level.rise+1.601,.118,1.176,.762)
    room.contacts.spot(4.022*s,level.rise+.009,6.936,.786,.846,.58)
    plant(up,4.027*s,level.rise,.608,1.332)
    up.block(4.026*s,.622,.542,.541)
  }
  const seat=display({...room,block:level.block},1.319,7.017,pi)
  bench(room,seat,level.rise,oak,true)
  const side=display({...room,block:level.block},6.51,.484,-pi/2)
  bench(room,side,level.rise,ivory,true)
  const above=display({...room,block:level.block},-6.871,.496,pi/2)
  curtain(m,above,0,level.rise+.356,.062,2.986,2.453,false)
  above.block(0,.225,3.618,.494)
  for(const x of [-4.7,1.63,5.214])chandelier(room.kit,m,x,room.height,5.557,.754,1)
  const y=level.rise
  for(const a of [-1,1]){
    const x=1.563+a*3.202
    if(a>0){
      bouquet(m,display(room,x,2.727),0,y,0,1,false,7)
      level.block(x,2.727,.549,.55)
    }
    room.kit.rod(0xe5d6c6,x,room.height-.089,1.477,.43,.128,.43)
    room.kit.ball(0xfff4d2,x,room.height-.155,1.477,.393,.067,.393,0,0,0,false)
  }
  m.finish()
  return {...point,labels:['ЗАГС · Приёмная','Зал бракосочетаний'],prompt:'Прочесть книгу пожеланий',
    pages:['«Желаю, чтобы вы всегда делили последний подкоголь. Как сегодня». Мама.',
      '«Счастья вам! Свадьбу в городе переживёте — и ремонт вместе осилите». Соседи.',
      'На полях другим почерком. «Игорь, кольца нашлись. Оба. Под пассажирским сиденьем».']}
}
