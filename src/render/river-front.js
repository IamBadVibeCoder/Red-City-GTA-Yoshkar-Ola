import {edge} from '../geo/blocks.js'
import {Wall,ivory,stone,green,turn} from './masonry.js'
import {venueWall,doors,steps,caption,pavement} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'
import {vault} from './gate.js'
import {tileUV} from './district-textures.js'
import {residenceSeed} from './home-lights.js'

const brick=0xbb5034,wall=0xc0593b,sand=0xdfbb8b,dark=0x5c312b,metal=0x363333,glass=0x233141
const cream=0xf0dec8,granite=0x967867,rock=0x794c41,slate=0x35473f
function surface(v,L,H){
  const u=L/1.94,t=H/1.801
  const p=(a,h)=>v.point(a,h,0)
  v.g.use('brick').quad(0xffe6d9,p(0,0),p(L,0),p(L,H),p(0,H),[0,0,u,0,u,t,0,t],.655)
}
function atlas(v,n,c,x,y,d,w,h,light=0){
  const u=x-w/2,V=x+w/2,l=y-h/2,t=y+h/2
  v.g.use('district').quad(c,v.point(u,l,d),v.point(V,l,d),v.point(V,t,d),v.point(u,t,d),tileUV(n,light),.847)
}
function edgeCap(v,L,H){
  v.rect(rock,L/2,.529,.022,L,1.057)
  v.rect(sand,L/2,1.096,.028,L,.123)
  v.rect(0x632923,L/2,H-.25,.04,L,.151)
  v.box(ivory,L/2,H-.129,.066,L+.147,.186,.177)
  v.box(green,L/2,H,.115,L+.217,.153,.279)
}
function dormer(v,x,H,w=3.97){
  v.box(brick,x,H+1.273,-.304,w,2.748,1.115)
  v.arch(ivory,x,H+.221,.261,w,3.951,w*.334,8)
  v.arch(brick,x,H+.145,.289,w-.425,3.794,w*.305,8)
  v.bay(x,H+.663,.317,1.585,2.483)
  v.box(sand,x,H+.226,.207,w+.215,.223,.326)
  for(const k of [-1,1]){
    v.box(stone,x+k*(w*.5-.158),H+1.502,.186,.273,2.649,.309)
    if(v.detail)v.rect(dark,x+k*.274,H+1.831,.378,.037,1.896)
  }
}
function hip(v,L,H,depth,rise,tint=green){
  const a=v.point(-.157,H,.19),b=v.point(L+.157,H,.19)
  const c=v.point(-.157,H,-depth),d=v.point(L+.157,H,-depth)
  const offset=Math.min(.229*L,.426*depth)
  const k=v.point(offset,H+rise,-depth*.51),q=v.point(L-offset,H+rise,-depth*.51)
  for(const [color,f,g,h,j] of [[tint,a,b,q,k],[0x2c7351,b,d,q,q],[0x305b49,d,c,k,q],[0x317456,c,a,k,k]])
    v.batch.quad(color,f,g,h,j,undefined,.62)
  v.box(0x508966,L/2,H+rise,-depth*.51,L-offset*2,.128,.145)
  if(!v.detail)return
  const n=Math.floor(L/.762)
  for(let i=1;i<n;i++){
    const u=i/n,x=L*u,X=offset+(L-offset*2)*u
    v.batch.quad(0x18523d,v.point(x-.031,H,.218),v.point(x+.031,H,.218),
      v.point(X+.024,H+rise+.016,-depth*.51),v.point(X-.024,H+rise+.016,-depth*.51))
  }
}
export function sash(v,x,y,d,w,h,tall=false,light=0){
  if(tall){
    const n=v.detail?6:3
    v.arch(ivory,x,y,d,w+.273,h+.18,w*.487,n)
    v.arch(dark,x,y+.086,d+.035,w+.052,h-.024,w*.471,n)
    v.arch(glass,x,y+.124,d+.069,w-.137,h-.087,w*.442,n)
    atlas(v,20+light%10,0xc0c4ca,x,y+(h-w*.429)*.5+.114,d+.087,w-.19,h-w*.487-.184,light)
  }else{
    v.rect(ivory,x,y+h*.5,d,w+.25,h+.294)
    v.rect(dark,x,y+h*.5,d+.037,w+.041,h+.094)
    atlas(v,20+light%10,0xdbd6c9,x,y+h*.5,d+.06,w-.116,h-.104,light)
  }
  if(v.detail){
    v.rect(metal,x,y+h*.379,d+.101,.043,h*.705)
    v.rect(metal,x,y+h*.719,d+.104,w,.063)
    v.box(sand,x,y-.05,d+.082,w+.385,.124,.234)
  }
}
function cornice(v,L,h){
  v.box(sand,L/2,h,.054,L+.032,.13,.137)
  v.rect(dark,L/2,h-.113,.028,L,.092)
  if(v.detail)v.rect(ivory,L/2,h+.104,.033,L,.074)
}
function corniceWindows(v,L,H,n,seed,side=false){
  const pitch=L/n,up=(H-1.11)/3
  for(let j=0;j<n;j++){
    const x=(j+.5)*pitch
    for(let i=0;i<3;i++){
      const y=1.647+i*up
      if(side&&i===0&&v.b.doors.some(d=>{
        const pt=v.point(x,0,.1)
        return Math.hypot(d.x-pt[0],d.z-pt[2])<2.39
      }))continue
      const w=Math.min(1.82,pitch*.536)
      sash(v,x,y,.083,w,up*.648,i===2,residenceSeed(v.b.id,seed,j,i))
      if(v.detail&&!i){
        const top=y+up*.648+.136
        v.batch.quad(sand,v.point(x-w*.5-.14,top,.088),v.point(x+w*.5+.14,top,.088),
          v.point(x+w*.21,top+.386,.088),v.point(x-w*.21,top+.386,.088))
      }
    }
  }
  for(const i of [1,2])cornice(v,L,1.141+i*up)
}
function loggia(v,x,H,W,detail){
  const w=W/4,p=H/3
  v.box(0x8e4734,x,H/2,.193,W,H,.417)
  for(const k of [-1,1]){
    v.box(sand,x+k*(W*.5-.189),H/2,.365,.507,H,.464)
    v.box(ivory,x+k*(W*.5-.234),H/2,.464,.214,H,.341)
  }
  for(let i=-1.5;i<2;i++){
    const u=x+i*w
    for(const j of [0,1]){
      const y=.78+j*p
      v.arch(ivory,u,y,.441,w+.057,p*.801,w*.503,detail?7:4)
      v.arch(dark,u,y-.014,.467,w-.418,p*.733,w*.429,detail?7:4)
      v.arch(glass,u,y+.063,.499,w-.56,p*.694,w*.402,detail?7:4)
      atlas(v,20+Math.floor(i+3),0xaeb6bd,u,y+.907,.532,w-.799,1.403,residenceSeed(v.b.id,8,i+3,j))
    }
    v.box(stone,u,H-2.067,.528,.269,3.858,.326)
  }
  for(const y of [p+.041,p*2-.073,H-.029])v.box(ivory,x,y,.579,W+.271,.312,.564)
  v.rect(0x44332f,x,H-2.169,.429,W-.908,3.382)
  for(const k of [-1,0,1])sash(v,x+k*W*.229,H-3.348,.437,W*.174,2.293,false,21+k)
  for(const k of [-1,1])v.box(ivory,x+k*W*.249,H-2.009,.677,.206,3.632,.247)
  if(detail)for(let i=-14;i<=14;i++){
    v.rect(metal,x+i*W/30,H-3.628,.912,.046,.701)
  }
  v.rect(metal,x,H-3.253,.896,W-.089,.076)
}
function rails(v){
  for(const {x,z,u,v:d,y,q} of v.b.porticoRails){
    const len=Math.hypot(u-x,d-z),count=Math.max(2,Math.ceil(len/.87))
    for(const h of [.11,.872]){
      if(!v.detail&&h===.11)continue
      v.bar(metal,[x,h+y,z],[u,h+q,d],.028,4)
    }
    if(!v.detail)continue
    for(let i=0;i<=count;i++){
      const t=i/count,a=x+(u-x)*t,o=z+(d-z)*t,s=y+(q-y)*t
      v.box(metal,a,s+.451,o,.039,.885,.039)
      if(!i)continue
      const angle=Math.atan2(d-z,u-x),[X,,Z]=v.point(a+(x-u)*.5/count,0,o+(z-d)*.5/count)
      const w=new Wall(v.batch,X,Z,v.angle+angle)
      w.ring(metal,0,s+.478+(y-q)*.5/count,0,Math.min(.279,len/count*.479),Math.min(.25,len/count*.416),8,0,turn,1.092)
    }
  }
}
function portico(g,d,detail){
  const v=entryFrame(g,d,detail),s=d.stairs,b=v.b
  const {height:h,start:a}=s
  steps(v,-1.3,s,false,0xb7aa9c)
  for(const [l,r] of [[-6.5,-3.9],[1.3,4]]){
    v.box(rock,(l+r)*.5,h*.5,a*.5,r-l,h,a)
    v.box(0xb9a997,(l+r)*.5,h-.027,a*.5,r-l,.063,a+.022)
  }
  for(const {l,r,a,h,from,to} of b.portico){
    const c=v.point(l,from,a),e=v.point(r,to,a),f=v.point(r,to,h),o=v.point(l,from,h)
    v.batch.quad(0xc3b7ab,o,f,e,c)
    v.batch.quad(rock,v.point(l,-.037,h),v.point(r,-.037,h),f,o)
  }
  v.box(rock,11.863,.263,1.915,1.62,.534,3.829)
  v.box(0xb5a497,11.863,.516,1.915,1.62,.033,3.829)
  rails(v)
  v.rect(0x6a483d,-1.3,2.762,.047,10.43,3.41)
  for(const x of [-5.2,-2.6,0,2.6]){
    vault(v,x,1.302,3.216,1.921,.29,5.083,brick,0xc4bfb8,detail?9:5)
    v.ring(ivory,x,3.216,2.241,1.309,.924,detail?12:6,0,Math.PI)
    v.ring(0xc4bdb2,x,3.216,2.258,.965,.911,detail?12:6,0,Math.PI)
    if(x)sash(v,x,1.71,.077,1.584,1.97,false,47)
    sash(v,x,6.041,.083,1.372,2.483,true,15)
  }
  for(const x of [-6.5,-3.9,-1.3,1.3,3.9]){
    v.box(ivory,x,2.119,1.941,.571,2.177,.556)
    v.box(rock,x,1.189,1.941,.768,.273,.79)
    v.box(stone,x,3.139,1.941,.916,.227,.882)
    if(detail)v.box(ivory,x,3.258,1.941,.98,.061,.935)
  }
  for(const x of [-6.5,-1.3,3.9]){
    v.box(ivory,x,7.043,1.908,.612,3.827,.594)
    v.cylinder(stone,x,9.183,1.909,.24,3.337,.241,7)
  }
  for(const y of [5.176,9.044,12.41]){
    v.box(stone,-1.3,y,1.148,11.053,.348,2.423)
    v.box(ivory,-1.3,y+.197,2.233,11.15,.108,.352)
    if(y===5.176)continue
    v.rect(metal,-1.3,y+.912,1.961,10.32,.08)
    if(detail)for(let i=-23;i<=23;i++)v.rect(metal,-1.3+i*.217,y+.578,1.957,.031,.647)
  }
  v.box(brick,-1.3,5.715,1.995,10.316,.744,.286)
  v.g.use('brick').quad(0xfaf3e9,v.point(-6.457,5.354,2.142),v.point(3.857,5.354,2.142),
    v.point(3.857,6.087,2.142),v.point(-6.457,6.087,2.142),[0,0,5.178,0,5.178,.386,0,.386])
  for(const x of [-5.2,-1.3,2.6])v.rect(ivory,x,5.642,2.155,x===-1.3?2.189:1.034,.456)
  v.box(sand,-6.818,6.213,1.102,.378,12.513,2.221)
  v.box(sand,4.217,8.588,1.102,.378,7.757,2.221)
  doors(v,0,h,.138,1.804,2.728,0x443430,0x8a9eae)
  if(detail){
    v.box(0x7d2c24,-1.327,2.586,.152,.59,.459,.113)
    caption(v,-1.327,2.629,.222,.548,.157,'БИБЛИОТЕКА','#792823','#ffda92')
    caption(v,-1.327,2.507,.224,.548,.092,'им. В. Х. Колумба','#792823','#ffda92')
    caption(v,-1.293,9.703,2.291,6.745,.417,'БИБЛИОТЕКА ИМЕНИ В. Х. КОЛУМБА','#a44d36','#ffe8d0')
    caption(v,4.553,2.732,.212,.612,.441,'10','#225085','#fff9ec')
  }
  pavement(v,-13.795,2.639,14.295,2.639,5.276,0xe6d7cd,-.021)
}
function library(v,e,H,i){
  const L=e.length,d=v.detail
  if(i===1){
    const x=14.34
    for(const a of [-12.44,-9.41,7.04,10.37,13.72]){
      for(let f=0;f<3;f++){
        const u=x+a,y=1.781+3.718*f
        sash(v,u,y,.048,1.724,2.269,f===2,residenceSeed(v.b.id,1,Math.floor(a),f))
      }
    }
    dormer(v,x-1.302,H,4.862)
    return
  }
  if(i!==8){
    corniceWindows(v,L,H,Math.max(1,Math.floor(L/3.136)),i)
    if(i===6){
      hip(v,L,H,10.693,4.608)
      dormer(v,L*.5,H,3.153)
    }
    return
  }
  hip(v,L,H,14.29,5.372)
  const U=L/11
  for(const j of [0,1,2,3,7,8,9,10]){
    const x=(j+.5)*U
    for(let k=0;k<3;k++){
      const y=1.295+k*3.707
      sash(v,x,y,.078,1.831,2.638,k===1,residenceSeed(v.b.id,i,j,k))
      if(k===1&&d){
        for(let l=-6;l<=6;l++)v.rect(metal,x+l*.173,y+.478,.349,.041,.818)
        v.box(metal,x,y+.892,.359,2.286,.054,.084)
        v.box(stone,x,y+.031,.192,2.344,.171,.513)
      }
    }
    if(j===1||j===9)dormer(v,x,H,4.591)
  }
  for(const h of [4.569,8.314])cornice(v,L,h)
  for(const j of [0,2,4,7,9,11])v.box(ivory,Math.max(.16,Math.min(L-.16,j*U)),H*.525,.129,.312,H*.96,.386)
  loggia(v,L*.5,H,U*3,d)
  dormer(v,L*.5,H,5.181)
}

