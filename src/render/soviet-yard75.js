import {caption,venueWall} from './venue-parts.js'
import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const brick=0xc56950,sand=0xdfbd83,pearl=0xefe9dc,cap=0x316347
const stone=0x785247,pale=0xd6c495
const frames=[0xf1eada,0xd7d4ca,0xe3e0d1,0x927966,0xe9e5d7]

function stack(w,s,face,u,L,y,high,d,seed,detail){
  const n=Math.max(1,Math.round(L/1.94))
  const width=(L-.053)/n
  if(detail)s.rect(0x75635c,u,y,d-.006,L+.069,high+.11)
  for(let i=0;i<n;i++){
    const x=u+(i-(n-1)*.5)*width
    face(w,20+seed%9,0xf7f7ee,x,y,d,width,high,.973,seed)
    if(i&&detail)s.rect(frames[seed%5],x-.5*width,y,d+.008,.058,high)
  }
  if(detail)s.box(frames[seed%5],u,y-high*.5-.036,d,L+.13,.073,.112)
}
function downpipe(s,x,H,d=.212){
  s.cylinder(0x9d958c,x,.417,d,.068,H-.541,.068,7)
  s.bar(0x908679,[x,.456,d],[x,.219,d+.237],.064)
  for(let y=.89;y<H;y+=3.082)s.cylinder(0xb9ac9c,x,y,d,.076,.059,.076,7)
}

function southEnd(w,s,face,L,H,detail){
  // The pale central panel continues into the triangular gable.
  const a=L*.16,q=L-a
  for(let k=0;k<4;k++)face(w,1,sand,L*.5,6.42+(H-5.01)*k/4,.021,q-a,(H-5.01)/4+.052)
  for(const x of [a-.203,q+.203])s.box(brick,x,(H+3.99)/2,.068,.418,H-3.99,.163)
  for(let k=0;k<3;k++)for(const p of [-1,1]){
    const x=L*.5+p*1.918
    const light=residenceSeed(28832,2,p,k)
    stack(w,s,face,x,1.323,6.338+k*2.9,1.86,.074,light,detail)
    if(detail){
      s.rect(pearl,x,6.515+k*2.9,.096,1.36,.063)
      s.rect(pearl,x,6.363+k*2.9,.099,.042,1.866)
    }
  }
  for(const x of [L*.5-1.42,L*.5+1.42])stack(w,s,face,x,.811,14.543,.793,.072,48,detail)
  if(detail)downpipe(s,L-.38,H)
}
function courtyard(b,e,i,w,s,face,detail){
  const L=e.length,H=b.h,n=b.levels
  const stairs=b.porches.map(p=>(p.x-e.x)*e.nz-(p.z-e.z)*e.nx)
    .filter(x=>x>0&&x<L).sort((a,z)=>a-z)
  let a=.298
  for(const u of [...stairs,L+1.374]){
    const length=u-1.668-a
    const count=Math.floor(length/2.721)
    for(let j=0;j<count;j++){
      const x=a+length*(j+.5)/count
      for(let k=0;k<n;k++){
        const seed=residenceSeed(b.id,i,j+Math.round(a),k)
        stack(w,s,face,x,1.691,2.38+3.066*k,1.573,.085,seed,detail)
      }
    }
    if(u>L)break
    for(let k=1;k<n;k++){
      face(w,1,sand,u,2.063+k*3.06,.044,2.664,3.069)
      stack(w,s,face,u,1.529,1.877+k*3.064,1.697,.076,44,detail)
    }
    if(detail)downpipe(s,u+1.79,H)
    a=u+1.71
  }
}

function pediment(s,x,y,d,width,rise){
  const half=width*.5
  const p=s.point(x-half,y,d),q=s.point(x+half,y,d),r=s.point(x,y+rise,d)
  s.batch.quad(brick,p,q,r,r)
  for(const sign of [-1,1]){
    s.bar(pearl,[x+sign*half,y,d],[x,y+rise,d],.075)
    const a=s.point(x+half*sign,y,d+.124),b=s.point(x,y+rise,d+.124)
    const c=s.point(x,y+rise,-2.61),e=s.point(x+half*sign,y,-2.61)
    s.batch.quad(cap,a,b,c,e)
  }
}
function guard(s,u,y,d,span){
  s.box(0xc9bfac,u,y+.886,d,span,.056,.049)
  const n=Math.max(2,Math.round(span/.247))
  for(let i=0;i<=n;i++)s.rect(0xe4ddca,u+span*(i/n-.5),y+.448,d,.033,.895)
}
function compressor(s,u,y,d){
  s.box(0xb9b7ac,u,y,d,.724,.512,.377)
  s.ring(0x7d7a75,u+.086,y,d+.199,.187,0,9)
  for(const k of [-1,0,1])s.rect(0xaaa79f,u+.086,y+.061*k,d+.211,.367,.009)
}

