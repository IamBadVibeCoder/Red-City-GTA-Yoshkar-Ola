import {peledyshShops} from './peledysh44.js'
import {storefronts} from './retail.js'
import survey from '../geo/liebknecht44.json' with {type:'json'}
import near from '../geo/michurina44.json' with {type:'json'}
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xe8e5d8,steel=0x5e5e5f,rust=0xb7543e,ochre=0xdba95b
// Only the walls with legible masonry and loggias in the street photos.
// Retain the existing material and roof on the faces screened by trees.
export const liebknechtFronts={
  403:{tint:0xd9d3be,stone:0x796c60,glass:0xab5741,rim:0xc2bcb1,
    loggias:{0:[1,3],1:[2,3,7,10,14,16],3:[2,3,7,11,14,18],4:[1,2]}},
  470:{tint:0xd8d2bf,stone:0x8c8275,glass:0x9a4634,door:0x4d4647,
    loggias:{0:[1,2,6,9,10],1:[2,4,5],4:[1,3],6:[2,3,6,7,10,11],8:[1,2,4,5],10:[1,2,4,5]}},
  6341:{sections:2,tint:0xdcae77,stone:0x867665,glass:0xd7d9de,door:0x4d4945},
  561:{tint:0xbb7d62,stone:0x745249,glass:0xe3dbc6,rim:0xe2dabc,door:0x413b36,
    loggias:{0:[2,3,7,8],2:[0,1,3,4],5:[1,2,4,5]}},
  560:{tint:0xd1cabc,stone:0x716453,glass:0xd0cdc3,door:0x56372e,
    loggias:{0:[0,1,5,6],1:[2,3],2:[1,2,4,5],3:[1,2]}},
  467:{pipe:0xc39c46,tint:0xe2dccc,stone:0x938271,glass:0xc4b49f,hood:steel,door:0x345248,portal:0x837a6c,
    loggias:{1:[0,1,5,6,9,10,14,15],3:[1,2,4,5,12,13,16,17]}},
  468:{sections:6,tint:0xd0cbc1,stone:0x985445,glass:0xd7cbb4,door:0x604840},
  1289:{tint:0xe6d6bc,stone:0x996953,glass:0xb9653e,ochre:0xe09558,bands:true,
    loggias:{0:[1,2,4,5],2:[2,3,5],4:[0,2]}},
  346:{sections:6,tint:0xd0c3ad,stone:0x726658,glass:0xe4ddca,door:0x5a4a3c},
  347:{sections:6,plainSide:3,tint:0xbeb9ad,stone:0x857a66,glass:0xc4c0af,door:0x625448,pipe:0xa38852},
  348:{sections:6,tint:0xd2c6b1,stone:0x878275,glass:0xe2dbca,door:0x623b36},
  349:{sections:6,tint:0xc7c5be,stone:0x796f63,glass:0xdedbcf,door:0x604d43},
  350:{sections:4,tint:0xe0c597,stone:0x816f5d,glass:0xead8b8,door:0x614d43},
  359:{sections:4,tint:0xd8d4c6,stone:0x8b7b68,glass:0xd2c7af,door:0x5c5145},
  362:{sections:6,tint:0xd1c9b8,stone:0x8e7567,glass:0xe3ddc9,door:0x715242},
  360:{sections:4,tint:0xd0cdbb,stone:0x8c7c68,glass:0xbcb8b2,door:0x514b46},
  361:{sections:6,tint:0xd4cbbc,stone:0x846655,glass:0xe1dac6,door:0x46484a},
  358:{sections:4,tint:0xd8c8af,stone:0x805241,glass:0xbdb7a5,door:0x5d4137},
  363:{sections:6,tint:0xd2d0c6,stone:0x8f7664,glass:0xe1ddd2,door:0x54433c},
  354:{sections:4,tint:0xe6ca8e,lower:0x5b4b42,stone:0x63453c,glass:0xc9c6bf,door:0x56493a},
  593:{tint:0xd9d3c4,stone:0x7d7772,glass:ivory,lower:0x689ba3,door:0x504745,
    loggias:{0:[1,2,4,5],1:[1,2],2:[0,1,4,5],3:[2,3]}},
  385:{sections:4,tint:0xcecbb8,stone:0x998873,glass:0xe7d4be,door:0x53463d},
  387:{sections:4,tint:0xd2cbbb,stone:0x936850,glass:0xddd4c6,door:0x664a3c},
  13189:{flatCap:0x818082,tint:ochre,stone:0x724b41,glass:ivory,door:0x494142,hood:rust},
  13274:{sections:3,tint:0xcb7156,stone:0x855b4f,glass:0xd39162,ochre:0xe6b45e,
    bands:true,hood:steel,door:0x514a44,portal:0x777470},
  587:{sections:4,tint:0xdad1c1,stone:0x84786c,glass:0xbeb6a7,door:0x614c40},
  592:{sections:4,tint:0xd2caba,stone:0x866856,glass:0xd4cdbf,door:0x4d4036},
  3085:{sections:4,tint:0xd2cfc0,stone:0x6f685f,glass:0xd9d6d0,door:0x514739},
  386:{sections:4,tint:0xc6b7a0,stone:0x79685d,glass:0xd4c69f,base:true},
  400:{sections:5,tint:0xd9d2bf,stone:0x736d64,glass:0xb15449,door:0x554539},
  440:{sections:6,tint:0xd5c8ae,stone:0x9d6555,glass:0xd3c0a3,rim:0xc9a48e}
}
for(const [id,address] of [...survey.profiles,...near.profiles]){
  if(liebknechtFronts[id])liebknechtFronts[id].address=address
}