export function libraryWall(g,b,detail){
  g.use('venue').horizontal(slate,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),v=venueWall(g,b,detail,e),L=e.length
    if(L<.01||b.gatewayCollege&&i===4&&b.spans?.[1]?.gateway)continue
    surface(v,L,b.h)
    if(b.gatewayCollege&&i===7)continue
    if(b.gatewayCollege&&i===0||b.gatewayLibrary&&i===5){
      v.rect(rock,L/2,.529,.022,L,1.057)
      v.rect(sand,L/2,1.096,.028,L,.123)
      continue
    }
    if(L<2.287)continue
    edgeCap(v,L,b.h)
    if(b.gatewayLibrary)library(v,e,b.h,i)
    else{
      corniceWindows(v,L,b.h,Math.max(1,Math.round(L/3.5)),i,true)
      if(i===1&&b.gatewayMuseum){
        hip(v,L,b.h,17.249,5.595)
        for(const x of [3.632,L/2,L-4.763])dormer(v,x,b.h,4.566)
      }
    }
  }
  if(b.gatewayLibrary&&b.portico){
    portico(g,b.doors.find(d=>d.id===1906),detail)
    const v=venueWall(g,b,detail,edge(b.p,8))
    pavement(v,-.41,2.513,37.68,2.513,5.216,0xe2cbbb,-.015)
    pavement(v,37.59,2.631,37.59,8.869,2.321,0xe2cbbb,-.019)
  }else if(b.gatewayMuseum){
    const v=venueWall(g,b,detail,edge(b.p,1))
    pavement(v,-.351,2.139,48.819,2.139,4.466,0xe3c7b1,-.016)
  }
}

