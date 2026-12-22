import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {venueWall,caption,steps,doors} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'
import {residenceSeed} from './home-lights.js'

const iron=0x5e5853,cream=0xeee8da,mortar=0x8c8477,green=0x2d5954
const panel={
  8944:[0xd6c9b0,0x714734,0xe3ded3],
  8945:[0xd1c7ab,0x764c3b,0xc3b7a5],
  7397:[0xd6c9b0,0x793d32,0xad2633],
  8942:[0xd3c9b4,0x6a6158,0xcac4bb],
  8938:[0xd6cbb4,0x755b49,0xccc8bb],
  8937:[0xdad1bf,0x914033,0xccc9bc]
}

// The glazed fronts at №23 span two wall panels, even at ground level.
// Use two independent sets of lights behind the shared metal sill.
function loggia(w,v,face,b,i,u,width,section,tint,red){
  const first=red||b.id===8944?0:1,depth=red?1.048:.917
  const bottom=1.054+first*2.96,top=b.h-.146
  const trim=red?0x9b2731:0x9c9482
  if(!first){
    w.rect(0x413837,u,.523,.036,width-.067,1.079)
    w.box(iron,u,1.047,depth*.5,width+.113,.185,depth+.113)
  }
  for(const sign of [-1,1])w.box(trim,u+sign*(width*.5-.026),(top+bottom)/2,depth*.5,.135,top-bottom,depth+.066)
  for(let k=first;k<5;k++){
    const y=1.054+k*2.96,repair=(k+2*section+i+b.id)%17===1
    const paint=repair?(red?0xb16342:0x969187):tint
    w.box(iron,u,y,depth*.522,width+.108,.129,depth+.113)
    w.rect(paint,u,y+.536,depth+.121,width+.12,1.066)
    w.rect(cream,u,y+1.084,depth+.133,width+.037,.081)
    for(const dir of [-1,1]){
      const seed=residenceSeed(b.id,i,section*2+(dir+1)/2,k)
      const x=u+dir*width*.248,h=1.707
      const shade=seed%9===1?0x9e8d75:0xd9d8d1
      w.rect(shade,x,y+1.977,depth+.054,width*.5+.018,1.842)
      face(v,20+seed%10,0xdfebec,x,y+1.977,depth+.086,width*.5-.105,h,.89,seed)
      if(!w.detail)continue
      for(const m of [-1,0,1])w.rect(shade,x+m*width*.122,y+1.98,depth+.103,.04,h+.014)
      if(seed%8===1)w.rect(0xc5c1b6,x,y+2.357,depth+.107,width*.49,.048)
    }
    if(w.detail){
      w.rect(0xeee8df,u,y+1.933,depth+.159,.091,1.868)
      if(!red)w.rect(mortar,u,y+.532,depth+.145,.035,1.073)
    }
  }
  w.box(iron,u,top+.018,depth*.569,width+.189,.113,depth+.266)
}

function panelWindow(w,v,face,b,i,u,k,width,stair=false){
  const seed=residenceSeed(b.id,i,Math.round(u*8),k)
  const y=stair?1.463+k*2.96:2.678+k*2.96
  const height=stair?1.258:1.524
  const trim=seed%9===0?0xb9a997:cream
  w.rect(0x887969,u,y,.035,width+.179,height+.191)
  w.rect(trim,u,y,.04,width+.095,height+.093)
  face(v,20+seed%10,0xf2eee6,u,y,.058,width,height,1,seed)
  if(!w.detail)return
  w.rect(trim,u+width*(seed%3===0?-.112:.052),y,.065,.044,height)
  w.box(0xc8beac,u,y-height*.5-.066,.09,width+.156,.053,.138)
  if(seed%4===0)w.rect(trim,u-.21*width,y+.296,.074,width*.515,.045)
}

function stacks(w,b,L,side){
  const h=b.h
  if(b.id===7397||b.id===8944){
    const n=Math.ceil(L/2.366)
    w.box(iron,L/2,h+.513,.007,L,.043,.046)
    for(let i=0;i<=n;i++)w.box(iron,i*L/n,h+.251,.007,.038,.523,.039)
  }
  if(!side)return
  for(const p of b.porches){
    const u=p.u
    w.box(0x938776,u,h+.518,-1.524,1.166,1.05,.762)
    if(!w.detail)continue
    w.box(iron,u,h+1.091,-1.524,1.341,.128,.923)
    w.rect(0x45413c,u,h+.865,-1.134,.851,.19)
    if((p.stairNo+b.id)%3===1){
      w.box(iron,u,h+1.253,-1.754,.042,2.526,.041)
      for(let j=0;j<3;j++)w.box(iron,u,h+2.36-j*.114,-1.754,1.09-j*.158,.018,.026)
    }
  }
}

