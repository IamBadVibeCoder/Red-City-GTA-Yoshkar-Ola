import {Wall} from './masonry.js'
import {course,bays} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xe6e1d3
const chalk=0xdedbc8,rust=0xb95e39,red=0x9b4832,coal=0x524a42
const towers={tint:chalk,stone:0x997961,glass:ivory,door:0x638d82,hood:0x91c1ad}
const panel={tint:0xd3c4a8,stone:0x897566,glass:ivory,door:0x573f39,hood:0xa49982,panel:true}
export const druzhbyFronts={
  27:{address:'улица Дружбы, 79',...panel},
  11843:{address:'улица Дружбы, 81',...towers},
  1046:{address:'улица Дружбы, 83',...towers},
  6151:{address:'улица Дружбы, 85',...towers},
  1006:{address:'улица Дружбы, 87А',...panel},
  8114:{address:'улица Дружбы, 89А',tint:chalk,stone:coal,glass:ivory,door:0x714433,hood:red},
  1045:{address:'улица Дружбы, 95А',...panel},
  25:{address:'улица Анциферова, 1',...panel}
}

function window(w,face,b,i,j,k,u,y,width,d){
  const n=Math.abs(i+j*11+k*5+b.id)
  face(w,20+n%9,0xeee9dd,u,y,d,width,1.548,.976,residenceSeed(b.id,i,j,k))
}

// Wide enclosed loggias. Window lights retain the apartment seed and
// the two returns line up with the vertical joints in the panels.
function glazing(w,s,face,b,i,j,k,u,y,width,accent,detail){
  const depth=accent?.412:.54
  const side=accent?chalk:0xd6cdb9,base=y-1.189
  const color=accent?rust:(i+j+k*3)%7===0?0xc1bdad:0xe6e0d4
  const lower=base+.62
  s.box(side,u,lower,depth*.5,width,1.193,depth)
  s.rect(color,u,lower,depth+.011,width-(accent?.363:.113),accent?.83:1.04)
  for(const sign of [-1,1])s.box(side,u+sign*(width*.5-.07),y+.832,depth*.5,.135,1.755,depth)
  const n=width>5.1?3:2,span=(width-.244)/n
  for(let m=0;m<n;m++){
    const centre=u+span*(m+.5-n*.5)
    window(w,face,b,i,j*5+m,k,centre,y+.799,span-.032,depth-.056)
    if(detail&&m)s.rect(side,centre-span*.5,y+.8,depth+.018,.069,1.706)
  }
  s.box(side,u,y+1.663,depth*.5,width,.138,depth)
  if(detail)s.box(0x918a7f,u,y+.031,depth,width,.081,.114)
}

function panelHouse(b,e,i,w,s,detail,face){
  const L=e.length,H=b.h,rise=(H-.75)/5
  const n=Math.max(1,Math.round(L/15.46)),span=L/n
  course(face,w,2,panel.tint,L,H/2,0,H)
  course(face,w,7,panel.stone,L,.345,.015,.69)
  bays(L,(u,l)=>{
    s.box(0x9c9884,u,H-.091,.073,l,.182,.232)
    if(detail)for(let k=1;k<5;k++)s.rect(0x9c907d,u,.691+rise*k,.016,l,.048)
  })
  for(let j=0;j<n;j++){
    const u=(j+.5)*span
    if(detail)s.rect(panel.stone,u-span*.5+.09,H/2,.016,.099,H-.3)
    const door=b.porches?.find(p=>Math.abs((p.x-e.x)*e.nz-(p.z-e.z)*e.nx-u)<span*.5&&
      Math.abs((p.x-e.x)*e.nx+(p.z-e.z)*e.nz)<.1)
    const centre=door?((door.x-e.x)*e.nz-(door.z-e.z)*e.nx):u
    for(let k=0;k<5;k++){
      const y=2.132+rise*k
      if(!door||k>0)window(w,face,b,i,j,k,centre,y-(door?.381:0),1.51,.045)
      for(const sign of [-1,1]){
        const v=u+sign*span*.284
        const width=Math.min(span*.364,2*(Math.abs(v-centre)-1.298))
        if(width<1.38)continue
        if(!k&&b.id===25){
          window(w,face,b,i,j*7+sign,k,v,y,1.606,.045)
          continue
        }
        glazing(w,s,face,b,i,j*7+sign,k,v,y-.691,width,false,detail)
      }
    }
  }
}

