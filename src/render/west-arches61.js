import {Wall} from './masonry.js'
import {venueWall} from './venue-parts.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const red=0xaf543d,gray=0xd2cfc0,sill=0xdad7ca,iron=0x5a574e

// The street wall on Druzhby folds around the two angled end panes of
// each bay. The lens sees both the cheek and the recessed white frames.
function glazedBay(w,s,face,x,y,width,h,seed,last){
  const half=width*.5,outer=half-.903
  const p=(u,v,d)=>s.point(x+u,y+v,d)
  const low=-h*.5,high=h*.5
  const body=seed%9===1?0x9a8d7c:0xc2bdb2
  for(const [a,d,b,D]of [[-half,.053,-outer,.955],[-outer,.955,outer,.955],[outer,.955,half,.053]]){
    const L=Math.hypot(b-a,D-d)
    const [X,,Z]=p(a,0,d)
    const g=new Wall(w.batch,X,Z,w.angle+Math.atan2(D-d,b-a))
    face(g,0,body,L/2,y-.947,.009,L,h-1.855)
    face(g,L<2?20+seed%10:30+seed%10,0xc0ced2,L/2,y+.48,.027,L-.024,1.685,.94,seed)
    if(s.detail){
      const o=new Wall(s.batch,X,Z,g.angle)
      o.rect(iron,L*.5,y-.365,.053,L,.062)
      o.rect(sill,L*.5,y+1.336,.052,L,.104)
      const n=Math.max(1,Math.round(L/.85))
      for(let j=0;j<=n;j++)o.rect(sill,j*L/n,y+.483,.064,.046,1.699)
    }
    s.batch.quad(0x877f71,p(a,low,d),p(b,low,D),p(b,low,.02),p(a,low,.02))
    if(last)s.batch.quad(0x625e56,p(a,high,.02),p(b,high,.02),p(b,high,D),p(a,high,d))
  }
}

function windowUnit(w,s,face,x,y,width,h,seed,d=.061){
  s.rect(0x665c54,x,y,d,width+.143,h+.14)
  face(w,width>2.161?30+seed%10:20+seed%10,0xe6e5df,x,y,d+.016,width,h,.972,seed)
  if(!s.detail)return
  s.box(sill,x,y-h*.5-.043,d+.047,width+.175,.078,.149)
  if(h>.9&&width>1.31)s.rect(sill,x+.195,y,d+.036,.055,h)
  if(seed%49===12&&h>1){
    s.box(0xc5c2ad,x+width*.354,y-h*.5-.475,d+.262,.762,.467,.388)
    s.ring(0x64645b,x+width*.354,y-h*.5-.475,d+.471,.175,0,9)
  }
}
function redGallery(w,s,face,x,y,width,rise,seed,first,last){
  s.box(0xbab5a5,x,y,.182,width,rise,.483)
  const tint=seed%7===1?0x9b7a5d:0xc1cccd
  face(w,30+seed%10,tint,x,y+.287,.443,width-.332,rise-1.069,.971,seed)
  s.rect(0x514f47,x,y-.75,.469,width-.172,.115)
  if(s.detail){
    const post=seed%5===3?0x867665:0xeee7d7
    for(let i=1;i<6;i++)s.rect(post,x+width*(i/6-.5),y+.29,.476,.061,rise-1.03)
    s.box(0xaba69c,x,y-rise/2+.033,.33,width+.134,.135,.45)
  }
  if(first||last)s.box(0x786855,x,y+(last?1:-1)*rise*.5,.31,width+.26,.237,.697)
}

