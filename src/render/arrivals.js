import {inn} from './inns.js'
import {tower,oldTerminal} from './forecourt.js'
import {approaches} from '../geo/arrivals.js'
import {venueWall,flank,doors,caption,pavement,steps} from './venue-parts.js'
import {entryFrame,outerWalls,panes,equipment,roller,shopDoor,apron,steel,glass,warm,white} from './arrival-parts.js'

const brick=0xa04732, chestnut=0x804632, red=0xc3352a,redDark=0x96281f,ochre=0xc4a08c

function pyramid(w,x,z,y,width,rise){
  const a=w.point(x,y+rise,z)
  const r=width*.5
  const p=j=>w.point(x+r*(j===0||j===3?-1:1),y,j<2?z-r:z+r)
  for(let i=0;i<4;i++){
    const m=i%2===0
    w.batch.quad(m?red:redDark,p(i),p((i+1)%4),a,a)
  }
  if(!w.detail)return
  for(let j=1;j<14;j++){
    const k=j/14
    w.box(j%2?0xa63727:0xd15235,x,y+k*rise,z,width*(1-k)+.074,.039,width*(1-k)+.074)
  }
}
function depot(g,b,detail){
  const t=approaches.depot,w=venueWall(g,b,detail,t)
  const stucco=0xebd2bb
  // The mapped L shape has a low mansard running along the drive and a
  // much longer two-storey wing behind the corner tower.
  w.batch.horizontal(0x7d6258,b,3.396)
  w.box(stucco,-3.417,3.329,26.079,15.557,6.665,36.093)
  w.box(stucco,-23.248,1.71,4.511,24.313,3.467,8.885)
  w.box(stucco,-32.321,1.709,12.549,6.172,3.483,7.453)
  const towerX=.304,towerD=4.036
  w.box(stucco,towerX,4.013,towerD,8.108,8.051,7.917)
  w.box(chestnut,towerX,8.078,towerD,8.386,.269,8.264)
  w.box(0x8c3928,towerX,8.282,towerD,8.841,.161,8.727)
  pyramid(w,towerX,towerD,8.352,8.907,6.325)
  const front=flank(w,towerX,.07,Math.PI),corner=flank(w,4.367,towerD,-Math.PI*.5)
  for(const a of [front,corner]){
    a.rect(chestnut,0,.373,.032,8.119,.772)
    for(const k of [-1,1])a.rect(chestnut,k*3.746,4.087,.041,.593,7.897)
    if(detail){
      for(let j=1;j<7;j++)a.rect(0xb79c86,0,.507+1.062*j,.056,6.918,.017)
      for(let j=-2;j<3;j++)a.rect(0xa9826c,j*1.443,4.101,.049,.016,7.792)
    }
  }
  corner.rect(chestnut,0,3.972,.061,3.068,6.427)
  for(const y of [1.731,5.344])panes(corner,0,y,.098,2.127,1.773,white,0xc3c8c0,false)
  const hotel=b.doors[0],entry=entryFrame(g,hotel,detail)
  entry.rect(chestnut,0,4.157,.081,4.926,6.84)
  panes(entry,0,5.396,.123,3.914,3.399,0x8b503b,0xb7c2cf,false)
  steps(entry,0,hotel.stairs,true,0xa37968)
  doors(entry,0,.359,.192,2.448,2.739,chestnut,0xafbabd)
  roller(entry,0,3.114,.114,4.11,.593,2.024,red)
  caption(entry,0,3.336,2.188,3.504,.665,'ОТЕЛЬ','#ab2725')
  caption(entry,0,4.332,.235,3.427,.413,'ПЕРВЫЙ ПОЕЗД','#6c4637','#ffebb9')
  for(const k of [-1,1])entry.cylinder(chestnut,k*1.743,.317,1.061,.058,2.895,.049,5)
  const outer=flank(w,4.383,44.139,-Math.PI*.5)
  outer.rect(chestnut,18.022,.359,.011,36.071,.743)
  outer.box(chestnut,18.031,6.673,.044,36.081,.271,.502)
  for(let j=0;j<13;j++){
    const u=34.78-j*2.761
    if(j===0){
      doors(outer,u,0,.052,1.642,2.368,chestnut,0xb3adb5)
      roller(outer,u,2.54,.06,2.45,.339,1.283,steel)
    }else panes(outer,u,1.943,.076,1.61,1.751)
    panes(outer,u,5.029,.073,1.596,1.81)
    if(detail&&j<12)outer.rect(ochre,u-1.371,3.624,.058,.176,5.881)
  }
  caption(outer,18.027,3.348,.149,5.556,.877,'ПЕРВЫЙ ПОЕЗД','#972328')
  for(const x of [6.127,17.386,29.064]){
    const a=outer.point(x-2.266,6.711,.163),c=outer.point(x+2.269,6.711,.163)
    const p=outer.point(x,8.046,-1.033)
    w.batch.quad(chestnut,a,c,p,p)
    w.batch.quad(0x75463b,a,p,outer.point(x,8.046,-4.285),outer.point(x-2.266,6.711,-3.046))
    w.batch.quad(0x875645,c,p,outer.point(x,8.046,-4.285),outer.point(x+2.269,6.711,-3.046))
  }
  w.box(0x67554f,-3.398,6.729,26.242,16.142,.232,36.638)
  const back=flank(w,-3.406,44.139,0)
  for(let i=-2;i<=2;i++)for(const y of [1.891,4.988])panes(back,i*2.68,y,.051,1.681,1.651)
  const yard=flank(w,-11.241,26.333,Math.PI*.5)
  for(let j=-5;j<=5;j++)for(const y of [1.925,5.011])panes(yard,j*3.051,y,.062,1.544,1.749)
  const low=flank(w,-19.549,.042,Math.PI)
  low.rect(chestnut,0,.326,.047,31.76,.696)
  low.box(redDark,0,3.343,.157,32.218,.142,.541)
  const d=entryFrame(g,b.doors[1],detail)
  shopDoor(d,b.doors[1],1.921,2.336,'СТАРОЕ ДЕПО','#674a33')
  for(let j=0;j<10;j++){
    const u=-14.24+3.156*j
    if(Math.abs(u-2.584)>2.241)panes(low,u,1.863,.066,1.672,1.742)
  }
  for(const k of [-1,1]){
    const r=k<0?-8.869:.319
    w.batch.quad(k<0?redDark:red,low.point(-16.169,3.413,r),low.point(16.171,3.413,r),
      low.point(16.171,6.453,r-k*1.187),low.point(-16.169,6.453,r-k*1.187))
  }
  low.box(redDark,0,6.473,-4.281,32.293,.116,6.926)
  low.box(0xc5412c,0,6.113,-4.176,32.008,.363,7.253)
  for(const u of [-12.576,-9.723,-7.051,-1.526,1.177,8.543,11.346]){
    low.box(redDark,u,4.436,-.275,1.168,1.826,1.036)
    panes(low,u,4.489,.278,.998,1.623,white,0xadb8ba,false)
  }
  if(detail)for(let i=0;i<51;i++){
    const u=-15.966+.634*i
    low.bar(0xdc4d38,[u,3.432,.338],[u,6.432,-.828],.025,4)
  }
  pavement(w,-35.439,-2.059,5.157,-2.059,4.405,0xd3c5b7)
  pavement(w,6.477,.051,6.477,12.553,4.497,0xcebbad)
  apron(w,-31.162,10.447,-15.417,-4.116)
}

