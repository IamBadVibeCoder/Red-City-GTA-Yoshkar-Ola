import {Wall} from './masonry.js'
import {course,bays} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const street='Комсомольская улица, '
const cream=0xe6d6b7,ochre=0xc99758,red=0xa8583c,white=0xe7e2d7
export const parkFronts={
  19541:{address:street+'120',tint:red,stone:0x894637,glass:ochre,door:0x553832,flatCap:0x54715d},
  5354:{address:street+'132',tint:0xbf715c,stone:0x817c76,glass:0xb95b4c,door:0x60534d,flatCap:0x387152},
  827:{address:street+'145',tint:0xe0ce9f,stone:0xa08c75,glass:white,door:0x744139,flatCap:0x766663},
  861:{address:street+'149',tint:0xdbc38a,stone:0x803633,glass:white,door:0x614d43,flatCap:0x595557}
}

function pane(face,w,b,i,j,k,u,y,width,h,d){
  face(w,20+Math.abs(j*17+k*13+b.id)%9,0xf5f2e7,u,y,d,width,h,.96,residenceSeed(b.id,i,j,k))
}

// At 120 the arched first-floor windows are below projecting glazed
// bays. The two stairwell walls inside the courtyard retain their portals.
function bankHouse(b,e,i,w,s,detail,face){
  const L=e.length,H=b.h,n=Math.round(L/3.443),span=L/n
  course(face,w,0,red,L,H*.5,0,H)
  course(face,w,7,0x793d2e,L,.248,.041,.496)
  for(const [y,h]of [[.712,.113],[1.482,.071],[2.132,.069],[2.765,.147],[3.342,.256],[3.622,.067],[3.794,.108],[H-.417,.228]])
    course(face,w,0,ochre,L,y,.054,h)
  for(let j=0;j<n;j++){
    const u=(j+.5)*span,wide=i===0||j%6<2
    if(i!==0){
      const size=Math.min(span-.519,2.4)
      s.arch(0xcfaa76,u,.839,.073,size,1.949,.466)
      s.arch(0xf0e5d4,u,.91,.087,size-.177,1.775,.425)
      s.arch(0x535e65,u,.976,.104,size-.302,1.639,.368)
      s.rect(white,u,2.191,.111,size-.298,.072)
      s.rect(white,u,1.692,.113,.053,1.44)
      s.box(white,u,.932,.118,size-.095,.067,.216)
      if(detail)for(const k of [-1,1])s.rect(white,u+k*size*.212,1.745,.115,.046,1.579)
    }else s.arch(0xd0a875,u,0,.07,1.853,2.818,.78)
    const rise=(H-3.604)/4
    for(let k=1;k<=4;k++){
      const lo=3.604+(k-1)*rise
      if(wide){
        const d=.242,a=span-.094
        s.box(ochre,u,lo+.527,.117,a,1.029,.251)
        s.rect(red,u,lo+.493,.246,a*.74,.58)
        pane(face,w,b,i,j,k,u,lo+rise-.887,a,1.781,d+.018)
        s.box(white,u,lo+1.238,d+.023,a,.082,.084)
        if(detail)for(let l=-1;l<=1;l++)s.box(white,u+l*a*.251,lo+rise-.887,d+.042,.053,1.772,.063)
      }else{
        pane(face,w,b,i,j,k,u,lo+1.711,1.872,1.657,.081)
        s.box(ochre,u,lo+.832,.087,2.081,.132,.179)
      }
    }
    if(j&&j%3===2){
      s.box(ochre,u-span*.5,H*.5,.087,.184,H,.183)
      if(detail)s.cylinder(white,u-span*.5,.5*H,.214,.057,H,.057,6)
    }
  }
}

function lindenStreet(b,e,i,w,s,detail,face){
  const small=b.id===827,L=e.length,H=b.h,count=small?14:6,step=L/count
  const rise=(H-.69)/b.levels
  course(face,w,0,small?0xe0ce9f:0xdbc38a,L,H*.5,0,H)
  course(face,w,7,small?0x967964:0x74312e,L,.331,.033,.662)
  for(let j=0;j<count;j++){
    const u=(j+.5)*step
    for(let k=0;k<b.levels;k++){
      const y=.585+rise*(k+.537),wide=!small&&k>0&&(j===1||j===4)
      if(wide){
        pane(face,w,b,i,j,k,u,y+.211,step-.156,1.943,.267)
        s.box(cream,u,y-1.071,.124,step-.146,.659,.267)
      }else pane(face,w,b,i,j,k,u,y,1.481,1.436,.048)
      if(detail){
        s.box(white,u,y-.748,.071,1.584,.058,.132)
        if(small)s.rect(cream,u,y+.792,.078,1.748,.118)
      }
    }
  }
  bays(L,(u,l)=>{
    s.box(cream,u,H-.316,.053,l,.361,.159)
    s.box(white,u,H-.111,.102,l,.087,.254)
    if(small)s.box(cream,u,.633+rise,.041,l,.127,.106)
  })
}

