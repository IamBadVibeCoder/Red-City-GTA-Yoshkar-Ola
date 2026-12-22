import {Wall} from './masonry.js'
import {course,bays} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'
import {storefronts} from './retail.js'

const street='Первомайская улица, ',road='Красноармейская улица, '
const sand=0xe0d4b8,pearl=0xe7e2d7,granite=0x9b8270
export const redArmyFronts={
  7842:{address:street+'103',tint:0xd8d1c5,stone:granite,glass:pearl,door:0x545e68,flatCap:0x794a3c},
  798:{address:street+'104',tint:0xd9c8a9,stone:0xc88179,glass:pearl,door:0x5c5753,flatCap:0x4f773a},
  221:{address:road+'47',tint:0xd9d3c3,stone:granite,glass:pearl,door:0x595b5e,flatCap:0x765049},
  818:{address:road+'45',tint:0xc2b7a3,stone:granite,glass:0xe9dfaa,door:0x57534c,flatCap:0x70342e},
  5734:{address:road+'46',tint:0xcac1b1,stone:granite,glass:pearl,door:0x46525c,flatCap:0x726660},
  29901:{address:street+'100',tint:0xc3866b,stone:0x976358,door:0x4c3a2f,glass:sand,flatCap:0x615756},
  90:{address:street+'102',tint:0xe5ddd7,stone:granite,glass:0xc3bba4,door:0x4c5251,flatCap:0x6a6561}
}
function lights(face,w,b,i,j,k,u,y,width,h,d){
  const tile=20+Math.abs(j*17+k*13+b.id)%9
  face(w,tile,0xf6f2e7,u,y,d,width,h,.96,residenceSeed(b.id,i,j,k))
}

// Two large glazed bays on the end wall. The shop remains the destination
// of the legacy story objective. Its signs and accessible door stay intact.
function tiledEnd(b,e,i,face,w,s,detail){
  const L=e.length,c=L*.5,rise=(b.h-3.18)/5
  course(face,w,0,0xbfb8ab,L,b.h*.5,0,b.h)
  const left=c-3.54
  for(let k=0;k<5;k++){
    const y=3.18+k*rise
    for(let j=0;j<2;j++){
      const u=c+(j-.5)*3.54
      s.box(k===0?0x865d4a:0xdfd09b,u,y+.519,.097,3.514,.983,.213)
      lights(face,w,b,i,j,k,u,y+1.995,3.432,1.94,.131)
      s.box(pearl,u,y+1.022,.146,3.535,.073,.261)
      if(detail)for(const d of [-.863,.863])
        s.box(pearl,u+d,y+1.98,.171,.041,1.96,.053)
    }
    if(!detail)continue
    for(const a of [left*.5,L-left*.5]){
      for(let j=0;j<9;j++)s.rect(0x958e84,a,y+.34*j,.039,left,.014)
      for(let j=-5;j<=5;j++)s.rect(0x9b938a,a+.331*j,y+rise*.5,.037,.014,rise)
    }
  }
  s.box(0x9c433e,c,b.h-.246,.093,L,.392,.208)
}

// Step the elevation at each party wall above the low sales wings. For
// the taller sections the pale bands run continuously past the glazing.
function redBrick(b,e,i,face,w,s,detail){
  const L=e.length,base=b.party[i]||0,H=b.h,rise=(H-base)/(b.levels-(base?1:0))
  const n=Math.max(Math.round(L/3.291),2),step=L/n
  const sill=0xd0b7a0
  for(let j=0;j<n;j++){
    const u=(j+.5)*step,balcony=j%5===1||j%5===2
    for(let k=base?1:0;k<b.levels;k++){
      const lo=base+(k-(base?1:0))*rise
      const color=k===0?0xc28576:k<4?0xbb7357:0xd9cdb4
      face(w,0,color,u,lo+rise*.5,0,step,rise)
      if(k===0){
        face(w,7,0xa96e61,u,.452,.026,step,.904)
        lights(face,w,b,i,j,k,u,2.079,step*.74,1.608,.064)
        continue
      }
      if(balcony){
        lights(face,w,b,i,j,k,u,lo+rise*.58,step-.097,rise-.893,.118)
        s.box(k%3===0?0xd9ccaf:sill,u,lo+.376,.099,step-.023,.691,.235)
        if(detail){
          for(let l=-1;l<=1;l++)s.box(pearl,u+.244*l*step,lo+rise*.58,.141,.04,rise-.91,.034)
          s.rect(0xe4ddc8,u,lo+.844,.167,step-.115,.074)
        }
      }else lights(face,w,b,i,j,k,u,lo+1.831,Math.min(1.748,step-.261),1.547,.067)
    }
    s.box(0xdac6a7,u,H-.18,.032,step,.348,.206)
    if(detail&&j&&j%5===2)
      s.box(0xa05644,u+step*.5,(H+base)*.5,.063,.133,H-base,.176)
  }
}

