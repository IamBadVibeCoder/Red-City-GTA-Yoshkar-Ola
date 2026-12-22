import * as T from 'three'
import {parkBoards,ridePaths} from '../geo/rides.js'
import {avenue} from '../geo/park.js'
import {Wall,turn,oval} from './masonry.js'
import {DistrictBatch} from './district-batch.js'
import {canvasTexture} from './mesh.js'

const red=0xc6422b,berry=0xcf2f52,blue=0x346896,navy=0x214a60,yellow=0xf5c244,
  cream=0xf1e3cc,iron=0x525b56,wood=0x855536,dark=0x363330,teal=0x359d9b
const bright=[red,blue,teal,yellow,berry,cream]

function fence(w,x,z,u,d,h=1.1,tint=iron){
  const n=Math.ceil(Math.hypot(u-x,d-z)/2.23)
  for(let i=0;i<=n;i++)w.box(tint,x+(u-x)*i/n,h*.5,z+(d-z)*i/n,.049,h,.052)
  for(const y of [.29,h-.05])w.bar(tint,[x,y,z],[u,y,d],.025,4)
}
function seats(w,x,y,d,color){
  w.box(color,x,y,d,1.951,.164,.673)
  w.box(color,x,y+.256,d-.314,1.947,.58,.128)
  w.box(navy,x,y+.17,d+.32,1.939,.161,.092)
  for(const k of [-1,0,1])w.box(color,x+.917*k,y+.199,d,.086,.416,.649)
}
function train(w,p){
  function loop(a,k){
    return [(p.A-.31+k)*Math.cos(a),.535+.29*Math.sin(a*3+1),(p.B-.32+k)*Math.sin(a)]
  }
  for(let i=0;i<32;i++){
    const a=turn*i/32
    for(const k of [-.241,.241])w.bar(blue,loop(a,k),loop(a+turn/32,k),.054,4)
    if(i%2)continue
    const [x,y,z]=loop(a,0)
    w.cylinder(yellow,x,-.036,z,.082,y+.045,.069,5)
    w.bar(red,loop(a,-.314),loop(a,.314),.056,4)
  }
  for(let j=0;j<4;j++){
    const a=.601+j*.413,[x,y,z]=loop(a,0),[u,,d]=w.point(x,y,z)
    const car=new Wall(w.batch,u,d,w.angle+Math.atan2(p.B*Math.cos(a),-p.A*Math.sin(a)))
    car.box(bright[j],0,y+.254,0,1.287,.42,.865)
    car.box(yellow,-.285,y+.57,0,.137,.517,.827)
    for(const k of [-1,1])car.box(red,0,y+.534,.382*k,1.152,.218,.088)
    if(!j){
      car.cylinder(blue,.359,y+.452,0,.127,.352,.173,6)
      car.cylinder(yellow,.359,y+.792,0,.189,.081,.189,7)
    }
  }
}
function castle(w,p){
  w.box(blue,0,.302,0,p.A*2,.68,p.B*2)
  w.box(yellow,0,.78,0,p.A*2-.121,.286,p.B*2-.161)
  for(const k of [-1,1]){
    w.box(0xe56826,k*(p.A-.311),1.32,0,.615,1.194,p.B*2)
    for(const j of [-1,1]){
      const x=k*(p.A-.795),d=j*(p.B-.792)
      w.cylinder(red,x,.413,d,1.064,3.12,.969,9)
      w.cylinder(cream,x,3.451,d,1.044,.293,.999,9)
      w.cylinder(teal,x,3.741,d,1.131,1.749,.019,9)
      w.cylinder(red,x,5.461,d,.083,.392,.03,6)
      w.ring(0xffcd48,x,2.658,d+j*.988,.391,.215,10)
    }
  }
  for(let i=0;i<6;i++)w.cylinder(bright[i],(i-2.5)*1.12,.847,-p.B+.418,.628,1.287,.574,8)
  for(const k of [-1,1]){
    w.box(red,2.67*k,1.461,p.B-.39,2.85,1.236,.865)
    for(let i=0;i<3;i++)w.box(yellow,2.67*k+i*.82-.82,2.191,p.B-.39,.462,.353,.821)
  }
  w.box(0xe06638,0,.294,p.B+.496,2.103,.544,.959)
}
function ropes(w,p){
  const high=6.136
  for(const x of [-p.A,0,p.A])for(const d of [-p.B,p.B]){
    w.cylinder(wood,x,-.047,d,.213,high,.177,7)
    for(const y of [2.023,4.27]){
      w.box(wood,x,y,d,1.815,.176,1.756)
      w.box(0xb2895a,x,y+.112,d,1.891,.064,1.792)
    }
  }
  for(const side of [-1,1]){
    const d=p.B*side
    for(const a of [-p.A,0]){
      w.bar(iron,[a,5.957,d],[a+p.A,5.957,d],.037,4)
      for(let j=0;j<7;j++){
        const x=a+1.371+j*.776
        const base=(a?side>0:side<0)?2.164:4.381
        const y=base-.292*Math.sin((j+.5)/7*Math.PI)
        w.box(wood,x,y,d,.176,.147,.954)
        for(const k of [-1,1])w.bar(iron,[x,y,d+k*.452],[x,5.914,d+k*.12],.013,3)
      }
    }
  }
  for(const x of [0,p.A]){
    const y=x?2.151:4.407
    for(const side of [-1,1]){
      const u=x+.37*side
      w.bar(iron,[u,y+1.32,-p.B],[u,y+1.32,p.B],.031,4)
      w.bar(iron,[u,y,-p.B],[u,y,p.B],.02,4)
      for(let k=0;k<8;k++){
        const d=(k-3.5)*1.14
        w.bar(iron,[u,y,d],[u,y+1.31,d+(k%2?-.84:.84)],.021,3)
      }
    }
    for(let j=0;j<20;j++)w.box(wood,x,y,(j-9.5)*.527,.988,.104,.25)
  }
  const x=-p.A,d=-p.B+2.736
  w.box(0x625448,x,3.14,d,2.662,6.31,3.489)
  w.box(wood,x,6.289,d,2.84,.186,3.719)
  for(let i=0;i<26;i++){
    const side=i%2?1:-1
    w.box(bright[i%6],x+side*1.382,.397+(i%7)*.886,d+1.238*Math.sin(i*81.6),.161,.148,.176)
  }
}
function chairs(w,p){
  w.cylinder(0x9a8b7b,0,-.061,0,p.A,.147,p.A,22)
  w.cylinder(blue,0,.076,0,1.653,6.496,.887,14)
  for(let j=0;j<8;j++){
    const y=.38+j*.758
    w.cylinder(j%2?red:cream,0,y,0,1.703-j*.082,.514,1.638-j*.082,12)
  }
  w.cylinder(cream,0,6.32,0,1.081,1.107,6.037,23)
  w.cylinder(yellow,0,7.408,0,6.159,.44,6.142,24)
  w.cylinder(red,0,7.829,0,6.138,.623,.19,24)
  w.cylinder(yellow,0,8.269,0,.34,.58,.038,7)
  for(let j=0;j<12;j++){
    const a=j*turn/12,f=new Wall(w.batch,p.x,p.z,a)
    f.box(j%2?teal:red,0,7.642,5.954,1.94,.286,.041)
    for(const k of [-1,1]){
      f.bar(navy,[k*.521,7.216,5.397],[k*.464,.651,5.39],.017,3)
      f.box(bright[j%5],k*.447,.825,5.39,.081,.368,.461)
    }
    f.box(bright[j%5],0,.684,5.39,.927,.092,.441)
    f.box(bright[j%5],0,.913,5.187,.927,.429,.083)
    f.bar(iron,[-.447,.921,5.634],[.447,.921,5.634],.019,4)
  }
}
function glider(w,p){
  w.cylinder(0x8e8477,0,-.04,0,p.A,.168,p.A,24)
  w.cylinder(iron,0,.123,0,1.292,.783,1.259,8)
  w.cylinder(navy,0,.856,0,.571,1.987,.918,7)
  w.cylinder(cream,0,2.674,0,.956,.506,.413,7)
  for(let j=0;j<6;j++){
    const a=j*turn/6,f=new Wall(w.batch,p.x,p.z,a)
    f.bar(iron,[0,1.818,.623],[0,2.981,4.939],.128,5)
    f.bar(navy,[0,2.179,.823],[0,3.136,4.936],.088,4)
    f.box(0x2d594d,0,3.025,4.881,1.219,.465,.731)
    for(const k of [-1,1])f.bar(berry,[k*.429,2.912,4.84],[k*.976,.992,4.823],.055,5)
    seats(f,0,.931,4.866,berry)
    f.box(iron,0,.643,5.092,2.034,.095,.396)
  }
}
function circle(w,p){
  const y=a=>1.066+.615*Math.sin(3*a)
  const r=p.A-.716
  const rad=a=>[r*Math.cos(a),y(a),r*Math.sin(a)]
  for(let j=0;j<36;j++){
    const a=j*turn/36
    w.bar(blue,rad(a),rad(a+turn/36),.084,5)
    if(j%2===0)w.cylinder(blue,r*Math.cos(a),0,r*Math.sin(a),.061,y(a),.047,4)
  }
  w.cylinder(cream,0,-.061,0,1.253,2.664,.897,10)
  w.cylinder(yellow,0,2.458,0,.923,.844,.163,9)
  for(let j=0;j<8;j++){
    const a=j*turn/8,f=new Wall(w.batch,p.x,p.z,a-Math.PI/2)
    f.bar(cream,[0,2.239,.669],[0,y(a)+.21,r],.081,4)
    seats(f,0,y(a)+.256,r,j%2?red:yellow)
  }
}
function arm(w,p){
  w.box(0xcfd4d9,0,.224,0,2*p.A,.473,2*p.B)
  for(const k of [-1,1]){
    const x=3.3*k
    for(const j of [-1,1])w.bar(blue,[x,.456,j*3.679],[x,5.42,0],.321,6)
    w.bar(navy,[x,.551,-3.18],[x,.551,3.18],.131,5)
    fence(w,k*p.A,p.B,k*p.A,-p.B,1.51,navy)
    fence(w,-p.A,k*p.B,p.A,k*p.B,1.48,navy)
    w.bar(teal,[0,5.421,0],[k*3.529,5.421,0],.537,8)
    w.bar(blue,[0,5.431,0],[0,5.423+k*3.387,.273*k],.321,6)
    w.box(red,0,5.423+k*3.312,.35*k,.82,.824,.63)
    for(const j of [-1,1]){
      const y=5.413+k*3.36
      seats(w,1.249*j,y,.27*k,bright[k===j?0:3])
      for(const i of [-1,1])w.box(red,1.249*j+i*.419,y+.798,-.043,.741,.966,.198)
    }
  }
  w.box(blue,-4.43,1.603,5.559,1.779,2.713,2.223)
  w.rect(0x385d67,-4.43,2.128,6.697,1.465,1.106)
}
function booth(w,p){
  w.box(0x3e7359,0,.597,0,p.A*2,1.264,p.B*2)
  w.box(0x6a4835,0,1.528,-p.B+.051,p.A*2,3.063,.124)
  w.box(0x395d49,0,2.774,.011,p.A*2+.519,.291,p.B*2+.516)
  w.box(0xaf8351,0,1.289,p.B-.051,p.A*2+.091,.132,.52)
  for(const side of [-1,1]){
    w.box(wood,side*(p.A-.143),1.844,p.B-.048,.12,1.63,.151)
    w.box(0x9f8460,side*(p.A-.032),1.921,-.427,.118,1.553,1.223)
    w.rect(0xdfd5bd,side*1.024,1.928,p.B-.078,.456,.749)
  }
  w.rect(0x28583c,0,2.803,p.B+.271,2.553,.489)
}
const builds={train,castle,ropes,chairs,booth,glider,circle,arm}
export function fair(b,world){
  for(const p of world.sites.rides)if(p.z< -300)builds[p.key](new Wall(b,p.x,p.z,p.ang),p)
}
export function castleYard(b,world){
  for(const p of world.sites.rides)if(p.z>= -300)builds[p.key](new Wall(b,p.x,p.z,p.ang),p)
}

