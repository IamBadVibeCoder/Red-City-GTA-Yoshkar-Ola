import {edge} from '../geo/blocks.js'
import {druzhbaArch,gateAxis,gateDepth,gateSill,galleries} from '../geo/druzhba-gate44.js'
import {venueWall,flank,glint,caption} from './venue-parts.js'
import {oval} from './masonry.js'
import {capitals} from './palaces.js'

const ivory=0xece9df,blue=0x205d9e,ice=0x668ebd,cream=0xe6ca8e,slab=0xb3a38b,
  metal=0x464a49,iron=0x212933,glass=0x52788d,trim=0x716651,red=0xb72d36
const letters={
  ...capitals,
  Д:[[.17,.064,.712,1.047,1.107,6,3.696,6,3.696,.064],[-.091,-.701,-.091,.02,4.134,.02,4.134,-.701]],
  Л:[[0,.012,.692,.785,1.173,6,3.925,6,3.925,.013]],
  Г:[[0,0,0,6,4,6]],
  К:[[0,6,0,0],[4,6,.391,2.987,4,0]],
  М:[[0,0,0,6,2,2.773,4,6,4,0]],
  У:[[0,6,2.18,2.19],[4,6,1.31,.73,.77,.1,0,0]],
  Ж:[[0,6,1.69,3.18,0,0],[4,6,2.31,3.18,4,0],[2,6,2,0],[1.56,3.18,2.44,3.18]],
  Б:[[3.783,6,0,6,0,0,2.79,0,3.72,.47,4,1.629,3.55,2.69,2.783,3.291,0,3.291]]
}

