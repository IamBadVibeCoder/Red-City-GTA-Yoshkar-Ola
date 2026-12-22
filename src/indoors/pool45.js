import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {blue,chrome,pi,segment,sides,white} from './sport-floor.js'

function wall(r,x,z,angle,length,sea,portholes=0){
  const f=display(r,x,z,angle)
  f.box(0xdcd9c8,0,1.941,0,length,3.892,.14)
  f.block(0,0,length,.166)
  // Two tile patterns drawn for the game. The second palace really does
  // have round windows and a band of yellow, green and blue waves.
  f.label(sea?'small-waves':'small-tiles',416,184,(g,W,H)=>{
    g.fillStyle=sea?'#fbf1d2':'#eeeee8';g.fillRect(0,0,W,H)
    for(let i=0;i<52;i++)for(let j=0;j<23;j++){
      const n=(i*17+j*139)%29
      if(sea){
        const edge=j+2.7*Math.sin(i*pi/26)
        g.fillStyle=edge>16?'#2271a8':edge>12?'#68bbce':edge>7?'#efa838':'#f3e7d6'
      }else{
        const t=j+Math.floor(n/5)
        g.fillStyle=t>23?'#2a9fa9':t>21?'#fae050':t>19?'#68bccc':'#e7e9e9'
      }
      g.fillRect(i*8,j*8,7.77,7.79)
    }
  },0,1.93,.074,length,3.86,false)
  for(let i=0;i<portholes;i++){
    const u=(i+.5-portholes/2)*length/portholes
    f.rod(white,u,2.24,.148,2.092,.131,2.092,0,0,pi/2)
    f.rod(0x84bfd3,u,2.24,.216,1.934,.041,1.934,0,0,pi/2)
    for(let j=0;j<2;j++)f.box(white,u,2.24,.243,.059,1.94,.04,0,j*pi/2)
  }
  return f
}

function lockerBay(r,sea){
  const f=display(r,-18.95,-18.74)
  f.box(white,0,3.15,-.63,13.2,.09,15.78)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)f.lamp(0xfffcf4,i*4,3.084,-.6+j*4.4,1.34,.04,.35)
  for(const s of sides){
    const row=display(r,-18.95+s*6.43,-19.94,-s*pi/2)
    row.box(sea?0x9ca8b8:0xeada9f,0,1.542,0,14.7,3.126,.15)
    row.block(0,.35,14.82,.821)
    for(let i=0;i<18;i++){
      const x=(i-8.5)*.732
      row.box(i%4?0x34659a:sea?0x97b1cb:0xeac341,x,1.04,.384,.719,2.025,.623)
      row.box(white,x,1.782,.698,.182,.073,.022)
      row.box(chrome,x+.22,1.03,.718,.049,.156,.036)
      row.box(0x233145,x,.216,.701,.323,.039,.024)
    }
    const a=3.92*s
    for(const z of [-3.524,2.248]){
      for(let j=-1;j<=1;j++){
        f.box(0xc39664,a+.214*j,.446,z,.207,.066,4.523)
        f.box(chrome,a,.22,z+2*j,.519,.442,.07)
      }
      f.block(a,z,.66,4.544)
    }
    f.box(sea?0xb5c4d2:0xe3d39c,s*4.166,1.57,7.819,4.79,3.133,.139)
    f.block(s*4.166,7.819,4.793,.164)
  }
  f.box(white,0,2.847,7.819,3.61,.632,.151)
  plaque(f,0,2.823,7.908,2.42,.357,'РАЗДЕВАЛКА',blue)
}

