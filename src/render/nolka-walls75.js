import {Wall} from './masonry.js'
import {venueWall} from './venue-parts.js'
import {bays,course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const lime=0xd6cdb9,stone=0x875844,cream=0xe6e1d5,frame=0xdddcd1,iron=0x65645f

export function nolkaStyle75(b,p){
  if(b.nolka75==='shed')return {...p,tile:12,roofTile:10,tint:0x9b9e97,cap:0x696d67,peak:b.roofHeight,hip:false}
  if(b.id===18995)return {...p,tile:1,roofTile:10,tint:lime,cap:0x94948b,peak:1.885,hip:false}
  if(b.id===5600)return {...p,tile:1,roofTile:10,tint:lime,cap:0x76736b,peak:b.roofHeight,hip:true}
  return p
}

function corrugated(w,L,h,gate){
  w.rect(iron,L*.5,h*.5,.014,L,h)
  const n=Math.ceil(L/(w.detail?.209:.451)),step=L/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*step
    w.rect(i%5===1?0x9ea398:0xabb0a8,u,h*.5,.027,step-.017,h)
    if(w.detail)w.rect(0x7d817b,u+step*.387,h*.5,.034,.024,h)
  }
  w.box(0x767873,L*.5,h-.041,.026,L+.09,.126,.177)
  if(gate){
    const c=L*.5
    w.rect(0x464e4b,c,1.08,.044,2.788,2.157)
    for(const k of [-1,1]){
      w.rect(0x707c75,c+.675*k,1.073,.063,1.319,2.07)
      w.box(iron,c+.146*k,.91,.088,.138,.049,.093)
    }
  }
}

function window(w,v,face,b,i,u,k,width,stair=false){
  const y=2.014+3.066*k-(stair?.772:0),h=stair?1.194:1.487
  const seed=residenceSeed(b.id,i,Math.round(u*14),k)
  const c=seed%19===1?0xb8ae96:frame
  w.rect(0x827665,u,y,.054,width+.224,h+.205)
  w.rect(c,u,y,.064,width+.142,h+.132)
  face(v,20+seed%10,0xe3e6e3,u,y,.083,width,h,.945,seed)
  if(!w.detail)return
  w.rect(c,u+.117*width,y,.097,.056,h)
  w.box(0xb9b4a6,u,y-.5*h-.08,.103,width+.234,.076,.246)
  if(seed%4===2||stair)w.rect(c,u,y+.331,.106,width,.045)
  if(width>1.82)w.rect(c,u-width*.229,y,.107,.041,h)
}

function balcony(w,v,face,b,i,x,k,width,paint,depth=.68,open=false){
  const floor=.668+k*3.066
  const seed=residenceSeed(b.id,i,Math.round(x*11),k)
  const color=paint===cream?frame:0xc2bfab
  const h=k===b.levels-1?b.h-floor:3.066
  w.box(iron,x,floor,depth*.5,width+.154,.151,depth+.097)
  w.box(paint,x,floor+.521,depth,width,1.021,.096)
  w.box(0xb7af96,x,floor+1.062,depth,width+.064,.083,.167)
  for(const s of [-1,1]){
    w.box(paint,x+s*width*.487,floor+.534,depth*.494,.088,1.031,depth)
    if(!open){
      w.box(0x6c7d7a,x+s*width*.489,floor+(1.1+h)*.5,depth*.475,.062,h-1.11,depth*.947)
      w.box(color,x+s*width*.49,floor+(1.1+h)*.5,depth*.968,.075,h-1.096,.092)
    }
  }
  if(open){
    window(w,v,face,b,i,x,k,width*.619)
    w.rect(0x555f5e,x,floor+.719,depth+.061,width-.154,.115)
  }else{
    w.rect(color,x,floor+(1.1+h)*.5,depth+.027,width-.072,h-1.081)
    face(v,20+seed%10,0xdbe0d9,x,floor+(1.1+h)*.5,depth+.05,width-.209,h-1.223,.92,seed)
    for(let n=1;n<4;n++)w.rect(color,x+width*(n/4-.5),floor+(1.1+h)*.5,depth+.078,.055,h-1.16)
    if(w.detail&&seed%3===0)w.rect(color,x,floor+h-.49,depth+.084,width-.106,.042)
  }
  if(w.detail){
    const n=Math.ceil(width/.195)
    for(let j=1;j<n;j++)w.rect(0x908f7d,x+width*(j/n-.5),floor+.518,depth+.056,.012,.807)
  }
  w.box(iron,x,floor+h-.011,depth*.448,width+.206,.118,depth+.243)
}

