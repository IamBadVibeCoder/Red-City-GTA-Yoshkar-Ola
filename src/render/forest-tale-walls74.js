import {Wall} from './masonry.js'
import {venueWall,caption,steps} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'
import {residenceSeed} from './home-lights.js'
import {bays,course} from './grade-bands52.js'
import {entrance66} from './ruem-walls66.js'

const straw=0xd4ad65,ochre=0xc5934a,red=0xb65e42,cocoa=0x8a5e54,base=0x653c32
const iron=0x544e49,lime=0xefede2,slate=0x58605d,white=0xe6e1d6
const pitch=3.012
const height=k=>1.066+pitch*k

function structure(w,v,face,L,h){
  course(face,v,1,straw,L,h*.5,.001,h+.017)
  course(face,v,1,cocoa,L,2.369,.012,3.187)
  bays(L,(u,l)=>{
    w.rect(base,u,.374,.013,l+.008,.967)
    w.rect(red,u,3.838,.023,l+.008,.267)
    for(let n=0;n<5;n++)w.rect(straw,u,1.044+n*.542,.028,l,.093)
    w.rect(ochre,u,4.031,.03,l,.058)
  })
  w.box(iron,L*.5,h-.05,.103,L+.315,.113,.254)
  w.box(white,L*.5,h-.149,.112,L+.17,.072,.191)
}

function drain(w,u,h){
  if(!w.detail)return
  w.cylinder(white,u,.42,.243,.068,h-.493,.069,6)
  w.bar(white,[u,.421,.243],[u,.161,.496],.078,6)
  for(let k=0;k<5;k++)w.cylinder(iron,u,1.68+k*pitch,.243,.077,.037,.077,6)
}

// The sides of the three parallel blocks have a single stack of windows
// set into a strip of red brick. The corner of No. 31 shows the offset.
function endWall(w,v,face,b,i,L){
  const u=L*(i===3?.402:.598)
  face(v,1,red,u,9.98,.034,1.924,12.011)
  for(let k=0;k<5;k++)light(w,v,face,b,i,u,k,1.384)
  for(const a of [-1,1]){
    const x=(a<0?.145:L-.145)
    face(v,1,red,x,8.071,.035,.293,16.049)
    drain(w,x,b.h)
  }
  for(const y of [13.438,14.894])w.rect(red,L*.5,y,.037,L,.293)
}

function light(w,v,face,b,i,u,k,width,stair=false){
  const seed=residenceSeed(b.id,i,Math.round(u*14),k)
  const y=height(k)+(stair?.558:1.482),h=stair?1.267:1.524
  const trim=seed%19===1?0xb3a38b:lime
  w.rect(0x513b36,u,y,.061,width+.197,h+.202)
  w.rect(trim,u,y,.073,width+.116,h+.137)
  face(v,20+seed%10,0xe4e4de,u,y,.087,width,h,.958,seed)
  if(!w.detail)return
  w.rect(trim,u+width*.077,y,.107,.041,h)
  w.box(0xbab5a8,u,y-h*.5-.064,.133,width+.226,.049,.138)
  if(seed%8===7)w.rect(trim,u-width*.196,y+.256,.113,width*.553,.043)
}

function cap(w,x,h,u,D,paint,roof){
  const [a,b]=[x-u*.5,x+u*.5],ridge=h+.877
  const p=(s,y,d)=>w.point(s,y,d)
  const centre=p(x,ridge,D)
  w.batch.quad(paint,p(a,h-.018,D),p(b,h-.018,D),centre,centre)
  for(const [j,l]of [[a,x],[x,b]]){
    const y=j===x?ridge:h,z=l===x?ridge:h
    w.batch.quad(roof,p(j,y,-2.131),p(l,z,-2.131),p(l,z,D+.11),p(j,y,D+.11))
    w.bar(iron,[j,y,D+.108],[l,z,D+.108],.077,4)
  }
  if(!w.detail)return
  w.rect(iron,x,h+.236,D+.019,1.172,.274)
  for(let j=0;j<4;j++)w.rect(slate,x,h+.129+j*.073,D+.035,1.18,.029)
}