// The two shallow teaching pools are independent sheets of water. Do not
// copy the three racers and their wakes from the 50 m pool into this wing.
export function teachingPool(r,water){
  const sea=r.profile.code==='aqua',width=sea?6:7,length=sea?12.5:12
  const x=-19,side=width/2
  const f=display(r,x,0)
  const sheet=water(r,x-side,width,length,sea?1:2,false,'Малая чаша')
  const z=length/2
  f.block(0,0,width+.379,length+.39)
  for(const s of sides){
    f.box(white,s*(side+.112),.066,0,.224,.12,length+.349)
    f.box(white,0,.066,s*(z+.111),width,.12,.227)
    f.box(blue,s*(side+.024),.126,0,.051,.011,length+.069)
    f.box(blue,0,.126,s*(z+.028),width,.011,.054)
  }
  wall(r,x,-9,0,13,sea,sea?1:0)
  wall(r,x,9,pi,13,sea)
  wall(r,x-6.5,0,pi/2,18,sea,sea?3:0)
  for(const s of sides){
    const a=wall(r,x+6.5,5.25*s,-pi/2,7.5,sea)
    a.box(sea?0x226996:blue,0,.44,.329,5.33,.092,.427)
    a.box(sea?0x226996:blue,0,.72,.166,5.33,.524,.071)
    for(let i=-2;i<=2;i++)a.box(chrome,i*1.217,.228,.33,.111,.466,.319)
    a.block(0,.326,5.4,.51)
  }
  const front=display(r,x+6.5,0,pi/2)
  front.box(white,0,3.142,0,3.08,1.48,.139)
  plaque(front,0,2.853,.098,2.411,.389,'МАЛАЯ ЧАША',blue)
  for(const i of [-1,0,1]){
    if(i===0)continue
    for(const s of sides){
      const u=(side+.56)*s
      f.box(white,u,1.938,i*6.97,.434,3.887,.446)
      f.block(u,i*6.97,.455,.456)
      for(const j of [0,1])f.box(sea?0x1d7bb8:j?0xeed03d:0x42aeb3,u,.219+j*.265,i*6.97,.452,.253,.46)
    }
  }
  const roof=sea?0x74a7b3:0xa4a7aa
  f.box(roof,0,3.92,0,13.146,.092,18.19)
  for(let i=-9;i<=9;i++)f.box(chrome,i*.66,3.864,0,.029,.016,18.03)
  for(let i=-13;i<=13;i++)f.box(chrome,0,3.863,i*.657,13,.015,.022)
  for(const s of sides)for(let i=-3;i<=3;i++){
    f.lamp(0xfffce3,s*3.642,3.828,i*2.444,sea?.58:.311,.044,sea?.58:1.946)
  }
  for(const a of sides){
    const end=display(r,x,a*9,a===1?0:pi)
    end.box(blue,0,.331,.093,13,.547,.067)
    end.box(sea?0xe8a739:0x42978e,0,3.737,.094,13,.153,.064)
    for(const j of [-3,-2,-1,1,2,3]){
      end.box(0x235585,j*1.731,2.246,.087,1.638,1.822,.042)
      end.box(0x8eafb7,j*1.731,2.246,.115,1.561,1.726,.049)
      end.box(chrome,j*1.731,2.53,.145,1.591,.04,.027)
    }
    const wing=display(r,x+6.5,a*5.268,pi/2)
    wing.box(blue,0,.331,.09,7.383,.555,.057)
    wing.box(sea?0xe8a739:0x42978e,0,3.736,.094,7.381,.153,.064)
    for(let i=-1;i<=1;i++){
      wing.box(white,i*2.176,2.36,.097,2.153,1.665,.059)
      wing.box(0x7d9ca5,i*2.176,2.36,.138,2.044,1.572,.052)
    }
  }
  lockerBay(r,sea)
  return sheet
}

export function divingPlatform(r,wall,x){
  wall.label('dolphins-59',452,264,(g,w,h)=>{
    g.fillStyle='#103452';g.fillRect(0,0,w,h)
    for(let i=0;i<w;i+=13)for(let j=0;j<h;j+=13){
      g.fillStyle=((i+7*j)%6)?'#1b435a':'#164563';g.fillRect(i,j,12.37,12.41)
    }
    for(const [u,v,a] of [[292,93,1],[373,115,.77],[122,145,.83],[209,188,.64]]){
      g.save();g.translate(u,v);g.scale(a,a)
      g.beginPath();g.moveTo(-54,28);g.bezierCurveTo(-40,-20,-22,-22,-28,-39)
      g.lineTo(-7,-27);g.bezierCurveTo(13,-34,29,-26,45,-11)
      g.lineTo(59,-10);g.quadraticCurveTo(61,-6,37,-4)
      g.lineTo(13,-2);g.lineTo(3,10);g.lineTo(1,-2);g.quadraticCurveTo(-28,-1,-50,28)
      g.lineTo(-46,46);g.lineTo(-55,37);g.lineTo(-69,38)
      g.fillStyle='#dfeced';g.fill();g.restore()
    }
  },x,2.437,.211,7.689,4.486,false)
  const f=display(r,x+1,-14.327)
  f.box(0x7bc2d6,0,1.478,.137,.596,2.918,.539)
  f.box(0x397db9,0,2.923,1.881,1.842,.158,4.594)
  f.box(0x5ba1c1,0,2.812,.667,.731,.187,1.699)
  for(const s of sides){
    for(let i=0;i<3;i++)f.box(chrome,s*.871,3.516,-.351+i*.978,.047,1.044,.047)
    f.box(chrome,s*.871,4.021,.605,.057,.058,2.072)
    segment(f,chrome,-3.645,.03,.591*s,-.94,3.093,.591*s,.123)
    segment(f,chrome,-3.645,.988,.591*s,-.94,4.021,.591*s,.054)
    for(let j=0;j<4;j++)f.box(chrome,-3.645+j*.91,.517+j*1.018,.591*s,.04,1.013,.044)
  }
  for(let j=0;j<12;j++)f.box(0x5a9fc3,-3.542+.228*j,.214+.25*j,0,.28,.083,1.207)
  f.block(-1.424,.115,4.63,1.354)
  f.block(0,1.453,.634,1.562)
}