function hotelWing(w,p,h){
  outerWalls(w,p,h,white,(a,e)=>{
    const l=e.length
    a.box(0x5b6164,l*.5,h-.125,.078,l,.211,.284)
    const isStreet=Math.cos(a.angle-approaches.amaks.angle)<-.957
    if(l<3.19)return
    if(isStreet&&h>20){
      // Alternating stairwell lights in the narrow end wall.
      for(let i=0;i<6;i++)for(let j=0;j<4;j++){
        panes(a,l*.5+(j-1.5)*2.384,5.706+i*2.557+((j+i)%2)*.972,.045,.941,1.469,0x8b8581,0xa4a4b9,false)
      }
    }else{
      const n=Math.max(1,Math.floor(l/3.092))
      for(let i=0;i<n;i++)for(let y=2.256;y<h-1.481;y+=3.059)
        panes(a,l*(i+.5)/n,y,.032,1.786,1.751,white,0xb7c0c5,false)
    }
  })
}
function amaks(g,b,detail){
  const w=venueWall(g,b,detail,approaches.amaks),blue=0x154181
  const [main,club]=b.doors
  for(let j=1;j<b.parts.length;j++)hotelWing(w,b.parts[j],b.parts[j].h)
  outerWalls(w,b.parts[0],6.823,white,(a,e)=>{
    const l=e.length
    a.rect(blue,l*.5,1.693,.016,l,3.437)
    a.box(0xdcd9d6,l*.5,3.421,.061,l,.172,.291)
    a.box(0xe6e3d8,l*.5,6.776,.044,l,.162,.209)
    if(l<2.433)return
    const n=Math.max(1,Math.round(l/3.612))
    for(let i=0;i<n;i++){
      const x=l*(i+.5)/n,p=e.point(x)
      const isEntry=b.doors.some(v=>Math.hypot(p.x-v.x,p.z-v.z)<3.313)
      if(!isEntry)panes(a,x,1.842,.046,1.883,1.587)
      panes(a,x,5.081,.042,1.764,1.567,white,0xb6c6d1,false)
      if(detail&&l>13&&i%3===2)equipment(a,x-1.487,4.466,.092)
    }
  },0x63696d)
  const v=entryFrame(g,main,detail)
  const s=main.stairs
  steps(v,0,s)
  doors(v,0,s.height,.086,3.357,2.543,white,0xb1c3c4,4)
  v.box(0x78838b,0,3.538,1.592,7.288,.199,3.387)
  v.box(warm,0,3.682,1.648,7.439,.236,3.465)
  for(const k of [-1,1]){
    v.cylinder(steel,2.941*k,0,2.794,.073,3.653,.061,7)
    v.cylinder(0x657173,2.941*k,.019,2.794,.121,.208,.113,7)
    v.box(0xb49459,k*2.287,2.122,.179,.641,.914,.125)
  }
  for(let j=0;j<7;j++)v.box(0x6b6660,-5.079+j*3.217,7.466,.093,.069,1.558,.077)
  const sign=0x8c322c
  v.ring(sign,-4.473,7.872,.151,1.029,.861,21)
  v.ring(sign,-4.474,7.873,.164,.644,.519,18,.2,5.914)
  caption(v,.61,7.833,.166,7.43,1.937,'AMAKS','#eeeae4','#943a31')
  caption(v,9.916,7.689,.16,10.727,1.511,'Сити Отель','#eeeae4','#993831')
  const side=entryFrame(g,club,detail)
  shopDoor(side,club,2.311,2.472,'HOLMES','#252d31','#e4c49a')
  pavement(side,0,0,0,8.35,5.117)
  pavement(w,-26.383,-2.627,10.441,-2.627,5.437,0xcfc4b7)
  apron(w,-7.425,10.149,-27.866,-5.271)
  for(let i=0;i<5;i++){
    const x=-6.842+i*2.723
    pavement(w,x,-5.16,x,-10.178,.091,0xf5f3cd,-.011)
  }
}

export function approachBuilding(g,b,detail){
  if(b.arrival==='tower')return tower(g,b,detail)
  if(b.arrival==='old')return oldTerminal(g,b,detail)
  if(b.arrival==='depot')return depot(g,b,detail)
  if(b.arrival==='amaks')return amaks(g,b,detail)
  return inn(g,b,detail)
}
