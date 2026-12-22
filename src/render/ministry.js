import {side,cladding as face,ivory,band,teak,stone} from './academic-base.js'
import {caption,pavement,doors} from './venue-parts.js'
import {panel} from './retail-base.js'

const brick=0xa85835,blue=0x214f83,trim=0x183657,dusk=0x593326
function pane(w,u,y,d,width,h,j){
  w.rect(dusk,u,y,d,width+.137,h+.143)
  panel(w,8+j%8,u,y,d+.026,width,h,0xaab7b9)
  if(w.detail){
    w.rect(teak,u,y,d+.089,.053,h)
    w.rect(blue,u,y+h*.223,d+.093,width,.062)
    w.box(stone,u,y-h*.5-.133,d+.059,width+.445,.133,.281)
  }
}
function tower(w,x){
  w.box(brick,x,14.052,-3.127,3.342,4.672,6.434)
  face(w,brick,x,13.861,.133,3.336,4.955,0)
  for(const k of [-1,1]){
    w.rect(ivory,x+k*1.436,9.928,.231,.167,12.784)
    w.box(brick,x+k*1.384,16.664,-.113,.629,.749,.724)
    w.cylinder(0xdeaa5d,x+k*1.384,17.043,-.114,.131,.4,.023,6)
  }
  w.box(blue,x,16.326,.056,3.487,.228,.341)
  for(const j of [0,1,2])pane(w,x,4.893+j*3.771,.22,1.258,2.251,j+5)
  w.ring(ivory,x,15.187,.193,.612,.404,11)
}
function main(w){
  const d=w.b.doors.find(d=>d.id===2333)
  const x=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
  const n=11,pitch=w.len/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*pitch
    if(i===0||i===n-1)continue
    for(let j=0;j<3;j++){
      if(!j&&Math.abs(u-x)<1.76)continue
      const y=2.376+j*3.761
      w.rect(ivory,u,y,.036,1.967,2.886)
      pane(w,u,y,.065,1.407,2.297,j+i)
      if(j===0)w.arch(ivory,u,y+1.046,.044,2.006,1.087,1.029,7)
    }
    if(i<10)w.box(0x90361f,pitch*i,6.712,.071,.272,11.423,.267)
  }
  for(const u of [1.579,w.len-1.621])tower(w,u)
  doors(w,x,0,.197,2.441,3.132,0x4c3225,0xb7bdca)
  w.box(trim,x,3.321,.576,4.197,.227,1.155)
  if(w.detail){
    caption(w,x,3.709,1.141,4.153,.519,'Министерство спорта','#174477')
    caption(w,x-2.329,2.356,.132,.985,.373,'Успенская • 38','#244b84')
  }
  pavement(w,-.524,1.763,w.len+2.136,1.763,4.196,0xc9c1aa,.003)
}
export function ministrySport(g,b,detail){
  const h=b.h
  for(let i=0;i<6;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    face(w,brick,L/2,h/2-.046,0,L+.047,h+.118,0)
    face(w,0x875645,L*.5,.414,.016,L+.059,.883,7)
    for(const y of [.873,4.295,8.071,11.969])band(w,y,.151,ivory,.19)
    band(w,h-.14,.367,blue,.307)
    if(i===5)main(w)
    else if(L>5.33){
      const n=Math.max(2,Math.round(L/3.567))
      for(let j=0;j<n;j++){
        const x=L*(j+.5)/n
        for(let k=0;k<3;k++)pane(w,x,2.443+3.717*k,.072,1.482,2.186,k+j)
      }
    }
  }
  const w=side(g,b,detail,b.p,5)
  const A=w.point(-.15,h,.157),B=w.point(31.938,h,.157),
    C=w.point(31.933,h,-16.257),D=w.point(-.189,h,-16.267)
  const P=w.point(4.671,h+3.827,-7.553),Q=w.point(27.159,h+3.827,-7.553)
  for(const [a,b,c,d] of [[A,B,Q,P],[B,C,Q,Q],[C,D,P,Q],[D,A,P,P]])w.batch.quad(blue,a,b,c,d)
  g.use('plain').horizontal(blue,b,h)
}