// The low street elevation has three projecting bay stacks. The broad
// glazed middle one starts above the second floor. Its lower two storeys
// have separate windows in place of the continuous bands on either side.
function street(b,e,i,w,s,face,detail){
  if(b.polevayaSeven75)return polevayaSeven(b,e,i,w,s,face,detail)
  const L=e.length,H=b.h,side=b.outerWall[i]
  function strip(a,c,k,d,shade,full=false){
    const u=(a+c)*.5,width=c-a,y=2.492+k*3.052
    if(d>.094){
      s.box(shade,u,y-.194,d*.5,width,3.051,d)
      face(w,shade===brick?0:1,shade,u,y-.194,d+.009,width,3.046)
    }
    const seed=residenceSeed(b.id,i,Math.round(u*2),k)
    const h=full?2.894:1.518
    stack(w,s,face,u,width-.264,y-(full?.254:0),h,d+.045,seed,detail)
    if(detail&&full)guard(s,u,y-1.632,d+.109,width-.186)
  }
  if(b.levels===7){
    const corner=side===6,returnWall=side===7
    if(returnWall){
      for(let k=0;k<7;k++){
        if(k===0)stack(w,s,face,1.725,1.838,2.434,1.537,.066,74,detail)
        else strip(.23,4.545,k,.302,brick,k>=2)
        face(w,1,sand,L*.624,2.243+3.06*k,.036,2.366,2.981)
      }
      if(detail)downpipe(s,L-.24,H)
      return
    }
    for(let k=0;k<7;k++){
      if(corner){
        if(k<2)stack(w,s,face,L*.5,1.295,2.361+3.076*k,1.648,.081,71,detail)
        else strip(.053,L-.053,k,.592,k===2?sand:brick,k>=3)
      }else if(i===4){
        strip(1.476,L-1.544,k,.144,k===0?pale:k===1||k>=5?brick:sand)
        if(detail&&k===4)compressor(s,3.151,2.546+k*3.052-.72,.504)
      }else{
        face(w,1,sand,1.473,2.073+k*3.043,.044,1.537,3.042)
        stack(w,s,face,1.493,1.06,2.357+k*3.042,1.586,.096,72,detail)
        strip(3.229,L-.284,k,.28,k<1?pale:k===2?sand:brick,k>=3)
      }
    }
    if(i===4&&detail)for(const x of [.439,L-.73])downpipe(s,x,H)
    return
  }
  const spans=[.318,4.989,8.212,15.346,20.779,27.28,30.591,37.207,40.434,L-.298]
  for(let j=0;j<spans.length-1;j++){
    const a=spans[j],c=spans[j+1],u=(a+c)*.5,width=c-a
    const project=j===1||j===5||j===7,glass=j===3
    for(let k=0;k<5;k++){
      if(glass&&k<2){
        for(const x of [u-1.27,u+1.27])stack(w,s,face,x,1.27,2.424+k*3.061,1.604,.075,58,detail)
      }else{
        const shade=k===0?pale:k===1?brick:sand
        const d=glass?.95:!k?.154:project?.781:.342
        strip(a+.093,c-.093,k,d,shade,glass)
        if(k>=2&&!glass){
          s.rect(0xc39361,u,1.394+k*3.052,d+.05,width-.194,.091)
          if(detail&&k===3&&j%3===0)compressor(s,u+.313,1.207+k*3.052,d+.252)
        }
      }
    }
    s.box(brick,a,8.32,.206,.236,15.378,.467)
    if(project||glass)pediment(s,u,H-.021,glass?1.073:.899,width+.236,glass?1.428:.873)
    if(detail&&(glass||j===4||j===2||j===7))downpipe(s,a-.016,H,.512)
  }
  s.box(brick,L-.268,8.32,.206,.228,15.378,.467)
  if(detail){
    for(let j=0;j<7;j++){
      const u=3.276+j*6.864
      s.rect(0x33262b,u,.452,.091,.761,.346)
      s.rect(pearl,u,.463,.112,.033,.332)
    }
    for(const u of [4.625,15.718,30.23,41.372]){
      s.box(brick,u,H+1.815,-3.39,1.428,2.746,1.159)
      s.box(0x716362,u,H+3.24,-3.39,1.581,.117,1.292)
      for(const dx of [-.47,0,.47])s.rect(0x63493b,u+dx,H+2.887,-2.793,.225,.241)
    }
  }
}