// On the eastern side of No. 25 the two banks of loggias have
// individual brick piers on the first five floors. Above the broad
// ochre belt each pair shares a continuous band of glazing.
function eastLoggias(v,L,H,floor){
  const pitch=L/14,ochre=0xc89954,brick=0xb75239
  for(const j of [2,6,8,12]){
    v.box(ochre,pitch*j,H*.495,.294,.446,H*.977,.591)
    v.rect(0x865634,pitch*j-.193,H*.495,.612,.048,H*.977)
  }
  for(const k of [4,10]){
    const x=pitch*k
    v.box(0x65594d,x,.745,.294,4*pitch,.186,.713)
    for(const j of [-1,0,1]){
      const height=(j===0?H-.999:5*floor)
      v.rect(ochre,x+pitch*j,.748+height*.5,.583,j===0?.424:.192,height)
    }
    v.box(0x826550,x,H-.218,.36,4*pitch,.284,.791)
  }
  for(let k=0;k<16;k++){
    const y=.706+k*floor
    v.rect(ochre,L*.5,y+.071,.091,L,k===5||k===14?.318:.148)
    for(const j of [0,1,6,7,12,13]){
      const x=pitch*(j+.5),seed=residenceSeed(v.b.id,2,j,k)
      atlas(v,20+seed%10,0xeee7d6,x,y+1.756,.157,1.876,1.692,seed)
      if(v.detail&&k<6)v.box(0xe4ccae,x,y+.869,.173,2.025,.082,.183)
    }
    for(const first of [2,8]){
      const x=(first+2)*pitch
      v.rect(ochre,x,y+.063,.622,4*pitch,k===5||k===14?.387:.162)
      for(let j=0;j<4;j++){
        const seed=residenceSeed(v.b.id,2,first+j,k),separate=k<5
        const l=(first+j)*pitch+(!(j%2)?.217:separate?.101:0)
        const r=(first+j+1)*pitch-(j%2?.217:separate?.101:0)
        const u=(l+r)/2,span=r-l
        atlas(v,0,brick,u,y+.636,.493,span,1.154)
        atlas(v,30+seed%10,0xf5ebcf,u,y+2.037,.453,span,1.651,seed)
        if(v.detail){
          v.rect(0xb6afa5,u,y+1.228,.537,span,.067)
          for(const d of [-.25,0,.25])v.rect(0xe7d5b5,u+span*d,y+2.034,.499,.039,1.624)
          if(seed%21===9){
            v.box(0xb1a392,u+.551,y+.895,.729,.792,.529,.456)
            v.rect(0x736863,u+.399,y+.891,.973,.441,.401)
          }
        }
        v.rect(ochre,u,y+floor-.109,.513,span,.238)
      }
    }
  }
}