// Four staggered stacks above the garden plots. At the ends the ground
// floor is recessed. In the middle the two lower loggias have metal aprons.
function south38(w,v,face,b,i,L){
  for(let k=0;k<3;k++){
    for(const x of [4.689,10.931,13.964,17.521,20.584,27.327])
      window(w,v,face,b,i,x,k,1.327)
    for(const x of [1.961,L-1.961]){
      if(k)balcony(w,v,face,b,i,x,k,3.349,cream,.895)
      else window(w,v,face,b,i,x,k,1.579)
    }
    for(const x of [7.616,24.026])
      balcony(w,v,face,b,i,x,k,3.427,k===0?0x9d9c8b:0xcfc7b2,.746,x>12&&k===1)
  }
}

function bands(w,v,face,b,L){
  const h=b.h
  course(face,v,1,lime,L,h*.5,.001,h+.017)
  for(const [k,u] of [[0,.331],[1,.671]])bays(L,(x,width)=>{
    w.rect(k?0x9d704f:stone,x,u,.018,width+.008,k?.146:.736)
  })
  if(b.id===18995||b.id===18967||b.id===5600){
    w.box(0x837f72,L*.5,h-.115,.053,L+.13,.158,.182)
    return
  }
  for(const y of [3.233,3.396,h-.754,h-.57])
    w.rect(0xbcae94,L*.5,y,.022,L,.074)
  w.box(0xaa9b85,L*.5,h-.38,.059,L+.081,.136,.136)
  w.box(iron,L*.5,h-.02,.046,L+.128,.136,.229)
}

export function nolkaWall75(g,b,e,i,detail,face){
  const w=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  const L=e.length
  if(b.nolka75==='shed')return corrugated(w,L,b.h,i===2)
  bands(w,v,face,b,L)
  if(L<2.64)return
  if(b.id===18967&&i===3)return south38(w,v,face,b,i,L)
  // 45 and 47 project their central bays into the forecourt. The
  // neighbours at 49 and 51 have a straight wall with shallow ledges.
  const inset=(b.id===18996||b.id===18997)&&(i===1||i===5)
  const straight=(b.id===19001||b.id===19002)&&i===1
  if(inset){
    balcony(w,v,face,b,i,L*.5,1,L-.315,b.id===18997?0x879e96:0xbab598,.491)
    window(w,v,face,b,i,L*.5,0,1.502)
    return
  }
  if((b.id===18996||b.id===18997)&&[0,6].includes(i)||
     [19001,19002].includes(b.id)&&[0,2].includes(i))return
  const doors=b.doors.map(d=>d.porch||d).filter(p=>p.nx*e.nx+p.nz*e.nz>.97)
    .map(p=>(p.x-e.x)*e.nz-(p.z-e.z)*e.nx).filter(u=>u>0&&u<L)
  const n=straight?(b.id===19001?7:8):b.id===18996&&i===3?4:Math.max(1,Math.round(L/3.17))
  const step=L/n
  for(let k=0;k<b.levels;k++)for(let j=0;j<n;j++){
    const u=step*(j+.5)
    if(straight&&k>0&&(j===0||j===n-1)){
      balcony(w,v,face,b,i,u,k,step-.064,j===0?0x507477:0x89a69f,.599)
      continue
    }
    const stair=doors.some(x=>Math.abs(u-x)<1.893)
    if(!k&&(stair||b.id===18995&&i===2&&Math.abs(u-14.4)<4.419))continue
    window(w,v,face,b,i,u,k,stair?1.211:j%3===0?1.852:1.456,stair)
    if(!k&&detail&&j%3===0)w.rect(0x4a3830,u,.352,.033,.405,.159)
  }
}
