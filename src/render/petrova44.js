import {bays as strips} from './grade-bands52.js'
import {petrovaBase} from './petrova-venues44.js'
import {storefronts} from './retail.js'
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {vault} from './gate.js'

const ivory=0xefe9d9
const jamb={3216:2,3217:6,6305:6,6306:6}
const ash=0xb7b2a1

function crest(w,id,u,low,d,W,detail,sign=1){
  if(id===23714||id===29746){
    // On the earlier series the painted insert is a tapered yellow panel.
    const r=Math.min(W*.267,2.017)
    w.batch.quad(id===23714?0xdaba80:0xc2a15d,
      w.point(u-r*.61,low+.09,d),w.point(u+r*.61,low+.09,d),
      w.point(u+r,low+.984,d),w.point(u-r,low+.984,d))
    if(detail)for(const edge of [-1,1])w.bar(0xa19782,[u+edge*r*.61,low+.09,d+.01],
      [u+edge*r,low+.984,d+.01],.017,4)
    return
  }
  // The paint is inverted on 22A. Keep the joint through the crest.
  const invert=id===208,r=Math.min(W*.225,1.49)
  const c=invert?0xb67960:0xb8614c
  const y=low+(invert?.972:.021)
  w.ring(c,u,y,d,r,0,detail?10:6,invert?Math.PI:0,invert?Math.PI*2:Math.PI,.661/r)
  w.rect(c,u,low+(invert?.179:.803),d+sign*.003,.832,.349)
  if(detail)w.rect(0x958276,u,low+.506,d+sign*.014,.032,1.08)
}