function addresses(b,e){
  return b.doors.flatMap(d=>{
    const v=d.porch||d,dx=v.x-e.x,dz=v.z-e.z
    if(Math.abs(dx*e.nx+dz*e.nz)>.27||v.nx*e.nx+v.nz*e.nz<.96)return []
    return [{u:dx*e.nz-dz*e.nx,porch:!!d.porch}]
  })
}
function masonry(w,s,face,b,i,L,height){
  const bay=b.west61==='bay'
  const stripe=bay&&b.id===14&&[8,9,10,11,12,16,17,18].includes(i)||b.id===17&&i===4
  const base=bay?.574:.552
  const rise=(height-base)/b.levels
  const shopHeight=bay?2:1,band=rise*shopHeight+base
  course(face,w,6,0x746e64,L,base*.5,0,base)
  course(face,w,0,bay?red:0x9f9e98,L,(base+band)*.5,0,band-base)
  if(!bay)course(face,w,0,red,L,band+rise*.5,0,rise)
  const start=bay?band:band+rise
  for(let k=2;k<b.levels;k++)
    course(face,w,0,stripe?red:gray,L,start+(k-1.5)*rise,0,rise)
  s.rect(0x8e4533,L*.5,base+rise*2,.021,L,.177)
  s.box(0x80766b,L*.5,height-.043,.061,L,.142,.223)
  if(s.detail&&L>4){
    s.rect(0x8e8176,L*.5,base,.024,L,.107)
    if(bay){
      s.rect(0xb89352,L*.5,base+rise-.3,.069,L,.072)
      for(let u=.687;u<L;u+=6.8)s.rect(iron,u,base+rise-.3,.083,.061,.126)
    }
  }
  return {rise,base,stripe}
}
function friendship(w,s,face,b,i,e){
  const L=e.length,{rise,base,stripe}=masonry(w,s,face,b,i,L,b.h)
  if(stripe&&b.id===14){
    // Recessed red stair tower between two light bay-window wings.
    if(i===9||i===11){
      for(let k=1;k<b.levels;k++){
        const y=base+(k+.5)*rise
        windowUnit(w,s,face,L*.5,y+.131,i===9?2.36:1.752,.692,k*7+i)
        if(s.detail&&i===9)s.rect(sill,L*.5+.336,y+.129,.107,.041,.691)
      }
    }else if(i===8||i===12||i===16){
      course(face,w,0,gray,L,(b.h+base)*.5,.024,b.h-base)
      if(s.detail&&i===12){
        for(const y of [6.9,12.408,19.936]){
          s.box(0xbab5a8,1.176,y,.187,.708,.436,.349)
          s.ring(0x6a685f,1.09,y,.384,.149,0,9)
        }
      }
    }
    return
  }
  if(b.id===14&&i===7){
    const u=L-5.189
    // Aluminium cladding and the light canopy above the service door.
    s.box(0x859391,u,3.54,.892,10.168,.491,1.923)
    s.box(0xb8c3c4,u,3.536,1.873,10.21,.48,.077)
    s.box(0x56595a,u,3.24,1.872,10.273,.115,.106)
    if(s.detail){
      for(let j=0;j<=10;j++)s.rect(0x7d8988,u+(j-5)*.995,3.528,1.919,.025,.413)
      for(const x of [u-3.49,u-.437,u+3.99])s.box(0xffe6bb,x,3.27,1.102,.933,.092,.331)
    }
  }
  if(L<2.927||stripe)return
  const doors=addresses(b,e)
  const rear=b.id===14?[0,1,3,4,5,23].includes(i):b.id===16?i===4:b.id===15&&i===0
  const bays=!rear&&((b.id===14&&[7,13,19].includes(i))||b.id===16&&i===1||b.id===15&&i===7)
  const short=!rear&&!bays
  const n=short?Math.max(1,Math.round(L/4.44)):bays?Math.max(1,Math.round(L/12.822)):Math.round(L/3.321)
  const dx=L/n
  for(let k=0;k<b.levels;k++){
    const y=base+(k+.5)*rise
    for(let j=0;j<n;j++){
      const u=(j+.5)*dx,seed=residenceSeed(b.id,i,j,k)
      if(!k&&doors.some(q=>Math.abs(u-q.u)<(q.porch?1.92:2.266)))continue
      if(bays){
        if(k)glazedBay(w,s,face,u,y,Math.min(dx*.554,6.889),rise,seed,k===b.levels-1)
        for(const m of [-1,1]){
          const x=u+m*dx*.369
          if(!k&&doors.some(q=>Math.abs(x-q.u)<2.178))continue
          windowUnit(w,s,face,x,y,1.711,k?1.563:1.482,seed+(m+1)*2)
        }
        continue
      }
      const shaft=rear&&doors.some(q=>q.porch&&Math.abs(q.u-u)<dx*.57)
      const low=k>=2&&k%2===0&&rear&&!shaft
      if(!short&&k>=3&&k%2===1&&j%6===1&&j+1<n){
        face(w,0,red,u+dx*.5,y,.04,dx-1.199,1.658)
        s.rect(0x978e7e,u+dx*.5,y+.933,.062,dx+1.693,.206)
      }
      if(shaft&&k){
        windowUnit(w,s,face,u,y+.369,1.456,1.412,seed)
        s.rect(0x9d9386,u,y-.694,.114,1.449,.674)
        if(s.detail)for(let l=-4;l<=4;l++)s.rect(0xcfcbbd,u+l*.154,y-.692,.123,.052,.658)
      }else if(dx>2.354)windowUnit(w,s,face,u,y+(low?.346:0),short?1.353:1.58,low?.742:1.55,seed)
    }
  }
}

