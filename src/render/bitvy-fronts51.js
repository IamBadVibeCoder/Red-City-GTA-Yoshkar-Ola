import {bays,course} from './grade-bands52.js'
import {Wall} from './masonry.js'
import {southFront} from './nagorny-south52.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xe6e1d3,flake=0xefe9dd
export function bitvyStyle51(b,p){
  if(b.bitvyNumber&&b.cottageRise)return {...p,cap:parseInt(b.roof.slice(1),16),peak:b.cottageRise,hip:b.roofShape==='hipped',roofTile:10}
  if(b.id===6353||b.id===10464)return {...p,cap:0x706356,hip:true,peak:2.181,roofTile:10}
  if(b.id===10524)return {...p,cap:0x887662,peak:2.16,hip:true,roofTile:10}
  if(b.id===25820)return {...p,cap:0x795044,peak:2.87,hip:false,roofTile:10}
  if(b.id===24398)return {...p,cap:0x635859,peak:.62,hip:true,roofTile:10}
  if(b.type==='kindergarten')return {...p,cap:0x857669,peak:.65,hip:true,roofTile:10}
  return p
}

function window(w,s,face,u,y,width,height,seed,detail,d=.048,frame=flake){
  if(detail)s.rect(0x5d5147,u,y,d-.009,width+.184,height+.182)
  face(w,20+seed%10,frame,u,y,d,width,height,.957,seed)
  if(detail)s.box(frame,u,y-.5*height-.055,d+.012,width+.222,.064,.148)
}

function triangle(s,x,y,d,w,h,color){
  const apex=s.point(x,y+h,d)
  s.batch.quad(color,s.point(x-.5*w,y,d),s.point(x+.5*w,y,d),apex,apex)
}

// The long front along the boulevard has a short cross gable above the
// paired windows. The main ridge runs along the entire building.
function plaster(w,s,face,L,i,b,detail){
  const c=L*.5,h=b.h
  course(face,w,2,0xdfd7bd,L,h*.25,0,h*.5)
  course(face,w,2,0xd4b36f,L,h*.75,0,h*.5)
  course(face,w,7,0x897968,L,.267,.015,.534)
  const n=i%2?3:12
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n
    for(let k=0;k<2;k++){
      const porch=i===0&&Math.abs(u-c)<2
      const color=porch?0xac875d:flake
      window(w,s,face,u,2.025+3.103*k,porch?1.688:1.482,1.76,residenceSeed(b.id,i,j,k),detail,.063,color)
      if(!k&&detail)for(let t=-2;t<=2;t++)s.rect(0x6a5a4a,u+t*.227,2.025,.102,.023,1.745)
    }
  }
  if(i===0){
    triangle(s,c,h,.241,8.35,1.91,0x827761)
    triangle(s,c,h,.25,7.99,1.713,0xdbc186)
    s.box(0xb19460,c,h-.151,.13,8.4,.285,.348)
    for(const x of [c-3.63,c,c+3.63])s.box(0xdac99b,x,h/2,.095,.421,h-.45,.203)
    if(detail){
      s.rect(0x725947,c,h+.641,.253,.511,.599)
      s.box(0x918576,c,3.519,.171,7.98,.116,.237)
    }
  }
}

function workshops(w,s,face,L,i,b,detail){
  const h=b.h,n=Math.max(1,Math.floor(L/3.27))
  course(face,w,1,0x858995,L,h/2,0,h)
  course(face,w,2,0x353544,L,.711,.024,1.422)
  bays(L,(u,width)=>s.rect(0xb92f24,u,1.54,.033,width,.24))
  for(let j=0;j<n;j++){
    if(L<2.1)continue
    const u=L*(j+.5)/n
    for(let k=0;k<2;k++){
      const y=2.416+2.86*k
      window(w,s,face,u,y,1.355,1.495,residenceSeed(b.id,i,j,k),detail)
      if(detail)for(let t=-2;t<=2;t++)s.rect(0xa6a7a3,u+.24*t,y,.077,.034,1.49)
    }
  }
}

