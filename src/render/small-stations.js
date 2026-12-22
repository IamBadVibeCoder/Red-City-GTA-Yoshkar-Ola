import {kuyarWalk} from '../geo/small-stations.js'
import {side,face,ivory,iron,sash} from './academic-base.js'
import {caption,doors,pavement} from './venue-parts.js'

const lime=0xefe8d8,red=0xb53a30,roof=0x984533
function roofOver(w,x,y,d,width,depth,rise,c,ridgeInset=0){
  const half=width*.5
  const p=(u,v,t)=>w.point(x+u,y+v,d-t)
  for(const k of [-1,1]){
    w.batch.quad(c,p(k*half,0,0),p(k*half,0,depth),p(0,rise,depth-ridgeInset),p(0,rise,ridgeInset))
    if(w.detail)for(let t=.27;t<depth;t+=.72){
      const f=ridgeInset?Math.max(0,1-Math.min(t,depth-t)/ridgeInset):0
      w.bar(c,[x+k*half,y,d-t],[x+k*f*half,y+rise*(1-f),d-t],.011,3)
    }
    w.box(iron,x+k*half,y-.09,d-.5*depth,.1,.152,depth)
  }
  for(const [t,i] of [[0,1],[depth,-1]]){
    const peak=p(0,rise,t+i*ridgeInset)
    w.batch.quad(ridgeInset?c:lime,p(half,0,t),p(-half,0,t),peak,peak)
    if(!ridgeInset&&w.detail)for(const k of [-1,1])
      w.bar(0xa6a7a3,[x+k*half,y,d-t],[x,y+rise,d-t],.074,5)
  }
}
function casement(w,x,d,tone){
  w.arch(tone,x,.612,d,1.73,2.795,.857,7)
  w.rect(iron,x,1.791,d+.012,1.267,1.96)
  sash(w,x,1.794,d+.022,1.224,1.934,1,0x84959c,true)
  w.rect(ivory,x,2.221,d+.112,1.297,.064)
  if(w.detail){
    w.box(0xc3b9a2,x,.79,d+.12,1.451,.119,.243)
    w.rect(ivory,x+.254,1.83,d+.11,.057,1.926)
  }
}
// Kuyar, from the track side. Five arched openings along the low
// wing. The large circular surround encloses a rectangular steel grille.
const rose=0xbf6663,ochre=0xf5dfaa,slate=0x87554b
function kuyar(w,i){
  const u=w.len/2,l=w.len
  if(i===1||i===4){
    const n=i===4?8:4
    for(let j=0;j<n;j++)w.rect(rose,u,.641+j*.399,.012,l,.298)
    w.rect(ivory,u,.641+(n-.425)*.399,.014,l,.137)
  }
  if(i===0||i===5){
    for(const x of (i===0?[u]:[2.531,6.195,9.427,18.126,21.395]))casement(w,x,.028,rose)
  }else if(i===1){
    for(let n=0;n<5;n++){
      const x=l*(n+.482)/5
      casement(w,x,.029,ivory)
      w.ring(ivory,x,2.534,.071,.889,.826,11,0,Math.PI)
      if(w.detail)w.rect(0xe4ddca,x,2.338,.175,1.128,.054)
    }
    roofOver(w,u,4.355,.377,l+.838,10.741,1.743,slate,3.669)
    if(w.detail){
      w.box(0xdac6a6,3.817,5.641,-5.239,.516,1.596,.488)
      w.box(0xb7ae9f,3.817,6.41,-5.239,.64,.136,.623)
    }
  }else if(i===3){
    roofOver(w,u,4.377,.597,l+.991,12.288,2.39,slate)
    w.ring(ivory,u,1.934,.046,2.035,0,28)
    w.ring(rose,u,1.934,.061,1.819,0,28)
    // The top roundel sits on the face of the gable, not behind it.
    w.ring(ivory,u,4.992,.619,.517,0,19)
    w.ring(rose,u,4.992,.632,.382,.181,17)
    sash(w,u,1.722,.084,2.997,2.538,4,0x9ca5a5,true)
    for(const k of [-1,1])w.rect(ivory,u+k*.88,2.059,.194,.08,3.207)
    if(w.detail){
      for(let j=-5;j<=5;j++)w.rect(0xc3b9a2,u+j*.269,1.728,.197,.032,2.498)
      for(const y of [.863,1.257,1.954,2.336,2.714])w.rect(0xc3b9a2,u,y,.198,2.918,.03)
      for(const s of [-1,1]){
        for(const z of [-1,0,1])w.bar(iron,[u-.419+z*.879,1.864-s*.74,.202],[u+.411+z*.879,1.864+s*.74,.202],.012,4)
        w.box(0x9c998b,u+2.331*s,2.08,.136,.055,3.873,.056)
      }
      w.box(0xd8d7ce,u-2.057,1.947,.289,.626,.459,.437)
      w.ring(0x6b706f,u-2.128,1.943,.515,.183)
      caption(w,u,3.275,.221,1.328,.497,'КУЯР','#dfdbca','#a72e25')
    }
  }else if(i===4){
    const x=kuyarWalk[0][0]
    for(const a of [1.672,9.486])casement(w,a,.026,ivory)
    doors(w,x,.017,.041,1.849,2.522,0x574b42,0x777e84)
    roofOver(w,x,2.832,1.624,2.79,1.75,.537,0x8c9497)
    pavement(w,x,-.18,x,8,2.629,0xdad7d0,.001)
    // The station gate opens between the two stretches of platform
    // fencing. This bends past the existing bench, then joins the deck.
    for(let n=1;n<kuyarWalk.length;n++){
      const [a,b]=kuyarWalk[n-1],[u,v]=kuyarWalk[n]
      pavement(w,a,b+(n===2?.604:0),u,v,1.318,0xccc7b2,.002+.0004*n)
    }
    if(w.detail){
      caption(w,x,2.574,.11,1.804,.349,'КУЯР','#dcd1bc','#3c4248')
      caption(w,x-1.719,1.611,.122,1.223,.294,'← Платформа','#733632','#eee8dc')
    }
  }
  if(i===3||i===4)for(const x of [.373,l-.385])for(let n=0;n<9;n++)
    w.box(rose,x,.761+n*.414,.04,n%2?.861:.562,.259,.112)
}
function nolka(w,i){
  const {len:l}=w,u=l*.5,green=0x508765
  if(i===1){
    roofOver(w,u-3.98,4.11,.316,23.911,10.96,1.975,green,5.332)
    for(const x of [3.331,6.621,9.871]){
      w.rect(red,x,1.839,.038,1.912,1.985)
      sash(w,x,1.839,.063,1.539,1.66,1)
    }
  }else if(i===3){
    for(const x of [2.85,7.36,11.86,16.27,20.56])casement(w,x,.02,red)
  }else if(i===5){
    // Gabled glass bay and the narrow raised stair tower against the
    // white and green station front on Stantsionnaya Street.
    roofOver(w,3.112,4.144,.37,6.376,12.415,1.798,green)
    for(const k of [-1,1])w.bar(red,[3.112+k*3.18,4.178,.439],[3.112,5.921,.439],.119)
    for(let n=0;n<5;n++){
      const x=1.036+n*1.042,h=2.921+Math.min(n,4-n)*.49
      w.rect(red,x,.37+h*.5,.034,1.069,h+.1)
      sash(w,x,.37+h*.5,.054,.971,h-.104,n,0xa0b3b0,true)
    }
    w.box(lime,7.249,5.018,-.671,1.917,2.945,1.464)
    roofOver(w,7.249,6.482,.21,2.292,1.989,1.074,green)
    w.rect(red,7.249,4.397,.103,1.648,3.692)
    sash(w,7.249,4.4,.114,1.339,3.473,3,0x95afb8,true)
    doors(w,7.292,.01,.095,1.594,2.579,red,0x8d9996)
    pavement(w,7.292,0,7.292,9,2.292)
    if(w.detail)caption(w,7.284,2.88,.164,1.641,.365,'НОЛЬКА','#aa4032','#fffcef')
  }
}
export function localStation(g,b,detail){
  const id=b.smallStation
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),u=w.len*.5
    face(w,id===1582?ochre:lime,u,b.h*.5-.015,0,w.len,b.h+.062)
    w.box(0xada392,u,.243,-.017,w.len,.567,.194)
    w.box(0xb7b5a7,u,b.h-.113,-.01,w.len+.172,.214,.38)
    if(id===1582)kuyar(w,i)
    else if(id===1695)nolka(w,i)
    else if(i===3){
      const d=b.doors[0],x=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
      roofOver(w,u,b.h,.436,w.len+.872,13.915,2.608,0x984f3c,5.144)
      for(const a of [1.628,8.528,12.348,16.167,19.98])casement(w,a,.011,red)
      doors(w,x,0,.053,1.86,2.589,0x7d4631,0x7394a1)
      pavement(w,x,0,x,8,2.913)
      if(detail)caption(w,x,3.08,.111,3.455,.426,'АКСАМАТОВО','#eee1d4','#9d3e2e')
    }else{
      const n=w.len>14?5:3
      for(let j=0;j<n;j++)casement(w,w.len*(j+.5)/n,.021,0xb2b1a7)
    }
  }
  g.use('plain').horizontal(0x8f684b,b,b.h+.012)
}