// Split the long walls at the joints between stair sections. Use the same
// glass, household light and concrete silhouette for both detail levels.
export function petrovaPanel(g,b,e,i,detail,face){
  const {x,z,angle,length:L}=e
  const red=b.petrovaPanel==='red',ochre=b.petrovaPanel==='ochre'
  const H=b.h,n=b.levels,base=red?.817:.706,h=(H-base)/n
  const w=new Wall(g.use('district'),x,z,angle)
  const trim=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  if(jamb[b.id]===i){
    face(w,2,0x897e70,L*.5,1.32,0,L,2.64,.77)
    trim.rect(0x5b463e,L*.5,.373,.02,L,.746)
    return
  }
  const plinth=red?0x9b493c:b.id===23714?0xc58572:0x847564
  const doors=b.porches.filter(p=>p.i===i).map(p=>p.u)
  const shops=b.doors.filter(d=>!d.porch&&e.nx*d.nx+e.nz*d.nz>.97)
    .map(d=>(d.x-x)*e.nz-(d.z-z)*e.nx)
  if(detail&&L>=18)strips(L,(u,W)=>face(w,2,plinth,u,base*.5,0,W,base,.68),5.8)
  else face(w,2,plinth,L*.5,base*.5,0,L,base,.68)
  if(L<16){
    for(let k=0;k<n;k++){
      const low=base+k*h
      face(w,2,ash,L*.5,low+h*.5,0,L,h,.81)
      if(detail&&k)trim.rect(0x897f73,L*.5,low,.022,L,.031)
    }
    trim.rect(ivory,L*.5,H-.257,.056,L,.514)
    return
  }
  const m=Math.max(1,Math.round(L/24.2)),length=L/m
  const trimTop=(u,W,d)=>trim.rect(ivory,u,H-.257,d,W,.514)
  for(let panel=0;panel<m;panel++){
    const left=length*panel
    const a=doors.find(d=>d>left&&d<left+length)
    const centre=left+length*.5
    const core=Math.max(left+5.88,Math.min(left+length-5.88,a??centre))
    const breadth=Math.min(length*.252,5.88)
    const sections=[[left,core-breadth*.5,true],[core-breadth*.5,core+breadth*.5,false],
      [core+breadth*.5,left+length,true]]
    for(const [j,[lo,hi,glazed]] of sections.entries()){
      const W=hi-lo,u=(lo+hi)*.5
      const d=glazed?.368:0
      if(glazed){
        // Solid return faces and underside at the raised loggia.
        for(const v of [lo,hi])trim.batch.quad(0xad9d89,trim.point(v,base),
          trim.point(v,base,d),trim.point(v,H,d),trim.point(v,H))
        trim.batch.quad(0xb6aea1,trim.point(lo,base),trim.point(hi,base),
          trim.point(hi,base,d),trim.point(lo,base,d))
      }
      for(let k=0;k<n;k++){
        const low=base+k*h
        const business=k===0&&shops.some(v=>v>lo-1.13&&v<hi+1.13)
        const occupied=k===0&&(business||doors.some(v=>v>lo-1.09&&v<hi+1.09))
        if(glazed){
          const color=red?0xebdec8:0xe6e1d5
          face(w,2,color,u,low+h*.5,business?0:d,W,h,.949)
          if(!business&&(red||ochre))crest(trim,b.id,u,low,d+.024,W,detail)
          if(!occupied){
            const width=W-.28,hh=h*.558
            for(const sign of [-1,1]){
              const seed=residenceSeed(b.id,i,panel*10+j*2+(sign>0?1:0),k)
              face(w,30+seed%10,0xebeae5,u+width*.25*sign,low+h*.608,
                d+.044,width*.5,hh,1,seed)
            }
            if(detail){
              for(let m=0;m<=6;m++)trim.rect(ivory,u+width*(m/6-.5),low+h*.608,d+.061,.063,hh+.095)
              trim.rect(0xb0a899,u,low+h*.317,d+.068,W,.081)
            }
          }
        }else{
          face(w,2,k===0&&red?0xc88071:k===0&&b.id===23714?0xd4907c:0xbdb6a4,u,low+h*.5,d,W,h,.867)
          const axis=a==null?u:Math.min(hi-.72,Math.max(lo+.72,a))
          const light=residenceSeed(b.id,i,panel*10+7,k)
          if(!occupied)face(w,20+light%10,0xe6e1d5,axis,low+h*.491,.036,1.364,1.56,1,light)
          if(detail){
            trim.rect(0x908679,u,low+.024,.017,W,.041)
            if(k===0&&red)trim.cylinder(0xdbc25d,lo+.21,.06,.147,.048,3.83,.048,6)
          }
        }
      }
      trimTop(u,W,d+.072)
      if(detail&&glazed){
        for(const v of [lo+.035,hi-.035])trim.rect(0xafa694,v,(base+H)*.5,d+.062,.07,H-base)
      }
    }
  }
  if(detail&&(red||ochre)){
    for(let j=0;j<Math.ceil(L/4.28);j++){
      const N=Math.ceil(L/4.28),W=L/N
      trim.box(0xc9a33c,W*(j+.5),3.716,.517,W+.006,.087,.089)
    }
  }
}

const goldCourses=[1.124,1.66,2.19,2.702,4.112,6.51,7.035,9.52,10.06]