function krastynya(w,s,face,b,i,e){
  const L=e.length,{rise,base}=masonry(w,s,face,b,i,L,b.h)
  if(b.id===20&&b.westWing===2&&addresses(b,e).some(d=>!d.porch)){
    // Projecting dark metal fascia of the shop under the loggias.
    s.box(0x403537,L*.5,3.545,1.127,L-.107,.589,2.273)
    s.rect(0x695a55,L*.5,3.321,2.282,L-.052,.115)
    if(s.detail)for(let j=0;j<4;j++){
      const u=(j+.5)*L/4
      s.box(0xfde5b6,u,3.221,1.043,.888,.081,.311)
      s.rect(0x342c2c,u,3.568,2.289,.046,.452)
    }
  }
  if(L<2.51||b.party?.[i])return
  const doors=addresses(b,e),court=doors.some(p=>p.porch)||b.id===20&&i===0
  const gallery=!court&&L>8.9&&L<15.21
  const n=gallery?3:Math.max(1,Math.round(L/3.47)),dx=L/n
  const cap=gallery?Math.min(5.393,L*.46):0
  if(gallery){
    for(const dir of [-1,1]){
      const x=L*.5+dir*(cap*.5+.66)
      s.rect(red,x,b.h*.5+2.86,.049,.79,b.h-5.77)
      s.box(0xc1b8a8,L*.5+dir*(cap*.5+.04),b.h*.5+2.86,.176,.385,b.h-5.658,.492)
    }
    s.box(red,L*.5,b.h+.186,.147,cap+.753,.39,.699)
  }
  for(let k=0;k<b.levels;k++){
    const y=base+(k+.5)*rise
    for(let j=0;j<n;j++){
      const u=gallery?L*(j===1?.5:j===0?.114:.886):(j+.5)*dx,seed=residenceSeed(b.id,i,j,k)
      if(!k&&doors.some(q=>Math.abs(u-q.u)<(q.porch?2.078:2.62)))continue
      if(gallery&&j===1&&k>=2){
        redGallery(w,s,face,u,y,cap,rise,seed,k===2,k===b.levels-1)
        continue
      }
      const stair=doors.some(q=>q.porch&&Math.abs(q.u-u)<dx*.564)
      if(k>=2&&!gallery&&(stair||!court&&j%4===2))
        face(w,0,red,u,y,.033,Math.min(1.954,dx-.342),rise)
      windowUnit(w,s,face,u,y+(stair?.285:0),Math.min(dx-.545,gallery?1.323:stair?1.16:1.733),stair?1.113:1.63,seed,.081)
    }
  }
}

export function westWall61(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle),s=venueWall(g,b,detail,e)
  if(b.west61==='bay')friendship(w,s,face,b,i,e)
  else krastynya(w,s,face,b,i,e)
}