function balcony(w,v,face,b,i,x,W,paint,gable,arcade){
  const lo=arcade?1:0,D=arcade?.752:1.013,top=b.h
  const bottom=height(lo)-.177
  w.box(0x453731,x,bottom,D*.493,W+.118,.172,D+.149)
  for(const a of [-1,1]){
    const u=x+a*(W*.5-.063)
    w.box(ochre,u,(top+bottom)/2,D*.51,.223,top-bottom,D+.151)
    face(v,1,straw,u,(top+bottom)/2,D+.116,.24,top-bottom)
  }
  for(let k=lo;k<5;k++){
    const y=height(k),seed=residenceSeed(b.id,i,Math.round(x*11),k)
    const c=k===0&&paint===red?cocoa:paint
    face(v,1,c,x,y+.479,D,W-.061,1.184)
    const panes=W>6.84?2:1,span=(W-.432)/panes
    for(let j=0;j<panes;j++){
      const centre=x+(j-.5*(panes-1))*span
      const frame=seed%11===5?0xc1bba8:lime
      w.rect(frame,centre,y+1.977,D+.041,span+.007,1.932)
      face(v,20+(seed+j)%10,0xe3e7e2,centre,y+1.979,D+.059,span-.115,1.796,.897,seed+j)
      if(!w.detail)continue
      const n=Math.max(3,Math.round(span/.946))
      for(let t=1;t<n;t++)w.rect(frame,centre+span*(t/n-.5),y+1.978,D+.08,.047,1.808)
      if(seed%7===1)w.rect(frame,centre,y+2.401,D+.086,span,.04)
    }
    w.rect(iron,x,y+1.015,D+.091,W-.281,.049)
    w.rect(white,x,y+2.955,D+.089,W-.241,.069)
  }
  w.box(slate,x,top-.026,D*.53,W+.441,.117,D+.376)
  if(gable)cap(w,x,top,W+.309,D+.101,paint,b.id===13266?0x67504b:0x426956)
  if(gable||x<10)drain(w,x-W*.5-.178,top)
}

// Work in wall coordinates. Paired loggias have independent stacks of
// lights even where the wide silver frame spans two flats.
function street(w,v,face,b,i,L,windowRun){
  const corner=b.id===13268
  let bays
  if(b.id===10456){
    bays=[[.09,.088],[.209,.09],[.435,.095],[.565,.095],[.791,.09],[.91,.088]]
  }else if(corner){
    bays=i===3?[[.172,.213,red],[.582,.204,red],[.841,.181,red]]:
      [[.113,.119,red],[.415,.148,red],[.673,.168,red],[.884,.147,red]]
  }else{
    bays=[[.077,.129],[.264,.122,red],[.439,.105],[.561,.105],[.736,.122,red],[.923,.129]]
  }
  let x=0
  for(const [j,[m,l,c=straw]]of bays.entries()){
    const u=m*L,width=l*L
    windowRun(x,u-.5*width,corner?1:0)
    balcony(w,v,face,b,i,u,width,c,!corner&&(b.id===10456||c===red||j===2||j===3),corner)
    x=u+width/2
  }
  windowRun(x,L,corner?1:0)
}