// Pavlenko 51. The long garden elevation contains four pairs of enclosed
// loggias. On the street side the reveals stop at the four real stair cores.
export function pavlenko51(g,b,e,i,detail,face){
  const {length:L,x,z,angle}=e,H=b.h,n=b.levels,base=1.21,h=(H-base-.36)/n
  const w=new Wall(g.use('district'),x,z,angle)
  const t=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  const plinth=0x6a483d,pier=0xce704c,gold=0xe6b75a
  const garden=i===3
  const window=(index,u,y,d,width,height,j,k)=>{
    const code=residenceSeed(b.id,i,j,k)
    face(w,index+code%10,0xeeeae4,u,y,d,width,height,.992,code)
  }
  face(w,1,plinth,L*.5,base*.5,0,L,base,.762)
  // Carry the brick bands around both returns of the slab.
  if(i%2===0){
    for(let k=0;k<n;k++){
      const lo=base+k*h
      for(let j=0;j<4;j++){
        const step=L/4,u=step*(j+.5)
        face(w,0,k<2?ivory:ochre,u,lo+h*.5,0,step,h,.934)
        if(j===0||j===3)window(20,u,lo+h*.592,.046,1.66,1.56,j,k)
      }
      t.rect(rust,L*.5,lo+.073,.027,L,.135)
    }
    t.rect(pier,L*.5,H-.18,.022,L,.36)
    return
  }
  const span=(a,c,k,color,d=0)=>{
    face(w,0,color,(a+c)*.5,base+h*(k+.5),d,c-a,h,.941)
  }
  const band=(a,c,d,color,height=.329)=>{
    t.rect(color,(a+c)*.5,H-height*.5,d,c-a,height)
  }
  // The projection starts above the basement. Its soffit, reveals and
  // centre pier stay present even as a distant building changes detail.
  let stack=0
  function balconies(a,c){
    const W=c-a,m=(a+c)*.5,d=.47
    for(const v of [a,c])t.batch.quad(0xad8065,t.point(v,base),t.point(v,base,d),t.point(v,H,d),t.point(v,H))
    t.batch.quad(0x916858,t.point(a,base),t.point(c,base),t.point(c,base,d),t.point(a,base,d))
    t.rect(0x482f28,m,.824,.02,W-.08,.77)
    t.rect(0x704638,m,.622,.045,.322,1.21)
    for(let k=0;k<n;k++){
      const lo=base+k*h
      const color=garden&&k===0?0xb3654a:k===1||k===5?ivory:ochre
      for(let j=0;j<2;j++){
        const u=(j?m:a)+W*.25
        span(j?m:a,j?c:m,k,color,d)
        window(30,u,lo+h*.586,d+.048,W*.5-.29,h*.542,2*stack+j,k)
        if(detail&&k<4)for(const sign of [-1,0,1])
          t.rect(ivory,u+sign*W*.115,lo+h*.586,d+.061,.059,h*.542)
      }
      t.rect(k===1||k===3?rust:0xd9cbb4,m,lo+.046,d+.071,W,.1)
    }
    band(a,c,d+.013,rust,.36)
    for(const u of [a+.109,c-.109,m]){
      t.rect(u===m?0xd2934f:pier,u,(H+base)*.5,d+.095,.221,H-base)
    }
    stack++
  }
  if(garden){
    const step=L*.25
    for(let j=0;j<=4;j++){
      const u=step*j,a=Math.max(0,u-3.63),c=Math.min(L,u+3.63)
      if(j<4)balconies(c,u+step-3.63)
      for(let k=0;k<n;k++){
        const lo=base+k*h
        span(a,c,k,k<=1?ivory:ochre)
        if(k===1||k===4)t.rect(rust,(a+c)*.5,lo+h-.053,.029,c-a,.137)
        for(const sign of [-1,1]){
          const v=u+sign*1.996
          if(v<a||v>c)continue
          window(20,v,lo+h*.578,.057,1.725,1.61,32+2*j+(sign+1)*.5,k)
        }
      }
      if(j>0&&j<4){
        t.rect(ivory,u,base+h*3.54,.034,1.949,h*3.41)
        for(const sign of [-1,1])t.rect(pier,u+sign*3.372,H*.5,.087,.502,H)
      }
      band(a,c,.052,ochre,.36)
    }
    if(detail)t.box(0xce9b42,L*.5,3.054,.653,L,.078,.073)
  }else{
    let start=0
    const doors=b.porches.filter(p=>p.i===i).sort((a,b)=>a.u-b.u)
    for(const [j,{u}] of doors.entries()){
      const a=u-3.317,c=u+3.317
      balconies(start,a)
      for(let k=0;k<n;k++){
        const lo=base+k*h
        span(a,c,k,ochre)
        if(!k)continue
        for(const sign of [-1,1]){
          const v=u+sign*1.536
          t.rect(rust,v,lo+h*.5,.033,1.775,h)
          t.rect(ivory,v,lo+.57,.059,1.078,.613)
          t.rect(0xbe694c,v,lo+.57,.075,.79,.388)
          window(20,v,lo+h*.61,.064,1.573,1.61,32+2*j+(sign+1)*.5,k)
        }
      }
      band(a,c,.063,ochre,.36)
      // No extra interactive door. The low maintenance panel is flush
      // with the brick and distinct from the stair and intercom.
      if(detail){
        t.rect(0x453533,u-2.27,1.071,.054,1.23,2.142)
        t.rect(0x5d5552,u-2.27,1.019,.063,1.049,2.002)
        for(const sign of [-1,1]){
          t.box(0xe1b878,u+sign*1.575,1.676,.123,.379,3.352,.24)
          for(const y of [.394,1.747,2.89])t.rect(ivory,u+sign*1.575,y,.254,.379,.204)
        }
        t.box(rust,u,3.244,.756,3.669,.235,1.631)
        t.rect(ivory,u,3.59,.189,1.186,.721)
        t.rect(rust,u,3.59,.198,.618,.31)
      }
      start=c
    }
    balconies(start,L)
  }
  if(detail){
    for(const h of [.11,.47])t.box(steel,L*.5,H+h,.019,L,.052,.054)
    for(let u=.16;u<L;u+=2.63)t.box(steel,u,H+.219,.019,.052,.501,.054)
  }
}

