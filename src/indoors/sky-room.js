import {autumn} from './graphics.js'
import {display,desk} from './retail-fixtures.js'
import {poster} from './exhibit.js'
import {plaque} from './hardware-desk.js'
import {sign} from './finish.js'
import {plant} from './food-display.js'
import {text} from './press.js'

const half=Math.PI*.5,stone=0xc2bdb2,iron=0x46525b,paint=0xe6e1d3
const deep=0x133846,bronze=0xb07947,gold=0xd4a465,wood=0x805136

// Matched to the local axes and envelope of b29722, not the low wing.
// The two lenses must be outside of the glazed 52.7–55.8 m band.
function lens(u,d,a,b){
  const c=Math.cos(.32175),s=Math.sin(.32175)
  return {x:960.35+c*u-s*d,z:654.1+s*u+c*d,dx:c*a-s*b,dz:s*a+c*b}
}
export const skyPlan={family:'sky',code:'sky17',evidence:'part',windowRise:52.7,
  corner:[lens(-12.86,5.17,-1,0),lens(-4.6,10.22,0,1)],
  w:15.16,d:8.972,h:3.2,grid:21.3,color:0xdfdbd0,ceiling:0x868986,rib:0x9a9f9e,
  tiles:0xa8a497,accent:deep,linear:true}

function windows(room,x,z,yaw,span,index){
  const k=display(room,x,z,yaw)
  const h=2.29,y=1.525
  k.box(0x656e73,0,y,.051,span,h+.061,.105)
  autumn(room,...k.point(0,y,.107),span-.061,h,index,yaw)
  for(const off of [-span/2,0,span/2]){
    k.box(paint,off,y,.142,.094,h+.089,.073)
    k.box(stone,off,y,.182,.047,h+.079,.017)
  }
  for(const y of [.356,2.095,2.693]){
    k.box(paint,0,y,.133,span,.099,.063)
    k.box(0x827e79,0,y-.036,.169,span,.016,.018)
  }
  k.box(0xbbafa4,0,.331,.122,span+.103,.065,.292)
  k.box(stone,0,.187,.052,span,.304,.106)
  k.block(0,.086,span,.182)
}

function beams(room){
  const {kit:k,height:h,width:w,depth:d}=room
  const back=-d/2
  // Corrugated sheet, paired painted channels, visible return columns.
  for(let i=0;i<111;i++)k.box(0x787b79,(i-55)*.137,h-.034,0,.066,.071,d)
  const bars=[-w/2+.116,-4.126,-1.03,1.03,4.126,w/2-.116]
  for(const x of bars){
    k.box(stone,x,h-.171,0,.098,.244,d)
    k.box(paint,x,h-.289,0,.164,.037,d)
  }
  for(const z of [back+.116,-1.762,1.683,d/2-.141]){
    k.box(stone,0,h-.19,z,w,.223,.126)
    k.box(paint,0,h-.312,z,w,.047,.18)
  }
  for(const s of [-1,1]){
    const x=4.126*s
    k.rod(paint,x,h*.471,1.683,.211,h*.94,.211)
    k.rod(iron,x,.08,1.683,.255,.16,.255)
    k.rod(stone,x,h-.326,1.683,.296,.152,.296)
    for(const z of [back+.222,-1.694,1.34,d/2-.219]){
      k.box(paint,s*(w/2-.108),1.429,z,.222,2.871,.226)
      room.block(s*(w/2-.108),z,.245,.253)
    }
    room.block(x,1.683,.245,.245)
  }
  for(const x of [-5.721,-2.36,0,2.36,5.721]){
    for(const z of [-3.15,-.17,2.947]){
      for(const s of [-1,1])k.rod(iron,x,h-.203,z+s*.548,.018,.213,.018)
      k.box(0x525b60,x,h-.31,z,.17,.118,1.391)
      k.lamp(0xffefd4,x,h-.376,z,.146,.024,1.356)
    }
  }
}

function door(room,x,z,yaw,wide,title){
  const f=display(room,x,z,yaw)
  f.box(iron,0,1.158,.06,wide,2.316,.121)
  f.box(0x343e45,0,1.118,.124,wide-.171,2.224,.013)
  const span=(wide-.185)*.5
  for(const s of [-1,1]){
    f.box(0x9b9b93,s*span/2,1.107,.145,span-.015,2.203,.031)
    f.box(0x84959a,s*span/2,1.382,.162,span-.109,1.495,.019)
    f.box(stone,s*span/2,1.146,.179,span-.032,.068,.025)
    f.rod(iron,s*.094,1.095,.208,.035,.507,.035)
    for(const y of [.873,1.317])f.rod(iron,s*.094,y,.179,.035,.074,.035,0,0,half)
  }
  plaque(f,0,2.501,.166,wide,.326,title,wide>1.82?0x195d4c:deep)
  f.box(iron,0,.014,.657,wide,.028,1.067)
  for(let i=0;i<11;i++)f.box(0x666d6a,0,.031,.254+i*.082,wide-.137,.006,.034)
}