function greyBrick(g,b,e,i,face,w,s,detail){
  const L=e.length,H=b.h,n=Math.round(L/3.025),step=L/n
  const shops=detail?storefronts(g,b,e):null
  course(face,w,0,0xccc6b6,L,H*.5,0,H)
  course(face,w,7,0x725e54,L,.293,.041,.586)
  for(let j=0;j<n;j++){
    const u=(j+.5)*step
    if(!b.doors.some(d=>Math.hypot(d.x-e.point(u).x,d.z-e.point(u).z)<2.141)&&
        !shops?.(s,u,step,3.126))lights(face,w,b,i,j,0,u,1.77,1.574,1.538,.077)
    for(let k=1;k<5;k++)lights(face,w,b,i,j,k,u,1.774+3.1*k,1.696,1.513,.071)
  }
  bays(L,(u,l)=>{
    s.box(0x854735,u,H-.467,.057,l,.614,.172)
    s.box(0xe8dbc4,u,H-.122,.102,l,.106,.205)
    if(detail)s.box(0x756253,u,3.115,.067,l,.091,.143)
  })
}

// The attic at no. 104 is set behind a tall green metal fascia. On 47
// the coloured strips belong to the shopfronts, below all flat windows.
function streetWall(g,b,e,i,face,w,s,detail){
  const shops=b.id===221,L=e.length,H=b.h
  const n=shops?26:19,step=L/n,top=shops?H-.38:H-2.791,base=shops?3.695:.68
  const doors=b.doors.filter(d=>!d.porch&&e.nx*d.nx+e.nz*d.nz>.991)
  const panels=detail&&shops?storefronts(g,b,e):null
  course(face,w,0,shops?0xc2bdb1:0xddcbb2,L,H*.5,0,H)
  course(face,w,7,shops?0xb58a5a:0xbf7c6d,L,base*.5,.014,base)
  for(let j=0;j<n;j++){
    const u=(j+.5)*step,p=e.point(u)
    if(shops){
      const tint=j<2||j>=20?0xb44074:j<11?0xbd4130:0x363938
      s.box(tint,u,3.319,.148,step,.793,.356)
      s.box(0x756052,u,.219,.079,step,.417,.114)
      if(!doors.some(d=>Math.hypot(d.x-p.x,d.z-p.z)<2.178)&&
          !panels?.(s,u,step,2.964)&&j%3===0)
        s.rect(0x4c4946,u,1.781,.099,1.908,1.629)
    }else{
      s.box(0x427134,u,H-1.397,.051,step,2.795,.131)
      if(j%3!==1)lights(face,w,b,i,j,5,u,H-1.311,1.674,1.293,.149)
    }
    const rows=shops?4:5,rise=(top-base)/rows
    for(let k=0;k<rows;k++){
      const width=j%4===0?1.384:2.046
      const y=base+(k+.538)*rise
      lights(face,w,b,i,j,k,u,y,width,1.573,.054)
      if(detail)s.box(pearl,u,y-.832,.101,width+.111,.066,.153)
    }
    s.box(shops?0x5c5547:0x316334,u,H-.089,.076,step,.163,.267)
    if(detail&&j%6===5)s.box(0x785f4a,u+step*.5,(top+base)*.5,.054,.083,top-base,.114)
  }
}

export function redArmyElevation(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(b.id===818&&i===1)tiledEnd(b,e,i,face,w,s,detail)
  else if(b.id===29901&&b.levels>1&&[-2,-1,4].includes(b.outerWall?.[i]))
    redBrick(b,e,i,face,w,s,detail)
  else if(b.id===798&&i===0||b.id===221&&i===3)streetWall(g,b,e,i,face,w,s,detail)
  else if(b.id===7842&&i===2)greyBrick(g,b,e,i,face,w,s,detail)
  else return false
  return true
}