// Closed stairwell ribbons are offset half a storey from the apartments.
// Use measured porch centres instead of approximating them with a grid.
function block41(b,w,s,face,L,detail){
  const base=.927,h=b.h,step=(h-base)/5
  const red=0x865847
  const centres=b.porches.map(p=>p.u).sort((a,b)=>a-b)
  course(face,w,7,0x996c5e,L,base*.5,.014,base)
  for(let k=0;k<5;k++){
    const y=base+(k+.5)*step
    course(face,w,2,0xd3c6b5,L,y,0,step)
    if(detail)bays(L,(u,width)=>s.rect(0xa99a8a,u,y-step*.5,.018,width,.057))
    let beg=0
    for(const u of [...centres,L+1.273]){
      const end=u-1.273,n=Math.max(1,Math.round((end-beg)/3.45)),width=(end-beg)/n
      for(let j=0;j<n;j++){
        const x=beg+width*(j+.5),seed=residenceSeed(b.id,2,Math.floor(x),k)
        window(w,s,face,x,y,Math.min(width-.37,j%3===0?2.16:1.585),1.517,seed,detail)
        if(detail)s.rect(ivory,beg+width*j,y,.013,.043,step)
        if(!k&&j%2&&detail)s.rect(0x52463d,x,.544,.04,.47,.262)
      }
      if(u<L){
        s.rect(red,u,y,.027,2.53,step)
        if(k){
          for(let j=-1;j<=1;j++){
            window(w,s,face,u+j*.785,y-.945,.724,1.225,residenceSeed(b.id,2,Math.floor(u),k),false,.05,ivory)
          }
          if(detail)s.box(0xd7d3c8,u,y-1.582,.076,2.447,.101,.183)
        }
      }
      beg=u+1.273
    }
  }
}

function kirpichnaya(b,w,s,face,L,i,detail){
  const c=L/2,h=b.h,base=1.09,rise=(h-base)/5
  const red=0xb65749
  course(face,w,1,0xead8b8,L,h*.5,0,h)
  course(face,w,1,0xc97961,L,base*.5,.016,base)
  if(i===0||i===2){
    for(const [t,col,width]of [[.17,red,.49],[.278,red,.259],[.36,red,.748],[.718,red,.411],[.825,red,.645]]){
      const x=L*t
      s.rect(col,x,h*.462,.018,width,h*.924)
    }
    for(let k=1;k<5;k++){
      const y=base+k*rise
      s.rect(red,c,y,.026,L*.63,.149)
    }
    s.rect(red,L*.5,h-.884,.027,L*.498,.231)
    return
  }
  const pitch=L/3
  for(let j=0;j<3;j++){
    const mid=pitch*(j+.5)
    for(let k=0;k<5;k++){
      const y=base+(k+.5)*rise
      for(const side of [-1,1]){
        window(w,s,face,mid+side*pitch*.427,y,1.562,1.548,residenceSeed(b.id,3,j+side+2,k),detail)
        s.rect(red,mid+side*pitch*.338,y,.028,.341,rise)
      }
      const width=pitch*.592
      s.box(k?0xd4c19e:0xbe7961,mid,y,.182,width,rise,.377)
      const n=detail?13:5
      for(let r=0;r<n;r++){
        const u=mid+width*((r+.5)/n-.5)
        window(w,s,face,u,y+.174,width/n-.033,1.811,residenceSeed(b.id,3,r,k),false,.416,ivory)
      }
      s.box(0xe4ccab,mid,y+1.139,.237,width+.216,.179,.485)
    }
  }
}

export function bitvyWall51(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length
  if(b.type==='kindergarten')classroom(b,e,w,s,face,i,detail)
  else if(b.id===10524)plaster(w,s,face,L,i,b,detail)
  else if(b.id===10464||b.id===6353)twoFloor(w,s,face,L,i,b,detail)
  else if(b.id===464&&i===0)danilova(b,w,s,face,L,detail)
  else if(b.bitvyNumber&&b.cottageRise)detached(w,s,face,L,i,b,detail)
  else if(b.id===24398)workshops(w,s,face,L,i,b,detail)
  else if(b.id===5983&&i===2)block41(b,w,s,face,L,detail)
  else if(b.id===25820&&i!==1)kirpichnaya(b,w,s,face,L,i,detail)
  else return false
  return true
}

