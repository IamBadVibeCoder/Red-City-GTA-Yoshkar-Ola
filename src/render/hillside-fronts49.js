import {Wall} from './masonry.js'
import {caption,steps,venueWall} from './venue-parts.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xe8dec9,iron=0x494237,ochre=0xe6d292,base=0xa46958
const rose=0xd48466,buff=0xe6bf7c,milk=0xe3dccf
function pane(s,u,y,width,h,seed,bars=false){
  const light=seed%9
  s.rect(0x594d41,u,y,.036,width+.235,h+.18)
  s.rect(light===0?0xd4b68c:light<4?0x434d52:0x5d707b,u,y,.048,width,h)
  for(const side of [-1,1]){
    s.rect(ivory,u+side*width*.5,y,.068,.071,h+.083)
    s.rect(ivory,u,y+side*h*.5,.068,width+.117,.065)
  }
  s.rect(milk,u,y,.071,.061,h)
  if(h>1.55)s.rect(ivory,u,y+h*.235,.071,width,.061)
  s.box(0xb9ac9c,u,y-h*.5-.046,.087,width+.281,.058,.206)
  if(bars){
    for(let i=0;i<5;i++){
      const x=u+width*((i+.5)/5-.5)
      s.rect(iron,x,y,.113,.019,h)
      if(i<4)for(const d of [-1,1])s.bar(iron,[x,y+d*h*.215,.114],[x+width/5,y-d*h*.215,.114],.014,4)
    }
    for(const d of [-1,1])s.rect(iron,u,y+d*h*.216,.111,width,.023)
  }
}

function lowBlock(b,e,i,w,s,detail,face){
  const bath=!!b.bath49,L=e.length,h=b.h,colour=bath?0xefe1b3:0xdfb66c
  const p=b.porches.find(p=>p.i===i)
  const n=Math.max(1,Math.round(L/(bath?3.81:3.37)))
  const front=bath&&i===1,back=bath&&i===3
  const trim=bath?0x9f6c60:0xb65f42
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n
    for(let k=0;k<2;k++){
      face(w,3,colour,u,h*(k+.5)*.5,0,L/n,h*.5,k===0?.89:1)
      if(front||back)continue
      if(p&&Math.abs(u-p.u)<1.9&&!k)continue
      const y=1.987+k*(h*.48)
      if(detail)pane(s,u,y,1.39,bath?1.72:1.59,residenceSeed(b.id,i,j,k),bath&&!k)
      else s.rect(0x505c5e,u,y,.068,1.39,1.62)
    }
  }
  if(front||back){
    // Align the centre dormer, roof return and the two-door portico.
    const centre=front?b.bath49:L-b.bath49
    for(let j=-6;j<=6;j++){
      const u=centre+j*3.46
      if(u<1||u>L-1)continue
      for(let k=0;k<2;k++){
        if(front&&!j&&!k)continue
        const y=2.245+k*3.39
        if(detail)pane(s,u,y,1.256,1.731,residenceSeed(b.id,i,j+6,k),!k)
        else s.rect(0x505759,u,y,.068,1.25,1.73)
      }
    }
    if(front){
      s.box(0x968876,centre,h+.398,-1.62,1.54,1.292,1.511)
      s.box(0x595757,centre,h+1.069,-1.53,1.765,.093,1.817)
      s.rect(0x3e4240,centre,h+.561,-.847,.751,.684)
      s.rect(milk,centre,h+.561,-.828,.067,.703)
    }
  }
  face(w,7,trim,L/2,.345,.013,L,.69,.79)
  s.box(0xdacdb8,L/2,h-.183,.061,L+.1,.134,.165)
  if(detail){
    s.box(0xebdfc6,L/2,h-.327,.04,L+.078,.061,.092)
    if(L>8)s.cylinder(0x938f83,L-.32,h*.506,.133,.06,h*.976,.06)
  }
}
function bathPorch(g,b,e,detail){
  const p=venueWall(g,b,detail,e),u=b.bath49
  const d=b.doors.find(d=>d.bath49)
  if(!d?.stairs)return
  steps(p,u,d.stairs,false,0xb6917b)
  p.box(0xbab4a1,u,3.368,1.317,5.46,.312,2.77)
  p.box(0xdbccab,u,3.931,2.511,5.518,1.149,.375)
  p.box(0xebdfbf,u,4.532,2.505,5.61,.14,.461)
  p.box(0xab7661,u,3.405,2.714,5.524,.182,.059)
  for(const sign of [-1,1]){
    const x=u+sign*2.435
    p.box(base,x,.347,2.35,.581,.714,.573)
    p.box(ochre,x,1.963,2.35,.569,2.555,.556)
    p.box(ochre,x,1.936,.536,.428,2.772,1.083)
    p.box(0x725952,x,3.574,1.217,.568,.119,2.39)
    p.box(0x442d27,u+.804*sign,1.558,.08,1.19,2.269,.142)
    if(!detail)continue
    p.box(0x5b3931,u+.804*sign,1.546,.169,1.041,2.12,.061)
    p.box(0x9e8d66,u+.415*sign,1.441,.225,.068,.207,.062)
    p.cylinder(0xc9a651,u+1.69*sign,.763,.543,.202,.64,.231)
    p.cylinder(0x413526,u+1.69*sign,1.087,.543,.199,.012,.191)
    for(const k of [.61,1.424])p.bar(iron,[x,k,1],[x,k,2.195],.026)
    for(const s of [-1,1])p.bar(iron,[x,1.037+s*.366,1],[x,1.037-s*.366,2.195],.017)
  }
  if(!detail)return
  caption(p,u,3.993,2.735,4.031,.754,'Б А Н Я  ④','#314468','#ffdf61')
  p.box(0x233145,u,2.217,.121,.437,.817,.076)
  for(let j=0;j<7;j++)p.rect(j?ivory:0xe9cd69,u,2.548-j*.095,.163,j%2?.288:.354,.024)
  for(let j=-1;j<2;j++){
    p.bar(iron,[u+j*1.49,4.465,2.68],[u+j*1.49,4.495,3.126],.021)
    p.box(0x383c3b,u+j*1.49,4.461,3.108,.219,.124,.136)
  }
  for(const x of [u+1.865,u+1.406])p.bar(0x794634,[x,.509,2.878],[x,.062,3.713],.066,4)
}

