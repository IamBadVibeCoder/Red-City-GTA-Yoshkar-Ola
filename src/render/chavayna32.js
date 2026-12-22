import {edge} from '../geo/blocks.js'
import {ch32 as q} from '../geo/chavayna32.js'
import {entryFrame} from './arrival-parts.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'

const ivory=0xefe4ce,stone=0x8e796c,coral=0xce9582,coal=0x423e3d,steel=0x2d353b
export function chavaynaArch(g,b,detail){
  const west=edge(b.p,2),s=venueWall(g,b,detail,west)
  const half=(q.end-1.47)/2,u=half+1.47
  s.box(0xdacdb1,u,q.wall/2,q.depth/2,half*2,q.wall,q.depth)
  s.box(0x836454,u,.263,q.depth/2,half*2+.024,.526,q.depth+.082)
  s.box(0x8f6958,u,q.wall+.05,q.depth/2,half*2+.21,.16,q.depth+.32)
  if(detail){
    for(const y of [.98,1.56,2.14,2.72,3.3])s.rect(0xc3b598,u,y,q.depth+.007,half*2,.021)
    for(const v of [4.857,6.834,10.528]){
      s.rect(ivory,v,2.206,q.depth+.037,1.47,1.732)
      s.rect(0x626267,v,2.204,q.depth+.058,1.318,1.609)
      s.rect(ivory,v,2.202,q.depth+.071,.059,1.601)
      s.box(ivory,v,1.317,q.depth+.077,1.551,.077,.167)
    }
    s.box(0x453731,8.668,1.192,q.depth+.046,1.277,2.384,.102)
    s.box(0x837464,8.67,2.52,q.depth+.494,1.716,.121,1.187)
  }
  const arch=venueWall(g,b,detail,{...west.point(q.axis,q.centre),angle:west.angle-Math.PI/2})
  const {radius:r,sill,rise,cap,half:d}=q
  for(const k of [-1,1]){
    arch.box(coral,k*(r+.196),cap/2,0,.395,cap,.68)
    arch.box(stone,k*(r+.196),.353,0,.407,.706,.7)
    if(detail)arch.box(ivory,k*(r+.169),sill,0,.447,.122,.76)
  }
  const at=t=>[r*Math.cos(t),sill+rise*Math.sin(t)]
  const n=detail?22:8
  for(let i=1;i<=n;i++){
    const [x,y]=at(i*Math.PI/n),[a,h]=at((i-1)*Math.PI/n)
    const p=(u,v,f)=>arch.point(u,v,f)
    arch.batch.quad(coral,p(x,y,d),p(a,h,d),p(a,cap,d),p(x,cap,d))
    arch.batch.quad(0xd6c6b6,p(a,h,-d),p(x,y,-d),p(x,cap,-d),p(a,cap,-d))
    arch.batch.quad(0xb68f79,p(x,y,-d),p(a,h,-d),p(a,h,d),p(x,y,d))
  }
  arch.box(0x6a4b41,0,cap+.041,0,2*r+.849,.134,.806)
  if(!detail)return
  arch.ring(ivory,0,sill,d+.021,r+.089,r,22,0,Math.PI,rise/r)
  arch.box(0x7d4628,0,4.657,.369,5.067,.81,.157)
  caption(arch,0,4.655,.467,4.979,.73,'М А Т У Р','#ba562b','#ffefcc')
  for(const x of [-1.742,.038,1.781]){
    arch.bar(steel,[x,cap,.244],[x,cap+.264,.657],.018)
    arch.box(coal,x,cap+.281,.66,.226,.103,.155)
  }
}

function terrace(w,h){
  const x=-2.816
  w.box(coal,x,h/2,.878,3.59,h,1.755)
  w.box(0xbca385,x,h-.056,.935,3.59,.131,1.886)
  doors(w,x,h,.136,1.693,2.293,ivory,0x829598)
  for(let i=0;i<20;i++)w.cylinder(steel,-4.531+i*.18,h,1.848,.018,.96,.018,5)
  for(const y of [h+.12,h+.953])w.bar(steel,[-4.553,y,1.852],[-1.056,y,1.852],.031,6)
  for(const a of [-4.56,-1.092])w.cylinder(steel,a,h,1.86,.047,2.69,.048,6)
  w.box(0xd7c3a9,x,h+2.696,.906,3.789,.117,2.141)
  caption(w,x,h+2.883,1.979,3.947,.471,'ШАУРМА ХАУС','#f3e7d6','#48302a')
}

export function chavaynaEntry(g,d){
  const w=entryFrame(g,d,true),k=d.ch32
  if(k==='travel'){
    w.box(0x91857d,0,.043,.336,1.824,.086,.687)
    w.box(0x372a25,0,1.235,.06,1.56,2.426,.137)
    w.rect(0x48342c,0,1.237,.147,1.41,2.304)
    w.rect(0x92745e,.062,1.231,.156,.016,2.302)
    w.box(0xe4dbc0,.154,1.153,.183,.034,.22,.043)
    caption(w,0,2.108,.178,.8,.192,'МАТУР','#433128','#e5c565')
    caption(w,1.009,1.864,.062,.36,.466,'МАТУР','#b44d29','#fff9ed')
    return
  }
  const {height:h,depth}=d.stairs,opt=k==='optic',food=k==='food'
  steps(w,0,d.stairs,true,opt?0xc0ad98:0x938479)
  doors(w,0,h,.148,1.723,2.235,opt?ivory:0xe1e0cf,food?0x657176:0x829198)
  for(const i of [-1,1]){
    const x=(d.stairs.half-.019)*i
    w.cylinder(steel,x,h,.983,.029,2.558,.03,6)
    w.rect(stone,x,1.707,.059,.131,3.41)
  }
  if(opt){
    w.box(ivory,0,h+2.413,.669,2.971,.202,1.41)
    w.box(ivory,0,h+2.492,1.383,3.584,.677,.107)
    for(const k of [-1,1])w.bar(0xa19580,[0,h+3.031,1.37],[1.139*k,h+2.737,1.389],.049)
    caption(w,0,h+2.478,1.453,3.327,.547,'ОПТИКА','#eee6d4','#2c4788')
    return
  }
  if(food)terrace(w,h)
  const z=1.311,rad=1.121,y=h+2.399
  w.ring(ivory,0,y,z,rad,0,18,0,Math.PI,.716)
  w.ring(food?0x8e432d:0x933535,0,y,z+.016,rad,rad-.073,18,0,Math.PI,.716)
  for(let i=1;i<=18;i++){
    const at=(j,r)=>w.point(rad*Math.cos(j*Math.PI/18),y+rad*.716*Math.sin(j*Math.PI/18),r)
    w.batch.quad(food?0x69402c:0xa4373a,at(i,z),at(i-1,z),at(i-1,.057),at(i,.057))
  }
  caption(w,0,y+.178,z+.03,1.979,.287,food?'№ 1':'МАРПРОМХОЛОД','#f0eadc',food?'#a13429':'#2e5e89')
  if(!food)caption(w,0,y+.478,z+.03,.577,.166,'−04','#38404a','#d47469')
}