function twoFloor(w,s,face,L,i,b,detail){
  const n=Math.max(Math.round(L/3.323),2),step=L/n,stained=b.id===10464
  const sill=stained?0x9e5633:ivory
  const h=b.h
  course(face,w,2,stained?0xd4ad76:0xd9cdae,L,h/2,0,h)
  course(face,w,7,stained?0xae9582:0x806454,L,.378,.02,.756)
  for(let j=0;j<n;j++){
    const u=(j+.5)*step
    const stair=b.porches.some(p=>p.i===i&&Math.abs(p.u-u)<1.959)
    for(let k=stair?1:0;k<2;k++){
      const y=2.025+3.035*k-(stair?.683:0)
      const width=Math.min(step-.53,1.56)
      if(stained)s.rect(sill,u,y,.031,width+.286,1.951)
      window(w,s,face,u,y,width,1.704,residenceSeed(b.id,i,j,k),detail)
      if(detail&&stained)s.box(sill,u,y-.964,.063,width+.357,.124,.24)
    }
  }
  if(detail){
    bays(L,(u,width)=>s.box(0x9d825e,u,h-.156,.106,width,.204,.279))
    bays(L,(u,width)=>s.box(stained?0xb58a60:0xc2b397,u,3.54,.038,width,.108,.103))
    s.cylinder(0x70685c,L-.27,.096,.128,.057,h-.19,.063)
  }
}

function danilova(b,w,s,face,L,detail){
  course(face,w,1,0xded7c7,L,b.h*.5,0,b.h)
  course(face,w,7,0x844437,L,.472,.014,.944)
  const rise=(b.h-.944)/5
  const list=b.porches.map(p=>p.u).sort((a,b)=>a-b)
  let a=0
  for(const [j,end] of [...list,L].entries()){
    const last=end===L
    const n=j===0||last?3:4,delta=(end-a-(last?0:1.858))/n
    for(let k=0;k<5;k++){
      const y=.944+(k+.5)*rise
      if(k&&!last)window(w,s,face,end,y-1.026,1.222,.88,residenceSeed(b.id,0,j,k),detail)
      for(let m=0;m<n;m++){
        const u=a+(m+.5)*delta,seed=residenceSeed(b.id,j,m,k)
        const balcony=(m===0&&j!==0||m===n-1&&!last)&&(k>0||j===3||j===4)
        if(balcony){
          const width=delta-.206
          const color=k===0?0xab7142:seed%9>1?ivory:0x9e8d7a
          s.box(k?0xc7c0b7:0xd8d1c3,u,y-.953,.229,width,1.061,.511)
          s.rect(0x514f47,u,y+.376,.489,width,1.729)
          for(let t=-1;t<=1;t++)window(w,s,face,u+t*width*.33,y+.367,width*.317,1.632,seed+t+1,false,.507,color)
          s.box(k?0xd8d1c1:0x784138,u,y+1.267,.257,width+.036,.136,.579)
          if(detail)for(const d of [-1,1])s.box(color,u+width*.48*d,y+.357,.284,.081,1.91,.488)
        }else window(w,s,face,u,y,Math.min(delta-.38,m%2?1.542:2.08),1.534,seed,detail)
      }
    }
    a=end+1.818
  }
}

function shutter(s,x,width,height,tint,detail){
  const y=height*.5
  s.rect(0x382e28,x,y,.048,width+.151,height+.179)
  s.rect(tint,x,y,.063,width,height)
  if(detail){
    for(let j=0;j<12;j++)s.rect(0x493d32,x,.1+j*(height-.2)/11,.081,width,.019)
    s.box(0x302a28,x,height+.142,.09,width+.369,.108,.242)
  }
}