// Only the pale service wall and its blind window openings are visible
// from the drive. The public bath entrance faces the opposite direction.
function publicBath(b,e,i,w,s,detail,face){
  const L=e.length,H=b.h
  course(face,w,1,0xdbb390,L,H*.5,0,H)
  course(face,w,7,0x92745e,L,.248,.041,.496)
  bays(L,(u,l)=>{
    s.box(0x9c8170,u,3.389,.051,l,.093,.149)
    s.box(0xdac6a9,u,H-.126,.062,l,.241,.178)
  })
  const n=Math.max(1,Math.floor(L/4.2)),step=L/n
  for(let j=0;j<n;j++){
    const u=(j+.5)*step
    if(i===1&&j!==1)continue
    pane(face,w,b,i,j,1,u,4.459,1.58,1.882,.05)
    s.box(0xc39676,u,5.717,.081,2.053,.091,.162)
    if(detail){
      s.rect(0xe4ddca,u,4.985,.113,1.638,.097)
      s.rect(0xe4ddca,u,4.469,.113,.071,1.866)
      s.rect(0xcd9e7a,u,1.837,.052,1.571,1.893)
      s.rect(0xd7b093,u,1.812,.064,1.464,1.791)
    }
  }
}

function greyOffices(b,e,i,w,s,detail,face){
  const L=e.length,H=b.h,n=Math.round(L/3.36),step=L/n
  const post=0x9ba6b7,plinth=0x686f75
  const levels=5,rise=(H-3.63)/(levels-1)
  for(let j=0;j<n;j++){
    const u=(j+.5)*step
    face(w,1,plinth,u,1.826,0,step,3.652)
    const p=e.point(u)
    if(!b.doors.some(d=>Math.hypot(p.x-d.x,p.z-d.z)<2.13)){
      face(w,7,0x68757e,u,1.813,.052,step-.301,2.154)
      if(detail)for(let k=-2;k<=2;k++)s.rect(0x51585e,u+k*step/6,1.804,.073,.049,2.135)
    }
    const tone=[0xc9cdcd,post,0xacb9bc,0xc3c5bf,0x8996a9][j%5]
    face(w,1,tone,u,(3.63+H)/2,0,step,H-3.63)
    if(detail)for(let m=1;m<=4;m++)s.rect(0x778389,u-step*.5,3.63+(m-.5)*rise,.031,.024,rise)
    for(let k=1;k<levels;k++){
      const lo=3.63+(k-1)*rise
      pane(face,w,b,i,j,k,u,lo+1.609,1.713,1.527,.044)
      if(!detail)continue
      s.box(white,u,lo+.819,.069,1.863,.091,.134)
      s.rect(0x959b9c,u,lo+.516,.021,step,.032)
      if((j+2*k)%7===0){
        s.box(0xe3e1da,u+1.058,lo+.546,.269,.746,.459,.401)
        s.ring(0x747c82,u+1.023,lo+.546,.477,.168,0,8)
      }
    }
    for(const y of [3.577,H-3.223])s.box(0xe1e0d9,u,y,.103,step,.251,.265)
    s.box(0x6a8ab0,u,H-.433,.059,step,.519,.131)
    s.box(white,u,H-.09,.074,step,.166,.19)
    if(j%2===0)s.box(white,u-step*.351,H-.288,.091,.615,.563,.155)
  }
}

export function parkElevation59(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(b.id===19541&&(i===6||i<=1))bankHouse(b,e,i,w,s,detail,face)
  else if((b.id===827||b.id===861)&&i===2)lindenStreet(b,e,i,w,s,detail,face)
  else if(b.id===865&&b.addr===street+'147'&&(i===1||i===0))publicBath(b,e,i,w,s,detail,face)
  else if(b.id===7946&&b.addr===street+'139'&&(i===5||i===4||i===6))greyOffices(b,e,i,w,s,detail,face)
  else return false
  return true
}
