import {Wall} from './masonry.js'
import {retailTile} from './retail.js'
import {tileUV} from './district-textures.js'

// Detached retail buildings and low extensions only. The two apartment
// buildings retain their upper floors and the street model on Lebedeva
// already has an elevation for the two-level market.
const wings={
  26935:[2665.9,-451.4,1,[0,1,2,8]],
  3252:[-1265.5,-1291.3,2,[2,3,4]],
  997:[-2993.1,-854.7,5,[0,2,4,10]],
  10567:[-2906.7,-275.5,7,[4,6,8]],
  23575:[1110.6,429.7,8,[1,2,3]],
  8871:[-113.4,1071.5,10,[0,1,2,3,4,5,6,7,8,9,10,11,12,13]],
  29579:[-3765.4,-1006.2,11,[0,1,2,3]]
}

const white=0xe5e4de,graphite=0x5c6060,pink=0xbf326b,red=0xc33833
function skin(g,w,c,u,y,width,h,seed){
  const l=u-width*.5,r=u+width*.5,b=y-h*.5,t=y+h*.5
  g.use('district').quad(c,w.point(l,b),w.point(r,b),w.point(r,t),w.point(l,t),tileUV(3,seed),.841)
}
function pane(g,w,tint,u,y,d,width,h,seed,frame,detail){
  const L=u-width*.5,R=u+width*.5,B=y-h*.5,T=y+h*.5
  w.rect(frame,u,y,d,width+.112,h+.102)
  g.use('retail').quad(tint,w.point(L,B,d+.015),w.point(R,B,d+.015),w.point(R,T,d+.015),
    w.point(L,T,d+.015),retailTile(8+seed%6),.899)
  if(!detail)return
  w.rect(frame,u,y,d+.026,.048,h+.029)
  w.rect(frame,u,y+h*.236,d+.031,width,.055)
  w.box(frame,u,B-.041,d+.014,width+.151,.072,.149)
}
function label(g,w,title,u,y,d,width,h,bg,fg){
  g.sign(title,...w.point(u,y,d),-w.sin,w.cos,width,h,bg,fg)
}
function cutouts(b,e){
  const positions=[]
  for(const d of [...b.doors,...(b.porches||[])]){
    if(d.extra)continue
    const x=d.x-e.x,z=d.z-e.z
    if(Math.abs(x*e.nx+z*e.nz)<.28)positions.push(x*e.nz-z*e.nx)
  }
  return (u,width)=>positions.some(x=>Math.abs(u-x)<width*.5+1.559)
}

function danada(g,b,w,e,i,detail){
  const L=e.length,front=i===0||i===1
  const n=Math.ceil(L/2.42),pitch=L/n
  const occupied=cutouts(b,e)
  w.rect(0xa6a7a5,L/2,b.h/2,0,L,b.h)
  w.rect(0x606966,L/2,.424,.011,L,.852)
  for(const s of [-1,1])w.rect(0xe3e4de,L/2+s*(L/2-1.6),b.h/2,.018,3.2,b.h)
  if(detail){
    for(let j=1;j<n;j++)w.rect(0x838784,pitch*j,b.h/2,.024,.021,b.h)
    for(let j=1;j<11;j++)w.rect(0x868988,L/2,j*1.18,.026,L,.018)
  }
  if(!front)return
  for(let j=0;j<n;j++){
    const u=pitch*(j+.5)
    if(u<3.19||u>L-3.19)continue
    if(!occupied(u,pitch-1.18)&&j%3===0)pane(g,w,0xaabdc1,u,1.711,.047,1.231,1.976,j,graphite,detail)
    for(const y of [5.562,8.231]){
      if(j%9===1||j%9===2)continue
      pane(g,w,0xa0b7bc,u,y,.051,pitch-.116,.836,j,graphite,detail)
    }
  }
  w.box(red,L/2,3.788,.169,L,.991,.328)
  if(i===1)return
  const x=L/2
  for(const s of [-1,1]){
    w.box(0xb72d33,x+s*3.556,6.937,.16,1.992,13.858,.363)
    if(detail)for(let l=1;l<12;l++)w.rect(0x943236,x+s*3.556,l*1.16,.346,1.984,.029)
  }
  w.box(red,x,13.113,.16,9.133,1.489,.365)
  for(let j=0;j<3;j++)
    pane(g,w,0x829fae,x,5.691+2.656*j,.133,5.046,2.533,j,graphite,detail)
  if(detail){
    label(g,w,'ДаНада',x-17.12,12.202,.154,9.215,1.456,'#e1e3df','#472e46')
    const d=b.doors.find(d=>d.shop41)
    const directory=d?.tenants.filter(t=>t!==d.shop41).slice(1,4)||[]
    directory.forEach((t,j)=>label(g,w,t.name,x-17.123,10.431-j*1.146,.167,6.853,.963,'#616767'))
    label(g,w,'М.Косметик',x-17.123,6.935,.178,6.749,.898,'#98325b')
  }
}