function detached(w,s,face,L,i,b,detail){
  const h=b.h,levels=b.levels,mid=L*.5,id=b.id
  const brick=b.material==='brick'
  const color=parseInt(b.color.slice(1),16)
  const tile=brick?0:b.material==='siding'?5:4
  const n=Math.max(1,Math.round(L/3.283))
  for(let j=0;j<n;j++)for(let k=0;k<levels;k++)
    face(w,tile,color,L*(j+.5)/n,(k+.5)*h/levels,0,L/n,h/levels,k?1:.945)
  course(face,w,7,brick?0x754435:0x655a4d,L,.294,.022,.588)
  if(southFront(w,s,face,window,triangle,shutter,L,i,b,detail))return
  if(id===23053&&i===5){
    // Blue timber cottage on 8 Marta. The cheeks of the dormer extend
    // under the main roof so there is no visible gap at oblique angles.
    const wall=0x284e5d,roof=0x6f3a30,top=h+1.12
    s.box(wall,mid,h+.54,-1.34,2.1,1.14,2.96)
    triangle(s,mid,top,.157,2.14,.77,wall)
    for(const dir of [-1,1]){
      const x=mid+dir*1.29
      s.batch.quad(roof,s.point(mid,top+.87,.35),s.point(x,top-.12,.35),
        s.point(x,top-.12,-3.48),s.point(mid,top+.87,-3.48))
    }
    s.rect(0xe4d2a9,mid,h+.68,.181,.94,.97)
    s.rect(0x313d44,mid,h+.68,.193,.78,.81)
    s.rect(0xdac997,mid,h+.68,.205,.048,.84)
    for(let j=0;j<3;j++)window(w,s,face,L*(j+.5)/3,1.89,1.57,1.78,residenceSeed(id,i,j,0),detail,.09,0xe3d6af)
    return
  }
  if(id===1402&&i===2){
    // Bitvy 78. Projecting brick gable, arched attic light and green
    // shutter over the garage. Piers and apron share the building datum.
    const center=L-3.98,rise=2.24
    for(let k=0;k<2;k++){
      face(w,0,color,center,(k+.5)*h/2,.196,6.18,h/2)
      for(let j=0;j<2;j++)window(w,s,face,2.1+j*3.43,1.93+k*3.06,1.64,1.612,residenceSeed(b.id,i,j,k),detail,.108,0x563e31)
    }
    for(const dir of [-1,1]){
      s.box(0x9d503b,center+dir*3.05,h*.5,.087,.134,h,.244)
      s.box(0x783c31,center+dir*2.9,h*.5,.218,.14,h,.125)
    }
    triangle(s,center,h,.209,6.23,rise,color)
    for(const side of [-1,1]){
      const f=side*3.39
      s.batch.quad(0x544538,s.point(center,h+rise+.161,.429),s.point(center+f,h-.061,.429),
        s.point(center+f,h-.061,-2.62),s.point(center,h+rise+.161,-2.62))
      s.batch.quad(0x664131,s.point(center,h+rise+.187,.437),s.point(center+f,h-.031,.437),
        s.point(center+f,h-.266,.437),s.point(center,h+rise-.063,.437))
    }
    s.arch(0x392a22,center,h+.044,.26,2.735,1.248,1.228,14)
    s.arch(0x47535b,center,h+.115,.273,2.469,1.058,1.054,14)
    s.rect(0x302525,center,h+.609,.303,.088,1.07)
    window(w,s,face,center,4.409,1.947,1.76,residenceSeed(b.id,i,3,1),detail,.252,0x3e3029)
    s.rect(0x412e28,center,1.378,.23,4.101,2.756)
    s.rect(0x32473a,center,1.292,.248,3.825,2.584)
    if(detail){
      for(let j=-10;j<=10;j++)s.rect(0x233d30,center+j*.18,1.282,.266,.027,2.561)
      s.rect(0x162b22,center,1.282,.28,.068,2.559)
      s.rect(0x2d2726,center,4.41,.295,.088,1.753)
      s.rect(0x2d2726,center,4.71,.295,1.95,.088)
    }
    return
  }
  if(id===1402&&i===3){
    bays(L,(u,width)=>s.rect(0x235637,u,1.015,.041,width,2.028))
    for(let j=0;j<=4;j++){
      const u=.19+(L-.38)*j/4
      face(w,0,color,u,1.143,.096,.419,2.286)
      s.box(0x295339,u,2.318,.065,.51,.092,.424)
    }
    return
  }
  if(id===6661&&i===4){
    const c=L*.684,blue=0x284581
    triangle(s,c,h,.124,L*.649,2.621,0x364c59)
    for(const side of [-1,1]){
      const x=c+side*(L*.3245+.112)
      s.batch.quad(0x2a3943,s.point(c,h+2.704,.32),s.point(x,h,.32),
        s.point(x,h,-2.62),s.point(c,h+2.704,-2.62))
    }
    for(const x of [.083,.277,.503,.657,.811]){
      const u=L*x
      s.rect(blue,u,1.924,.07,1.469,1.956)
      window(w,s,face,u,1.923,1.166,1.564,residenceSeed(b.id,i,Math.round(u),0),detail,.11,ivory)
      if(detail){
        s.rect(blue,u,2.934,.117,1.508,.159)
        for(const d of [-1,1])s.rect(blue,u+d*.69,2.924,.129,.072,.399)
        s.rect(ivory,u,2.436,.139,1.166,.072)
      }
    }
    s.rect(ivory,c,h+.855,.153,1.075,1.031)
    s.rect(0x63767b,c,h+.855,.174,.922,.91)
    s.rect(ivory,c,h+.855,.185,.061,.935)
    return
  }
  if(id===23271&&i===2){
    shutter(s,mid+3.021,3.331,2.788,0x594637,detail)
    shutter(s,mid-.64,3.331,2.788,0x594637,detail)
    shutter(s,1.47,1.216,2.296,0x574737,detail)
    s.box(0x71583e,1.47,2.593,.32,1.851,.117,.657)
    return
  }
  if(id===6442&&i===0){
    // Three arched bays in a cross gable, with a round attic vent.
    triangle(s,mid,h,.385,L*.91,3.999,0x7d4236)
    triangle(s,mid,h,.396,L*.866,3.888,0xb05d40)
    s.box(color,mid,h-.267,.151,L*.858,.682,.453)
    s.rect(0x4c3a33,mid,h+1.823,.41,.927,.948)
    for(let k=0;k<2;k++)for(let r=-1;r<=1;r++){
      const x=mid+r*3.917,y=k?5.063:1.996
      const width=r?1.729:2.112
      const door=!k&&r===0
      if(door){
        s.rect(0x592f25,mid,1.401,.092,2.026,2.76)
        s.box(0x554838,mid,2.875,.419,3.112,.161,.994)
        triangle(s,mid,2.943,.921,3.274,.789,0x63544c)
      }else{
        s.rect(0x784232,x,y,.039,width+.323,2.136)
        window(w,s,face,x,y,width,1.901,153+r+3*k,detail,.077,0x948275)
        if(detail){
          for(let m=-3;m<=3;m++){
            const t=m*.26
            s.rect(0x924931,x+t,y+1.195-t*t*.31,.104,.251,.277)
          }
          s.box(0x713e2e,x,y-1.038,.106,width+.534,.197,.282)
        }
      }
    }
    if(detail){
      for(const d of [-1,1])s.box(0x93492e,mid+d*L*.422,h*.501,.127,.507,h+.349,.334)
      s.box(0x844637,L*.131,h+.944,-2.548,.696,2.812,.953)
      s.box(0x443832,L*.131,h+2.348,-2.548,.899,.171,1.075)
    }
    return
  }
  if(id===11017&&i===0){
    shutter(s,2.4,3.588,2.726,0x553735,detail)
    s.box(0x684639,4.598,h*.5,.135,.253,h,.346)
    s.box(0x7d483d,8.387,h-.11,.432,7.37,.223,.909)
    if(detail){
      s.cylinder(0x8e8879,2.236,h-.136,-1.401,.092,4.121,.083)
      s.box(0xe4ddca,L-4.1,h+.882,-.924,3.244,1.816,2.386)
      s.box(0x5d5653,L-4.1,h+1.938,-.924,3.564,.169,2.69)
      for(const d of [-1,1])s.rect(0x57595b,L-4.1+d*.641,h+.936,.274,1.187,1.37)
    }
  }
  if(id===22156&&i===0){
    shutter(s,L-2.423,3.292,2.342,0x5b4638,detail)
    s.box(0x96928a,L-2.419,2.601,.296,4.239,.193,.701)
  }
  if(id===1364&&i===0){
    triangle(s,mid,h-.081,.255,L,2.908,0xc3ac84)
    for(const d of [-1,1])window(w,s,face,mid+d*2.39,h+1.036,1.523,.968,119+d,detail,.289)
    s.box(0x564738,mid,h-.28,.268,L+.051,.461,.47)
  }
  if(id===11040&&i===0)bays(L,(u,width)=>s.box(0x70423a,u,h-.182,.274,width,.169,.631))
  for(let j=0;j<n;j++){
    const u=(j+.5)*L/n
    if(L<2.04||i===0&&(id===11017&&u<5.77||id===22156&&u>L-4.957))continue
    if(b.plot?.edge===i&&j===b.plot.bay){
      s.rect(0x594736,u,1.258,.05,1.381,2.461)
      s.rect(0x463c36,u,1.352,.058,1.16,2.137)
      if(detail)s.box(0x695346,u,2.511,.314,1.978,.131,.708)
      continue
    }
    for(let k=0;k<levels;k++){
      const y=1.927+k*3.017,seed=residenceSeed(b.id,i,j,k),wid=L/n*.45
      const frame=id===11040||id===1395?0xeee7d9:ivory
      window(w,s,face,u,y,wid,1.546,seed,detail,.078,frame)
      if(detail&&!brick){
        for(const d of [-1,1])s.rect(frame,u+d*(wid*.5+.039),y,.096,.101,1.743)
        s.rect(frame,u,y+.873,.096,wid+.262,.121)
      }
    }
  }
}