// Sixteen storeys on Chavaina behind the bridge. The false blank party
// walls produced by treating each risalit as a short gable are conspicuous
// above the green roofs even when individual windows are just a few pixels.
export function riverApartment(g,b,detail){
  const H=b.h,floor=(H-.714)/16
  g.use('venue').horizontal(slate,b,H)
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),v=venueWall(g,b,detail,e),L=e.length
    const twin=i===8||i===12,center=i===10
    const n=[2,4,0,2,1,1,1,1,4,0,4,0,4,1][i]
    const red=twin?0xac3e2e:0xba4931
    const chunks=Math.ceil(L/4.269)
    for(let k=0;k<8;k++)for(let j=0;j<chunks;j++)
      atlas(v,2,red,L*(j+.5)/chunks,H*(k+.5)/8,0,L/chunks+.008,H/8+.006)
    if(i===4||i===5||i===7||i===9||i===11||i===13){
      v.rect(0xe4c3a2,L*.5,H*.478,.039,L-.091,H*.927)
    }
    v.box(0x51352d,L*.5,H-.219,.151,L+.216,.316,.391)
    v.rect(0xdca061,L*.5,H-.67,.069,L,.518)
    v.rect(0x635a51,L*.5,.414,.051,L,.829)
    if(i===2){
      eastLoggias(v,L,H,floor)
      continue
    }
    if(twin){
      v.box(brick,L*.5,H+.863,-1.641,L,1.773,3.407)
      v.box(0x62372c,L*.5,H+1.764,-1.623,L+.24,.226,3.708)
      for(const j of [0,1,2,3,4])v.box(0xc15a32,.243+(L-.486)*j/4,H+2.108,-.141,.559,.574,.566)
      for(const k of [-1,1]){
        v.rect(0xc18049,L*(.5+k*.106),H*.492,.053,L*.23,H*.982)
        v.rect(0xf1ba68,L*(.5+k*.102),H*.492,.069,L*.195,H*.961)
      }
      v.rect(sand,L*.5,H+.521,.131,L*.589,.692)
    }
    const pitch=L/(n||1)
    for(let k=0;k<16;k++){
      const y=.706+k*floor
      if(twin||center||!k||k===14||k===15)v.rect(k===14?0xd39b73:0xecba95,L*.5,y+.071,.091,L,k===14?.313:.113)
      for(let j=0;j<n;j++){
        const shaft=twin&&(j===1||j===2)
        const x=shaft?L*(.5+(j===1?-.102:.102)):pitch*(j+.5)
        if(!k&&b.porches.some(d=>{const p=v.point(x,0,.11);return Math.hypot(d.x-p[0],d.z-p[2])<1.838}))continue
        const large=center
        const width=large?pitch-.065:shaft?L*.119:Math.min(1.937,pitch*.68)
        const h=shaft?1.877:large?1.808:1.524
        const seed=residenceSeed(b.id,i,j,k),d=large?.281:.14
        if(large){
          v.rect(k%3===0?0xc7b19c:0xb69384,x,y+.607,.155,pitch-.017,1.131)
          v.rect(0x65392c,x,y+.092,.211,pitch,.132)
        }
        const fy=y+(large?1.993:1.609)
        if(detail||shaft)v.rect(shaft?0x674231:0x65352a,x,fy,d-.032,width+.121,h+.184)
        atlas(v,(large?30:20)+seed%10,shaft?0x8c7c72:0xf9ebe3,x,fy,d,width,h,seed)
        if(detail&&k<4)v.box(0xf3d7c2,x,fy-h/2-.078,d+.037,width+.18,.086,.16)
      }
    }
  }
}