function polevayaSeven(b,e,i,w,s,face,detail){
  const L=e.length,H=b.h,pitch=(H-.727)/9
  for(let k=0;k<9;k++){
    const h=.727+(k+.5)*pitch
    course(face,w,1,sand,L,h,0,pitch+.001)
    if(k%3===2)course(face,w,0,brick,L,h+.649,.017,.687)
  }
  course(face,w,7,stone,L,.401,.014,.816)
  if(i===2||i===0){
    const centre=L*.5
    for(let k=0;k<8;k++){
      const y=5.148+k*pitch
      face(w,0,brick,centre,y,.039,6.43,pitch)
      stack(w,s,face,centre,2.957,y+.221,1.957,.343,52+k,detail)
      s.box(sand,centre,y-1.218,.182,3.191,.872,.387)
    }
    for(const x of [centre-1.693,centre+1.693])s.box(brick,x,H*.579,.191,.358,H*.844,.427)
    s.box(brick,centre,H+.277,.035,6.438,1.166,.401)
    for(const x of [-1,1])s.box(brick,centre+2.431*x,H-.651,.07,1.54,1.86,.284)
    pediment(s,centre,H+.8,.274,4.331,.716)
  }else{
    const stairs=i===1?b.porches.map(p=>p.u):[]
    const count=15,span=L/count
    for(let j=0;j<count;j++){
      const u=(j+.5)*span
      if(stairs.some(x=>Math.abs(x-u)<1.957))continue
      const enclosed=i===1?[2,3,7,8,12,13].includes(j):j%5===1||j%5===2
      for(let k=0;k<9;k++){
        const seed=residenceSeed(b.id,i,j,k),y=2.471+k*pitch
        if(enclosed&&k>0){
          s.box(sand,u,y-.148,.177,span,pitch,.396)
          stack(w,s,face,u,span-.139,y,2.104,.41,seed,detail)
          if(detail&&k>1)s.rect(brick,u,y-1.386,.414,span,.109)
        }else stack(w,s,face,u,1.619,y,1.55,.064,seed,detail)
      }
    }
    for(const u of stairs){
      for(let k=1;k<9;k++){
        face(w,0,brick,u,2.095+k*pitch,.062,3.315,pitch)
        stack(w,s,face,u,1.543,1.833+k*pitch,1.49,.117,43,detail)
      }
      if(detail)downpipe(s,u+1.735,H)
    }
  }
  s.box(0x887061,L*.5,H-.062,.073,L,.168,.267)
}

export function sovietYardWall75(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(b.polevayaSeven75)return polevayaSeven(b,e,i,w,s,face,detail)
  const L=e.length,H=b.h,side=b.outerWall[i],base=b.party?.[i]||0
  for(let k=0;k<b.levels;k++){
    const h=(H-base)/b.levels,y=base+(k+.5)*h
    course(face,w,0,brick,L,y,0,h)
  }
  if(base)return
  course(face,w,0,pale,L,2.14,.017,3.26)
  course(face,w,7,stone,L,.498,.021,.998)
  for(const y of [1.328,1.71,2.136,2.591,3.037,3.503])s.rect(0xcd9c72,L*.5,y,.023,L,.093)
  s.box(0xd0b7a0,L*.5,3.842,.042,L,.134,.127)
  if(side===2)southEnd(w,s,face,L,H,detail)
  if(side===1||side===8)courtyard(b,e,i,w,s,face,detail)
  if(side===3||side===5||side===6||side===7)street(b,e,i,w,s,face,detail)
  if(side===6&&detail)caption(venueWall(g,b,detail,e),L*.5,3.542,.137,1.593,.314,'СОВЕТСКАЯ 47','#243663','#f6f1dc')
  s.box(cap,L*.5,H-.057,.051,L,.128,.26)
}

export function sovietShelter75(g,x,z,within,detail){
  const f=g.world.sites.sovietYard75?.shelter
  if(!f||Math.abs(x-f.x)>92||Math.abs(z-f.z)>92||!within(f.x,f.z))return
  const w=new Wall(g.use(detail?'details':'plain'),f.x,f.z,f.angle)
  const iron=0x342f2b,red=0xb32e26,timber=0x8c5038
  const h=1.765
  for(const u of [-h,h]){
    w.box(iron,u,1.213,-.36,.067,2.426,.067)
    w.bar(iron,[u,2.099,-.349],[u,2.504,.465],.027)
    w.box(iron,u*.59,.214,-.089,.075,.422,.129)
  }
  for(const y of [.042,.552,.851])w.box(iron,0,y,-.365,h*2,.059,.059)
  for(const d of [-.24,-.087,.076])w.box(timber,0,.446,d,2.356,.06,.142)
  if(detail)for(let k=-5;k<=5;k++){
    const u=k*.302
    for(const [y,r]of [[.281,.118],[.7,.071]])w.ring(iron,u,y,-.365,r,r-.021,9)
    w.bar(iron,[u,.039,-.36],[u,.854,-.36],.011)
  }
  const pitch=t=>[-.623+1.52*t,2.358+.281*4*t*(1-t)]
  for(let k=0;k<8;k++){
    const [a,y]=pitch(k/8),[b,Y]=pitch((k+1)/8)
    for(const d of [0,.025]){
      const points=[w.point(-1.921,y+d,a),w.point(1.921,y+d,a),w.point(1.921,Y+d,b),w.point(-1.921,Y+d,b)]
      w.batch.quad(d?red:0x92221f,...(d?points.reverse():points))
    }
    for(let i=0;i<=5;i++){
      const u=(i-2.5)*.753
      w.bar(iron,[u,y-.027,a],[u,Y-.027,b],.025)
    }
  }
  for(const d of [-.623,.897])w.box(iron,0,2.349,d,3.874,.054,.047)
}
