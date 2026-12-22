import zones from '../geo/workzones.json' with {type:'json'}
import {Wall} from './masonry.js'
import {edge} from '../geo/blocks.js'
import {random} from './mesh.js'

// Each profile stores its source outline, use, neighbourhood palette and
// indices of street-facing wall segments. No per-frame spatial searches.
const profiles=[]
for(const row of zones.rows)profiles[row[0]]=row
const boards=new Map((zones.boards||[]).map(([id,...spec])=>[id,spec]))
const frames=[0xa59c8c,0x948875,0x9d9586,0xc0c1b6]
const cornice=[0x675a50,0x54493e,0x6a6b63,0x4b6170]
const roof=[0x5c5753,0x605854,0x626461,0x6f7a7b]
const tones=[0xd0c8b7,0xf2eee3,0xe8e5e2,0xfbf9ee,0xd1d4d1,0xededeb,0xe5d6bd,0xdecfc9]
const shutters=[
  [0,4,0,1,6,2,0,4],[1,1,5,1,7,5,4,1],[0,2,2,6,4,2,1,5],
  [3,0,3,7,5,3,3,4],[1,4,2,6,0,4,0,5],[1,5,4,5,0,1,6,5]
]
const uv=Array.from({length:25},(_,id)=>{
  const x=id%5*.2+.0017,y=1-(Math.floor(id/5)+1)*.2+.0017,d=.1966
  return [x,y,x+d,y,x+d,y+d,x,y+d]
})
function panel(w,id,color,l,r,b,h,offset=.003,ao=.81){
  w.batch.quad(color,w.point(l,b,offset),w.point(r,b,offset),
    w.point(r,h,offset),w.point(l,h,offset),uv[id],ao)
}
function lip(w,color,l,r,y,d,depth){
  w.batch.quad(color,w.point(l,y,d),w.point(r,y,d),
    w.point(r,y,depth),w.point(l,y,depth),undefined,.73)
}
function blade(w,color,x,y0,y1,d0,d1){
  w.batch.quad(color,w.point(x,y0,d0),w.point(x,y0,d1),
    w.point(x,y1,d1),w.point(x,y1,d0),undefined,.558)
}
function pillar(w,u,width,height,color,depth=.114){
  const half=width*.5
  w.rect(color,u,height*.5,depth,width,height)
  blade(w,0x8e8373,u-half,0,height,0,depth)
  blade(w,0x786e62,u+half,0,height,depth,0)
}
function gutter(w,x,h){
  w.box(0x756f65,x,h*.51,.091,.114,h*.98,.128)
  const p=w.point(x-.058,.121,.092),q=w.point(x+.058,.121,.092)
  w.batch.quad(0x675f56,p,q,w.point(x+.067,.016,.276),w.point(x-.067,.016,.276))
  for(let y=.32;y<h-.25;y+=2)w.rect(0x3e3a34,x,y,.164,.146,.039)
}
function overhang(w,l,r,h,steel,depth){
  w.rect(steel,(l+r)*.5,h-.069,depth,r-l,.143)
  lip(w,steel,l,r,h-.136,0,depth)
  lip(w,0x89887b,l,r,h,.007,depth)
}
function littleVent(w,u,h,style){
  const n=style%2,X=n?.137:.093,top=h+(n?.67:.35)
  lip(w,0x4a4640,u-.182,u+.182,h+.045,-.544,-.159)
  const l=u-X*.5,r=l+X,front=-.35+X*.5,back=front-X
  for(const z of [back,front])w.rect(0x787167,u,(top+h)*.5,z,X,top-h)
  blade(w,0x72695e,l,h,top,back,front)
  blade(w,0x72695e,r,h,top,front,back)
  lip(w,0x4c4945,l-.036,r+.036,top,back-.036,front+.036)
}
function garageBoard(g,w,length,h,title){
  const u=length*.5,a=Math.min(length-.408,Math.max(1.81,title.length*.193))
  const height=Math.min(.57,a*.226),y=Math.min(h-.573,2.273)
  w.box(0x69625b,u,y,.064,a+.11,height+.087,.118)
  const [x,,z]=w.point(u,y,.133)
  g.sign(title,x,y,z,-w.sin,w.cos,a,height,'#295468')
  for(const k of [-1,1])w.rect(0xada894,u+k*(a*.5+.03),y,.127,.019,.036)
}

