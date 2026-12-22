import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {medvedevoLoggia} from './medvedevo-homes41.js'

// The five-storey southern wings are shifted along the street. Only the
// overlapping part of the end wall is a party wall above the covered path.
function throat(g,b,profile,detail,face){
  const {index,half,ends:[width]}=b.courtPassage
  const wing=b.groundWings[0],{base,p}=b.upperVias[0]
  const e=edge(wing.p,index),L=e.length
  const lower=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const light=0xe0d5c7
  for(let j=0;j<5;j++)face(lower,1,profile.tint,(j+.5)*L/5,base*.5,0,L/5,base,j<2?.83:.556)
  const point=i=>[p[i],base,p[i+1]]
  g.use('plain').quad(0x70695e,point(6),point(4),point(2),point(0),undefined,.67)
  const outer=edge(b.p,index),wall=new Wall(g.use('district'),outer.x,outer.z,outer.angle)
  const floor=(b.h-base)/(b.levels-1)
  const cap=b.levels===6
  for(let j=1;j<b.levels;j++){
    const y=base+floor*(j-.5),attic=cap&&j===5
    // The penthouse end above the neighbouring roof is exposed as well.
    const length=attic?outer.length:width
    face(wall,attic?3:1,attic?0x874238:profile.tint,length/2,y,0,length,floor,.907)
    if(!detail)continue
    if(width>4){
      const size=width>6.5?1.688:1.324
      const x=width*.51
      face(wall,20+(j+b.id)%10,0xfffcf6,x,y,.048,size,1.547,1,residenceSeed(b.id,index,1,j))
      s.rect(light,x,y-.821,half+.071,size+.172,.078)
    }
  }
  if(!detail)return
  s.rect(profile.stone,L/2,.407,.016,L,.814)
  s.rect(0x6a594e,L/2,base-.16,.015,L,.304)
  s.box(0x787263,width/2,base+.023,half*.5,width,.144,half+.04)
  for(const u of [L*.456,L*.827]){
    s.box(0x574d43,u,base-.077,.592,.715,.073,.199)
    s.box(0xffefd7,u,base-.125,.592,.683,.026,.153)
  }
  if(index===1&&b.id!==7845)for(let j=0;j<2;j++){
    const u=L*(.122+j*.186)
    s.rect(0x4d4641,u,.488,.032,.738,.413)
    for(let n=0;n<3;n++)s.rect(0x93806c,u,.365+n*.112,.039,.672,.029)
  }
}

function side(g,b,i,profile,detail,face){
  const e=edge(b.p,i),L=e.length,sill=b.groundWings[0].h
  const inner=edge(b.groundWings[0].p,i)
  const from=Math.hypot(inner.x-e.x,inner.z-e.z),to=from+inner.length
  const wall=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const heights=(b.h-sill)/(b.levels-1),step=L/20
  const doors=i===0?b.porches.filter(p=>p.i===i).map(p=>p.u):[]
  const m=profile.med
  for(let j=0;j<20;j++){
    const centre=(j+.5)*step
    const stair=doors.find(u=>Math.floor(u/step)===j)
    const close=doors.some(u=>Math.abs(u-centre)<step*.535+1)
    const glazed=!close&&(j%5===1||j%5===2)
    for(let k=0;k<b.levels;k++){
      const lo=k?j*step:Math.max(from,j*step)
      const hi=k?(j+1)*step:Math.min(to,(j+1)*step)
      if(hi-lo<.08)continue
      const H=k?heights:sill,fy=k?sill+(k-1)*H:0,middle=(lo+hi)/2
      const attic=k===5,loggia=k>0&&!attic&&glazed
      const win=k?(!close||stair!==undefined||doors.every(u=>Math.abs(u-centre)>1.72)):
        !close&&hi-lo>2.42
      const tint=attic?0x8e453b:profile.tint,variant=(i*17+j*31+k*13+b.id)%10
      const light=win?residenceSeed(b.id,i,j,k):0
      face(wall,!detail&&win?40+variant:attic?3:1,tint,middle,fy+H/2,0,hi-lo,H,k?.94:.726,detail?0:light)
      if(!detail||!win)continue
      const x=stair??middle
      const y=loggia?fy+H*.66:stair!=null?fy+H*.424:fy+H*.584
      const wide=loggia?step*.865:stair!=null?1.244:attic?1.308:1.787
      const ht=attic?1.236:1.552
      const d=loggia?.831:.065
      if(loggia){
        const half=step*.47
        for(const v of [-half,half])s.box(0xc8c0af,x+v,fy+H*.5,.403,.076,H,.799)
        s.box(0xb6aca1,x,fy-.015,.423,step*.958,.108,.881)
        medvedevoLoggia(s,m,x,fy,.754,step,H,variant)
      }
      s.rect(0x635947,x,y,d-.015,wide+.134,ht+.126)
      face(wall,(loggia?30:20)+variant,0xfffcf7,x,y,d,wide,ht,1,light)
      s.rect(0xe7e2d4,x,y-ht*.5-.035,d+.019,wide+.131,.081)
    }
  }
  if(!detail)return
  const mid=(to+from)*.5
  face(wall,7,profile.stone,mid,.399,.018,to-from,.798,.746)
  s.rect(0xd6c9bf,mid,.825,.039,to-from,.062)
  s.rect(0x807b72,L/2,b.h-.08,.085,L,.165)
  if(i===2)return
  // Follow the gas pipe around the individual door heads.
  s.box(0x6f5842,mid,sill-.103,.095,to-from,.055,.063)
  for(const u of doors){
    if(b.courtPassage.index===1){
      for(const dir of [-1,1]){
        s.rect(0x9c5e4d,u+dir*1.135,b.h/2,.029,.425,b.h)
        for(let l=0;l<Math.floor(b.h/.564);l++)
          s.rect(0xe5d6c6,u+dir*1.135,l*.564,.033,.423,.062)
      }
      for(let k=0;k<b.levels-1;k++)for(const dz of [0,.475])
        s.rect(0x955142,u,sill+k*heights+dz-.417,.034,1.693,.37)
    }
    for(const dir of [-1,1])s.box(0x6f5842,u+dir*1.363,sill+.448,.124,.057,1.157,.081)
    s.box(0x6f5842,u,sill+1.013,.124,2.77,.056,.075)
    if(b.id===7844||b.id===742){
      const y=2.605+.432
      s.batch.quad(0xe2dfd5,s.point(u-1.255,y,1.519),s.point(u+1.255,y,1.519),
        s.point(u,y+.57,1.519),s.point(u,y+.57,1.519))
      for(const dir of [-1,1])s.batch.quad(0x574f4d,s.point(u,y+.58,0),s.point(u,y+.58,1.564),
        s.point(u+dir*1.315,y,1.564),s.point(u+dir*1.315,y,0))
    }
  }
}

export function proletarskayaBlock(g,b,profile,detail,elevation,face){
  for(const i of [0,2])side(g,b,i,profile,detail,face)
  throat(g,b,profile,detail,face)
  const other=4-b.courtPassage.index
  elevation(g,b,edge(b.p,other),profile,other,detail)
}