export function shumelyovaWalls73(g,b,e,i,detail,face){
  const [tile,base,glass]=panel[b.id],L=e.length,h=b.h
  const w=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  const short=L<19,count=short?4:b.porches.length*5
  const step=L/count
  for(let j=0;j<count;j++)for(let k=0;k<5;k++){
    face(v,2,tile,step*(j+.5),2.535+k*2.96,.002,step+.003,2.968)
  }
  w.rect(iron,L/2,h-.096,.019,L,.277)
  w.box(0x837968,L/2,h-.004,.071,L+.19,.093,.15)
  // Sample the lower courses at the very same vertices as the slabs.
  // On the 95 m eastern face, a single plinth would leave a visible slot.
  for(let n=0;n<count;n++){
    const u=(n+.5)*step
    w.rect(base,u,.463,.022,step+.003,1.229)
    w.rect(0xa69b8a,u,1.068,.028,step+.003,.084)
  }
  if(short){
    // In the view down the east drive the two end walls are closed.
    // Four unbroken vertical stacks of slabs continue down to the plinth.
    for(let j=1;j<4;j++)w.rect(mortar,step*j,8.48,.027,.039,14.866)
    for(let j=1;j<5;j++)w.rect(mortar,L/2,1.055+j*2.96,.028,L,.041)
    return
  }
  const front=b.porches.filter(p=>p.i===i).sort((a,b)=>a.u-b.u)
  stacks(w,b,L,front.length)
  const red=b.id===7397
  const bay=(u,width,j)=>loggia(w,v,face,b,i,u,width,j,glass,red)
  const stack=(u,width,lower=0,stair=false)=>{
    for(let k=lower;k<5;k++)panelWindow(w,v,face,b,i,u,k,width,stair)
    if(detail&&!stair&&Math.round(u)%3===0)w.rect(0x433d37,u,.681,.039,.614,.243)
  }
  if(!front.length){
    for(let j=0;j<b.porches.length;j++){
      const centre=(j*5+2.962)*step,width=2.034*step
      bay(centre,width,j)
      if(!red&&b.id!==8944)for(const d of [-.5,.5])stackAtGround(centre+d*step)
      for(const d of [-2.5,-1.5,1.5]){
        const u=centre+d*step
        stack(u,d===-1.5?1.327:d>0?1.635:1.42)
      }
    }
    return
  }
  function stackAtGround(u){
    panelWindow(w,v,face,b,i,u,0,1.495)
  }
  for(const p of front)stack(p.u,1.348,1,true)
  const spans=[-1.42,...front.map(p=>p.u),L+1.42]
  for(let j=1;j<spans.length;j++){
    const left=spans[j-1]+1.42,right=spans[j]-1.42,span=right-left
    if(span<1.46)continue
    const middle=(left+right)*.5
    if(span>=8.22){
      const width=Math.min(5.943,span*.574)
      bay(middle,width,20+j)
      if(!red&&b.id!==8944)for(const dir of [-1,1])stackAtGround(middle+dir*width*.253)
      for(const dir of [-1,1])stack(middle+dir*(width+span)*.25,1.474)
    }else{
      const n=Math.max(1,Math.floor(span/2.184))
      for(let m=0;m<n;m++)stack(left+(m+.5)*span/n,1.379)
    }
  }
}

export function shumelyovaEntry73(g,p,b){
  const w=entryFrame(g,p,true),s=g.world.steps(p.x+.956*p.nx,p.z+.956*p.nz)
  const h=s.height,colour=b.id===8942?green:b.id===8937?0x4c5f72:0x605652
  steps(w,0,s,false,0xb7b2ac)
  w.box(0x403f3c,0,h+1.076,.103,1.787,2.144,.2)
  for(const k of [-1,1]){
    w.rect(colour,k*.409,h+1.048,.211,.788,2.101)
    w.bar(iron,[k*1.011,h+1.712,.082],[k*1.011,h+2.218,1.11],.043)
  }
  w.box(0xaca8a2,-.134,h+.979,.25,.041,.271,.067)
  w.rect(0x161b1f,-.292,h+1.368,.228,.146,.229)
  w.rect(0xb7b5ad,-.292,h+1.401,.241,.096,.105)
  w.box(0x8f8e84,0,h+2.289,.625,2.552,.174,1.305)
  w.box(0x636b69,0,h+2.395,.625,2.644,.048,1.376)
  caption(w,0,h+2.29,1.297,1.074,.197,'ПОДЪЕЗД '+p.stairNo,'#264e57','#ffffff')
  if(p.stairNo===1||p.stairNo===b.porches.length)
    caption(w,1.18,h+1.878,.116,.542,.346,b.addr.split(', ').at(-1),'#234476','#fffef7')
}