function reception(room){
  const {depth:d,zCounter:z}=room
  const f=display(room,0,-d/2)
  f.box(deep,0,1.385,.062,5.675,2.77,.144)
  for(let i=0;i<35;i++){
    const u=.159*(i-17)
    f.box(i%2?0x1d4855:0x214154,u,1.385,.136,.092,2.76,.054)
  }
  f.label('sky17-title',540,112,(c,W,H)=>{
    c.fillStyle='#15394b';c.fillRect(0,0,W,H)
    c.fillStyle='#edbc7b'
    c.beginPath();c.arc(61,56,36,0,Math.PI*2);c.fill()
    for(let i=0;i<7;i++){
      c.fillStyle='#15394b';c.fillRect(12,56+i*6,110,1+i*.591)
    }
    text(c,'СЕДЬМОЕ НЕБО',305,41,401,'bold 53px Georgia, serif',0xffe4ad)
    text(c,'Й О Ш К А Р – О Л А     /     17 ЭТАЖ',304,85,399,'bold 17px sans-serif',0xc2d8d6)
  },0,2.212,.167,3.396,.711,false)
  for(const s of [-1,1]){
    f.box(gold,s*2.813,1.372,.166,.026,2.743,.043)
    f.lamp(0xffdc92,s*2.758,1.372,.148,.037,2.743,.032)
  }
  desk(room,deep,wood,3.06)
  const near=display(room,0,z)
  for(let i=-16;i<=16;i++)near.box(i%3?wood:0x714431,i*.089,.424,.389,.068,.553,.063)
  near.box(gold,0,.703,.422,3.039,.028,.022)
  near.box(gold,0,.146,.417,3.039,.029,.022)
  for(let i=0;i<6;i++)near.box(i===5?deep:paint,.751,1.019+i*.019,.071,.253,.019,.372,.16)
  near.box(gold,.751,1.127,.059,.139,.009,.075,.16)
  for(const s of [-1,1]){
    const x=s*2.176
    plant(room.kit,x,.011,z-.15,1.379)
    room.block(x,z-.15,.552,.552)
  }
}

function roofDoor(room){
  const {width:w,depth:d}=room
  door(room,-w/2,.1,half,1.861,'На смотровую  ↑')
  const k=display(room,-4.987,-d/2)
  k.box(0xd0cdc4,0,1.524,.093,3.645,2.335,.106)
  k.box(0x253d45,0,1.524,.152,3.594,2.296,.026)
  k.label('sky17-west',455,273,(c,W,H)=>{
    c.fillStyle='#243a44';c.fillRect(0,0,W,H)
    c.fillStyle='#e7a056';c.beginPath();c.arc(264,159,79,0,Math.PI*2);c.fill()
    c.fillStyle='#add2c6'
    c.fillRect(20,191,416,46)
    for(let i=0;i<13;i++){
      const x=21+32*i,y=141+Math.cos(i*.726)*28
      c.fillStyle=i%3?'#ac7556':'#9a583b'
      c.beginPath();c.moveTo(x,y);c.lineTo(x+16,y-34);c.lineTo(x+31,y);c.lineTo(x+31,191);c.lineTo(x,191);c.fill()
      c.fillStyle='#f6d893'
      for(const dx of [6,17])for(let dy=0;y+dy<181;dy+=16)c.fillRect(x+dx,y+dy,7,9)
      c.fillRect(x,199+i%4*7,28,2)
    }
    text(c,'←  СМОТРОВАЯ',224,41,394,'bold 36px Arial',0xefe8d9)
    text(c,'МАЛАЯ КОКШАГА',225,254,272,'bold 16px Arial',0xe8c08a)
  },0,1.527,.173,3.516,2.212)
  room.terraces=[{x:-w/2+1,z:.1,side:-1}]
}
// Table-top model. The finger-sized street balconies, strip glazing and
// red masonry distinguish the sixteen-storey tower from its low wing.
function model(room){
  const x=5.263,z=-.273
  const f=display(room,x,z,half-.054)
  const k=display(room,x,z)
  k.box(deep,0,.331,0,1.612,.641,1.514)
  k.box(wood,0,.683,0,1.826,.107,1.724)
  k.box(bronze,0,.751,0,1.862,.032,1.755)
  k.box(0x9cad80,0,.779,0,1.8,.047,1.7)
  k.block(0,0,1.89,1.796)
  k.box(0x92babc,-.728,.803,0,.344,.005,1.698)
  for(let i=0;i<5;i++){
    const u=-.451+i*.241
    k.box(0x978679,u,.804,.656,.049,.004,.382)
    k.rod(wood,u,.849,.763,.019,.099,.02)
    k.ball(i%2?0xb7a534:0xc16f23,u,.926,.764,.117,.127,.107)
  }
  k.box(stone,.666,.812,0,.23,.012,1.683)
  for(let j=0;j<15;j++)k.box(paint,.664,.819,(j-7)*.116,.016,.004,.049)
  const brick=0x9d503a,window=0x355264
  f.box(brick,0,1.173,0,.33,.741,.329)
  for(let i=0;i<16;i++){
    const base=.806+i*.046
    f.box(0xbd654e,0,base,0,.333,.003,.334)
    for(const s of [-1,1]){
      for(let j=-1;j<=1;j++){
        f.box((i+j)%3===0?0xc87535:window,.085*j,base+.023,s*.164,.031,.023,.005)
        f.box(window,s*.164,base+.023,.085*j,.005,.023,.029)
      }
      f.box(0xbc6749,s*.131,base+.013,.164,.051,.035,.037)
    }
  }
  f.box(brick,.029,.849,.09,.539,.092,.379)
  f.box(window,.029,.863,.279,.527,.032,.01)
  f.box(paint,.029,.894,.09,.544,.012,.383)
  for(const [w,y,h] of [[.186,1.549,.061],[.336,1.61,.043],[.181,1.705,.025],[.2,1.752,.017]]){
    f.box(window,0,y,0,w,h,w)
    f.box(paint,0,y-h*.51,0,w+.011,.007,w+.011)
    f.box(paint,0,y+h*.51,0,w+.014,.008,w+.014)
    for(let i=-4;i<=4;i++)f.box(stone,i*w/8,y,0,.005,h,w+.006)
  }
  f.rod(iron,0,1.676,0,.087,.194,.087)
  f.rod(iron,0,1.795,0,.007,.13,.007)
  for(let j=0;j<6;j++){
    const a=2*Math.PI*j/6
    f.rod(stone,.137*Math.cos(a),1.569,.137*Math.sin(a),.011,.052,.011)
  }
  plaque(k,0,.456,.761,1.387,.197,'ЭШКИНИНА, 2',deep)
  plaque(display(room,x,z,-half),0,.438,.811,1.391,.192,'ДОМ-ФЛАКОН',deep)
  const stories=[
    'Дом прозвали Флаконом за форму башни. С этой стороны он и правда как бутылочка одеколона.',
    'Здесь, над рекой, собирались открыть ресторан. Говорят, помешал ветер. Это одна из городских легенд.',
    'У основания башни когда-то был ЗАГС. Свидетели под окнами считали не этажи, а белые «Волги».'
  ]
  let i=0
  room.objects=[{x:x-1.482,z,ground:0,prompt:'Рассмотреть макет',caption:stories[0],read(){
    return this.caption=stories[i++%stories.length]
  }}]
}