function garage(g,w,length,h,row,gate,detail,rng){
  const walls=g.use('workshop')
  const face=new Wall(walls,w.x,w.z,w.angle)
  const palette=shutters[row[2]%6]
  const n=Math.max(1,Math.round(length/(gate?3.43:5.83))),pitch=length/n
  const head=Math.min(h,3.223),tone=tones[row[2]%8]
  const operations=detail&&length>2.91
  let prev=-1
  for(let j=0;j<n;j++){
    const l=j*pitch,r=l+pitch
    let id=gate?palette[Math.floor(rng()*8)]:8+(row[2]%4===3?1:0)
    if(gate&&id===prev)id=(id+3+row[0]%5)%8
    prev=id
    const color=gate?tones[Math.floor(rng()*8)]:tone
    panel(face,id,color,l,r,0,gate?head:h,.002,gate?.768:.706)
    if(gate&&head<h)panel(face,8,tone,l,r,head,h)
    if(!operations||!gate)continue
    // Recesses catch the sky at oblique angles. The textured leaves stay
    // on the OSM collision surface while each return projects just 7 cm.
    const height=head*(.884-.015625*(id%4))
    blade(w,0x615748,l+pitch*.049,.043,height,.003,.071)
    blade(w,0x64594c,r-pitch*.049,.043,height,.071,.003)
    if(j%7===row[2]%7&&h<4)littleVent(w,(l+r)*.5,h,j)
    if((j+row[0])%11===1){
      const x=l+pitch*.054
      const base=head*.728
      w.rect(0x796f5f,x,base,.151,.187,.273)
      blade(w,0x695f53,x-.094,base-.137,base+.137,.018,.151)
      blade(w,0x695f53,x+.094,base-.137,base+.137,.151,.018)
      lip(w,0xa39a8b,x-.094,x+.094,base+.137,.018,.151)
      w.rect(0x3b4142,x,head*.743,.16,.098,.053)
      w.rect(0x53463f,x,head*.861,.109,.023,head*.24)
    }
  }
  if(!operations)return
  overhang(w,0,length,h,0x58554e,.178)
  w.rect(0x35312b,length*.5,h-.153,.048,length,.066)
  if(gate){
    const y=head*.906
    lip(w,0x656159,0,length,y,.008,.13)
    w.rect(0xa49b8b,length*.5,y+.03,.128,length,.057)
    if(length>13){
      for(let j=row[0]%5;j<n;j+=10){
        const x=(j+.5)*pitch
        overhang(w,x-pitch*.441,x+pitch*.441,y-.01,0x665c4d,.547)
      }
    }
  }
}

function bay(g,w,l,r,h,style){
  const x=(l+r)*.5,width=(r-l)*.754
  const y=h*.719
  overhang(w,x-width*.5,x+width*.5,y,cornice[style],.801)
  const frame=style===3?0x5a6e79:0x57524b
  for(const s of [-1,1]){
    const a=x+s*width*.448
    pillar(w,a,.119,y*.96,frame,.18)
    const b=w.point(a,y-.126,.765)
    w.batch.quad(frame,b,w.point(a,y-.157,.777),
      w.point(a,y-.651,.095),w.point(a,y-.595,.096))
  }
  if(h>4.5){
    w.rect(0xae977a,x,y+.246,.074,.692,.119)
    w.rect(0xfce6b2,x,y+.263,.078,.565,.043)
  }
}

