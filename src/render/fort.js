import {booth} from '../geo/fort.js'
import {Wall,crown,turn} from './masonry.js'
import {venueWall,caption,doors} from './venue-parts.js'
import {fortYard} from './fort-yard.js'

const brick=0xc25932,shade=0x913a28,base=0x71322b,cap=0xba5b3e,ivory=0xffead0
const pine=0x277558,edge=0x20503d,beam=0x583524,metal=0x302a27,gold=0xf2bc59
const half=Math.PI
const red=0xffebda,soot=0xc6adaa,shadow=0x835650

// Geometric masonry UVs keep the bond horizontal above the curved reveals.
// Only the nearest tier carries individual courses and the exhibit boards.
function face(w,l,r,floor,top,z,tint=red){
  if(r<=l+.0001||top<=floor+.0001)return
  if(!w.detail){
    w.rect(tint===red?brick:tint===soot?shade:base,(l+r)/2,(floor+top)/2,z,r-l,top-floor)
    return
  }
  const a=l*.876,b=r*.876,c=floor*.877,d=top*.877
  w.g.use('brick').quad(tint,w.point(l,floor,z),w.point(r,floor,z),w.point(r,top,z),w.point(l,top,z),
    [a,c,b,c,b,d,a,d],.783)
}
function arc(w,a,back,front,top,both=false){
  const {u,r,sill:h}=a
  const n=both?w.detail?13:8:w.detail?8:4
  const at=i=>[u+r*Math.cos(i*half/n),h+r*Math.sin(i*half/n)]
  for(let i=0;i<n;i++){
    const [x,y]=at(i),[X,Y]=at(i+1)
    const a=w.point(x,y,front),b=w.point(x,y,back),c=w.point(X,Y,back),d=w.point(X,Y,front)
    if(w.detail){
      const U=.876*(front-back),v=i*half*r*.877/n,V=(i+1)*half*r*.877/n
      w.g.use('brick').quad(0xc19682,a,b,c,d,[0,v,U,v,U,V,0,V],.784)
    }else w.batch.quad(0x682f23,a,b,c,d)
    for(const z of both?[front,back]:[front]){
      const p=w.point(x,y,z),q=w.point(X,Y,z),s=w.point(X,top,z),t=w.point(x,top,z)
      if(!w.detail)w.batch.quad(brick,p,q,s,t,undefined,.739)
      else w.g.use('brick').quad(red,p,q,s,t,[x*.876,y*.877,X*.876,Y*.877,X*.876,top*.877,x*.876,top*.877],.763)
    }
  }
  for(const k of [-1,1]){
    const x=u+r*k,a=w.point(x,0,back),b=w.point(x,0,front),c=w.point(x,h,front),d=w.point(x,h,back)
    if(w.detail)w.g.use('brick').quad(soot,a,b,c,d,[0,0,(front-back)*.876,0,(front-back)*.876,h*.877,0,h*.877],.481)
    else w.batch.quad(shade,a,b,c,d)
  }
  if(!w.detail)return
  for(const k of both?[1,-1]:[1]){
    const z=k>0?front+.026:back-.026
    w.ring(cap,u,h,z,r+.175,r,n,0,half)
    w.ring(shade,u,h,z+k*.006,r+.037,r,n,0,half)
    for(const j of [-1,1])w.rect(cap,u+j*(r+.066),h/2,z,.138,h)
  }
}
function lantern(w,x,y,d,r=.71){
  const n=w.detail?12:6
  const lines=[[0,.53],[.26,.83],[.74,1],[1.13,.826],[1.41,.539],[1.759,.095],[2.074,.023]]
  const tones=[0xd69932,0xc58220,0xab751b,0xf6c759,0xf9dc98,0xffefb8,0xffdf6c,0xaf6822,0xdfa33c]
  const at=(i,j)=>w.point(x+Math.cos(turn*i/n)*lines[j][1]*r,y+lines[j][0]*r,d+Math.sin(turn*i/n)*lines[j][1]*r)
  for(let i=0;i<n;i++)for(let j=1;j<lines.length;j++)
    w.batch.quad(tones[(i+Math.floor(j/2))%tones.length],at(i+1,j-1),at(i,j-1),at(i,j),at(i+1,j),undefined,j===1?.37:.842)
  if(w.detail)w.cylinder(0x794622,x,y-.083,d,r*.614,.093,r*.615,8)
}
function ridge(w,l,r,d,h,width,rise){
  const back=d-width*.5,front=d+width*.5
  const x=(l+r)/2,W=r-l
  w.box(beam,x,h-.074,d,W,.148,width)
  for(const [z,c] of [[front,pine],[back,0x296945]]){
    w.batch.quad(c,w.point(l,h,z),w.point(r,h,z),w.point(r,h+rise,d),w.point(l,h+rise,d))
    w.rect(edge,x,h-.073,z+(z>d?.007:-.007),W,.155)
  }
  w.box(edge,x,h+rise,d,W,.089,.092)
  for(const u of [l,r])w.batch.quad(shade,w.point(u,h,front),w.point(u,h,back),w.point(u,h+rise,d),w.point(u,h+rise,d))
}
function hip(w,u,d,y,width,depth,top,neck=.085){
  const W=width/2,D=depth/2,T=neck/2
  const p=(a,b)=>w.point(u+a*W,y,d+b*D),q=(a,b)=>w.point(u+a*T,top,d+b*T)
  for(const k of [-1,1]){
    w.batch.quad(k>0?pine:0x327352,p(-1,k),p(1,k),q(1,k),q(-1,k),undefined,.71)
    w.batch.quad(k>0?0x286148:0x1d593f,p(k,1),p(k,-1),q(k,-1),q(k,1),undefined,.69)
    if(w.detail)for(const j of [-1,1]){
      const a=[u+k*W,y,d+j*D],b=[u+k*T,top,d+j*T]
      w.bar(0x3c7f64,a,b,.027,4)
    }
  }
  w.box(edge,u,y-.057,d,width,.119,depth)
}
function slots(w,x,y,d,width,n){
  const step=width/n
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)*.5)*step
    w.rect(0x49221c,u,y,d,.364,.721)
    if(!w.detail)continue
    for(const k of [-1,1])w.rect(cap,u+.257*k,y,d+.02,.074,.804)
    w.rect(cap,u,y+.431,d+.02,.578,.076)
    w.rect(0x241d1c,u+.031,y+.055,d+.018,.161,.539)
  }
}
function passage(w,q){
  const {gate,gates,front,back}=q
  const a=gates[0],p=w.g.use('paving')
  const paving=(u,b,d,W,h=.009,c=0xdfdbcc)=>{
    const A=q.frame.at(u,b),B=q.frame.at(u,d)
    p.strip(c,A.x,A.z,B.x,B.z,W,h,3.588)
  }
  const end=gate===2?-7.239:-16.17
  paving(0,end,front+.51,4.212)
  for(const k of [-1,1]){
    paving(k*2.013,end,front+.51,.169,.012,0xaf8367)
    if(gate===2)paving(k*5.822,end,front+.516,2.088)
  }
  arc(w,a,back,front,6.712,true)
  const F=front+.037,B=back-.037
  // Only the two side arches corroborated as open face Voznesenskaya.
  if(gate===2){
    for(const k of [-1,1]){
      const l=k<0?-4.801:a.r,r=k<0?-a.r:4.801
      for(const d of [F,B])face(w,l,r,0,6.712,d)
    }
    for(const bay of gates.slice(1))arc(w,bay,back,front,6.712,true)
  }else{
    // At the west gate the flanking wooden leaves are normally closed.
    for(const k of [-1,1])for(const d of [F,B]){
      const x=4.631*k,z=d+(d>0?.048:-.048)
      w.arch(shade,x,.006,z,2.131,2.956)
      w.arch(0x442f27,x,.016,z+(d>0?.021:-.021),1.879,2.788)
    }
  }
  for(const k of [-1,1]){
    const z=k>0?F+.127:B-.127
    face(w,-3.423,3.423,6.709,8.503,z)
    for(const j of [-1,1]){
      const x=j*5.452
      face(w,x-2.044,x+2.044,4.695,7.181,z)
      if(k>0){
        w.rect(0x3b2420,x,6.326,z+.039,2.611,1.093)
        for(const m of [-1,1])w.rect(brick,x+.974*m,6.326,z+.058,.231,1.114)
      }else w.rect(0x6a2c20,x,6.328,z-.028,.196,.884)
      if(w.detail){
        const u=j*3.081,l=z+k*.341
        w.rect(0xc89155,u,2.117,z,.582,.893)
        w.rect(0x684731,u,2.117,z+k*.018,.493,.788)
        for(let i=0;i<5;i++)w.rect(0xb19360,u,1.975+.089*i,z+k*.028,.361,.026)
        w.box(metal,u,3.718,z+.163*k,.065,.062,.481)
        w.cylinder(metal,u,3.692,l,.198,.166,.032,5)
        w.cylinder(0xfde5b8,u,3.281,l,.093,.423,.157,5)
        w.cylinder(metal,u,3.22,l,.083,.086,.117,5)
      }
    }
    if(k>0)for(const [x,W] of [[-2.292,1.19],[0,2.577],[2.292,1.19]])
      w.rect(0x35231e,x,7.535,z+.043,W,1.173)
    else for(const i of [-1,0,1])w.rect(0x4d291d,i*1.12,7.562,z-.027,.212,.789)
  }
  w.box(brick,0,7.53,0,6.858,1.985,front-back+.265)
  for(const k of [-1,1]){
    const x=k*5.472
    w.box(brick,x,6.045,0,4.063,2.282,front-back+.256)
    ridge(w,x-2.244,x+2.244,0,7.228,front-back+.966,.715)
    if(gate===2){
      w.cylinder(brick,x,7.838,0,.561,1.275,.562,8)
      lantern(w,x,9.102,0,.818)
    }
  }
  hip(w,0,0,8.632,7.481,front-back+1.056,9.347,4.514)
  w.box(brick,0,10.189,0,4.516,1.811,4.45)
  for(let i=0;i<4;i++){
    const f=new Wall(w.batch,w.x,w.z,w.angle+half*i/2,2.279)
    Object.assign(f,{detail:w.detail,g:w.g})
    face(f,-2.238,2.238,9.313,11.021,-.016)
    slots(f,0,10.264,0,3.519,3)
    f.rect(cap,0,10.861,0,4.59,.131)
  }
  hip(w,0,0,11.169,5.061,4.937,15.383,.821)
  if(gate===2)lantern(w,0,15.41,0,.811)
  else pennant(w,15.416)
}
function pennant(w,y){
  w.cylinder(0x925935,0,y,0,.036,1.33,.034,5)
  w.batch.quad(0xab4334,w.point(0,y+.594,0),w.point(-1.013,y+.467,.17),
    w.point(-1.015,y+1.033,.17),w.point(0,y+1.191,0))
}
function exhibit(w,{u,r,sill,exhibit},z){
  const b=z+.054
  w.arch(0x542a21,u,0,b,2*r-.129,sill+r-.099,r-.081)
  if(!w.detail)return
  w.arch(0xcf9853,u,.199,b+.026,2*r-.361,sill+r-.454,r-.238)
  w.arch(exhibit%2?0xe2ceaa:0xe9ddd2,u,.26,b+.048,2*r-.54,sill+r-.628,r-.333)
  for(const k of [-1,1]){
    const a=u+k*r*.381
    w.rect([0x94513a,0x547678,0x89764c,0x9b6a48,0x6a5551][(exhibit+k+1)%5],a,1.151,b+.065,.869,.676)
    for(const h of [.576,1.65,1.809])w.rect(0x776445,a,h,b+.065,.869,.049)
  }
  const word=['ЦАРЕВОКОКШАЙСК','ГОРОД НА МАЛОЙ КОКШАГЕ','СЛОБОДЫ','ПЛОЩАДЬ','МАРИЙСКИЙ КРАЙ'][exhibit]
  caption(w,u,2.163,b+.078,1.691,.223,word,'#d7c292','#704629')
}
function gallery(g,b,detail){
  const q=b.fort,{frame,lo,hi,front,back,inner,bays,gate,gift}=q
  const w=venueWall(g,b,detail,frame),L=hi-lo,x=(lo+hi)/2
  face(w,lo,hi,0,6.048,back)
  w.rect(0x945141,x,.289,back-.036,L,.578)
  const n=Math.max(2,Math.round(L/3.35)),step=L/n
  if(!detail)face(w,lo,hi,0,4.886,front)
  let l=lo
  for(const [i,t] of bays.entries()){
    if(!detail){
      w.arch(0x5d2e23,t.u,.002,front+.064,t.r*2,t.r+t.sill,t.r,4)
      if(t.exhibit!==4)w.rect(0xbea885,t.u,1.291,front+.083,t.r*1.633,1.926)
      continue
    }
    const {u,r}=t
    face(w,l,u-r,0,4.886,front)
    arc(w,t,inner,front,4.886)
    face(w,u-r,u+r,0,3.136,inner,shadow)
    if(t.exhibit!==4)exhibit(w,t,inner)
    if(detail){
      w.box(0x8e452c,(l+u-r)*.5,2.139,front+.037,.141,4.31,.123)
      w.box(metal,(l+u-r)*.5,4.019,front+.168,.311,.224,.299)
      const xx=u-r-.316
      if(i%3===1)w.rect(0xfde49e,xx,2.271,front+.069,.231,.41)
    }
    l=u+r
  }
  if(detail)face(w,l,hi,0,4.886,front)
  w.box(0x713c2c,x,4.819,(front+back)*.5,L,.135,front-back+.078)
  w.rect(shade,x,4.819,front+.046,L,.135)
  w.rect(0x45201f,x,5.443,back+.148,L,1.234)
  for(let j=0;j<n;j++){
    const u=lo+(j+.5)*step
    for(const k of [-1,1]){
      const p=u+k*step*.214
      w.rect(0x52251c,p,5.497,back-.058,.272,.959)
      if(detail)w.rect(0xb1a392,p,5.512,back+.219,.322,.697)
    }
    const a=lo+step*j
    if(detail)w.box(brick,a,5.492,front-.165,.488,1.219,.564)
    else w.rect(brick,a,5.492,front,.493,1.219)
  }
  ridge(w,lo-.101,hi+.101,(front+back)*.5,6.105,front-back+.819,.848)
  if(gate)passage(w,q)
  if(gift)giftShop(w)
}
function giftShop(w){
  const {u,half,top,front:v}=booth,f=v+.076,start=2.168
  const m=(v+start)/2,D=v-start
  w.box(0xffefd7,u,1.331,m,half*2,2.71,D)
  hip(w,u,m,2.786,half*2+.346,D+.496,top,.482)
  if(!w.detail)return
  w.box(edge,u,3.158,v-.99,4.661,.504,.166)
  caption(w,u,3.158,v-.893,4.518,.403,'Марийские сувениры','#24554a','#f7daab')
  for(const k of [-1,1]){
    const x=u+k*2.628
    w.rect(0xe4ccab,x,1.406,f,2.836,2.48)
    if(w.detail)for(let i=-1;i<=1;i++)for(let j of [-1,1]){
      const a=x+i*.841,y=1.392+j*.487
      for(const h of [-1,1]){
        w.rect(0xb6392a,a+.137*h,y,f+.019,.099,.098)
        w.rect(0xb6392a,a,y+.137*h,f+.019,.098,.099)
      }
      w.rect(0xd7352a,a,y,f+.026,.146,.146)
    }
    w.box(edge,u+k*half,1.329,v,.129,2.671,.218)
    w.box(0x93603c,u+k*half,1.342,m,.096,2.687,.297)
  }
  doors(w,u,.024,f+.024,1.78,2.479,0x623825,0x9eae99)
  w.box(0x927c69,u,.063,f+.126,2.08,.153,.564)
}