// Thin freestanding letters throw individual shadows and preserve the sky
// between strokes. Use the same alphabet as the water palace where possible.
function stroke(w,color,d,x,y,u,v,r){
  const k=r/Math.hypot(u-x,v-y),a=(u-x)*k,b=(v-y)*k
  const p=(U,V,s,t)=>w.point(U+.622*s*a-t*b,V+.622*s*b+t*a,d)
  const A=p(x,y,-1,-1),B=p(u,v,1,-1),C=p(u,v,1,1),D=p(x,y,-1,1)
  w.batch.quad(color,A,B,C,D)
  if(w.detail)w.batch.quad(color,A,D,C,B)
}
function word(w,text,y,d,width,h,paint,depth=.061){
  const q=width/text.length
  for(let i=0;i<text.length;i++){
    const u=q*(.173+i-text.length/2)
    if(text[i]===' ')continue
    if(w.detail)w.rect(metal,u+q*.306,y-.064,d-.124,.054,.38)
    for(const parts of letters[text[i]]){
      for(let j=2;j<parts.length;j+=2){
        const x=u+parts[j-2]*q*.1635,Y=y+parts[j-1]*h/6
        const U=u+parts[j]*q*.1635,V=y+parts[j+1]*h/6
        if(w.detail)stroke(w,0x444846,d-depth,x,Y,U,V,.111*h)
        stroke(w,paint,d,x,Y,U,V,.093*h)
      }
    }
  }
}
export function hallTitle(w,gym){
  const words=gym?'ЦЕНТР ГИМНАСТИКИ':'ЛЕДОВЫЙ ДВОРЕЦ'
  for(const k of [-1,1]){
    w.rect(metal,k*9.711,10.683,-.712,.063,1.43)
    w.rect(metal,k*8.371,10.431,-.712,.038,.945)
    if(gym){
      const x=k*9.043
      w.ring(red,x,10.957,.39,.11,0,7)
      for(const [x1,y1,x2,y2] of [[0,0,.386,.216],[0,0,-.353,.242],[0,0,0,-.284],[0,-.284,.116,-.739],[0,-.284,-.357,-.692]]){
        stroke(w,red,.39,x+x1,10.752+y1,x+x2,10.752+y2,.057)
      }
    }else{
      const px=i=>w.point(k*8.981+.517*Math.cos(Math.PI*.4*i+.318),10.687+.517*Math.sin(Math.PI*.4*i+.318),.42)
      for(let i=0;i<5;i++){
        const c=w.point(k*8.981+.217*Math.cos(Math.PI*.4*i+.946),10.687+.217*Math.sin(Math.PI*.4*i+.946),.42)
        w.batch.quad(0x244c76,px(i),c,px(i+1),w.point(k*8.981,10.687,.42))
      }
    }
  }
  for(const y of [10.247,10.71,11.244])w.rect(0x818b93,0,y,.131,19.756,.038)
  word(w,words,10.341,.494,16.911,.927,0x174d83)
}
function athlete(w,k){
  const x=k*4.283,y=6.669,d=.677
  for(const a of [-1,1]){
    w.rect(metal,x+a*.901,y,d-.112,.049,1.862)
    w.rect(metal,x,y+a*.886,d-.113,1.822,.054)
  }
  if(!w.detail)return
  for(let i=-4;i<=4;i++)w.rect(0x697077,x+i*.181,y,d-.135,.017,1.783)
  const strip=(a,b,c,e,r)=>stroke(w,0xac3443,d,x-k*a,y+b,x-k*c,y+e,r)
  w.ring(0xab3038,x-k*.171,y+.569,d,.152,0,8)
  strip(.164,.34,-.062,-.031,.176)
  strip(-.11,.18,-.341,.143,.062)
  strip(-.34,.14,-.502,.373,.052)
  strip(.166,.24,.373,.066,.081)
  strip(.383,.064,.589,.27,.055)
  strip(0,-.076,.224,-.353,.117)
  strip(.224,-.355,.105,-.682,.074)
  strip(.104,-.69,.351,-.737,.059)
  strip(-.058,-.017,-.425,-.257,.101)
  strip(-.413,-.247,-.692,k>0?-.11:-.601,.081)
  if(k<0){
    strip(.313,.553,.633,-.613,.022)
    strip(.633,-.66,.794,-.667,.043)
  }
}
function segment(g,b,s,detail,reverse=false){
  return venueWall(g,b,detail,{...(reverse?s.b:s.a),angle:Math.atan2(s.dz,s.dx)+(reverse?Math.PI:0)})
}
// Recessed brick piers, narrow alternating diagonal bands and a stone
// stringcourse. Limit the fine ironwork to the detailed streaming tier.
function rail(w,x,len,low,top){
  const n=Math.max(2,Math.round(len/(w.detail?.288:.584)))
  for(const y of [low+.089,top-.199])w.rect(iron,x,y,0,len,.059)
  for(let i=0;i<n;i++){
    const a=x-len/2+len*(i+.5)/n
    w.rect(iron,a,(low+top)*.5,.004,w.detail?.042:.064,top-low)
    if(w.detail&&i%2===0&&i+1<n){
      stroke(w,iron,.012,a,low+.1,a+len/n,top-.223,.016)
    }
  }
}
function enclosure(g,b,detail,s){
  const w=segment(g,b,s,detail)
  w.box(0x9c5844,s.len*.5,.166,0,s.len,.378,.283)
  w.box(slab,s.len*.5,.372,0,s.len,.095,.339)
  for(let i=0;i<=s.n;i++){
    const u=s.len*i/s.n
    w.box(cream,u,1.314,0,.49,1.944,.519)
    w.box(slab,u,2.259,0,.552,.093,.554)
    if(!detail)continue
    for(const k of [-1,1])w.rect(0x9c8864,u,1.342,k*.267,.303,1.316)
    w.box(0x777878,u,2.312,0,.599,.061,.581)
  }
  for(const k of [-1,1]){
    const f=k>0?w:segment(g,b,s,detail,true)
    rail(f,s.len*.5,s.len,.399,2.047)
  }
}
// Printed pennants hang from the grilles, independent of the iron bars.
// Use original silhouettes, without copying sponsors or poster artwork.
function pennant(w,L){
  const u=L*.5,width=Math.min(1.43,L-.993)
  w.rect(0x243b62,u,1.355,.068,width,1.716)
  if(!w.detail)return
  for(const y of [.558,2.139])w.rect(0xb99c76,u,y,.081,width-.08,.043)
  w.ring(0xe4ddca,u,1.385,.09,.392,.359,12)
  w.ring(0xb6c1ca,u,1.385,.094,.341,0,12)
  w.ring(0x47536f,u+.071,1.562,.107,.068,0,7)
  const ink=0x5a4961
  stroke(w,ink,.114,u+.045,1.451,u-.093,1.325,.061)
  stroke(w,ink,.114,u-.243,1.432,u+.256,1.355,.031)
  stroke(w,ink,.114,u-.201,1.174,u-.089,1.3,.039)
  stroke(w,ink,.114,u-.089,1.3,u+.123,1.146,.035)
  for(const y of [.704,.809])w.rect(0x99a6ba,u,y,.088,width*.631,.031)
}
function colonnade(g,b,detail,gate){
  for(const [i,s] of gate.grilles.entries()){
    const w=segment(g,b,s,detail)
    const M=s.len*.5
    w.box(slab,M,.101,0,s.len+.035,.24,.605)
    w.box(cream,M,4.267,0,s.len+.274,.899,1.473)
    w.box(ivory,M,3.857,0,s.len+.291,.171,1.58)
    w.box(blue,M,4.723,0,s.len+.268,.114,1.55)
    rail(w,M,s.len,.213,2.412)
    const back=segment(g,b,s,detail,true)
    rail(back,M,s.len,.213,2.412)
    if(i%6!==5)pennant(i<6?back:w,s.len)
    if(detail){
      w.box(0x877656,M,4.616,0,s.len+.232,.056,1.495)
      w.box(0x877656,M,3.981,0,s.len+.223,.053,1.5)
    }
  }
  for(const [i,row] of galleries.entries()){
    for(const p of row.slice(1,-1)){
      const plane=venueWall(g,b,detail,{...p,angle:0})
      const n=detail?13:7
      plane.cylinder(ivory,0,.212,0,.407,3.674,.379,n)
      plane.cylinder(slab,0,-.02,0,.463,.377,.463,n)
      plane.cylinder(ivory,0,3.641,0,.408,.171,.465,n)
    }
    const a=row[i?0:5],e=row[i?5:0]
    const w=venueWall(g,b,detail,{x:(a.x+e.x)/2,z:(a.z+e.z)/2,angle:Math.atan2(e.z-a.z,e.x-a.x)})
    w.box(metal,0,4.829,-.567,10.36,.047,.052)
    word(w,'СТАДИОН',4.974,-.504,10.028,1.031,red)
  }
  const w=flank(venueWall(g,b,detail,druzhbaArch),gateAxis,gateDepth,0)
  for(const k of [-1,1]){
    const u=k*4.738
    w.box(cream,u,2.814,0,2.492,5.675,1.969)
    w.box(slab,u,.188,0,2.526,.425,2.036)
    w.box(blue,u,5.711,0,2.744,.201,2.172)
    w.box(ivory,u,5.471,0,2.678,.234,2.173)
    for(const f of [-1,1])w.rect(ice,u,2.447,f*1.013,.663,4.163)
    w.cylinder(ivory,k*3.104,.136,0,.481,4.382,.436,detail?14:7)
    w.cylinder(slab,k*3.104,-.035,0,.526,.341,.526,10)
    w.box(cream,k*3.079,4.851,0,1.201,1.186,2.011)
    w.box(ivory,k*3.079,4.277,0,1.263,.08,2.108)
    if(detail){
      for(let i=1;i<=5;i++)w.rect(0x928467,u,i*.841+.314,1.022,2.483,.019)
      for(const dx of [-.367,.367])w.rect(0x9f9070,u+dx,2.789,1.02,.024,4.861)
      w.rect(0x345f89,u,1.891,1.034,.416,.543)
      w.rect(ivory,u,1.896,1.042,.245,.35)
    }
    athlete(w,k)
  }
  w.box(ivory,0,5.439,0,7.311,2*(5.439-gateSill),2.217)
  w.box(blue,0,5.788,0,7.328,.137,2.324)
  w.box(metal,0,5.989,.418,7.637,.061,.081)
  for(const k of [-1,1]){
    w.box(0x292a2b,k*1.141,5.241,1.119,1.973,.367,.088)
    for(const j of [-1,0,1])for(const a of [-1,1]){
      const x=k*1.141+j*.276
      stroke(w,0xe46242,1.18,x-.074,5.237+a*.087,x+.023,5.237,.019)
    }
  }
  word(w,'ДРУЖБА',6.144,.61,6.739,1.105,0x265b8f)
}

