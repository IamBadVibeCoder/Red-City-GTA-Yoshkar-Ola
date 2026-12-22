import {side,cladding,band,ivory,lead} from './academic-base.js'
import {merchant,residence,shopBays,link} from './lenin-shops.js'
import {pavement,caption} from './venue-parts.js'

const stone=0xbcb7a8,concrete=0xd2cfc0,cap=0x9b9b8e,plaster=0xe6dfc9
const oxide=0x835d4b,peach=0xe7ab7b,sea=0x323d48
const mast=0x8c8579,dark=0x494142,awning=0xe3e4de

function undercroft(w,b){
  const u=b.id===30023?-2.25:0
  const W=w.len-u,x=(w.len+u)*.5
  const m=3.704
  // The cantilever is continuous over shops and the passage to the yard.
  // Leave the full first floor clear below the sign band.
  w.box(awning,x,m+.066,1.623,W,.142,3.456)
  w.box(0x9a8d7e,x,4.929,1.619,W+.074,.163,3.388)
  w.box(0xcbc8bb,x,4.382,3.224,W,1.136,.275)
  w.box(dark,x,3.728,3.296,W+.107,.084,.193)
  for(const z of [1.029,2.025,3.046])w.box(0x918a7f,x,3.681,z,W,.05,.028)
  for(const a of b.firstMay.masts){
    w.cylinder(lead,a,3.619,2.351,.157,.109,.179,6)
    w.cylinder(0xffefd7,a,3.591,2.351,.121,.046,.138,6)
    if(w.detail)w.retail.quad(0xffe6bd,w.point(a-.108,3.576,2.278),w.point(a+.108,3.576,2.278),
      w.point(a+.108,3.576,2.429),w.point(a-.108,3.576,2.429),[.311,.062,.313,.062,.313,.064,.311,.064])
  }
  for(const a of b.firstMay.fins){
    const W=.14
    w.box(oxide,a,.193,.306,.54,.477,.631)
    for(const k of [-1,1]){
      const p=a+k*W
      w.batch.quad(k>0?stone:0xc2b7a3,w.point(p,.383,.089),w.point(p,.383,.61),
        w.point(p,m,1.378),w.point(p,m,.089))
    }
    w.batch.quad(ivory,w.point(a-W,.381,.61),w.point(a+W,.381,.61),
      w.point(a+W,m,1.378),w.point(a-W,m,1.378))
    if(w.detail)w.rect(0x826957,a+.329,.669,.069,.17,.211)
  }
  if(w.detail){
    const n=Math.floor(W/.366)
    for(let i=1;i<n;i++)w.rect(0xaca99f,u+W*i/n,4.361,3.381,.017,1.127)
  }
  const exit=b.id===30023?w.len+2.581:w.len
  pavement(w,u,2.371,exit,2.733,4.988,0xc3b7a9,.004)
  pavement(w,u,1.09,exit,1.137,2.074,0x806f65,.008)
  const dist=b.id===30023?.52:0
  // A second narrow strip marks the formerly raised lip. No step on the
  // wheelchair route and no solid curb across the pedestrian passage.
  w.box(0x977965,w.len*.5,.014,2.183,w.len-.184,.029,.127)
  pavement(w,0,4.614+dist,w.len,5.183+dist,.451,stone,-.014)
  if(b.id===30023){
    pavement(w,-1.131,2.197,-1.239,-23.017,2.123,0xb5ab9f,.011)
    captionIf(w,w.len-1.189)
  }else captionIf(w,1.146)
  if(w.detail)for(const {u,v} of b.firstMay.trees){
    // Whitewash the lower trunks like the row of limes in the street photo.
    w.cylinder(0xd6d2c2,u,-.101,v,.226,1.164,.167,7)
    w.cylinder(0x968872,u,-.081,v,.462,.119,.496,7)
  }
}
function captionIf(w,x){
  if(w.detail)caption(w,x,2.669,.174,1.612,.291,'Первомайская • 164','#15528d')
}
function parapet(w,i,h){
  const n=Math.max(1,Math.floor(w.len/.699))
  w.box(plaster,w.len*.5,h+.431,.021,w.len+.02,.977,.184)
  w.rect(lead,w.len*.5,h-.125,.157,w.len,.099)
  w.box(concrete,w.len*.5,h+.968,.024,w.len+.186,.153,.396)
  // Closely spaced fins give this long 1982 roof its distinctive edge.
  if(i===w.b.firstMay.wall||w.len>14)for(let k=0;k<n;k++){
    const u=(k+.5)*w.len/n
    w.rect(cap,u-.073,h+1.106,.201,.169,1.973)
    w.rect(ivory,u,h+1.106,.209,.179,2.116)
    if(w.detail){
      w.batch.quad(concrete,w.point(u-.09,h+.08,.211),w.point(u-.09,h+.08,-.32),
        w.point(u-.09,h+2.161,-.32),w.point(u-.09,h+2.161,.211))
    }
  }
}
function highStreet(g,b,detail){
  const h=b.h
  const wing=b.id===30023
  const publicWall=b.firstMay.wall
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),m=w.len*.5
    const front=i===publicWall,rear=i===(wing?5:1)
    cladding(w,front?plaster:concrete,m,(h+4.57)*.5,.008,w.len+.039,h-4.562,3,.951)
    cladding(w,front?peach:stone,m,2.269,.012,w.len+.031,4.752,front?3:2,.906)
    cladding(w,0x846455,m,.268,.044,w.len+.019,.688,7)
    parapet(w,i,h)
    if(front){
      undercroft(w,b)
      const n=wing?20:18
      residence(w,i,n,4.881,7,wing?[0,1,2,8,9,10,17,18,19]:[0,1,2,7,8,9,15,16,17],true)
      shopBays(w,n,3.487,true)
    }else if(rear){
      residence(w,i,16,4.631,7,[1,5,10,14])
      band(w,4.338,.316,0xb0a599)
      shopBays(w,14,3.184)
    }else if(w.len>12.76&&i!==(wing?6:0)){
      residence(w,i,Math.floor(w.len/5.817),4.614,7)
      shopBays(w,5,3.284)
    }
  }
  const back=side(g,b,detail,b.p,publicWall)
  for(let i=0;i<2;i++){
    const x=(i?.76:.27)*back.len
    back.box(stone,x,h+.697,-8.836,4.132,1.512,3.037)
    back.box(lead,x,h+1.541,-8.836,4.488,.208,3.299)
  }
  link(g,b,detail,plaster)
  if(wing){
    const j=side(g,b,detail,b.spans[0].p,3)
    const x=j.len*.5
    j.rect(plaster,x,h+1.071,.023,j.len+.134,2.163)
    for(const y of [5.354,24.683])j.rect(stone,x,y,.048,j.len+.177,.214)
  }
}
// The apartment tower just south of the arch is higher than the two old
// wings of the market. Its shop level follows the later chamfered footprint.
function tower(g,b,detail){
  const h=b.h
  const axes=[0,0,2,4,10,3,4,2,0]
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),m=w.len*.5
    const base=4.318
    cladding(w,i===7||i===6?0xc0ad8e:0xd9cbb0,m,(h+base)*.5,.001,w.len+.029,h-base+.026,2,.924)
    cladding(w,oxide,m,base*.487,.006,w.len+.067,base+.161,7)
    band(w,h-.136,.283,stone)
    band(w,4.187,.354,mast)
    if(axes[i])residence(w,i,axes[i],base,13,i===3?[0,1,3]:i===4?[1,2,7,8]:i===7?[0,1]:i===6?[2]:[],true)
    if(i===2||i===3){
      w.box(0xf0e3c4,m,3.504,.799,w.len+.536,.343,1.857)
      w.box(sea,m,3.282,1.637,w.len+.621,.122,.224)
      pavement(w,-2.62,2.349,w.len+2.16,2.539,5.289,0xcab9aa,.009)
      shopBays(w,Math.ceil(w.len/2.936),3.347,true)
    }
  }
  const core=side(g,b,detail,b.p,4)
  core.box(0xb8a789,14.611,h+1.224,-7.916,11.548,2.522,6.914)
  core.box(lead,14.611,h+2.504,-7.916,11.899,.163,7.127)
  for(let j=0;j<4;j++)core.rect(lead,10.914+2.423*j,h+1.314,-4.371,1.068,.591)
}
export function mayArcade(g,b,detail){
  if(b.firstMay)highStreet(g,b,detail)
  else tower(g,b,detail)
  g.use('plain').horizontal(0x857f75,b,b.h)
  for(const d of b.doors)if(!d.extra)merchant(g,b,d,detail)
}
