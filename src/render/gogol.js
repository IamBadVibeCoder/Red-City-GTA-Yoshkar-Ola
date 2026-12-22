import {museumBase as base,museumColumns,museumEntrance} from '../geo/lenin-centre.js'
import {cladding as face,side,band,ivory,lead,soffitLamp,officeGlass} from './academic-base.js'
import {pavement,steps,caption,doors,venueWall} from './venue-parts.js'
import {panel} from './retail-base.js'

const grey=0x9e9a98,white=0xe6e5de,steel=0x627287,zinc=0xd6daea
const field=0x1678bf,navy=0x263e60,night=0x264064,azure=0x529dd3
const plate=(w,c,a,b,d,e)=>w.batch.quad(c,w.point(...a),w.point(...b),w.point(...d),w.point(...e))

// Original graphic composed directly in facade space. Mirroring the
// three bands across the folded walls keeps their joins continuous.
function skyline(w,len,left,right,j,seed){
  const n=w.detail?5:3,width=len/n
  const ink=j===1?0x73a8d1:zinc,windows=j===1?0xf9dc94:navy
  const wave=u=>left+(right-left)*u/len
  const u=(x,h,d=.124)=>[x,wave(x)+h,d]
  for(let i=0;i<n;i++){
    const a=width*i,b=a+width,x=(a+b)/2
    const style=(3*i+seed+j)%5
    const h=(.814+.189*(style%4))*(j===1?1.18:1)
    plate(w,ink,u(a,-.008),u(b,-.008),u(b,h),u(a,h))
    if(style===0||style===2||style===4){
      const high=h+(style===4?.914:.392)
      plate(w,ink,u(a,h),u(b,h),u(x,high),u(x,high))
      if(w.detail)w.rect(windows,x,wave(x)+h+.191,.154,.152,.181)
    }else{
      const R=width*.336
      w.ring(ink,x,wave(x)+h-.041,.126,R,0,6,0,Math.PI,1.083)
      if(w.detail)w.rect(ink,x,wave(x)+h+R,.131,.035,.43)
    }
    if(!w.detail)continue
    for(let k=1;k<3;k++){
      const v=a+width*k/3
      for(let f=0;f<2;f++)w.rect(windows,v,wave(v)+(.27+.427*f)*h,.173,.155,.191)
    }
    w.rect(windows,b,wave(b)+h/2,.176,.027,h)
  }
}
function mural(w,i){
  const len=w.len,h=w.b.h
  const isFold=(i-19)%2
  face(w,field,len/2,(h+base)/2,.006,len+.042,h-base+.026,3,.94)
  face(w,night,len/2,4.681,.053,len+.02,1.427,3)
  const t=(k)=>Math.sin(k*1.713)*.341
  const x=5.457+t(i),X=5.457+t(i+1)
  const y=9.027+t(i+4),Y=9.027+t(i+5)
  const z=12.867+t(i+8),Z=12.867+t(i+9)
  plate(w,navy,[0,base,.094],[len,base,.094],[len,X,.094],[0,x,.094])
  plate(w,navy,[0,y,.094],[len,Y,.094],[len,Z,.094],[0,z,.094])
  skyline(w,len,x,X,0,i)
  skyline(w,len,z,Z,2,i+1)
  if(!isFold){
    // A ribbon of river blue and a few small bridge arches.
    const n=w.detail?4:2
    for(let k=0;k<n;k++){
      const a=len*k/n,b=len*(k+1)/n
      const start=w=>y+(Y-y)*w/len
      const A=start(a),B=start(b)
      plate(w,zinc,[a,A-.07,.137],[b,B-.07,.137],[b,B+.093,.137],[a,A+.093,.137])
      w.ring(zinc,(a+b)*.5,(A+B)*.5-.629,.142,(b-a)*.49,(b-a)*.405,7,0,Math.PI,.613/((b-a)*.49))
    }
  }else if(i===21||i===25){
    const R=1.763,u=len*.5
    w.ring(zinc,u,11.027,.158,R,R-.118,18)
    w.ring(zinc,u,11.027,.167,.196,.032,8)
    if(w.detail){
      for(let k=0;k<12;k++){
        const a=k*Math.PI/6,x=u+Math.cos(a)*R,y=11.027+Math.sin(a)*R
        plate(w,zinc,[u,11.016,.156],[u,11.047,.156],[x,y+.016,.156],[x,y-.017,.156])
        w.rect(azure,x,y,.169,.138,.178)
      }
    }
  }else skyline(w,len,y,Y,1,i)
  const x0=isFold?len-.39:.397
  face(w,white,x0,(h+base)*.5-.563,.205,.797,h-base-1.071)
  for(let j=0;j<3;j++)
    officeGlass(w,10+j,x0,6.072+j*3.794,.224,.758,1.801,0xc0cddb)
  band(w,h+.073,.162,navy,.427)
}
function entrance(w,d){
  const s=d.stairs
  steps(w,0,s,true,0xb7b9b9)
  w.box(lead,0,3.966,.837,8.546,.257,1.964)
  w.box(white,0,4.445,.824,8.681,.93,2.079)
  w.rect(steel,0,4.931,1.873,8.627,.061)
  for(let j=-2;j<=2;j++){
    const x=j*1.181
    if(j===1||j===-1)doors(w,x,s.height,.131,1.169,2.584,ivory,0xc8d4e0,1)
    else panel(w,8+Math.abs(j),x,s.height+1.26,.092,1.089,2.487,0xc6d4df)
    w.rect(white,x+.563,s.height+1.262,.178,.085,2.617)
  }
  for(const k of [-1,1])w.box(lead,3.542*k,1.947,.039,.492,3.957,.343)
  if(w.detail){
    for(let i=-2;i<=2;i++)soffitLamp(w,i*1.733,3.817,1.084,.759,.203)
    w.rect(white,0,s.height+2.071,.223,5.947,.056)
    caption(w,3.536,2.872,.237,.67,.491,'РМИИ','#8c8a83')
    caption(w,3.546,3.386,.241,.71,.242,'Гоголя • 15','#22558b')
  }
}
export function artsMuseum(g,b,detail){
  const h=b.h
  const w=venueWall(g,b,detail,museumEntrance)
  const p=b.groundWings[0].p
  for(let i=0;i<p.length/2;i++){
    const a=side(g,b,detail,p,i)
    face(a,grey,a.len/2,base*.5-.089,.011,a.len+.023,base+.188,7)
    a.rect(0x794731,a.len/2,.257,.029,a.len+.01,.515)
    if(i===21||a.len<2.1)continue
    const n=Math.max(1,Math.round(a.len/1.717))
    for(let j=0;j<n;j++){
      const x=a.len*(j+.5)/n
      a.rect(white,x,2.429,.043,a.len/n+.014,1.577)
      panel(a,13,x,2.44,.067,a.len/n-.104,1.483,0x8995a1)
      if(detail)a.rect(ivory,x,2.718,.082,a.len/n,.058)
    }
  }
  for(const span of b.upperVias)g.use('plain').horizontal(0x675e58,span,span.base)
  for(const [u,v] of museumColumns){
    w.box(0xbab9af,u,base*.5-.032,v,.46,base+.093,.462)
    w.box(0x815345,u,.247,v,.499,.544,.51)
  }
  for(let i=0;i<b.p.length/2;i++){
    const a=side(g,b,detail,b.p,i)
    if(i>=19&&i<=26){
      mural(a,i)
      continue
    }
    face(a,white,a.len/2,(h+base)/2,.015,a.len+.014,h-base+.145)
    band(a,h,.161,steel)
    if(a.len<2.065)continue
    const n=Math.ceil(a.len/2.677)
    for(let j=0;j<n;j++)for(let k=0;k<3;k++){
      const x=a.len*(j+.5)/n
      officeGlass(a,8+((j+k)%8),x,6.125+k*3.774,.041,a.len/n-.536,1.838,0xb9c6d3)
      if(detail)a.rect(grey,x,6.125+k*3.774,.061,.061,1.878)
    }
  }
  g.use('plain').horizontal(0x787777,b,h+.112)
  entrance(w,b.doors.find(d=>d.id===727))
  pavement(w,0,1.041,.03,14.064,7.608,0xc5c4ba,.003)
  pavement(w,-14.549,-6.542,14.721,-6.542,9.81,0xa59c90,-.006)
  pavement(w,-12.411,-6.478,-13.518,7.956,3.779,0xc2b7a9,-.009)
  pavement(w,11.175,-6.011,12.253,7.677,3.371,0xc4bda9,-.007)
  pavement(w,-15.381,11.457,21.639,13.553,3.676,0xc4bfae,.004)
}