function face(w,facing,L,screen){
  w.rect(cream,L/2,2.758,0,L+.03,5.548)
  w.rect(slab,L/2,.267,.015,L+.03,.562)
  w.rect(blue,L/2,5.561,.027,L+.099,.172)
  for(const x of [.186,L-.186])w.rect(ice,x,2.989,.039,.368,4.906)
  if(w.detail){
    for(let i=1;i<Math.floor(L);i++)w.rect(0xa38e66,i*L/Math.floor(L),2.752,.021,.022,5.442)
    for(let i=0;i<6;i++)w.rect(0xa38e66,L/2,.543+.912*i,.032,L,.025)
  }
  if(facing){
    const x=L/2
    w.rect(ice,x,2.186,.054,2.125,3.312)
    w.bay(x,.994,.143,1.282,2.492,0xddd8c8,0x324d68,true)
    for(const k of [-1,1]){
      const u=x+k*2.236
      w.rect(slab,u,1.328,.108,.73,1.098)
      w.rect(ivory,u,1.328,.148,.609,.944)
      w.rect(iron,u,1.33,.198,.436,.612)
      w.box(slab,u,.972,.167,.764,.075,.33)
      if(w.detail)w.rect(0xa5abb1,u,1.241,.217,.411,.059)
    }
    if(screen){
      w.box(0x262a2e,x,4.259,.103,6.198,2.562,.136)
      caption(w,x,4.68,.176,5.943,1.248,'ДРУЖБА','#1b2c4a','#f6ebd6')
      caption(w,x,3.518,.178,4.754,.861,'ЙОШКАР-ОЛА','#1b2c4a','#d7edff')
    }else w.box(0x504632,x,4.102,.062,.439,.162,.196)
  }else if(L>10){
    for(let i=0;i<4;i++){
      const u=L*(.158+i*.224)
      w.rect(slab,u,2.069,.088,1.594,3.03)
      w.rect(ivory,u,2.069,.109,1.409,2.946)
      glint(w,u,2.082,.15,1.232,2.824,glass)
      w.rect(ivory,u,2.887,.185,1.261,.081)
      w.box(trim,u,.595,.157,1.586,.117,.263)
    }
  }
}
export function druzhbaOffice(g,b,detail){
  const gate=g.world.sites.druzhbaGate,north=gate.north===b
  for(let i=0;i<4;i++){
    const e=edge(b.p,i)
    face(venueWall(g,b,detail,e),i===(north?3:2),e.length,north)
  }
  g.use('venue').horizontal(0x2165ab,b,5.613)
  if(north)colonnade(g,b,detail,gate)
  for(const p of north?gate.lamps.slice(0,2):gate.lamps.slice(2)){
    const w=venueWall(g,b,detail,p)
    w.cylinder(iron,0,-.083,0,.129,.421,.083,7)
    w.cylinder(metal,0,.344,0,.064,3.487,.051,7)
    for(const k of [-1,1]){
      w.bar(metal,[0,3.583,0],[k*.393,3.782,0],.035,5)
      w.bar(metal,[k*.393,3.782,0],[k*.771,3.55,0],.035,5)
      w.cylinder(metal,k*.771,3.501,0,.133,.079,.065,7)
      oval(w,0xffedc4,k*.771,3.325,0,.178,.208,.178,7)
    }
  }
  if(detail)for(const hole of north?gate.pad.holes.slice(0,3):gate.pad.holes.slice(3)){
    for(let i=0,j=hole.length-2;i<hole.length;j=i,i+=2){
      const x=hole[j],z=hole[j+1],dx=hole[i]-x,dz=hole[i+1]-z
      g.use('details').box(0xd2c4ac,x+dx*.5,.014,z+dz*.5,Math.hypot(dx,dz)+.036,.095,.154,Math.atan2(dz,dx))
    }
  }
}

// Stream the long street fences with their corresponding hall, so even the
// far end is visible when approached from the far side of the complex.
export function hallFence(g,b,detail,gym){
  const gate=g.world.sites.druzhbaGate
  if(!gate)return
  for(const s of gym?gate.perimeter.slice(2):gate.perimeter.slice(0,2))enclosure(g,b,detail,s)
}