// Concrete ramp cheeks at 69A, on the same centre axes and incline as
// the two fixed physical rails. The last visible end stops at the curb.
export function entryCheeks(w,half,h,start,depth,rise){
  for(const sign of [-1,1]){
    const a=sign*half-.067,b=sign*half+.067
    const h0=h+.832,h1=rise+.832
    w.box(0x958c7c,sign*half,h0*.5,start*.5,.134,h0,start)
    for(const u of [a,b])w.batch.quad(0x958c7c,w.point(u,0,start),w.point(u,h0,start),
      w.point(u,h1,depth),w.point(u,0,depth))
    w.batch.quad(0xbeb9ac,w.point(a,h0,start),w.point(b,h0,start),
      w.point(b,h1,depth),w.point(a,h1,depth))
    w.rect(0x887f71,sign*half,h1*.5,depth,.134,h1)
  }
}

// ТЦ Пеледыш. Eight single stacks of three balconies over a full row
// of second-floor windows. The shop sign band is independent of them.
export function peledyshHomes(g,b,e,i,detail,face){
  const {length:L,x,z,angle}=e,H=b.h,base=3.2,h=(H-base-.25)*.25
  const w=new Wall(g.use('district'),x,z,angle)
  const t=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  const W=L/8,d=.819
  for(let j=0;j<8;j++){
    face(w,1,0x5b4b42,W*(j+.5),base*.5,0,W,base,.762)
  }
  if(b.doors.some(d=>d.peledysh))peledyshShops(g,b,e,detail)
  else if(detail){
    const glass=storefronts(g,b,e)
    if(glass)for(let j=0;j<20;j++)glass(t,(j+.5)*L/20,L/20,base)
  }
  t.rect(0xdacdb8,L*.5,base-.077,.093,L,.154)
  for(let j=0;j<8;j++){
    const u=W*(j+.5)
    for(let k=0;k<4;k++){
      const lo=base+h*k,y=lo+h*.55
      face(w,1,k===3?0xddba73:0xe3c78c,u,lo+h*.5,0,W,h,.971)
      for(const sign of [-1,0,1]){
        const v=u+sign*W*.334,seed=residenceSeed(b.id,i,j*3+sign+1,k)
        const balcony=k>0&&!sign
        const pane=(balcony?30:20)+seed%10
        face(w,pane,0xedece7,v,y,balcony?d:.045,balcony?3.11:sign?1.5:2.1,1.58,1,seed)
        if(!balcony)continue
        const c=seed%10===1?0x844a3a:seed%7===1?0xb1a78f:0xe1d7bc
        t.rect(c,u,lo+.454,d+.041,3.226,.908)
        t.rect(0x827669,u,lo+.046,d+.054,3.25,.092)
        if(detail){
          t.rect(ivory,u,lo+1.73,d+.028,.075,1.667)
          t.rect(ivory,u,lo+2.795,d+.048,3.226,.562)
          for(const side of [-1,1]){
            const a=u+side*1.606
            t.batch.quad(c,t.point(a,lo),t.point(a,lo,d+.043),t.point(a,lo+h,d+.043),t.point(a,lo+h))
          }
          t.batch.quad(0x897c6e,t.point(u-1.611,lo),t.point(u+1.611,lo),
            t.point(u+1.611,lo,d),t.point(u-1.611,lo,d))
        }
      }
    }
  }
  t.rect(0xaf8142,L*.5,H-.125,.054,L,.25)
}
