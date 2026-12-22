import {label,plane,panel} from './retail-base.js'
import {white,coal,iron,faced,cladding,transom,header,lobby} from './shop-signs.js'

const red=0x9e5437,back=0x75674f,ivory=0xdad7ca,steel=0x9b9d9a
const green=0x167b4f,teal=0x3da79e

function lattice(f,x,y,width,h){
  const base=y-h*.5
  transom(f,x,.183,width,base,y+h*.5,2,ivory)
  if(!f.detail)return
  const n=6,pitch=width/n
  // Fine white hexagonal grilles set into pale silicate brick.
  for(let k=0;k<n;k++){
    const u=x-width*.5+pitch*(k+.5)
    let p=f.point(u,base,.29)
    for(let i=1;i<=16;i++){
      const v=base+i*h/16,dx=pitch*[0,.221,.221,0,-.221,-.221][i%6]
      const a=f.point(u+dx-.008,v,.29),b=f.point(u+dx+.008,v,.29)
      const c=[p[0]+f.cos*.016,p[1],p[2]+f.sin*.016]
      f.batch.quad(ivory,p,c,b,a)
      p=a
    }
  }
}
function lowerDoor(f,u,color,high=.337){
  f.rect(0x352e2b,u,1.405,.196,1.383,2.214)
  f.rect(color,u,high+1.013,.216,1.211,2.057)
  f.box(steel,u+.438,1.336,.259,.042,.308,.089)
  for(let j=0;j<3;j++){
    const h=high*(1-j/3)
    f.box(0x9f9583,u,.5*h,.503+j*.265,1.699,h,j?.272:.848)
    f.box(0xbcb09a,u,h,.887+j*.265,1.694,.043,.151)
  }
  f.box(0xb6aea7,u,2.677,.734,2.234,.184,1.498)
  if(f.detail){
    f.rect(0x393434,u+.097,1.591,.224,.566,.301)
    f.rect(0xc0ad99,u+.091,1.591,.232,.502,.257)
    for(let i=0;i<5;i++)f.rect(iron,u+.031,1.683-i*.045,.241,.287,.014)
  }
}

function crossing(w){
  const {g,b,detail}=w
  const corner=plane(g,b,1,detail),cap=plane(g,b,2,detail)
  for(const f of [corner,cap]){
    faced(f,ivory,1,0,1.536,.142,f.width+.034,2.156)
  }
  const short=plane(g,b,3,detail),far=plane(g,b,4,detail)
  lowerDoor(short,2.38-short.width/2,0xa39e92)
  if(!b.remzavod65)lowerDoor(far,12.58-far.width/2,0x563e3b)
  for(const u of [1.052,3.151,5.25,7.349,9.448]){
    const x=u-far.width/2
    transom(far,x,.179,1.504,1.24,2.62,1,ivory)
    for(const k of [-1,1])faced(far,ivory,1,x+k*.942,1.88,.199,.336,1.608)
    if(u<2||u>7||!detail)continue
    far.box(steel,x,.821,.287,.943,.686,.527)
    far.ring(0x6a6d6c,x-.179,.828,.553,.261,.142,8)
    far.rect(0x9c9b97,x+.228,.839,.559,.273,.427)
    for(let j=0;j<9;j++)far.rect(iron,x+.221,.973-.034*j,.569,.204,.014)
  }
  const x=-far.width*.5
  header(far,x+2.606,3.061,.255,4.417,.579,'Красное&Белое','#92302d',red)
  label(far,x+1.636,2.679,.262,1.972,.197,'Добролюбова, 83','#1b477f')
  header(far,x+10.2,3.032,.276,3.167,.518,b.remzavod65?'Лидер':'Парикмахерская','#383137',coal)
  if(detail){
    far.ring(0xdbdad1,x+8.412,3.059,.236,.123,.079,10)
    far.ring(0xdbdad1,x+8.23,3.059,.236,.123,.079,10)
    for(const k of [-1,1])far.bar(white,[x+8.32+k*.1,3.122,.236],[x+8.32-k*.186,3.405,.236],.016,4)
  }
}

