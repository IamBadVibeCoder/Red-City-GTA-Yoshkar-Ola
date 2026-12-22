import {Wall} from './masonry.js'
import {bays,course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'
import {storefronts} from './retail.js'

const street='Первомайская улица, ',sill=0xe6dfce
const cornice={tint:0xe6c693,stone:0x9b6550,glass:sill,door:0x52443b,hip:0x796858}
export const firstMayFronts={
  19637:{address:street+'84',...cornice},
  87:{address:'Пролетарская улица, 35',...cornice},
  339:{address:street+'81',tint:0xd9cfaf,stone:0x9b7762,door:0x493934,glass:0xe7ded3,flatCap:0x817367,
    loggias:{0:[1,6,9,13],2:[0,1,7,10,12]}},
  88:{address:street+'87',tint:0x8db69f,stone:0x886553,door:0x7d603c,glass:sill,hip:0x7d7972},
  29880:{address:street+'77',tint:0xc2724c,stone:0x78493c,ochre:0xdca561,glass:0xcacdd0,door:0x522d23,flatCap:0x664a41}
}

function pane(s,w,face,b,i,j,k,u,y,width,h,d,detail){
  const n=20+(j*17+k*13+b.id)%9
  face(w,n,0xeee7d9,u,y,d,width,h,.968,residenceSeed(b.id,i,j,k))
  if(detail)s.box(sill,u,y-h*.5-.035,d+.019,width+.135,.074,.163)
}

// Two three-storey wings share a continuous stone sill, stucco cornice
// and rusticated lower storey. The rounded end has a red fanlight.
function plaster(g,b,e,i,detail,face,s,w,m){
  const R=e.length,H=b.h,main=b.id===19637
  const corner=main&&i===0||!main&&i===3
  const first=main?R-2.19:2.19
  const n=Math.max(1,Math.round(R/3.748)),width=R/n
  course(face,w,3,m.stone,R,1.823,.001,3.646)
  course(face,w,3,m.tint,R,(3.646+H)/2,0,H-3.646)
  if(main&&i===1||!main&&i===2)return
  const entries=b.porches.filter(p=>p.i===i)
  const shop=detail?storefronts(g,b,e):null
  for(let j=0;j<n;j++){
    const u=(j+.5)*width
    if(!entries.some(p=>Math.abs(p.u-u)<2.241)&&(!corner||Math.abs(first-u)>3.082)&&!shop?.(s,u,width,3.47))
      pane(s,w,face,b,i,j,0,u,1.957,1.672,1.781,.048,detail)
    for(let k=1;k<=2;k++){
      if(main&&i===0&&j===n-1&&k===2)continue
      const y=2.201+k*3.017
      pane(s,w,face,b,i,j,k,u,y,1.586,1.68,.041,detail)
      if(detail)s.box(sill,u,y+.879,.071,1.823,.091,.149)
    }
  }
  bays(R,(u,width)=>{
    for(const [y,h,d]of [[.181,.277,.103],[3.598,.136,.181],[9.309,.098,.147],[9.715,.197,.318]])
      s.box(y===.181?0x86614f:sill,u,y,d*.47,width,h,d)
    if(detail){
      for(let j=0;j<4;j++)s.box(0xdac6a0,u+(j-1.5)*width*.25,9.531,.105,.178,.208,.272)
      for(let j=1;j<8;j++)s.rect(0x865946,u,.334+.396*j,.019,width,.026)
    }
  })
  if(corner){
    if(main){
      s.arch(0x823027,first,1.996,.088,2.964,1.443,1.443,14)
      curvedBay(g,b,e,i,detail,face,s,R-2.471)
    }
    s.box(0xf1dfbc,main?R-.482:.482,6.77,.061,.612,6.108,.169)
    if(detail)for(const y of [3.927,6.994,9.19])
      s.box(0xd4b67f,main?R-.482:.482,y,.097,.87,.187,.245)
  }
}

function timber(b,e,i,detail,face,s,w){
  const L=e.length,n=L>13?6:3
  course(face,w,7,0x846557,L,.231,0,.462)
  for(const k of [0,1]){
    const y=2.058+k*3.173
    for(let j=0;j<n;j++){
      const u=(j+.5)*L/n
      const color=k===1&&(i===1||i===3||j%3===0)?0x9bac57:0x82b9a2
      face(w,4,color,u,y,0,L/n,3.184)
      if(!k&&b.porches.some(p=>p.i===i&&Math.abs(p.u-u)<2.03))continue
      pane(s,w,face,b,i,j,k,u,y,1.387,1.652,.067,detail)
      if(detail){
        s.box(sill,u,y+.912,.073,1.633,.13,.129)
        for(const a of [-.738,.738])s.box(sill,u+a,y,.066,.071,1.737,.121)
      }
    }
  }
  for(const u of [.119,L-.119])s.box(0x668875,u,3.469,.067,.228,6.27,.138)
  if(detail)for(const [y,h]of [[.54,.103],[3.479,.153],[6.687,.176]])
    s.box(0x6d8576,L*.5,y,.068,L,h,.164)
}

function avenue(b,e,i,detail,face,s,w){
  // The street front is set back over a one-storey row of shops.
  const R=e.length,H=b.h,base=b.party[i],rise=(H-base)/9
  const count=Math.max(1,Math.round(R/3.146)),width=R/count
  for(let j=0;j<count;j++){
    const u=(j+.5)*width,bay=(j%5===1||j%5===2)
    for(let k=1;k<10;k++){
      const y=base+(k-.5)*rise
      const color=k<3?0x814935:k%4===0?0xc57148:0xdca661
      face(w,0,color,u,y,0,width,rise)
      if(bay){
        const panes=detail?2:1,span=width/panes
        for(let l=0;l<panes;l++)
          pane(s,w,face,b,i,2*j+l,k,u+(l-(panes-1)*.5)*span,y+.254,span-.056,rise-.596,.08,detail)
        s.rect(0x94948c,u,y-rise*.5+.237,.061,width-.039,.452)
      }else pane(s,w,face,b,i,j,k,u,y,1.719,1.593,.064,detail)
    }
  }
}

// The shallow curved top window overlooks the crossing. Three straight
// frames follow the survey image, with stepped stone courses above them.
function curvedBay(g,b,e,i,detail,face,s,c){
  const n=5,step=.832,at=j=>[c+(j-2.5)*step,.083+.493*(1-((j-2.5)/2.5)**2)]
  for(let j=0;j<n;j++){
    const [u,d]=at(j),[v,t]=at(j+1),p=e.point(u,d),a=e.angle+Math.atan2(t-d,step)
    const w=new Wall(g.use('district'),p.x,p.z,a),width=Math.hypot(step,t-d)
    const frame=new Wall(s.batch,p.x,p.z,a),span=width/2
    face(w,3,0xe3c394,span,8.127,0,width+.008,2.562)
    face(w,21+j,sill,span,8.131,.063,width-.073,1.938,1,residenceSeed(b.id,i,j,2))
    frame.box(sill,span,7.011,.086,width+.041,.239,.23)
    frame.box(sill,span,9.264,.115,width+.036,.188,.243)
    if(detail)frame.box(0xe4d1ac,.022,8.18,.076,.073,2.381,.152)
    for(const y of [6.854,9.396]){
      const strip=[[u,y,d],[v,y,t],[v,y,.005],[u,y,.005]].map(q=>s.point(...q))
      s.batch.quad(0xd7bd90,...(y>8?strip:strip.reverse()))
    }
  }
}

function shops(g,b,e,i,detail,face,s,w){
  const L=e.length,H=b.h,j=b.outerWall[i],end=j===5
  const n=Math.max(1,Math.round(L/3.884)),span=L/n
  const display=detail?storefronts(g,b,e):null
  const portals=b.doors.filter(d=>d.nx*e.nx+d.nz*e.nz>.97)
    .map(d=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
  for(let j=0;j<n;j++){
    const u=(j+.5)*span
    face(w,0,0x714338,u,H/2,0,span,H)
    if(portals.some(t=>Math.abs(t-u)<span*.5+1))continue
    if(display?.(s,u,span,H-.365))continue
    if(j%8===1||j%8===2){
      face(w,9,0xc0bfb7,u,1.423,.072,span-.075,2.486)
      if(detail)for(let k=1;k<7;k++)s.rect(0x9d9f99,u,.298+k*.321,.084,span-.102,.018)
    }else{
      const width=(span-.139)/3
      s.rect(0x4c4946,u,1.384,.038,span,2.36)
      for(let k=-1;k<=1;k++){
        const a=u+k*width
        face(w,27+(j+k+8)%3,0xc2c4bb,a,1.369,.065,width-.085,2.074,.943)
        if(detail)s.rect(0xe9e5d8,a,.936,.076,width,.039)
      }
    }
  }
  bays(L,(u,l)=>{
    const red=(end?u<7.64:u>L-32.72)
    s.box(red?0xb93930:0x674139,u,2.995,.119,l+.004,.817,.274)
    s.box(0x453731,u,2.563,.115,l,.062,.397)
    s.box(0x9a8b7b,u,3.456,.121,l,.111,.319)
    if(detail)for(const k of [-.25,.25])s.rect(red?0x9f3734:0x543328,u+k*l,2.99,.261,.017,.785)
  })
}

// The south end of No. 90 has a mixed strip of light replacement
// panels across the balconies. Keep the two shop doors on their walls.
function endPanels(b,e,detail,face,s,w){
  const L=e.length,H=b.h,n=5,span=L/n,rise=(H-3.316)/4
  course(face,w,1,0xcbbfa6,L,1.658,0,3.316)
  for(let j=0;j<n;j++){
    const u=(j+.5)*span
    pane(s,w,face,b,3,j,0,u,1.847,1.67,1.654,.041,detail)
    for(let k=0;k<4;k++){
      const y=3.316+k*rise
      face(w,1,0xd1c4ab,u,y+rise*.5,0,span,rise)
      s.box(j===1&&k===0?0xc0ab5f:k===2&&j===0?0xa9a5a2:0xb6b8ad,u,y+.536,.12,span-.06,1.023,.278)
      s.box(0xe3ddd6,u,y+.057,.176,span,.117,.354)
      const n=detail?3:1,width=(span-.045)/n
      for(let m=0;m<n;m++)
        face(w,20+(m+j+k)%10,0xdbdcd7,u+(m-(n-1)*.5)*width,y+2.06,.244,width-.069,1.954,1,residenceSeed(b.id,3,j,k+1))
    }
  }
}

export function firstMayElevation(g,b,e,i,detail,face){
  const m=firstMayFronts[b.id]
  if(b.id===150&&i===3&&b.addr===street+'90'){
    const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
    const w=new Wall(g.use('district'),e.x,e.z,e.angle)
    endPanels(b,e,detail,face,s,w)
    return true
  }
  if(!m||b.id===339)return false
  const low=b.id===29880&&b.levels===1&&[4,5].includes(b.outerWall?.[i])
  if(b.id===29880&&b.outerWall?.[i]!==-2&&!low)return false
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  if(low)shops(g,b,e,i,detail,face,s,w)
  else if(b.id===88)timber(b,e,i,detail,face,s,w)
  else if(b.id===29880)avenue(b,e,i,detail,face,s,w)
  else plaster(g,b,e,i,detail,face,s,w,m)
  return true
}