function factory(g,w,length,h,row,gate,detail,rng){
  const face=new Wall(g.use('workshop'),w.x,w.z,w.angle)
  const style=(row[2]+(row[0]%7===0?1:0))%4
  const color=tones[(row[0]+row[2])%8]
  const n=Math.max(1,Math.round(length/(style===3?6.86:5.814))),pitch=length/n
  const rows=Math.max(1,Math.round(h/6.81)),high=h/rows
  const start=n>8?Math.floor(n*.258):Math.floor(n*.5)
  const doors=gate&&pitch>3.64&&h>2.85
  const short=length<3.86
  const spacing=6+row[0]%5
  const sealed=row[2]===3||row[0]%11===2
  for(let j=0;j<n;j++){
    const l=j*pitch,r=l+pitch,u=(l+r)*.5
    for(let k=0;k<rows;k++){
      const load=doors&&k===0&&(j-start)%spacing===0
      const window=!short&&(!sealed||k)&&((j+row[0])%5!==3||j%3===0)
      const horizontal=high<4.481||style===3||row[0]%3===1
      const id=(load?16:!window?8:horizontal?20:12)+style
      panel(face,id,color,l,r,k*high,(k+1)*high,.002,k?.91:.733)
      if(!detail||short)continue
      if(load)bay(g,w,l,r,high,style)
      else if(window){
        const y=k*high+high*(horizontal?.382:.264)
        const width=pitch*(style%2?.78:.838)
        lip(w,0xa6a198,u-width*.5,u+width*.5,y,.017,.155)
        w.rect(0x888379,u,y-.032,.156,width,.064)
        const top=k*high+high*(horizontal?.675:.807)
        if(style!==3&&pitch>4.9){
          for(const dir of [-1,1]){
            blade(w,0x71665a,u+dir*width*.475,y,top,.005,.089)
          }
        }
      }else if(!k&&j%3===1&&pitch>4){
        panel(face,24,0xe6e1d4,u-.698,u+.698,high*.59,high*.59+.842,.083)
        overhang(w,u-.664,u+.664,high*.59+.884,0x7d7a71,.284)
      }
    }
    if(detail&&!short){
      if(j)pillar(w,l,style===3?.094:.23,h-.113,frames[style],style===3?.065:.146)
      if(j%6===row[0]%6&&n>1)gutter(w,l+.271,h)
    }
  }
  if(!detail||length<.57)return
  overhang(w,0,length,h,cornice[style],.275)
  if(!short&&style===3)w.rect(0x486076,length*.5,h-.398,.097,length,.367)
  if(!short&&(style===1||style===0)&&h>4&&rng()<.536){
    // Worn conduit serving the utility boxes below.
    const y=h-.481
    w.rect(0x57473a,length*.5,y,.164,length,.044)
    for(let x=2.541;x<length-.613;x+=9.47)w.rect(0x736958,x,y,.173,.077,.198)
  }
}
function roofUnits(g,b,frame){
  if(frame.area/(frame.span*frame.width)<.914||frame.span<10||frame.width<15||
     b.holes?.length||b.h<4.9)return
  const f=g.use('details'),angle=Math.atan2(frame.v,frame.u)
  const n=Math.min(5,Math.ceil(frame.width/41))
  for(let j=0;j<n;j++){
    const u=frame.x0+frame.width*(j+.5)/n
    const v=frame.z0+frame.span*(j%2?.38:.62)
    const p=(x,z,y)=>frame.point(u+x,b.h+y,v+z)
    f.box(0x6b6660,...p(0,0,.142),2.055,.277,1.67,angle)
    f.box(0x8c877f,...p(0,0,.423),1.796,.376,1.479,angle)
    f.box(0x555757,...p(0,0,.645),2.061,.132,1.73,angle)
    for(const k of [-1,1]){
      f.box(0x918e82,...p(k*1.317,0,.296),.871,.281,.672,angle)
    }
  }
}
export function workshop(g,b,profile,detail){
  const row=profiles[b.id]
  if(!row||g.world.sourceSha256!==zones.source||b.doors.length||
      b.porches?.length||b.showcase||b.volumes||b.base||b.parts?.length)return false
  const kind=row[1],build=kind===1?garage:factory
  for(const p of [b.p,...(b.holes||[])]){
    for(let i=0;i<p.length/2;i++){
      const e=edge(p,i)
      if(e.length<.05)continue
      const w=new Wall(detail?g.use('details'):null,e.x,e.z,e.angle)
      const open=p===b.p&&row.indexOf(i,3)!==-1
      build(g,w,e.length,b.h,row,open,detail,random(b.id*2717+i*1273))
      const board=detail&&p===b.p&&boards.get(b.id)
      if(board&&board[0]===i)garageBoard(g,w,e.length,b.h,board[1])
    }
  }
  g.use('plain').horizontal(roof[row[2]%4],b,b.h+.008)
  if(detail&&kind===2)roofUnits(g,b,profile.frame)
  return true
}
