import {edge} from '../geo/blocks.js'
import {vault} from './gate.js'
import {brick,windowBay,gable,slope} from './cheese.js'
import {venueWall,steps,caption,doors,pavement} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xfff5df,brickRed=0xb85034,stone=0xb09d8a,red=0xb54629,charcoal=0x323234,
  dull=0x5d4740,rock=0x80483b,jade=0x54775f,copper=0x297445,ash=0x52443e,slate=0x596167
function lancet(v,x,y,width,height,depth=.121,color=ivory){
  const pt=(u,h)=>v.point(x+u*width,y+h*height,depth)
  v.rect(color,x,y+height*.37,depth,width,height*.74)
  v.batch.quad(color,pt(-.5,.74),pt(.5,.74),pt(0,1),pt(0,1))
}
function arcade(v,i,L,n,portico=false,round=false){
  const h=v.b.h,pitch=L/n,wall=round?16.153:h
  brick(v,0,L,-.145,wall,false)
  v.box(ivory,L*.5,wall-.149,.082,L+.074,.41,.298)
  v.rect(rock,L*.5,.34,.019,L,.741)
  const stripe=round?12.373:8.127
  v.box(ivory,L*.5,stripe,.045,L+.032,.674,.141)
  v.rect(jade,L*.5,stripe,.135,L,.395)
  v.box(ivory,L*.5,4.313,.087,L+.023,.179,.213)
  for(const u of [.133,L-.133])v.box(ivory,u,wall*.5,.069,.217,wall,.203)
  for(let k=0;k<n;k++){
    const u=pitch*(k+.5),w=Math.min(pitch*.578,1.778)
    if(k)v.box(ivory,k*pitch,wall*.5,.074,.139,wall,.173)
    for(let j=0;j<(round?4:3);j++){
      const p=v.point(u,0,.088)
      if(!j&&v.b.doors.some(d=>Math.hypot(p[0]-d.x,p[2]-d.z)<2.06))continue
      const y=2.284+j*3.767
      const pointed=j===1&&!round||j===2&&round
      if(pointed)lancet(v,u,y-1.305,w+.787,3.588,.032)
      if(!j&&round){
        v.arch(ivory,u,.74,.116,pitch-.178,3.344)
        v.arch(dull,u,.82,.162,pitch-.53,3.03)
        v.arch(0x302c2e,u,.96,.208,pitch-.877,2.658)
        v.rect(0x46534c,u,1.976,.219,pitch-1.17,1.84)
        v.rect(0x352d2b,u,1.985,.241,.077,1.84)
        v.rect(0x352d2b,u,2.38,.254,pitch-1.15,.06)
      }else{
        windowBay(v,u,y,w,pointed?1.921:2.144,residenceSeed(v.b.id,i,k,j),!pointed)
        if(pointed){
          lancet(v,u,y+.848,w+.054,1.261,.086,charcoal)
          lancet(v,u,y+.978,w-.231,.972,.164,0x758380)
          v.rect(charcoal,u,y+1.384,.203,.053,1.008)
        }
      }
    }
    if(v.detail&&!round&&k%2===1){
      v.ring(ivory,u,10.994,.072,.494,0,9)
      v.ring(jade,u,10.994,.114,.346,0,9)
    }
  }
  if(round){
    for(const [y,r,d] of [[15.872,.249,.412],[16.18,.387,.677],[16.453,.166,.738]])
      v.box(y<16.1?ivory:slate,L*.5,y,d*.377,L+d*.658,r,d)
    return
  }
  if(portico){
    slope(v,0,L,0x633836)
    gable(v,L*.5,Math.min(L-1,8.67),1,red,h)
  }
}
function district(v,i,L,c){
  const h=v.b.h,n=Math.max(1,Math.round(L/3.433))
  brick(v,0,L,-.147,h,c===0)
  v.box(ivory,L/2,h-.27,.103,L+.051,.365,.327)
  v.rect(dull,L/2,.27,.037,L,.689)
  for(let j=1;j<3;j++)v.box(ivory,L/2,4.058*j,.078,L+.022,.183,.212)
  for(let j=0;j<n;j++){
    const x=L*(j+.5)/n
    if(j&&j%3===0)v.box(ivory,L*j/n,h*.5,.067,.267,h,.219)
    const p=v.point(x,0,0)
    const skip=v.b.doors.some(d=>Math.hypot(d.x-p[0],d.z-p[2])<2.117)
    for(let f=skip?1:0;f<3;f++){
      const y=f*4.039+2.189
      windowBay(v,x,y,Math.min(1.622,.584*L/n),2.037,residenceSeed(v.b.id,i,j,f),f===2)
    }
  }
  slope(v,0,L,c===0?0x60413d:copper)
  const blocks=Math.max(1,Math.round(L/16.405))
  for(let j=0;j<blocks;j++){
    const u=L*(j+.5)/blocks,k=j%3
    gable(v,u,Math.min(k===2?5.622:7.91,L/blocks-.577),k,brickRed,h)
    if(v.detail){
      const o=L*(j+.865)/blocks
      v.box(brickRed,o,h+3.374,-4.431,.927,2.937,1.048)
      v.box(ivory,o,h+4.72,-4.431,1.252,.217,1.201)
    }
    for(const x of [L*j/blocks+.237,L*(j+1)/blocks-.237]){
      v.box(ivory,x,h*.5,.116,.239,h,.291)
      if(v.detail)for(let f=0;f<20;f++)v.rect(ivory,x,.71+f*.542,.144,.51,.288)
    }
  }
}
function gate(v,s,i){
  const {frame,r,sill,depth}=s.gateway
  const w=venueWall(v.g,v.b,v.detail,frame)
  const top=s.h
  vault(w,0,r,sill,-depth*.5,depth*.5,top,brickRed,0x80584a,12)
  for(const out of [0,-depth]){
    const f=out?venueWall(v.g,v.b,v.detail,{...frame.at(0,out),angle:frame.angle+Math.PI}):w
    f.ring(ivory,0,sill,.149,r+.214,r-.013,16,0,Math.PI)
    for(const k of [-1,1])f.box(ivory,k*(r+.09),sill*.5,.111,.214,sill,.193)
    f.box(ivory,0,top-.213,.132,r*2+.739,.407,.361)
    if(i===1){
      f.box(rock,0,8.172,.081,2*r,4.298,.122)
      for(let j=0;j<3;j++)windowBay(f,(j-1)*1.316,8.381,.866,2.367,87+j)
    }else{
      for(const k of [-1,1]){
        const x=k*.813
        windowBay(f,x,6.476,.971,1.749,47+k)
        lancet(f,x,7.898,1.762,3.811,.051)
        lancet(f,x,8.081,1.408,3.179,.093,jade)
        windowBay(f,x,9.341,.981,1.838,102+k)
      }
      f.ring(ivory,0,11.876,.105,.271,0,8)
    }
  }
  pavement(w,0,-depth-3.875,0,3.96,2*r+.101,0xbfb8ab,.021)
}
function rotunda(v){
  const p={x:959.47,z:485.938},h=16.48
  const top=venueWall(v.g,v.b,v.detail,{...p,angle:0})
  const round=(i,y)=>top.point(7.437*Math.sin(i*Math.PI/8),y,7.437*Math.cos(i*Math.PI/8))
  for(let i=0;i<16;i++){
    const a=round(i,0),b=round(i+1,0)
    top.batch.quad(red,round(i,11.947),round(i+1,11.947),round(i+1,h),round(i,h))
    if(i>4&&i<14){
      const angle=Math.atan2(b[2]-a[2],b[0]-a[0])
      const f=venueWall(v.g,v.b,v.detail,{x:(a[0]+b[0])/2,z:(a[2]+b[2])/2,angle})
      windowBay(f,0,14.18,1.335,1.899,96+i)
      f.rect(ivory,-1.342,14.27,.062,.141,3.688)
    }
  }
  top.cylinder(0xe4d5ba,0,h-.134,0,7.862,.293,7.983,24)
  top.cylinder(slate,0,h+.153,0,8.03,.187,8.11,24)
  top.cylinder(slate,0,h+.34,0,7.807,1.516,1.022,24)
  top.cylinder(0x696566,0,h+1.728,0,.878,.384,.267,9)
  if(!v.detail)return
  const ring=(j,y)=>top.point(7.847*Math.sin(j*Math.PI/14),y,7.847*Math.cos(j*Math.PI/14))
  for(let j=0;j<28;j++){
    top.batch.quad(charcoal,ring(j,h+1.307),ring(j+1,h+1.307),ring(j+1,h+1.354),ring(j,h+1.354))
    top.batch.quad(charcoal,ring(j,h+.311),ring(j+.031,h+.311),ring(j+.031,h+1.355),ring(j,h+1.355))
  }
}
function front(g,b,d,detail){
  const w=entryFrame(g,d,detail),s=d.stairs,y=s?.height||.023
  if(s)steps(w,0,s,true,0xb6a599)
  const mfc=b.academy==='mfc',incubator=b.academy==='incubator',title=mfc?'Мои документы':d.tenants[0].name
  w.box(ivory,0,1.848,.11,3.344,3.716,.278)
  doors(w,0,y,.263,2.398,2.545,0x503b35,0xb5c9ca)
  w.box(dull,0,3.389,.217,3.493,.544,.267)
  caption(w,0,3.396,.378,3.297,.433,title,mfc?'#7d2c20':incubator?'#772624':'#5d3130','#fff3e1')
  if(!mfc){
    if(incubator&&d.stairs){
      w.box(ivory,0,3.973,.587,4.216,.223,1.414)
      for(const k of [-1,1])w.box(rock,k*1.869,.257,1.263,.228,.558,2.45)
    }
    return
  }
  w.box(dull,0,3.862,1.629,5.305,.315,3.087)
  w.box(ivory,0,4.054,1.609,5.566,.235,3.357)
  w.ring(ivory,0,4.164,3.327,2.082,0,12,0,Math.PI,.547)
  w.ring(jade,0,4.161,3.349,1.835,0,12,0,Math.PI,.454)
  caption(w,0,4.359,3.387,2.026,.336,'МФЦ','#526955','#fff7db')
  for(const k of [-1,1]){
    w.cylinder(charcoal,k*2.174,0,2.464,.109,3.78,.114,7)
    w.cylinder(dull,k*2.174,0,2.464,.224,.651,.204,7)
  }
}
function fixedWalls(v,e){
  v.rect(ash,e.length*.5,.114,.022,e.length,.353)
  brick(v,0,e.length,-.164,v.b.h,true)
}
export function civicWing(g,b,detail){
  const tag=b.academy
  const first=venueWall(g,b,detail,edge(b.p,0))
  const short=tag==='join'||tag==='annex'
  const wing=tag==='eastWing'||tag==='westWing'
  const side=tag==='incubator'?[2,0]:tag==='archive'?[5,7]:null
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),L=e.length,v=venueWall(g,b,detail,e)
    if(L<.085)continue
    if(side?.includes(i)){
      district(v,i,L,tag==='archive'&&i===5?0:1)
      const width=i===side[0]?13.433:4.862
      pavement(v,0,width*.5,L,width*.5,width+.113,0xe2d6c3,.012)
    }else if(tag==='mfc'&&i<6)arcade(v,i,L,1,false,true)
    else if(tag==='mfc'&&[6,8,10,13].includes(i)){
      arcade(v,i,L,Math.max(2,Math.round(L/3.546)),i===10||i===13)
      pavement(v,0,2.72,L,2.72,5.66,0xe7d6c3,.009)
    }else if(wing&&L<10&&L>3.1)arcade(v,i,L,2)
    else if(short||L<3.19||tag==='mfc'||wing)fixedWalls(v,e)
    else{
      fixedWalls(v,e)
      v.batch.quad(rock,v.point(0,b.h),v.point(L,b.h),v.point(L*.5,b.h+3.989),v.point(L*.5,b.h+3.989))
    }
  }
  if(tag==='mfc'){
    rotunda(first)
    const p=edge(b.p,9),u=p.length*.5
    const f=venueWall(g,b,detail,p)
    f.ring(ivory,u,9.915,.107,.722,0,9)
    f.ring(jade,u,9.915,.122,.524,0,9)
    lancet(f,u,1.188,1.519,6.382,.079)
    lancet(f,u,1.333,1.219,5.861,.143,jade)
    f.rect(charcoal,u,3.351,.185,.092,4.007)
  }
  g.use('venue').horizontal(slate,b,b.h)
  for(const [i,s] of (b.spans||[]).entries()){
    if(s.gateway)gate(first,s,i)
    else{
      const v=venueWall(g,b,detail,edge(s.p,1))
      v.batch.horizontal(ash,s,s.base)
      v.batch.horizontal(roofColor,s,s.h)
      for(const j of [1,3]){
        const e=edge(s.p,j),f=venueWall(g,b,detail,e)
        brick(f,0,e.length,s.base,s.h,true)
        f.box(ivory,e.length*.5,s.base+.123,.015,e.length+.175,.25,.251)
      }
      pavement(v,1.101,-15.833,1.101,2.467,2.785,0xbbb2a7,.013)
    }
  }
  for(const d of b.doors)front(g,b,d,detail)
}
const roofColor=0x5c4942