// The two wings already model the sides of the tunnel. Replace the
// rectangular stock lintel by a barrel vault with matching end walls.
export function petrovaArch(g,b,detail,face){
  const span=b.spans[0],{frame,r,sill,front}=span.gateway
  const w=new Wall(g.use(detail?'details':'plain'),frame.x,frame.z,frame.angle)
  const surface=new Wall(g.use('district'),frame.x,frame.z,frame.angle)
  if(b.id===13193){
    const {rise}=span.gateway
    const cap=sill+rise+.09,height=(b.h-cap)/(b.levels-1)
    vault(w,0,r,sill,front*.5,front*.5,cap,0xa94732,0x684040,detail?14:7,rise)
    for(const sign of [-1,1]){
      const d=sign>0?front:0
      w.ring(0xe4ac61,0,sill,d+sign*.044,r+.207,r-.002,detail?14:7,0,Math.PI,rise/r)
      for(let k=1;k<b.levels;k++){
        const y=cap+height*(k-.5)
        face(surface,0,0xbe5033,0,y,d,r*2,height,.973)
        for(const side of [-1,1]){
          const seed=residenceSeed(b.id,58,(side+sign*3),k)
          face(surface,20+seed%10,0xeeeef1,side*1.173,y,d+sign*.056,1.52,1.617,1,seed)
        }
      }
      for(const y of goldCourses)if(y>cap)w.rect(0xe19a39,0,y,d+sign*.026,r*2,.085)
      w.rect(0xe19a39,0,b.h-.121,d+sign*.057,r*2,.242)
    }
    g.use('plain').horizontal(0x5a5750,span,b.h+.006)
    return
  }
  const base=b.petrovaPanel==='red'?.817:.706,h=(b.h-base)/b.levels
  const top=sill+r+.076
  vault(w,0,r,sill,front*.5,front*.5,top,0x984f40,0x72594d,detail?20:10)
  for(const sign of [-1,1]){
    const d=sign===1?front:0
    w.ring(0xae5945,0,sill,d+sign*.068,r+.32,r-.006,detail?20:10,0,Math.PI)
    for(const k of [-1,1])w.rect(0x984e3c,k*(r+.166),sill*.5,d+sign*.068,.343,sill)
    for(let k=1;k<b.levels;k++){
      const y=k===1?top:base+k*h,H=base+(k+1)*h-y
      const seed=residenceSeed(b.id,58,sign,k)
      if(k>=2){
        const lift=.408
        face(surface,2,0xe4ddca,0,y+H*.5,d+sign*lift,2*r,H,.935)
        if(b.petrovaPanel==='red')crest(w,b.id,0,y,d+sign*(lift+.03),r*2,detail,sign)
        face(surface,30+seed%10,0xeeeef1,0,y+H*.608,d+sign*(lift+.052),r*2-.19,H*.558,1,seed)
        if(detail)for(let f=-2;f<=2;f++)w.rect(ivory,f*(r-.1)*.5,y+H*.608,d+sign*(lift+.062),.06,H*.575)
        continue
      }
      w.batch.quad(0x897e6b,w.point(-r,y+H,d),w.point(r,y+H,d),
        w.point(r,y+H,d+sign*.408),w.point(-r,y+H,d+sign*.408))
      face(surface,2,0xc3b7a3,0,y+H*.5,d,2*r,H,.83)
      const count=2
      for(let j=0;j<count;j++){
        const x=(j-(count-1)*.5)*1.78
        face(surface,20+seed%10,0xcac1b2,x,y+H*.487,d+sign*.035,.94,Math.min(1.528,H*.519),1,seed)
        if(detail)for(let f=-2;f<=2;f++)w.rect(0x493835,x+f*.189,y+H*.487,d+sign*.052,.022,H*.543)
      }
    }
    w.rect(ivory,0,b.h-.257,d+sign*.446,r*2,.514)
  }
  g.use('plain').horizontal(0x5a5750,span,b.h+.006)
}

// Main course, accent course, plinth and the balcony cassette. All colours
// were chosen against the street and yard views, including the returns.
const rust=0xba5a41,gold=0xe0b05a,cream=0xefe6d3,maroon=0x844335
const exterior={
  13115:[cream,0xc87259,0x854934,cream],
  549:[cream,0xc36743,0x894435,cream],
  298:[0xb9573a,cream,maroon,cream],
  3240:[cream,0xcc6c54,0xc2907e,0xe7d9be],
  13190:[0xbd6042,cream,0xaea49a,0xc56b4a],
  12147:[gold,0xe47c51,0xccc6a9,cream],
  3241:[0xe2af62,0xbb6846,0x774038,gold],
  23678:[gold,0xc75c4d,0x7d463a,0xdbae65],
  23677:[0xd4684a,gold,maroon,0xd7ac68],
  13193:[0xbe5033,0xe19a39,0x873e2e,0xd5753e],
  13195:[0xcc9b4b,0xc46546,0x7d695b,0xd6ac60],
  15456:[0xa84a38,0xce934c,maroon,0xe1b469],
  13305:[0xe2ae67,0xd9755a,0x793f36,0xe4b55f],
  23110:[0xc25634,0xe39c49,0x834336,0xe7b863],
  23712:[0xb95137,0xe29d59,0x693327,0xd59d65],
  24665:[0xd59c48,0xb75943,0x744139,0xe7bc65],
  28838:[0xe2b867,0xbe6046,0x784337,0xe0ac67]
}
exterior[13194]=exterior[13193]
exterior[13306]=exterior[13305]
exterior[3242]=exterior[3241]

