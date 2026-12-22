import {face,side,soffitLamp} from './academic-base.js'
import {caption,steps} from './venue-parts.js'
import {panes} from './arrival-parts.js'

const pink=0xd99286,ivory=0xece7dd,clay=0x9c5e54,cap=0x827c74,frame=0xe0ded4
const both=[-1,1]
function classroom(w,x,y,d,width,height,tint){
  panes(w,x,y,d,width,height,frame,tint,false)
  if(!w.detail)return
  w.rect(frame,x-width*.186,y,d+.084,.052,height)
  w.rect(frame,x,y+height*.238,d+.086,width-.095,.058)
}

// Small pink and ivory tiles, with a white strip running through each
// pier at the floor slab. Keep the four window bays at both LODs.
function bays(w,n,h,levels,first,top){
  const pitch=w.len/n,rise=h/levels
  const sill=Math.max(0,first*rise)
  for(let j=0;j<n;j++){
    const u=pitch*(j+.5)
    for(let k=first;k<levels;k++){
      const y=rise*(k+.5)
      face(w,ivory,u,y,.013,pitch,rise,2)
      if(w.detail){
        for(let l=0;l<12;l++)w.rect(0xb7ada0,pitch*(j+l/12),y,.029,.012,rise)
        for(let l=0;l<11;l++)w.rect(0xb8aa9e,u,(k+l/11)*rise,.032,pitch,.014)
      }
      const width=Math.min(pitch-.934,2.526)
      classroom(w,u,y+.063,.063,width,1.674,[0xa5aaa0,0x939fa1,0x8e979d][(j+k)%3])
      for(const sign of both){
        const x=u+sign*pitch*.432
        face(w,pink,x,y,.048,pitch*.136,rise,2)
        w.rect(0xc8b7a9,x,k*rise+.048,.058,pitch*.138,.086)
      }
      if(w.detail&&k===levels-1){
        const x=u-pitch*.436
        for(let a=-1;a<=1;a++)w.rect(0xe4c6b7,x+.092*a,h-.426,.081,.033,.41)
      }
    }
  }
  w.box(cap,w.len*.5,h-.066,.111,w.len+.12,.144,.277)
  w.box(ivory,w.len*.5,h-.194,.081,w.len+.1,.112,.206)
  if(!sill)w.rect(0x916b62,w.len/2,.196,.086,w.len,.399)
  if(!top||!w.detail)return
  for(const y of [.167,.394])w.rect(steel,w.len/2,h+y,.016,w.len,.023)
  for(let j=0;j<=n*2;j++)w.rect(steel,.049+(w.len-.098)*j/(n*2),h+.192,.014,.025,.423)
}
const steel=0x777e81
function wing(g,b,detail,p,type){
  const h=p.h
  g.use('plain').horizontal(steel,p,h)
  for(let j=0;j<p.p.length/2;j++){
    const w=side(g,b,detail,p.p,j),u=w.len*.5
    if(type==='central'){
      if(j===2)continue
      if(j===7||j===5||j===6||j===0){
        bays(w,Math.max(1,Math.round(w.len/3.67)),h,3,j===0?1:0,false)
        continue
      }
      const base=j===4?b.groundWings[2].h:0
      w.rect(j===4?ivory:pink,u,(base+h)/2,.01,w.len,h-base)
      w.box(cap,u,h-.06,.054,w.len,.136,.178)
      continue
    }
    if(type==='left'&&j===5||type==='right'&&j===7)continue
    const n=Math.max(1,Math.round(w.len/3.811)),stride=w.len/n,left=type==='left'
    for(let i=0;i<n;i++){
      const x=stride*(i+.5)
      face(w,left?0xd89888:0xeee4d3,x,h/2,.012,stride+.006,h,left?1:3)
      if(left){
        w.rect(0xc57d70,x,1.937,.027,stride*.816,2.996)
        w.box(0x93615a,x-stride*.49,h/2,.052,.173,h,.116)
      }
      if(w.len<2.64)continue
      for(let k=0;k<(left?1:2);k++){
        const width=Math.min(2.237,stride-.888),y=(k+.5)*h/(left?1:2)+.18
        classroom(w,x,y,.083,width,left?1.507:1.689,left?0x7d9196:0x9daaab)
      }
    }
    w.rect(cap,u,.223,.097,w.len,.447)
    w.box(0x83786c,u,h-.067,.107,w.len+.155,.156,.286)
  }
}
function portal(w,door){
  const {inset,soffit,posts,entrance}=w.b.kuyarSchool,half=w.len*.5
  const s=door.stairs,v=-inset
  // Recessed ground floor, visibly open to the sides. Model both doors
  // seen in the photograph. The right leaf is the public entrance.
  const back=side(w.g,w.b,w.detail,w.b.groundWings[0].p,2)
  steps(back,half,s,false,0xb4aca0)
  back.rect(ivory,half,soffit/2,.018,w.len,soffit)
  for(const u of [2.26,entrance]){
    back.box(0x664238,u,s.height+1.174,.043,2.127,2.339,.17)
    for(const k of both){
      back.rect(0x492824,u+.479*k,s.height+1.144,.138,.941,2.261)
      if(w.detail)back.box(0xc3b89f,u+.118*k,1.47,.173,.042,.301,.073)
    }
  }
  for(const u of [9.668,13.711])classroom(back,u,1.965,.059,2.253,1.581,0x8e9794)
  for(const u of posts){
    w.box(0xc28177,u,(soffit+s.height)/2,-.319,.689,soffit-s.height,.643)
    w.box(0x8f695f,u,.628,-.319,.726,.469,.702)
    if(w.detail)for(let j=0;j<8;j++)w.rect(0xad7062,u,.891+j*.302,.009,.687,.015)
  }
  w.box(0xb4ada4,half,soffit+.05,v*.5,w.len,.102,inset)
  if(w.detail){
    for(let j=0;j<74;j++)w.box(0x989c9b,.056+j*(w.len-.112)/73,soffit-.017,v*.5,.033,.053,inset)
    for(const u of [3.971,11.741])soffitLamp(w,u,soffit-.06,-.915,1.002,.214)
    caption(back,11.751,2.284,.073,1.668,.356,door.tenants[0].name,'#7f3128','#fbe6cb')
    caption(back,entrance,2.129,.151,.563,.216,'Вход','#efe6cf','#363439')
    caption(back,8.243,2.411,.089,.42,.281,'20','#1e476a')
  }
}
function entranceWing(g,b,detail){
  const w=side(g,b,detail,b.p,6),h=b.h,half=w.len/2
  portal(w,b.doors[0])
  bays(w,4,h,3,1,true)
  for(const j of [0,2]){
    const f=side(g,b,detail,b.walkOver.p,j)
    face(f,pink,f.len/2,(h+b.walkOver.base)/2,.011,f.len,h-b.walkOver.base,2)
    f.box(cap,f.len/2,h-.061,.08,f.len+.07,.142,.197)
  }
  g.use('plain').horizontal(steel,b.walkOver,h)
  w.bar(steel,[half,7.452,.151],[half+.043,9.144,1.176],.026)
  for(let j=0;j<3;j++){
    const p=(u,v)=>w.point(half+.037-.269*u,9.135-.896*u-v*.193,1.154+.133*u-.112*v)
    w.batch.quad([ivory,0x29449c,0xa53032][j],p(0,j),p(1,j),p(1,j+1),p(0,j+1))
  }
  // Flowerbed to the left of the forecourt, out of the main walking line.
  const ground=(kind,c,u,v,span,depth,y)=>{
    const a=w.edge.point(u-span/2,v),b=w.edge.point(u+span/2,v)
    g.use(kind).strip(c,a.x,a.z,b.x,b.z,depth,y,4.117,.06)
  }
  ground('tar',0xd6cfc9,0,8.514,46.764,26.31,.003)
  // Continue the path from the edge of the forecourt to the public
  // street. Drawing both materials across the square caused flicker.
  const route=doorWalk(w)
  if(route)g.use('paving').strip(0xe9d8bd,route.a.x,route.a.z,route.b.x,route.b.z,1.885,.002,3.911,.239)
  ground('lawn',0xd1bc74,-3.508,8.142,9.424,5.931,.009)
  if(detail){
    for(let i=0;i<61;i++){
      const x=-7.824+(i*3.431)%8.496,z=5.373+(i*1.381)%5.349
      const y=.124+.046*(i%3)
      w.ring(i%2?0x696638:0x746834,x,y,z,.139)
      w.ring([0xd69932,0xc57833,0xe5bc68][i%3],x,y+.107,z+.031,.081,0,6)
    }
  }
}
function doorWalk(w){
  const path=w.b.doors[0].measuredWalk?.path
  if(!path)return
  const a=path.at(-2),b=path.at(-1),v=q=>(q.x-w.x)*w.edge.nx+(q.z-w.z)*w.edge.nz
  const t=(21.522-v(a))/(v(b)-v(a))
  if(!(t>=0&&t<1))return
  return {a:{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t},b}
}
export function schoolHouse(g,b,detail){
  const [main,left,right]=b.groundWings
  wing(g,b,detail,main,'central')
  wing(g,b,detail,left,'left')
  wing(g,b,detail,right,'right')
  entranceWing(g,b,detail)
}