function tier(w,y,top,width,depth,style){
  const dark=0x5e2a21,H=top-y
  for(let i=0;i<4;i++){
    const L=i%2?depth:width,D=i%2?width:depth
    const a=venueWall(w.g,w.b,w.detail,{x:w.x,z:w.z,angle:w.angle+i*half/2})
    const d=D*.5,z=d+.022
    face(a,-L/2,L/2,y,top,d)
    if(style===0){
      a.rect(0x874737,0,.382,z,L,.769)
      for(const k of [-1,1]){
        const u=(L/2-.635)*k
        a.box(cap,u,H*.5,d,.681,H,.206)
      }
      a.rect(shade,0,top-.884,z,L,.117)
      if(w.detail){
        const n=Math.floor(L/.833)
        for(let j=0;j<n;j++){
          const u=(j-(n-1)*.5)*.833
          a.rect(shade,u,top-.439,z+.036,.272,.733)
          a.rect(0xcf6038,u,top-.471,z+.054,.182,.661)
        }
        if((w.b.id===4447&&i===0)||(w.b.id===4451&&i===2)){
          a.arch(dark,0,.012,z,2.117,3.221)
          a.arch(0x442f2b,0,.13,z+.037,1.779,2.852)
        }
      }
    }else{
      const h=y+H*.47
      if(style===2)slots(a,0,h,z,L*.828,3)
      a.arch(0x7d3523,0,h-.891,z+.017,1.078,1.836)
      a.arch(0x30292b,0,h-.773,z+.044,.771,1.629)
      a.rect(0x687078,0,h,z+.072,.498,1.195)
      if(w.detail){
        a.rect(0x9c3e2a,0,h+.871,z+.066,1.694,.096)
        for(const k of [-1,1]){
          a.bar(cap,[k*.928,h+.874,z],[0,h+1.184,z],.086,4)
          a.rect(cap,(L/2-.171)*k,y+H*.5,z,.323,H)
        }
      }
    }
  }
  w.box(edge,0,top,0,width+.724,.126,depth+.734)
}
function corner(g,b,detail){
  const w=venueWall(g,b,detail,{x:b.x,z:b.z,angle:.39})
  const ne=b.fort.role==='northeast',sw=b.fort.role==='southwest'
  const width=ne?10.73:sw?9.697:9.12,depth=ne?11.2:sw?10.91:9.437
  tier(w,0,b.h,width,depth,0)
  if(ne){
    tier(w,9.948,12.41,8.514,8.737,1)
    tier(w,12.473,15.541,6.52,6.813,2)
    hip(w,0,0,15.578,7.127,7.482,21.14)
    pennant(w,21.1)
  }else if(sw){
    hip(w,0,0,9.689,10.288,11.379,12.423,3.408)
    for(const k of [-1,1])for(const j of [-1,1])
      w.box(base,k*1.374,13.114,j*1.374,.28,1.792,.279)
    w.box(beam,0,12.547,0,3.054,.498,3.054)
    hip(w,0,0,13.953,3.76,3.76,16.75)
    pennant(w,16.715)
  }else{
    hip(w,0,0,b.h+.067,width+.744,depth+.771,16.853)
    pennant(w,16.82)
  }
}
function bands(w,n,r,callback){
  const width=2*r*Math.tan(half/n)
  for(let i=0;i<n;i++){
    const a=new Wall(w.batch,w.x,w.z,w.angle+turn*i/n,r)
    Object.assign(a,{g:w.g,detail:w.detail})
    callback(a,width,i)
  }
}
function round(g,b,detail){
  const w=venueWall(g,b,detail,{x:b.x,z:b.z,angle:.286})
  bands(w,18,4.647,(a,L)=>{
    face(a,-L*.5,L*.5,0,9.229,0)
    a.rect(0x8c4334,0,.356,.025,L,.717)
    a.rect(shade,0,8.529,.041,.219,.885)
  })
  w.cylinder(shade,0,8.992,0,4.748,1.176,5.839,18)
  w.cylinder(brick,0,10.168,0,5.845,1.776,5.845,18)
  bands(w,18,5.798,(a,L)=>{
    a.rect(base,0,11.104,0,.305,.971)
    if(detail)for(const k of [-1,1])a.rect(0xd16944,k*.204,11.104,.021,.093,1.182)
  })
  w.cylinder(edge,0,11.913,0,6.147,.177,6.147,18)
  w.cylinder(pine,0,12.06,0,6.155,5.725,.044,18)
  pennant(w,17.776)
}
function chapel(g,b,detail){
  const d=b.doors[0],w=venueWall(g,b,detail,{x:b.x,z:b.z,angle:Math.atan2(-d.nx,d.nz)})
  if(!detail){
    for(const [r,y,top] of [[3.31,0,3.24],[2.935,3.24,6.08],[2.467,6.08,9.113]]){
      w.cylinder(shade,0,y,0,r,top-y,r,8)
      w.cylinder(ivory,0,top-.176,0,r+.119,.22,r+.273,8)
      bands(w,8,r,(v,L)=>{
        v.arch(ivory,0,y+.479,.031,L*.708,top-y-.826,L*.258,4)
        v.arch(y?metal:0xc2a57d,0,y+.622,.067,L*.52,top-y-1.09,L*.22,4)
      })
    }
    w.cylinder(pine,0,9.113,0,2.482,3.013,.894,8)
    w.cylinder(shade,0,12.126,0,.852,1.322,.852,8)
    lantern(w,0,13.43,0,1.218)
    w.box(gold,0,16.371,0,.097,1.927,.091)
    w.box(gold,0,16.599,0,1.041,.083,.091)
    return
  }
  const cornice=(y,r)=>{
    for(const [h,a,c] of [[-.236,-.317,0xb26d47],[-.148,-.212,ivory],[-.068,-.143,0xefd39a],[.031,0,pine]])
      w.cylinder(c,0,y+h,0,r+a,.107,r+a+.021,16)
  }
  bands(w,8,3.057,(v,L,i)=>{
    face(v,-L*.5,L*.5,0,3.129,0)
    v.rect(0xb79268,0,.289,.035,L,.578)
    v.bay(0,.39,.066,1.376,2.423,ivory,i?0xbf774e:0x644533)
    if(i){
      v.arch(0xe5cc9d,0,.542,.122,.886,1.934)
      if(detail)v.arch(0xd3be91,0,.641,.148,.682,1.701)
    }else{
      v.rect(0x4e2c22,0,1.041,.234,1.174,2.123)
      v.rect(0x854e2d,0,1.041,.273,1.003,2.049)
      v.rect(0x472517,0,1.072,.281,.036,2.175)
      v.box(0x947d6c,0,.081,.423,1.857,.179,.769)
      v.arch(base,0,2.203,.282,1.632,.841,.783)
      v.ring(ivory,0,2.216,.326,.857,.715,10,0,half)
      for(const k of [-1,1]){
        v.cylinder(ivory,.748*k,.049,.468,.096,2.193,.095,6)
        v.box(gold,.087*k,.918,.319,.049,.239,.047)
      }
    }
    if(detail)for(const k of [-1,1]){
      v.rect(ivory,.765*k,1.511,.086,.117,2.211)
      for(const h of [.481,.718,1.973,2.131])v.rect(0xf1bd73,.765*k,h,.123,.263,.091)
    }
  })
  cornice(3.229,3.702)
  bands(w,8,2.702,(v,L)=>{
    face(v,-L*.5,L*.5,3.191,5.994,0)
    v.rect(ivory,0,4.615,.035,.854,1.347)
    v.rect(metal,0,4.615,.061,.678,1.237)
    v.rect(0x808d91,0,4.615,.081,.462,1.028)
    if(detail){
      v.rect(metal,0,4.614,.091,.058,1.068)
      for(const k of [-1,1]){
        v.rect(metal,0,4.614+k*.227,.092,.464,.051)
        for(let i=0;i<5;i++){
          v.rect(ivory,k*.871,3.693+i*.481,.049,.216,.224)
          v.rect(shade,k*.871,3.693+i*.481,.091,.152,.162)
        }
      }
    }
  })
  cornice(6.063,3.291)
  bands(w,8,2.251,(v,L)=>{
    face(v,-L*.5,L*.5,6.023,8.981,0)
    v.bay(0,6.197,.046,1.129,2.465,ivory,0x703625)
    v.arch(metal,0,6.641,.095,.504,1.678)
    v.rect(0x374555,0,7.421,.111,.314,1.204)
    v.arch(ivory,0,8.761,.029,1.412,.689,.675)
    v.arch(shade,0,8.767,.044,1.211,.593,.555)
    if(detail)for(const k of [-1,1]){
      v.rect(ivory,k*(L*.5-.083),7.51,.063,.149,2.888)
      v.rect(0xe5b485,k*(L*.5-.083),8.36,.083,.183,.127)
    }
  })
  cornice(9.007,2.757)
  w.cylinder(pine,0,9.101,0,2.464,2.958,.899,8)
  w.cylinder(0x1d4838,0,12.031,0,1.014,.115,1.031,12)
  w.cylinder(shade,0,12.114,0,.856,1.237,.856,12)
  bands(w,8,.861,(a,L)=>a.rect(0x38252a,0,12.765,.023,.163,.577))
  w.cylinder(edge,0,13.343,0,.934,.131,.973,12)
  crown(w.batch,w.x,13.471,w.z,1.233,0xdfa33c,w.angle)
}
export function fortress(g,b,detail){
  switch(b.fort.role){
    case 'gallery':
      gallery(g,b,detail)
      if([19576,19578,19581].includes(b.id))fortYard(g,b,detail)
      break
    case 'chapel':chapel(g,b,detail);break
    case 'round':round(g,b,detail);break
    default:corner(g,b,detail)
  }
}