const tunnels={13193:[3,4],13194:[2,3],13305:[3],13306:[4],3241:[2],3242:[18],12147:[9]}
const blankEnds={13115:[6],13193:[7],13194:[0],13305:[8],13306:[2],13195:[0,2],
  23712:[13,27],15456:[1,3],24665:[2,5],28838:[1,4],23678:[6,8]}
function brickTint(id,tint,accent,k,j,bay,n){
  switch(id){
    case 13115:return k<2||j%6===1&&!bay?accent:tint
    case 549:return tint
    case 298:return bay||k===1||k===4?accent:tint
    case 3240:return k<3||j%4===0?tint:accent
    case 13190:return bay||k%3===1?tint:accent
    case 12147:return j%4===1?cream:k%2?tint:accent
    case 3241:case 3242:return k<2?accent:k<4?0xd4cabe:tint
    case 23678:return j%4===0||k<2?accent:tint
    case 23677:return j%5===1||j%5===3?accent:tint
    case 13193:case 13194:return k>=3&&!bay&&j%3===1?accent:tint
    case 13195:return bay||j%6===0?accent:tint
    case 15456:return j%4===0||k%3===2&&j%3===1?accent:tint
    case 13305:case 13306:return k<=2||j%6===0||j%6===5?accent:tint
    case 23110:return j%6===2&&k>=3?accent:tint
    case 23712:return tint
    case 24665:return k<2||j%5===4?accent:tint
    case 28838:return k===0||k===4||k===5||j%5===2?accent:tint
    default:return tint
  }
}
function balcony(id,j,n,i){
  if(id===13115)return i===3?j===1:n>=4&&(j%6===2||j%6===3)
  if(id===549)return n>=4&&(j%6===1||j%6===2)
  if(id===13195||id===13305||id===13306)return j%6>=2&&j%6<=4
  return n>=4&&j%5===2
}