function whiteTower(b,e,i,w,s,detail,face){
  const L=e.length,H=b.h,rise=(H-.615)/9
  course(face,w,1,chalk,L,H/2,0,H)
  course(face,w,7,0x9d8b7c,L,.34,.014,.68)
  const porch=b.porches?.find(p=>p.nx*e.nx+p.nz*e.nz>.99&&Math.abs((p.x-e.x)*e.nx+(p.z-e.z)*e.nz)<.1)
  const middle=porch?(porch.x-e.x)*e.nz-(porch.z-e.z)*e.nx:L*.5
  const stripe=L>26||b.id===1046&&i===11
  if(stripe)face(w,0,rust,middle,(H+.694)*.5,.018,Math.min(3.43,2*Math.min(middle,L-middle)-.129),H-.694)
  const bay=(u,width,loggia,j)=>{
    for(let k=0;k<9;k++){
      if(!k&&porch&&Math.abs(u-middle)<2.7)continue
      const y=2.238+rise*k
      if(loggia)glazing(w,s,face,b,i,j,k,u,y-.688,width,true,detail)
      else{
        window(w,face,b,i,j,k,u,y,Math.min(1.533,width-.18),.052)
        if(detail)s.rect(0xb6ab98,u,y-.814,.062,Math.min(width,1.684),.067)
      }
    }
  }
  if(stripe)bay(middle,1.91,false,9)
  if(L>26){
    for(const dir of [-1,1]){
      const end=dir>0?L-middle:middle,side=end-2
      bay(middle+dir*3.47,1.84,false,dir+1)
      const n=side>14?2:1,span=(side-4)/n
      for(let j=0;j<n;j++)bay(middle+dir*(5.32+(j+.5)*span),span-.246,true,3+dir+3*j)
    }
  }else if(L>13){
    bay(L*.5,L*.578,true,3)
    for(const dir of [-1,1])bay(L*(.5+dir*.39),1.883,false,dir+1)
  }else if(stripe)bay(L*.32,1.98,false,1)
  else if(L>6.2)bay(L*.5,L*.784,i===7||i===13||i===3||i===19,2)
  if(detail&&L>4.5)bays(L,(u,l)=>s.box(0x9b7c3e,u,3.519,.09,l,.07,.07))
}

function steppedBrick(b,e,i,w,s,detail,face){
  const L=e.length,H=b.h,rise=(H-.894)/5,light=L>2.65
  course(face,w,light?1:0,light?chalk:red,L,H*.5,0,H)
  course(face,w,7,0x774832,L,.356,.011,.712)
  bays(L,(u,l)=>{
    s.rect(red,u,H-.371,.016,l,.742)
    if(detail)for(let j=0;j<4;j++)s.rect(0xdbb390,u+(j-1.5)*l/4,H-.371,.026,l*.092,.652)
    if(detail)s.box(0xa3884a,u,3.534,.081,l,.072,.076)
  })
  if(!light)return
  const n=Math.max(1,Math.round(L/3.23)),span=L/n
  for(let j=0;j<n;j++){
    const u=span*(j+.5),band=i%4===3&&j===0||i%4===1&&j===1
    if(band)face(w,0,red,u,H*.5,.022,span-.073,H-1.45)
    for(let k=0;k<5;k++){
      const y=2.055+k*rise
      if(!k&&b.porches.some(p=>p.i===i&&Math.abs(p.u-u)<1.879))continue
      const width=band?Math.min(span-.329,2.528):1.524
      window(w,face,b,i,j,k,u,y,width,.046)
      if(detail&&band)s.rect(ivory,u,y-.836,.059,width+.054,.084)
    }
  }
}

export function druzhbyWall(g,b,e,i,detail,face){
  const style=druzhbyFronts[b.id]
  if(!style||style.address!==b.addr||style.panel&&e.length<27)return false
  if(b.id===27&&i===12)return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(style.panel)panelHouse(b,e,i,w,s,detail,face)
  else if(b.id===8114)steppedBrick(b,e,i,w,s,detail,face)
  else whiteTower(b,e,i,w,s,detail,face)
  return true
}