// The maps are drawn from the actual game paths and footprints. Each marker
// uses the corresponding stand's world coordinates, so it remains correct
// when the viewer walks to another board.
function parkMap(world){
  return canvasTexture(768,1536,(c,width)=>{
    const point=(x,z)=>{
      const u=x-avenue.x,v=z-avenue.z
      return [237+.9*(v*avenue.c-u*avenue.s),405-.9*(u*avenue.c+v*avenue.s)]
    }
    const ink='#fbf1d8',border='#204631'
    const path=(p,fill)=>{
      c.beginPath()
      for(let i=0;i<p.length;i+=2){
        const q=point(p[i],p[i+1])
        if(!i)c.moveTo(...q)
        else c.lineTo(...q)
      }
      if(fill){c.fillStyle=fill;c.fill()}
    }
    const pin=(x,z,number,color)=>{
      c.beginPath()
      c.arc(x,z,9,0,turn)
      c.fillStyle=color;c.fill()
      c.fillStyle=ink;c.textAlign='center'
      c.font='bold 13px sans-serif';c.fillText(number,x,z+4)
    }
    const locations=[
      [27.4,-187.75,'Колесо обозрения'],[69.1,-256,'Древо жизни'],
      [-67.7,-307.2,'Вечный огонь'],[-166.3,-342.8,'Монумент Славы'],
      [21,-428.7,'Верёвочный парк'],[59.5,-397.2,'Карусель'],
      [192.8,-415,'Аттракционы'],[104.8,-410.4,'Касса']
    ]
    const area=world.areas[997]
    const links=world.near(area.x,area.z,368,'segments')
    const blocks=world.near(area.x,area.z,368,'buildings')
    const mapBase=document.createElement('canvas')
    mapBase.width=width;mapBase.height=512
    c.fillStyle=border;c.fillRect(0,0,width,512)
    c.fillStyle=ink;c.font='bold 20px sans-serif'
    c.textAlign='center';c.fillText('ЦЕНТРАЛЬНЫЙ ПАРК КУЛЬТУРЫ И ОТДЫХА',width/2,36)
    c.save()
    c.beginPath();c.rect(23,55,445,390);c.clip()
    c.fillStyle='#efe2b9';c.fillRect(22,54,449,396)
    path(area.p,'#afc774');c.clip()
    c.fillStyle='#7fa460'
    for(let i=0;i<1657;i++){
      const x=245+Math.sin(i*12.44)*(210-i%130),z=244+Math.cos(i*6.92)*177
      c.beginPath();c.arc(x,z,1.3+(i%6)*.53,0,turn);c.fill()
    }
    c.strokeStyle='#ffdfab'
    for(const s of links){
      c.lineWidth=(s.r.drive?5:3)
      path([s.a.x,s.a.z,s.b.x,s.b.z]);c.stroke()
    }
    for(const [x,z,u,v,d] of ridePaths){
      c.lineWidth=Math.max(2,d)
      path([x,z,u,v]);c.stroke()
    }
    c.lineWidth=11
    path([-166.3,-342.8,69.1,-256,157,-226]);c.stroke()
    for(const b of blocks)if(!b.wheel)path(b.p,'#b67349')
    c.restore()
    c.fillStyle='#e7e1b5';c.fillRect(487,55,255,390)
    c.fillStyle=border;c.font='bold 19px sans-serif';c.fillText('КАРТА ПАРКА',613,89)
    locations.forEach(([x,z,name],i)=>{
      const col=i<4?'#ad462f':'#474269'
      pin(...point(x,z),i+1,col)
      pin(510,130+i*32,i+1,col)
      c.fillStyle=border;c.textAlign='left'
      c.font='bold 17px sans-serif';c.fillText(name,529,135+i*32)
    })
    c.fillStyle='#c13420';c.fillText('Вы здесь',529,418)
    c.beginPath();c.arc(510,412,7,0,turn);c.fill()
    c.fillStyle=ink;c.font='bold 16px sans-serif'
    c.fillText('ЙОШКАР-ОЛА   •   УЛ. КОМСОМОЛЬСКАЯ, 124',29,483)
    c.font='13px sans-serif';c.fillText('© OpenStreetMap contributors',508,482)
    mapBase.getContext('2d').drawImage(c.canvas,0,0)
    for(const [i,p] of parkBoards.entries()){
      c.drawImage(mapBase,0,i*512)
      const [x,z]=point(p.x,p.z)
      c.strokeStyle=ink;c.lineWidth=2.9;c.fillStyle='#cd3825'
      c.beginPath();c.arc(x,z+i*512,7.63,0,turn)
      c.fill();c.stroke()
    }
  },false)
}
export function parkStands(b,world,group){
  const faces=new DistrictBatch()
  for(const [i,p] of parkBoards.entries()){
    const w=new Wall(b,p.x,p.z,p.ang),steel=0x433d31
    for(const k of [-1,1]){
      w.cylinder(steel,1.352*k,-.087,0,.074,2.707,.072,8)
      oval(w,0x927241,k*1.352,2.655,0,.117,.123,.117,7)
      w.box(steel,k*1.19,1.403,0,.339,1.188,.073)
      for(let j=0;j<2;j++){
        const x=k*(.74+.23*j)
        w.cylinder(0x245d3e,x,2.26,0,.163,.392+j*.16,.006,6)
      }
    }
    w.box(0x284735,0,1.442,0,2.424,1.674,.089)
    w.box(steel,0,2.286,0,2.466,.078,.099)
    for(let j=0;j<16;j++){
      const a=j*turn/16
      w.bar(yellow,[0,2.681,0],[.407*Math.cos(a),2.681+.407*Math.sin(a),0],.011,3)
      w.rect(yellow,.438*Math.cos(a),2.681+.438*Math.sin(a),0,.072,.076)
    }
    w.ring(yellow,0,2.681,0,.419,.393,20)
    const low=1-(i+1)/3+.001,high=1-i/3-.001
    faces.quad(0xffffff,w.point(-1.183,.651,.056),w.point(1.183,.651,.056),
      w.point(1.183,2.227,.056),w.point(-1.183,2.227,.056),[0,low,1,low,1,high,0,high])
  }
  if(typeof document==='undefined')return
  const mesh=faces.build(new T.MeshLambertMaterial({map:parkMap(world)}),group,false,false)
  mesh.userData.ownMaterial=true
}