function mansion(v,e,i){
  const b=v.b,H=b.h,L=e.length,S=H/b.levels
  surface(v,L,H)
  if(L<2.279)return
  const pitch=3.116,n=Math.max(1,Math.round(L/pitch)),step=L/n
  edgeCap(v,L,H)
  const offset=j=>(j+.5)*step
  const chimney=(p,u,depth)=>{
    v.box(0x9e472e,p,H+1.191,-depth,u,2.447,u*.647)
    v.box(0x644733,p,H+2.434,-depth,u+.087,.179,u*.719)
    if(v.detail)for(let k=-1;k<=1;k++)v.rect(dark,p+k*u*.237,H+2.019,-depth+u*.337,.131,.231)
  }
  for(let j=0;j<n;j++){
    const x=offset(j),major=L>13.601,balcony=major&&((j+2)%7===3||(j+2)%7===4)
    const turn=(j%7===0||j===n-1)&&major
    const front=e.point(x)
    const entrance=b.doors.some(d=>Math.hypot(front.x-d.x,front.z-d.z)<step*.714)
    if(turn){
      v.rect(0x913826,x,H*.534,.042,step-.097,H*.894)
      v.rect(cream,x-step*.459,H*.521,.063,.17,H*.918)
      v.rect(cream,x+step*.459,H*.521,.063,.17,H*.918)
    }
    for(let k=0;k<b.levels;k++){
      if(!k&&entrance)continue
      const h=.918+S*k,tall=(turn||k===b.levels-1)&&!balcony
      const wide=balcony&&k>0
      const y=h+S*.218,w=wide?step-.174:step*.526,a=wide?S*.641:1.557
      const d=wide?.213:.087
      if(tall){
        v.arch(0xe4c6a9,x,y-a*.5-.158,d,w+.273,a+.536,.598,v.detail?6:3)
        v.arch(glass,x,y-a*.5-.084,d+.026,w+.053,a+.263,.523,v.detail?5:3)
      }else{
        v.rect(0x653329,x,y,d,w+.234,a+.143)
        v.rect(wide?metal:0xe4cab0,x,y,d+.027,w+.087,a+.046)
        if(wide)v.rect(0x934530,x,y-a*.498-.441,d-.065,step-.041,.84)
      }
      const seed=residenceSeed(b.id,i,j,k)
      atlas(v,(wide?30:20)+seed%10,wide?0xb5c3c4:0xd9d3ca,x,y,d+.047,w-.056,a-.123,seed)
      if(!v.detail)continue
      v.rect(cream,x,y-a*.5-.121,d+.063,w+.167,.078)
      if(wide){
        v.rect(0x633326,x,y,d+.081,.065,a)
        v.rect(0xf0cab0,x,y-a*.5-.056,d+.111,step,.122)
      }else if(turn&&k===b.levels-1){
        v.ring(cream,x,y+a*.5+.147,.186,.157,.081,6)
      }
    }
    if(v.detail&&j%3===0)for(let k=0;k<4;k++)v.rect(cream,x+(k-1.5)*.564,H-.448,.089,.215,.296)
    if(turn&&j%7===0)chimney(x,1.409,3.546)
  }
  if(b.levels>4)cornice(v,L,S*4+.063)
  if(b.levels===6)cornice(v,L,S*5-.136)
  if((b.id===23793&&i===9)||(b.id===23788&&i===0)||(b.id===23789&&i===2)){
    hip(v,L,H,b.id===23789?15.198:17.294,2.636)
    if(b.id===23793){
      for(const x of [3.443,29.363]){
        v.box(brick,x,H+.606,-2.36,5.281,2.599,5.118)
        v.box(cream,x,H+1.651,-2.361,5.405,.291,5.372)
        for(let i=-3;i<=3;i++)v.rect(cream,x+.684*i,H+1.132,.226,.194,.603)
        if(x<4){
          const [X,,Z]=v.point(x,H,-2.36)
          v.batch.cylinder(green,X,H+1.786,Z,4.157,4.886,0,4,v.angle+Math.PI*.25)
        }
      }
    }
  }
}
function tower(g,b,detail){
  const a=edge(b.p,0),v=new Wall(g.use('venue'),b.x,b.z,a.angle)
  const north=b.id===23775||b.id===23776
  const low=b.id===23780,square=b.id===23776
  const n=square?4:b.p.length/2,H=b.h
  const r=b.id===23790?4.313:b.id===23792?1.831:north?square?2.871:2.033:3.331
  v.batch.horizontal(0x7d3029,b,H)
  for(let i=0;i<n;i++){
    const e=edge(b.p,i),f=venueWall(g,b,detail,e),L=e.length,x=L/2
    surface(f,L,H)
    f.rect(granite,x,.363,.04,L+.039,.727)
    if(north||low){
      f.rect(0x732f1e,x,H*.719,.066,.148,H*.204)
      f.rect(0xc06c41,x,H-.353,.072,L+.031,.176)
    }else if(b.id===23790){
      for(const y of [2.414,6.212,9.801,15.137])f.rect(cream,x,y,.032,L+.128,.229)
      for(const y of [3.713,7.236]){
        f.rect(ivory,x,y,.048,.783,1.193)
        f.rect(glass,x,y,.073,.572,.997)
      }
      bayWindow(f,x,10.711,.066,L*.846,3.743,detail)
      f.box(cream,x,H-.886,.051,L+.178,1.633,.271)
      f.box(cream,x,H+.148,.043,L*.481,.584,.31)
    }else{
      for(const y of [H-3.49,H-1.02])f.rect(cream,x,y,.041,L+.095,.466)
      f.rect(sand,x,5.561,.056,L*.679,8.231)
      f.rect(0x93422d,x,5.488,.077,L*.339,8.122)
    }
  }
  if(b.id===23791)return
  const rise=low?3.656:north?5.218:b.id===23790?5.13:4.877
  v.batch.cylinder(green,b.x,H-.036,b.z,r*1.151,rise,0,n,a.angle+(square?Math.PI*.246:0))
  v.batch.cylinder(0x184537,b.x,H-.19,b.z,r*1.131,.171,r*1.167,n,a.angle+(square?Math.PI*.246:0))
}
function bayWindow(f,x,y,d,w,h,near){
  f.arch(cream,x,y,d,w,h,w*.471,near?7:4)
  f.arch(glass,x,y+.124,d+.037,w-.244,h-.237,w*.39,near?5:4)
  if(near){
    f.rect(metal,x,y+h*.515,d+.064,.054,h*.842)
    f.rect(metal,x,y+h*.717,d+.077,w-.237,.061)
  }
}
function lowWing(v,e,i){
  const b=v.b,H=b.h,L=e.length,white=b.shoreHouse==='monastery',s=H/(white&&b.h<5?1:2)
  if(white)v.rect(0xf5f2e7,L/2,H/2,0,L,H)
  else surface(v,L,H)
  if(L<1.334)return
  const n=Math.max(1,Math.floor(L/2.889)),p=L/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*p,pt=e.point(x)
    if(b.doors.some(d=>Math.hypot(pt.x-d.x,pt.z-d.z)<1.827))continue
    for(let k=0;k*s<H-.1;k++){
      bayWindow(v,x,k*s+.873,.067,Math.min(p*.676,1.697),s*.719,v.detail)
    }
  }
  v.rect(0x967c6f,L*.5,.268,.044,L,.548)
  v.box(cream,L*.5,H-.137,.154,L+.151,.264,.316)
  if(!white){
    v.rect(cream,L*.5,H*.497,.076,L,.253)
    if(i===1)hip(v,L,H,13.821,2.779)
  }else if(b.id===10223&&i===3||b.id===10224&&i===1){
    hip(v,L,H,b.id===10223?7.885:8.946,2.736)
  }
}
export function embankmentWall(g,q,detail){
  const v=venueWall(g,{},detail,q)
  const {h,width:w,len:L}=q
  const top=h-.045
  v.box(0x995238,L*.5,h*.5,0,L,h,w)
  const n=Math.ceil(L/.842)
  for(const k of [-1,1]){
    const z=k*(w*.5+.026)
    const a=0,c=L*.5,d=w*.5*k
    v.g.use('brick').quad(0xffe6d9,v.point(a,0,z),v.point(L,0,z),v.point(L,h,z),v.point(a,h,z),[0,0,L/2.049,0,L/2.049,h/1.948,0,h/1.948],.684)
    v.rect(0xb09483,c,.368,z+.027*k,L,.743)
    v.rect(0xc9774b,c,h-.617,z+.018*k,L,.112)
    if(detail)for(let i=0;i<n;i++){
      const x=(i+.5)*L/n
      v.rect(0xbb5736,x,h-.238,d+.072*k,.554,.544)
      v.rect(0x81351f,x,h-.238,d+.085*k,.051,.446)
    }
    if(w>3)for(let i=0;i<Math.floor(L/2.65);i++)bayWindow(v,(i+.62)*L/Math.floor(L/2.65),1.745,z+.085*k,1.174,4.672,detail)
  }
  for(let i=0;i<n;i++){
    const x=(i+.5)*L/n
    v.box(0xbf5b36,x,top+.168,0,.604,.431,w+.083)
    if(detail)for(const k of [-1,1]){
      const mid=v.point(x,top+.589,k*(w*.5+.048))
      v.batch.quad(0xd17a4c,v.point(x-.282,top+.369,k*(w*.5+.048)),v.point(x+.282,top+.369,k*(w*.5+.048)),mid,mid)
    }
  }
}
export function bankHouse(g,b,detail){
  if(b.shoreHouse==='passage'){
    const a=-Math.PI*.5+.08551,w=new Wall(g.use('venue'),b.x,b.z,a)
    for(const k of [-1,1]){
      w.box(brick,k*1.454,3,0,.576,6,3.511)
      w.ring(cream,0,2.536,k*1.829,1.379,1.171,11,0,Math.PI)
      for(const sign of [-1,1])w.rect(cream,sign*1.268,1.267,k*1.831,.194,2.547)
    }
    vault(w,0,1.168,2.536,0,1.757,6,brick,dark,detail?14:7)
    w.batch.cylinder(green,b.x,6,b.z,2.96,4.013,0,4,a+Math.PI*.25)
    return
  }
  if(b.shoreHouse==='tower'&&b.id!==23791)return tower(g,b,detail)
  g.use('venue').horizontal(slate,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),v=venueWall(g,b,detail,e)
    if(b.shoreHouse==='flats')mansion(v,e,i)
    else lowWing(v,e,i)
  }
}