// The blue cabinet stands on its own narrow concrete pad in front of
// the white pavilion. Both are visible from the street crossing.
export function waterKiosk73(g,b,detail){
  const white=0xe7e5df,azure=0x5fa6c3,blue=0x385d9a
  const batch=g.use('venue')
  batch.horizontal(0x68676a,b,b.h)
  for(let i=0;i<6;i++){
    const wall=edge(b.p,i),w=venueWall(g,b,detail,wall),L=wall.length,u=L*.5
    w.rect(white,u,1.486,.006,L,3.271)
    w.rect(0x6a6561,u,.165,.029,L,.396)
    w.box(blue,u,b.h-.157,.103,L+.128,.291,.211)
    w.box(0x7d848a,u,b.h-.019,.125,L+.189,.065,.285)
    if(i===2||i===3||i===0){
      const size=i===2?1.361:1.027
      w.rect(0x696363,u,1.913,.035,size+.218,1.115)
      w.box(white,u,1.904,.065,size+.112,1.065,.079)
      w.rect(i===3?0x76513b:0x506273,u,1.913,.114,size,.952)
      w.box(0xbfc4c1,u,1.367,.191,size+.188,.069,.366)
      if(detail)w.rect(white,u-.116,1.913,.132,.052,.946)
    }
    if(i===4){
      const u=1.927
      doors(w,u,.02,.142,1.223,2.119,white,0x69747a,1)
      w.box(blue,u,2.718,.479,2.156,.128,1.022)
      w.box(0x46628d,u,2.424,.062,2.413,.385,.077)
      if(detail){
        caption(w,u,2.427,.118,2.337,.302,'ПАРИКМАХЕРСКАЯ','#395c88','#ffffff')
        caption(w,u+.941,1.564,.141,.373,.192,'22А','#37547c','#fffcee')
      }
    }
    if(i===5)w.box(0x747579,u,1.184,.079,1.139,2.153,.136)
    if(detail)for(let k=.43;k<L;k+=.427)w.rect(0xd0cec5,k,1.619,.018,.012,2.835)
  }
  roadside(g,g.world.sites.shumelyova73,detail)
  const f=b.waterKiosk73,s=venueWall(g,b,detail,f)
  s.box(0x788589,0,.065,0,2.278,.147,1.249)
  s.box(azure,0,1.204,0,2.091,2.287,1.076)
  s.box(0x4f6c94,0,2.388,0,2.197,.094,1.157)
  s.rect(0x82c4db,0,1.187,.541,2.082,2.163)
  s.rect(white,0,1.412,.549,1.798,1.344)
  s.rect(0x3e4a50,-.405,1.31,.565,.716,.954)
  s.rect(0xbfc9c9,-.405,1.297,.579,.615,.868)
  s.rect(0x384657,.489,1.481,.571,.559,.686)
  s.rect(blue,0,2.136,.576,1.988,.36)
  if(detail){
    s.box(0xdad7ca,-.404,1.647,.617,.131,.253,.131)
    s.box(0x474e51,.493,.947,.595,.241,.179,.104)
    for(const k of [-1,1])s.rect(white,k*.963,1.161,.583,.053,2.144)
    caption(s,0,2.149,.601,1.642,.28,'ПИТЬЕВАЯ ВОДА','#467dad','#eef5fa')
  }
}

// The square blue sign carries a black hump, with no zebra or pedestrian
// figure. This roadside detail must not create a crossing in the traffic graph.
function roadside(g,site,detail){
  const {foot,pole,lamp,sign,angle}=site.street
  const batch=g.use('plain'),metal=0x5c5952
  const s=new Wall(batch,sign.x,sign.z,angle+Math.PI*.5)
  s.cylinder(0x858078,0,1.323,0,.041,2.65,.043,6)
  s.box(0x93989b,0,2.29,0,.762,.791,.048)
  s.rect(0x2b57a1,0,2.29,.032,.733,.763)
  s.batch.quad(cream,s.point(-.33,2.037,.04),s.point(.33,2.037,.04),s.point(0,2.592,.04),s.point(0,2.592,.04))
  if(detail){
    s.arch(0x24262a,0,2.031,.057,.502,.123,.119,11)
    s.rect(cream,0,1.979,.058,.669,.064)
  }
  const span=new Wall(batch,pole.x,pole.z,angle)
  span.box(0xa6a298,0,3.985,0,.198,8.037,.219)
  span.bar(0xa69c8c,[-Math.hypot(pole.x-foot.x,pole.z-foot.z),.013,0],[0,7.081,0],.139,4)
  const l=new Wall(batch,lamp.x,lamp.z,angle)
  l.cylinder(0x7d817c,0,4.417,0,.136,8.897,.084,7)
  l.bar(metal,[0,8.674,0],[0,9.167,-1.396],.053)
  l.box(0x6a6860,0,9.163,-1.616,.281,.125,.628)
  if(!detail)return
  const distance=Math.hypot(lamp.x-pole.x,lamp.z-pole.z)
  for(const elevation of [7.017,7.433,7.813]){
    span.box(metal,0,elevation,0,.307,.083,.792)
    l.box(metal,0,elevation,0,.255,.063,.639)
    const at=v=>[v*distance,elevation+.084-1.773*v*(1-v),.216]
    for(let i=0;i<8;i++)span.bar(0x413b32,at(i/8),at((i+1)/8),.014,4)
  }
}