function binoculars(room,x,z){
  const k=display(room,x,z,Math.PI+.142)
  k.rod(iron,0,.056,0,.496,.109,.496)
  k.rod(stone,0,.647,0,.138,1.085,.138)
  k.rod(bronze,0,1.193,0,.213,.16,.213)
  k.rod(iron,0,1.416,0,.123,.347,.123)
  k.box(stone,0,1.546,0,.384,.361,.298,0,0,-.116)
  k.rod(iron,0,1.403,.073,.118,.472,.118,0,half)
  for(const s of [-1,1]){
    k.rod(iron,s*.119,1.573,-.121,.158,.393,.158,0,0,half-.116)
    k.rod(0x457085,s*.119,1.545,-.314,.111,.022,.111,0,0,half-.116)
    k.rod(iron,s*.068,1.624,.164,.089,.129,.089,0,0,half-.116)
    k.rod(0x709aab,s*.068,1.633,.232,.053,.012,.053,0,0,half-.116)
    k.rod(iron,s*.241,1.298,.058,.042,.229,.042,0,0,.109)
  }
  k.block(0,0,.521,.549)
}

function viewingBench(room){
  const x=2.466,z=1.927
  const k=display(room,x,z)
  k.box(iron,0,.353,.011,1.793,.091,.509)
  k.box(deep,0,.437,.011,1.82,.094,.544)
  k.box(deep,0,.728,-.241,1.82,.44,.122,0,0,-.108)
  for(const s of [-1,1]){
    k.box(iron,s*.731,.179,0,.055,.342,.432)
    k.box(iron,s*.731,.484,-.248,.049,.427,.051)
  }
  k.block(0,.122,1.841,.952)
  room.waiting=[{x:x-.363,z,yaw:Math.PI,variant:26,speed:0,phase:1.961,seated:.48}]
}
export function skyRoom(room){
  const {width:w,depth:d}=room
  const front=d/2
  beams(room)
  for(const s of [-1,1]){
    for(const x of [2.598,5.846])windows(room,s*x,front,Math.PI,3.187,s)
    windows(room,-w/2,s*2.694,half,3.293,s)
  }
  door(room,0,front,Math.PI,1.915,'К лифту')
  roofDoor(room)
  reception(room)
  poster(room,4.981,1.642,-front+.619)
  model(room)
  viewingBench(room)
  binoculars(room,-3.427,front-1.146)
  binoculars(room,5.643,front-1.146)
  sign(room,w*.5-.028,1.992,-.611,3.419,.624,-half,deep,'НАБЕРЕЖНАЯ  •  СОМБАТХЕЙ')
  room.hosts=[{job:'skyline',variant:17,yaw:-half-.16,x:-w/2+1.317,z:1.864,speed:0}]
}
