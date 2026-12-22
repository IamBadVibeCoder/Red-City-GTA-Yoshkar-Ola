import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {venueWall,caption,glint} from './venue-parts.js'
import {tileUV} from './district-textures.js'

const pale=0xe8c275,red=0x9f4b34,cream=0xeee4d0,window=0x64747a
const roof=0x224687,white=0xf5ebd7,ink=0x352e2e
function brick(w,u,y,d,width,h,color,i=0){
  const l=u-width*.5,r=u+width*.5,a=y-h*.5,b=y+h*.5
  w.g.use('district').quad(color,w.point(l,a,d),w.point(r,a,d),w.point(r,b,d),w.point(l,b,d),tileUV(1,i),.897)
}
function glass(w,u,y,d,width,h,tint){
  w.rect(tint,u,y,d,width,h)
  glint(w,u,y,d+.017,width-.121,h-.127,window)
  w.rect(tint,u,y+h*.212,d+.032,width,.061)
  w.rect(tint,u-.19*width,y-.07*h,d+.034,.054,h*.792)
  w.box(cream,u,y-h*.5,d+.055,width+.082,.067,.178)
}

// Flat painted arches on a brick wall. The light lower panels are
// blind recesses, unlike the continuous band of narrow windows above.
function blindArc(w,u){
  w.arch(pale,u,.377,.032,1.827,3.051,.863,12)
  w.arch(red,u,.392,.044,1.474,2.794,.706,12)
  w.rect(cream,u,1.387,.062,.938,1.594)
  w.rect(pale,u,2.511,.067,1.606,.182)
  w.rect(pale,u,2.344,.081,1.45,.073)
}
function side(g,b,wing,i,front,detail){
  const e=edge(wing.p,i),L=e.length
  const w=venueWall(g,b,detail,e)
  const n=Math.max(1,Math.ceil(L/3.6))
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n
    brick(w,u,2.127,0,L/n,4.254,cream,j)
    brick(w,u,5.194,0,L/n,1.892,pale,j)
  }
  w.rect(0xb78a77,L*.5,.159,.02,L,.318)
  w.rect(red,L*.5,.419,.021,L,.192)
  w.rect(red,L*.5,4.023,.024,L,.296)
  w.rect(pale,L*.5,3.888,.026,L,.084)
  w.rect(cream,L*.5,4.772,.026,L,.641)
  w.box(0x543a30,L*.5,6.108,.061,L,.206,.219)
  if(!front)return
  const inside=i===0&&wing===b.groundWings[0]?L-1.42:1.42
  const lane=inside<L/2?1:-1
  const length=L-1.541
  w.rect(pale,inside,2.171,.051,2.84,3.981)
  for(const h of [2.26,3.217,4.083])w.rect(red,inside,h,.063,2.84,.255)
  for(let j=0;j<2;j++){
    const u=inside+lane*(7.215+j*10.907)
    if(u>L-4.91||u<4.91)continue
    for(let k=0;k<4;k++){
      const x=u+(k-1.5)*2.247
      if(detail)blindArc(w,x)
      else w.rect(red,x,1.533,.05,1.323,2.262)
    }
    for(const k of [-1,1])w.box(pale,u+k*5.193,2.108,.058,.238,3.771,.141)
    w.rect(pale,u,2.474,.096,10.421,.163)
  }
  const pitch=(length-2.28)/10
  for(let k=0;k<10;k++){
    const u=inside+lane*(2.45+(k+.5)*pitch)
    if(detail)glass(w,u,5.465,.056,1.289,.815,red)
    else w.rect(window,u,5.465,.055,1.243,.756)
  }
  if(detail){
    const x=inside-lane*1.234
    w.bar(white,[x,.294,.209],[x,6.083,.209],.071)
    w.bar(steel,[x,.296,.212],[x,.16,.437],.076)
  }
}
const steel=0x9a968b
function stand(g,b,wing,detail){
  const eaves=6.125
  const bat=g.use('plain')
  for(let i=0;i<wing.p.length/2;i++)side(g,b,wing,i,i===0,detail)
  bat.horizontal(0x534b41,wing,eaves)
  const e=edge(wing.p,0),w=new Wall(bat,e.x,e.z,e.angle)
  const l=-.213,r=e.length+.217,x=-6.17,h=7.118
  for(const [z,t,Z,T]of [[.205,eaves,x,h],[x,h,-12.498,eaves]]){
    bat.quad(roof,w.point(l,t,z),w.point(r,t,z),w.point(r,T,Z),w.point(l,T,Z))
    if(detail)for(let k=l;k<r;k+=.536)w.bar(0x324f78,[k,t,z],[k,T,Z],.022,4)
  }
  for(const u of [l,r]){
    const v=u===l?-1:1
    bat.quad(pale,w.point(u,eaves,-6.17-v*6.37),w.point(u,eaves,-6.17+v*6.37),
      w.point(u,h,x+.012),w.point(u,h,x-.012))
  }
}

function crown(g,b,v,detail){
  const frame=venueWall(g,b,detail,v),dy=v.base
  const slab=g.use('plain')
  const h=7.684
  const under=slab.idx.length
  slab.horizontal(0xada593,v.span,dy)
  for(let i=under;i<slab.idx.length;i+=3){
    const j=slab.idx[i]
    slab.idx[i]=slab.idx[i+2]
    slab.idx[i+2]=j
  }
  slab.horizontal(roof,v.span,h+.121)
  for(let i=0;i<v.span.p.length/2;i++){
    const e=edge(v.span.p,i),w=venueWall(g,b,detail,e),L=e.length
    brick(w,L/2,(h+dy)/2,.003,L,h-dy,0xc79962,i)
    w.box(red,L/2,dy+.197,.042,L+.077,.397,.189)
    w.box(white,L/2,h-.013,.112,L+.182,.294,.314)
    const n=i===1||i===2?2:1
    if(i===4||i===6)continue
    for(let k=0;k<n;k++){
      const x=(k+.5)*L/n
      if(detail)glass(w,x,dy+1.905,.081,.873,1.475,white)
      else w.rect(window,x,dy+1.905,.084,.783,1.4)
    }
  }
  frame.box(red,-.193,dy+3.073,.219,3.673,.864,.68)
  caption(frame,-.19,dy+3.133,.569,3.487,.452,'ИППОДРОМ','#863f33','#fce6a8')
  if(detail){
    frame.rect(pale,-.191,dy+2.768,.572,3.34,.046)
    for(const side of [-1,1])frame.box(red,-.193+side*1.749,dy+2.324,.171,.149,2.184,.38)
  }
}
export function hippodrome(g,b,detail){
  const v=b.hippodrome64
  stand(g,b,b.groundWings[0],detail)
  stand(g,b,b.groundWings[1],detail)
  const w=new Wall(g.use('plain'),v.x,v.z,v.angle)
  for(const {u,d,r} of v.posts){
    w.cylinder(red,u,0,d,r,v.base,r,detail?14:7)
    if(detail)w.cylinder(0x6a483d,u,0,d,r+.042,.086,r+.042,10)
  }
  crown(g,b,v,detail)
}