// Kindergarten 6 has low alternating brick blocks. At number 12 the
// classroom bays are plastered separately around the wider openings.
// Point the openings along each real return of the original footprint.
function classroom(b,e,w,s,face,i,detail){
  const nursery=b.id===454,porch=b.id===491,short=e.length<5.4
  const L=e.length,h=b.h,base=.598,step=(h-base)/2
  const red=0xad6451,cream=0xe0d5b9,ochre=0xc4a971
  const facing=nursery&&[13,9,3,7,5,17,15,19].includes(i)
  const tint=nursery?(facing?red:cream):porch?0xd4c59f:0xdbd6c9
  const n=Math.max(Math.round(L/(nursery?3.13:3.74)),1),span=L/n
  course(face,w,1,tint,L,h/2,0,h)
  course(face,w,7,nursery?0x604d49:0x736756,L,base*.5,.014,base)
  if(detail)s.box(0x958779,L*.5,h-.068,.096,L+.067,.148,.258)
  if(short)return
  const doors=b.doors.map(d=>[(d.x-e.x)*e.nz-(d.z-e.z)*e.nx,(d.x-e.x)*e.nx+(d.z-e.z)*e.nz])
  for(let j=0;j<n;j++){
    const u=(j+.5)*span
    const hasDoor=doors.some(([along,normal])=>Math.abs(normal)<1.86&&Math.abs(u-along)<2.218)
    const width=Math.min(span-.514,nursery?2.16:2.396)
    for(let k=0;k<2;k++){
      if(!k&&hasDoor)continue
      const mid=base+(k+.5)*step,seed=residenceSeed(b.id,i,j,k)
      if(nursery||!porch)s.rect(nursery?(facing?cream:red):ivory,u,mid,.022,span-.124,1.956)
      window(w,s,face,u,mid,width,1.61,seed,detail,.066,ivory)
      if(detail&&nursery){
        for(const sign of [-1,1])s.rect(ivory,u+sign*width/6,mid,.077,.062,1.638)
        s.rect(ivory,u,mid+.384,.081,width,.054)
      }
    }
    if(detail&&j===0)s.cylinder(0x978c81,.219,.132,.118,.049,h-.235,.049)
  }
  if(detail&&porch&&i===7)for(let k=0;k<6;k++){
    s.rect(k%2?ochre:0x8c7e59,1.21+k*3.59,h*.5,.03,.072,h-.355)
  }
}
