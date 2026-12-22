import {Wall,lathe} from './masonry.js'
import {entryFrame,outerWalls} from './arrival-parts.js'
import {tileUV} from './district-textures.js'

const wall=0xece8e0,edge=0xd6d2c7,gilt=0xe1b357,gold=0xf2c467
const red=0x9b492d,brick=0xb55a35,maroon=0x742e39,dark=0x493a33
function skin(v,w,h,u,y,d,tint=brick){
  if(!v.detail)return
  const p=(a,b)=>v.point(u+w*a,y+h*b,d)
  const nx=Math.ceil(w/4.04),ny=Math.ceil(h/1.981)
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const a=i/nx,b=(i+1)/nx,e=j/ny,f=(j+1)/ny
    v.g.use('district').quad(tint,p(a,e),p(b,e),p(b,f),p(a,f),tileUV(2),.904)
  }
}
function dome(w,d,y,r){
  const n=w.detail?16:10
  // The actual 2021 installation used two gilt, faceted onion cupolas.
  // Subtle variations between rings prevent one flat yellow silhouette.
  lathe(w,0x85552b,0,y,d,[[0,r*.741],[.142*r,r*.912]],n)
  lathe(w,0xc08d42,0,y,d,[[.131*r,r*.911],[.46*r,r*1.026]],n)
  lathe(w,gilt,0,y,d,[[.458*r,r*1.026],[.746*r,r],[1.046*r,.868*r]],n)
  lathe(w,gold,0,y,d,[[1.043*r,.868*r],[1.286*r,.613*r],[1.562*r,.184*r],[1.847*r,.057*r]],n)
  const top=y+1.846*r
  w.cylinder(gilt,0,top-.108,d,.067,1.653*r,.065,7)
  w.cylinder(gold,0,top,d,.138*r,.144*r,.081*r,8)
  for(const [h,width] of [[.788,1.191],[1.179,.683]]){
    w.box(gold,0,top+h*r,d,width*r,.092,.113)
    if(w.detail)for(const k of [-1,1])w.box(gold,width*r*.5*k,top+h*r,d,.09,.169,.149)
  }
  w.bar(gold,[-.39*r,top+.474*r,d],[.39*r,top+.252*r,d],.037)
}
function face(w,u,d,a=0){
  const [x,,z]=w.point(u,0,d)
  const f=new Wall(w.batch,x,z,a+w.angle)
  Object.assign(f,{detail:w.detail,g:w.g})
  return f
}
const ogee=[[0,1],[.174,.797],[.5,.65],[.731,.413],[.814,.183],[.891,.064],[1,0]]
function gable(w,y,size,h,opening,depth,color,border){
  // Paired mouldings follow the ridge and the true arched opening below.
  for(const k of [-1,1])for(let i=1;i<ogee.length;i++){
    const [u,a]=ogee[i-1],[v,b]=ogee[i]
    const p=(u,v,d)=>w.point(size*u*k,y+h*v,d)
    const inner=u=>Math.sqrt(Math.max(0,opening**2-(u*size)**2))/h
    w.batch.quad(color,p(u,inner(u),.032),p(v,inner(v),.032),p(v,b,.032),p(u,a,.032))
    w.batch.quad(maroon,p(u,a,.147),p(v,b,.147),p(v,b,-depth),p(u,a,-depth))
    if(w.detail){
      w.batch.quad(border,p(u,a,.146),p(u,a-.045,.146),p(v,b-.045,.146),p(v,b,.146))
      w.batch.quad(border,p(u,a-.112,.103),p(u,a-.157,.103),p(v,b-.157,.103),p(v,b-.112,.103))
    }
  }
}
function belfry(w,d){
  const base=8.416,half=2.113,r=1.399,arch=10.322
  // Four physical piers. The sky is visible through both pairs of arches.
  w.box(wall,0,7.372,d,half*2,2.218,half*2)
  w.box(edge,0,8.423,d,4.521,.167,4.534)
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=(r+half)*.5*a,z=d+(r+half)*.5*b
    w.box(wall,x,(arch+base)*.5,z,half-r,arch-base,half-r)
    for(const y of [9.427,10.316])w.box(edge,x,y,z,half-r+.147,.102,half-r+.141)
  }
  for(let j=0;j<4;j++){
    const a=Math.PI*j/2,v=face(w,-Math.sin(a)*half,d+Math.cos(a)*half,a)
    gable(v,arch,half,3.239,r,1.678,wall,edge)
    v.ring(edge,0,arch,.081,r+.079,r,12,0,Math.PI)
    for(let i=0;i<12;i++){
      const p=(i,t)=>v.point(r*Math.cos(i*Math.PI/12),arch+r*Math.sin(i*Math.PI/12),t)
      v.batch.quad(0xd0c8b7,p(i,.072),p(i+1,.072),p(i+1,-.38),p(i,-.38))
    }
  }
  w.box(0x3c3934,0,10.126,d,3.703,.172,.158)
  lathe(w,0x654929,0,8.992,d,[[0,.437],[.131,.407],[.694,.201],[.746,.092]],9)
  w.cylinder(dark,0,9.69,d,.073,.437)
  w.cylinder(wall,0,12.153,d,1.242,2.426,1.167,12)
  for(const y of [13.168,13.569,14.549])w.cylinder(edge,0,y,d,1.231,.151,1.271,12)
  dome(w,d,14.641,1.328)
}
export function varvara(g,b,detail){
  const w=entryFrame(g,b.doors[0],detail),H=b.h
  outerWalls(w,b,H,brick,(v,e,h,i)=>{
    const L=e.length,painted=i===2
    if(painted)v.rect(wall,L*.5,h*.5,.034,L,h)
    else skin(v,L,H,0,0,.023)
    v.rect(painted?edge:0x735042,L*.5,.414,.051,L,.851)
    v.box(painted?wall:red,L*.5,h-.16,.052,L+.091,.347,.217)
    if(i===2){
      gable(vAt(v,L*.5),H,L*.5,2.264,0,3.109,wall,edge)
    }else if(i===0){
      for(const k of [-1,1])v.bay(L*.5+k*1.602,1.72,.091,1.621,3.411,red,0x514035,detail)
    }else{
      const flip=i===1?1:-1,u=flip===1?L-14.648:14.648
      const tower=vAt(v,u)
      const mid=face(tower,0,.22)
      mid.box(brick,0,4.775,0,9.11,9.55,.477)
      skin(mid,9.087,9.527,-4.543,0,.251)
      const q=face(mid,0,.278)
      gable(q,9.477,4.55,3.107,0,.816,brick,red)
      q.arch(red,0,1.17,.078,6.606,7.963,2.744,10)
      q.arch(brick,0,1.181,.107,6.326,7.764,2.674,10)
      for(const k of [-1,0,1])q.bay(k*1.895,3.024,.161,1.552,k===0?4.786:4.031,red,0x473d36,detail)
      q.bay(0,10.031,.126,1.315,1.371,red,0x93492e)
      for(const x of [3.259,7.087,21.748]){
        const u=flip>0?L-x:x
        v.bay(u,1.443,.113,1.547,3.417,red,0x464044,detail)
      }
    }
    if(detail)for(let k=.403;k<L-.227;k+=.466)v.box(painted?edge:red,k,h-.415,.132,.153,.186,.228)
  })
  // Main roof, the high crossing, and the low projecting porch.
  const roof=(x,y,d)=>w.point(x,y,d)
  for(const k of [-1,1]){
    w.batch.quad(maroon,roof(0,H+2.28,.181),roof(6.26*k,H,.181),
      roof(6.26*k,H,-24.432),roof(0,H+2.28,-24.432))
    w.box(wall,k*3.958,3.211,.114,.706,6.376,.292)
  }
  const main=-14.671
  w.box(0xb3623c,0,8.682,main,11.71,2.298,8.893)
  w.box(maroon,0,9.842,main,11.858,.253,9.379)
  w.cylinder(wall,0,9.84,main,4.421,2.33,4.32,12)
  w.cylinder(maroon,0,12.07,main,4.561,1.113,2.083,12)
  w.cylinder(0x9b5633,0,13.143,main,1.875,1.737,1.872,12)
  for(const y of [13.29,14.44,14.778])w.cylinder(red,0,y,main,1.936,.124,1.958,12)
  dome(w,main,14.847,1.948)
  belfry(w,-3.081)
  const f=face(w,0,1.868),r=1.855
  for(const k of [-1,1]){
    f.box(wall,k*2.381,1.473,-.817,1.005,2.964,1.944)
    f.box(edge,k*2.356,.422,-.807,1.113,.872,2.021)
  }
  gable(f,2.874,2.979,3.422,r,1.926,wall,edge)
  f.ring(edge,0,2.874,.164,r+.086,r,14,0,Math.PI)
  f.bay(0,4.912,.181,.892,.776,edge,0xb7af9b)
}
function vAt(v,u){return face(v,u,0)}