function sovetsky(g,b,w,e,i,detail){
  // The convex entrance is a run of short OSM edges. Each glass bay,
  // red first-floor ring and magenta parapet follows that curve.
  const L=e.length,arc=i>=3&&i<=11
  const n=arc?1:Math.round(L/3.404),step=L/n
  const blocked=cutouts(b,e)
  for(let j=0;j<n;j++){
    const u=(j+.5)*step
    skin(g,w,0xc17b59,u,1.694,step,3.388,j)
    skin(g,w,0xca805a,u,5.094,step,3.412,j+1)
    const ww=arc?step*.701:step*.532
    if(!blocked(u,ww)&&i!==7)pane(g,w,0x6299bc,u,1.621,.061,ww,1.964,j,0x5a362e,detail)
    pane(g,w,0x76a6bb,u,4.633,.061,ww,1.922,j+2,0x60392a,detail)
  }
  w.rect(0x653f33,L/2,.306,.054,L,.592)
  for(const y of [2.717,3.548,5.693])w.rect(0xeee1c5,L/2,y,.064,L,.05)
  w.box(red,L/2,3.102,.138,L+(arc?.116:0),.543,.302)
  w.box(pink,L/2,6.121,.158,L+(arc?.119:0),.788,.365)
  w.box(0x614338,L/2,6.722,.073,L,.118,.181)
  if(detail&&arc){
    for(const u of [.057,L-.057])w.box(0x746966,u,1.83,.232,.067,2.112,.067)
    w.rect(0x696b69,L/2,3.437,.371,L+.193,.112)
  }
}

export function cosmeticWing(g,b,e,i,detail){
  const row=wings[b.id]
  if(!row||row[0]!==b.p[0]||row[1]!==b.p[1])return false
  const w=new Wall(g.use('plain'),e.x,e.z,e.angle)
  const k=row[2],L=e.length,H=b.h
  if(k===11)danada(g,b,w,e,i,detail)
  else if(k===10)sovetsky(g,b,w,e,i,detail)
  else{
    const front=row[3].includes(i),n=Math.max(1,Math.round(L/3.168)),step=L/n
    const blocked=cutouts(b,e)
    const base=k===8?0x9e573d:k===1?0x694736:0x747c80
    const cream=k===1?0xdfbc90:k===8?0xc1bbb1:0xe1e1dc
    const tall=H>5
    for(let j=0;j<n;j++){
      const u=(j+.5)*step
      if(k===1||k===8){
        for(let l=0;l<(tall?2:1);l++)skin(g,w,cream,u,(l+.5)*H/(tall?2:1),step,H/(tall?2:1),j)
      }else w.rect(cream,u,H/2,0,step,H)
      if(!front||step<1.6)continue
      if(!blocked(u,step*.904))pane(g,w,k===2?0xa9bdc6:0xbfcaca,u,1.698,.063,step*.893,1.807,j,k===1?0x76513b:white,detail)
      if(tall&&k!==8&&j%4!==1)pane(g,w,0xabc4cf,u,4.665,.062,step*.677,1.32,j+2,white,detail)
      if(detail&&j)w.rect(0xb0aaa2,u-step*.5,H/2,.031,.023,H)
    }
    w.rect(base,L/2,.347,.042,L,.697)
    w.box(0x8e8d88,L/2,H-.049,.043,L,.127,.172)
    if(front){
      const high=k===7?5.725:k===8?3.929:k===2?3.985:3.093
      if(k===1||k===5||k===8){
        const transition=k===5?21.419:k===8?38.23:19.97
        const part=i===(k===1?0:2)?Math.min(L,transition):0
        if(part>0)w.box(k===5?red:pink,part/2,high,.132,part,.752,.215)
        if(part<L)w.box(k===5||k===8&&i===3?pink:red,(L+part)/2,high,.131,L-part,.752,.215)
      }else w.box(pink,L/2,high,.13,L,.735,.213)
      if(k===7)w.rect(0xb93f3b,L/2,3.012,.102,L,.519)
      if(k===8){
        w.rect(0x9b9790,L/2,4.369,.132,L,.148)
        if(detail)for(let j=1;j<n;j++)
          w.rect(0x9b9790,step*j,5.518,.061,.039,2.137)
      }
      if(k===2&&i===3){
        const x=L-3.451
        w.box(0x769998,x,3.658,.175,4.848,6.097,.369)
        pane(g,w,0x87a9ac,x,3.692,.376,2.261,5.912,1,graphite,detail)
        if(detail)for(let j=0;j<7;j++)w.rect(0x637e80,x,.783+.969*j,.405,2.295,.044)
      }
      if(detail&&k!==1)for(let y=1.177;y<H-.201;y+=.933)w.rect(0xaaa79f,L/2,y,.046,L,.014)
    }
  }
  return true
}