export function forestTaleWalls74(g,b,e,i,detail,face){
  const w=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  const L=e.length,p=b.porches.filter(d=>d.i===i).sort((a,b)=>a.u-b.u)
  structure(w,v,face,L,b.h)
  if(L<19)return endWall(w,v,face,b,i,L)
  function windows(a,z,start=0){
    const span=z-a
    if(span<1.713)return
    const n=Math.max(1,Math.round(span/3.068)),step=span/n
    for(let j=0;j<n;j++){
      const u=a+(j+.5)*step,width=Math.min(step-.477,step>3.32?1.914:1.528)
      const paint=b.id===13267&&j%2===0?cocoa:red
      face(v,1,paint,u,9.924,.044,Math.min(width+.406,step-.12),11.928)
      for(let k=start;k<5;k++)light(w,v,face,b,i,u,k,width)
      if(!start&&detail&&j%2===0)w.rect(0x382e2a,u,.485,.052,.494,.238)
    }
  }
  if(!p.length)return street(w,v,face,b,i,L,windows)
  const shop=b.doors.find(d=>d.ruem66?.i===i)
  const spans=[]
  if(shop)spans.push([shop.ruem66.u-3.758,shop.ruem66.u+2.591,1])
  for(const porch of p){
    const u=porch.u
    spans.push([u-1.583,u+1.583,1])
    for(const dir of [-1,1]){
      const space=dir===1?L-u:u
      if(space<4.983)continue
      const width=Math.min(4.427,space-1.896)
      const x=u+dir*(1.71+width*.5)
      balcony(w,v,face,b,i,x,width,straw,false,false)
      spans.push([x-width*.5,x+width*.5,0])
    }
    if(detail){
      w.box(cocoa,u,b.h+.5,-1.34,.922,1.024,.727)
      w.box(iron,u,b.h+1.056,-1.34,1.074,.133,.903)
    }
  }
  let left=0
  for(const [a,z,lower]of spans.sort((a,b)=>a[0]-b[0])){
    windows(left,a)
    if(lower)windows(a,z,lower)
    left=z
  }
  windows(left,L)
  if(shop)entrance66(w,shop)
}

export function forestTaleEntry74(g,p,b){
  const w=entryFrame(g,p,true),s=g.world.steps(p.x+.956*p.nx,p.z+.956*p.nz)
  const h=s.height
  steps(w,0,s,false,0xb7afa4)
  w.rect(0x352623,0,h+1.139,.148,1.912,2.345)
  for(const sign of [-1,1]){
    w.rect(0x53302b,sign*.434,h+1.086,.164,.846,2.17)
    w.box(cocoa,sign*1.319,1.184+h*.5,.571,.333,2.36+h,1.073)
    for(let n=0;n<16;n++)w.rect(0xa67261,sign*1.319,n*.158+.104,1.113,.333,.012)
  }
  w.rect(0x201c1a,-.605,h+1.367,.184,.174,.259)
  w.rect(0xafa79f,-.605,h+1.392,.196,.134,.143)
  w.box(iron,-.124,h+.884,.238,.048,.347,.082)
  w.box(cocoa,0,h+2.512,.594,3.109,.387,1.241)
  w.rect(b.id===13266?0xdbd9ca:red,0,h+2.689,1.244,3.118,b.id===13266?.117:.064)
  w.box(0x69615a,0,h+2.748,.612,3.194,.098,1.302)
  w.rect(0x523830,-1.319,h+1.603,1.129,.312,.373)
  for(let n=0;n<3;n++)w.rect(0xe4decd,-1.418+.098*n,h+1.612,1.138,.085,.299)
  caption(w,0,h+2.494,1.238,1.447,.269,'ПОДЪЕЗД '+p.stairNo,'#6d4032','#fff8e4')
  if(p.stairNo===1)caption(w,1.319,h+1.542,1.152,.317,.232,b.addr.split(', ').at(-1),'#234476','#fffef7')
}

export function trainer74(g,b,detail){
  const f=g.world?.sites?.forestTale74?.trainer
  if(!f)return
  const w=venueWall(g,b,detail,f),yellow=0xd59227,blue=0x276187
  for(const d of [-1,1]){
    const x=d*1.127
    w.cylinder(yellow,x,0,0,.074,2.123,.067,7)
    w.cylinder(blue,x,.033,0,.111,.139,.108,8)
    for(const dir of [-1,1]){
      const z=dir*.483
      w.bar(yellow,[x,1.201,0],[x,1.167,z],.042,6)
      w.bar(yellow,[x,1.151,z],[x,.257,z+.039*dir],.046,6)
      w.box(yellow,x,.281,z+.039*dir,.371,.086,.217)
      w.box(iron,x,.348,z+.039*dir,.32,.034,.185)
      if(detail)w.bar(yellow,[x,1.461,z*.5],[x,1.181,z],.033,5)
    }
  }
  w.bar(blue,[-1.535,2.126,0],[1.535,2.126,0],.085,7)
  for(const d of [-1,1])w.bar(blue,[1.534*d,2.111,0],[1.764*d,1.865,0],.077,7)
}