export function petrovaBrick(g,b,e,i,detail,face){
  const {x,z,angle,length:L}=e,{id,levels:N,h:H}=b
  const [tint,accent,base,glass]=exterior[id]
  const wall=new Wall(g.use('district'),x,z,angle)
  const trim=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  if(tunnels[id]?.includes(i)){
    face(wall,0,tint,L*.5,1.9,0,L,3.8,.674)
    return
  }
  const shop=b.petrovaGround&&(id===13115?[26,1,3,5]:id===15456?[0]:[18,20,22,36]).includes(i)
  if(b.petrovaGround)petrovaBase(g,b,e,i,detail)
  const first=id===13115?5.184:id===549?4.712:id===15456?4.25:3.882
  const h=(H-first)/(N-1)
  const blind=L<2.08||blankEnds[id]?.includes(i)
  const n=Math.max(1,Math.round(L/3.403)),width=L/n
  const doors=b.porches.filter(p=>p.i===i).map(p=>p.u)
  const tenants=b.doors.filter(d=>!d.porch&&d.nx*e.nx+d.nz*e.nz>.97&&
    Math.abs((d.x-x)*e.nx+(d.z-z)*e.nz)<.28).map(d=>(d.x-x)*e.nz-(d.z-z)*e.nx)
  const displays=detail&&!shop&&tenants.length?storefronts(g,b,e):null
  for(let j=0;j<n;j++){
    const u=(j+.5)*width
    const stair=doors.find(d=>Math.floor(d/width)===j)
    const occupied=doors.some(d=>Math.abs(u-d)<width*.5+1)||tenants.some(d=>Math.abs(u-d)<width*.5+1)
    const bay=!blind&&stair==null&&balcony(id,j,n,i)&&
      doors.every(d=>Math.abs(u-d)>width*.5+1.079)
    const depth=detail&&bay?.407:0
    if(depth){
      for(const q of [u-width*.5,u+width*.5])trim.batch.quad(base,trim.point(q,first),trim.point(q,first,depth),
        trim.point(q,H,depth),trim.point(q,H))
      trim.batch.quad(0x918377,trim.point(u-width*.5,first),trim.point(u+width*.5,first),
        trim.point(u+width*.5,first,depth),trim.point(u-width*.5,first,depth))
    }
    for(let k=shop?1:0;k<N;k++){
      const low=k?first+h*(k-1):0,high=first+h*k,mid=(low+high)*.5
      const glazed=bay&&k>0,d=glazed?depth:0
      const c=brickTint(id,tint,accent,k,j,bay,n)
      const seed=residenceSeed(id,i,j,k)
      const win=!blind&&(k>0||!occupied)
      if(!detail&&win&&!glazed){
        face(wall,40+seed%10,c,u,mid,d,width,high-low,.956,seed)
        continue
      }
      const sill=id===13195&&k%2?accent:id===13115&&i===5&&k%4===0?gold:glass
      face(wall,0,glazed?sill:c,u,mid,d,width,high-low,k===0?.81:.973)
      if(!win||k===0&&displays&&displays(trim,u,width,high))continue
      // Keep the stairwell pane centred over its entrance without
      // intruding into an adjacent glazed bay on a narrow return.
      const shift=Math.max(0,width*.5-.893)
      const axis=stair==null?u:Math.max(u-shift,Math.min(u+shift,stair))
      const W=glazed?width-.143:Math.min(width*.618,stair==null?1.984:1.28)
      const y=glazed?low+h*.61:k?mid-(stair==null?0:.413):first*.589
      if(detail)trim.rect(0x654e41,axis,y,d+.019,W+.092,1.699)
      face(wall,(glazed?30:20)+seed%10,0xeee9dc,axis,y,d+.037,W,1.569,1,seed)
      if(!detail)continue
      if(glazed)for(const off of [-.24,0,.24])trim.rect(ivory,axis+off*W,y,d+.051,.047,1.601)
      if(k<4)trim.box(0xdacdbb,axis,y-.826,d+.092,W+.124,.061,.163)
    }
  }
  if(!shop){
    if(detail&&L>=18)strips(L,(u,W)=>trim.rect(base,u,.356,.049,W,.712),5.8)
    else trim.rect(base,L*.5,.356,.049,L,.712)
  }
  if(id===549&&L>2.66){
    for(const x of [.196,L-.196]){
      trim.rect(accent,x,(first+H)*.5,.034,.392,H-first)
      if(detail)trim.rect(cream,x,(first+H)*.5,.045,.078,H-first)
    }
  }
  if(id===13115||id===549){
    if(id===13115)for(const side of [.117,L-.117])trim.rect(accent,side,(first+H)*.5,.053,.234,H-first)
    for(const k of [1,2,3,5,7,9])trim.rect(accent,L*.5,first+h*(k-1)-.047,.048,L,.127)
  }
  if((id===13193||id===13194||id===23110||id===23712)&&L>1.3){
    // Light horizontal brick courses around 28, 31 and 31A.
    for(const y of goldCourses){
      if(id===23712&&y>3)break
      trim.rect(accent,L*.5,y,.007,L,.085)
    }
  }
  if(detail&&!shop&&L>4.1){
    const y=first-.341
    // Keep the gas line over the lintels even where the facade rises
    // almost a metre above the chord between the two corners.
    strips(L,(u,width)=>{
      const x=u-width*.5,X=u+width*.5,c=0xcaaa54
      trim.rect(c,u,y,.24,width,.079)
      for(const sign of [-1,1]){
        const v=y+sign*.0395,a=sign>0?x:X,b=sign>0?X:x
        trim.batch.quad(c,trim.point(a,v,.24),trim.point(b,v,.24),
          trim.point(b,v,.156),trim.point(a,v,.156))
      }
    },5.8)
    for(const d of doors)trim.box(0xb69b59,d-1.278,y*.5,.192,.069,y,.075)
  }
  trim.rect(accent,L*.5,H-.121,.057,L,.242)
}