export function pharmacy(w,s){
  const {g,b,detail}=w
  const h=b.h
  // Bent retail wing under the existing apartment slab. The red corner
  // wraps around onto the second frontage, independently of the tower.
  for(let i=0;i<b.p.length/2;i++){
    const f=plane(g,b,i,detail),half=f.width*.5
    cladding(f,-half,half,0,h,red,0,.028)
    f.box(back,0,.172,.028,f.width+.036,.347,.082)
    f.box(0x5c554e,0,h+.033,.031,f.width+.073,.112,.166)
  }
  w.batch.horizontal(0x716966,b,h+.014)
  crossing(w)
  // Dobrolyubova 83, pharmacy side.
  for(const x of [-10.816,-8.956,-7.096,-1.982,1.689,3.409,5.122]){
    if(x< -4)transom(w,x,.171,1.475,.826,2.462,3,ivory)
    else lattice(w,x,1.667,1.396,1.659)
    for(const k of [-1,1])faced(w,ivory,1,x+k*.821,1.689,.236,.233,1.961)
  }
  if(!b.remzavod65)lowerDoor(w,3.126-s.u,0x5a4b39)
  header(w,-9.084,2.927,.287,5.406,.46,'Экспресс Ломбард','#906428',0xcf9322)
  if(!b.remzavod65){
    const left=3.126-s.u
    w.box(0xc89329,left,2.753,.794,2.145,.284,1.447)
    label(w,left,2.736,1.53,1.554,.258,'ЛОМБАРД','#996b2e')
  }
  for(const x of [-5.536,-4.513])if(detail){
    w.box(0xaeaaa1,x,2.49,.332,.861,.539,.529)
    w.ring(0x777d7c,x-.114,2.485,.607,.198,.102,9)
  }
  w.rect(iron,0,1.48,.104,1.543,2.239)
  w.rect(0x302b2c,0,1.487,.133,1.39,2.084)
  w.box(steel,.359,1.37,.236,.065,.37,.113)
  w.rect(0xdac048,-.919,1.613,.182,.284,.322)
  w.rect(teal,-.919,1.977,.181,.289,.338)
  for(let i=0;i<4;i++){
    const a=1-i*.25,z=.396+i*.268
    w.box(0x99978c,0,.197*a,z,1.832,.394*a,i?.281:.82)
    w.box(0xb5b0a1,0,.394*a,z+.124,1.849,.056,.092)
  }
  const edge=[[-.882,.488,.69],[-.882,1.132,.16],[-.882,1.303,1.007],[-.882,1.09,1.397]]
  for(let j=1;j<edge.length;j++)w.bar(iron,edge[j-1],edge[j],.033,4)
  w.bar(iron,edge.at(-1),[-.882,.128,1.397],.031,4)
  w.box(green,-.93,.246,.558,.211,.537,.969)
  const p=w.point(-.929,.523,.92),q=w.point(-.929,.09,1.661)
  w.batch.quad(green,p,q,w.point(-.929,.025,1.661),w.point(-.929,.02,.92))
  w.box(teal,0,2.733,.889,2.086,.461,1.636)
  w.box(white,0,2.969,.871,2.189,.079,1.711)
  w.rect(white,0,2.526,1.73,2.082,.054)
  label(w,-.177,2.744,1.72,1.328,.295,'АПТЕКА','#32847a',true)
  label(w,0,2.294,.169,.829,.164,'Марифарм','#376d65')
  w.rect(0xe1eccc,.741,2.74,1.721,.266,.09)
  w.rect(0xe1eccc,.741,2.74,1.721,.093,.259)
  const u=s.lo+.482
  w.box(coal,u,2.707,.509,.073,.156,.921)
  w.box(0x289460,u,2.929,.892,.144,.802,.276)
  w.box(0x289460,u,2.929,.892,.144,.279,.805)
}

// A compact bakery shares a doorway with a household-goods shop. Only
// display windows occupy the other end. The side pharmacy keeps its door.
export function bakery(w,s){
  const brown=0x653c2d,lo=s.lo+.052,hi=s.hi-.051
  cladding(w,lo,hi,0,3.295,0xe7d0ac,1)
  w.box(0x816249,(lo+hi)/2,.217,.132,hi-lo,.418,.098)
  const z=.287
  for(const u of [-3.416,2.508,5.122,8.243,11.115]){
    const grocery=u<7
    const width=u<0?3.117:grocery?2.287:2.556
    transom(w,u,.186,width,.563,2.615,grocery?0:1,grocery?brown:white)
    if(grocery){
      w.box(0xd0a76e,u,.931,z,width-.039,.221,.083)
      w.box(brown,u,.743,z,width-.078,.064,.091)
      if(w.detail){
        const n=Math.floor(width/.26)
        for(let i=0;i<n;i++){
          const x=u+(i-(n-1)*.5)*.251
          w.ring(i%3?0xc48340:0xe5a34d,x,1.084,z,.119,0,8,0,Math.PI*2,.711)
          w.rect(0xf4c885,x+.026,1.12,z+.018,.065,.018)
        }
      }
    }
  }
  w.box(brown,.781,2.875,.187,11.901,.772,.255)
  header(w,.461,2.947,.354,5.713,.508,'ХЛЕБНИЦА','#763826',brown)
  label(w,-3.33,2.918,.357,2.818,.34,'Пекарня','#7f4834',true)
  label(w,4.933,2.927,.371,2.386,.306,'Горячий хлеб','#774431')
  header(w,9.852,2.926,.277,5.929,.657,'ПЛЁС','#225993')
  lobby(w,0,1.935,2.437,0xb7a58f)
  w.box(brown,0,2.529,.846,2.945,.135,1.694)
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.291,c=i%2?0xa64a35:0xf2ddac
    w.box(c,x,2.604,.848,.29,.035,1.728)
    w.rect(c,x,2.489,1.722,.29,.239)
    if(w.detail)w.ring(c,x,2.37,1.723,.143,0,5,Math.PI,2*Math.PI,.61)
  }
  for(const u of [-5.148,-1.475,1.459,6.854,12.738]){
    w.box(0x806454,u,1.482,.245,.113,2.904,.166)
    if(w.detail)w.box(0x46413a,u,2.193,.424,.183,.327,.218)
  }
}