function band(w,s,b,i,face,u,width,glazed,colour,detail,hide=0){
  const h=b.h,rise=(h-.603)/b.levels
  for(let k=0;k<b.levels;k++){
    const y=.603+rise*(k+.5),c=k?colour:0xb28375
    const seed=residenceSeed(b.id,i,Math.floor(u),k)
    const length=glazed?width-.163:Math.min(1.43,width-.57)
    face(w,0,c,u,y,0,width,rise,k?.93:.856)
    if(!k&&hide||width<1.6)continue
    if(!detail){
      s.rect(0x4b575e,u,y,.029,length,1.426)
    }else if(glazed){
      const n=Math.max(3,Math.round(length/.882))
      s.rect(seed%5?0x46535a:0x6a7377,u,y,.081,length,1.576)
      for(let j=0;j<=n;j++)s.rect(milk,u+length*(j/n-.5),y,.101,.063,1.588)
      for(const j of [-1,1])s.box(milk,u,y+j*.772,.088,length+.14,.053,.134)
    }else pane(s,u,y,length,1.426,seed)
  }
}
function lebedeva(g,b,e,i,w,s,detail,face){
  const L=e.length,entry=b.porches.find(p=>p.i===i)
  const steps=entry?entry.u:L/2,h=b.h
  if(i===1){
    const c=steps
    for(let k=-1;k<=1;k++)band(w,s,b,i,face,c+k*2.976,2.976,false,k?rose:buff,detail,!k)
    for(const sign of [-1,1]){
      const open=(sign===1?L-c:c)-4.464
      for(let j=0;j<3;j++){
        const u=c+sign*(4.464+(j+.5)*open/3)
        band(w,s,b,i,face,u,open/3,true,j%2?rose:buff,detail)
        if(detail)s.box(0xdeb685,u-sign*open/6,h/2,.108,.178,h,.23)
      }
    }
  }else{
    const n=entry?3:Math.max(1,Math.round(L/3.186))
    for(let j=0;j<n;j++)band(w,s,b,i,face,L*(j+.5)/n,L/n,!entry&&L>24&&j%6<3,j%3===1?buff:rose,detail,entry&&j===1)
  }
  face(w,7,0x584e4c,L/2,.3015,.034,L,.603)
  if(detail&&entry){
    const c=entry.u
    s.box(0xe4b944,L*.5,3.233,.124,L,.066,.059)
    for(const sign of [-1,1])s.cylinder(0xa58c75,c+sign*4.08,8.12,.176,.067,15.95,.069)
  }
}

export function hillsideFacade(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(b.id===7870)return lebedeva(g,b,e,i,w,s,detail,face)
  lowBlock(b,e,i,w,s,detail,face)
  if(b.bath49&&i===1)bathPorch(g,b,e,detail)
}

// Lebedeva 43 has identical gabled shelters on all three returns.
// Coordinates are local to the doorway, also on the two oblique walls.
export function lebedevaGable(w,h){
  const z=1.315,y=h+2.42
  w.box(0xd0c3ab,0,y,.673,2.765,.164,1.35)
  w.batch.quad(0xa86951,w.point(-1.41,y,z),w.point(1.41,y,z),w.point(0,y+.706,z),w.point(0,y+.706,z))
  for(const s of [-1,1]){
    w.box(0xac6c54,1.131*s,y*.5,1.08,.258,y,.331)
    for(let i=1;i<=16;i++)w.rect(0xa27b63,1.131*s,i*.16,1.248,.256,.013)
    const a=1.513*s
    w.batch.quad(0x584841,w.point(0,y+.777,.025),w.point(0,y+.777,1.401),
      w.point(a,y+.047,1.401),w.point(a,y+.047,.025))
    w.bar(0xede4c9,[a,y,1.423],[0,y+.72,1.423],.058,4)
  }
  w.box(0x99a6aa,0,y+.204,1.372,.414,.178,.063)
}
