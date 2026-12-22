import {lowerShops70} from './stroiteley70.js'
import {Wall} from './masonry.js'
import {course,bays} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

// Address, stair cores, long street wall, panel or brick, wall, plinth.
const profiles=new Map([
  [1155,[6,3,2,0xb7af9e,0x793636]],
  [1115,[6,3,2,0xd4cbb6,0x645b51]],
  [1123,[6,3,2,0xd8b9a2,0x93806c]],
  [1088,[4,3,1,0xd7d3b9,0x8c7661]],
  [1095,[4,0,2,0xcac1b2,0x7e7061]],
  [1078,[3,1,1,0xd2c7af,0x7e7364]]
])
const enamel=0xe6e1d7,cement=0xbdb6a9
const aprons=[0xc9baa4,0x97918b,0xada599,0xd7ccbc,0xc6c1b6,0x9b8270]

export function stroiteleyWall69(g,b,e,i,detail,face){
  const [cores,street,tile,base,foot]=profiles.get(b.id)
  const L=e.length,H=b.h,floor=.55,h=(H-floor-.42)/5
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const end=L<15,front=i===street,entrances=b.porches.filter(p=>p.i===i)
  const shops=front&&(b.id===1088||b.id===1078)
  const sections=cores
  const glazed=b.id===1088&&(i===0||front)
  if(glazed){
    // Pale green glazed tiles on the upper street facade and vet end.
    bays(L,(u,l)=>s.rect(0xbfc6aa,u,H*.5,.006,l,H))
    if(detail){
      bays(L,u=>s.rect(0xa6ad94,u,H*.5,.013,.012,H),.187)
      for(let y=.65;y<H;y+=.184)bays(L,(u,l)=>s.rect(0xa6ad94,u,y,.014,l,.012),9)
    }
  }else course(face,w,tile,base,L,H*.5,0,H)
  const plinth=b.id===1155?.84:.59
  course(face,w,7,foot,L,plinth*.5,.015,plinth)
  s.box(0x776b5e,L*.5,H-.112,.036,L,.17,.153)
  if(b.stroiteley70&&(b.id===1088&&(i===0||i===1||front)||b.id===1078&&front))
    lowerShops70(g,b,e,i,detail)
  if(shops&&(!b.stroiteley70||b.id===1078)){
    // Leave openings clear at the two original shop doors. Tall transoms
    // and a lower dark course distinguish the converted street level.
    const narrow=b.id===1078
    if(narrow){
      bays(38.33,(u,l)=>{
        s.rect(u<5.54?0xd4ad71:0xe5d9bb,u+14.52,1.959,.023,l,2.852)
        s.rect(0x75392e,u+14.52,.343,.034,l,.683)
      })
    }else course(face,w,1,0xc2a06c,L,1.982,.023,2.77)
    const positions=b.doors.filter(d=>!d.porch).map(d=>{
      const x=d.x-e.x,z=d.z-e.z
      return Math.abs(x*e.nx+z*e.nz)<1.9?x*e.nz-z*e.nx:NaN
    })
    for(let n=0;n<20;n++){
      const u=L*(n+.5)/20
      if(positions.some(t=>Math.abs(t-u)<2.64))continue
      if(narrow&&(u<14.52||u>52.85)){
        pane(u,2.206,1.946,1.483,.055,residenceSeed(b.id,i,n,0))
        continue
      }
      const color=narrow?enamel:0xa48d6d,width=narrow?2.16:2.384
      pane(u,1.862,width,1.782,.065,residenceSeed(b.id,i,n,0))
      if(detail){
        s.rect(color,u,2.372,.095,width,.072)
        s.rect(color,u,1.94,.09,.078,1.831)
      }
    }
    if(!narrow)s.box(0x675c50,L*.5,3.396,.345,L,.142,.733)
  }
  if(b.id===1078){
    // Red brick meander along the parapet at 48.
    if(front&&detail){
      const brick=0x9d543c
      course(face,w,0,brick,L,H-.249,.043,.118)
      bays(L,(u,l)=>{
        s.rect(brick,u,H-.465,.048,l*.76,.158)
        s.rect(brick,u-l*.341,H-.672,.048,l*.09,.3)
        s.rect(brick,u+l*.341,H-.672,.048,l*.09,.3)
        s.rect(brick,u,H-.727,.048,l*.112,.262)
        s.rect(brick,u+l*.5,H-.73,.048,l*.091,.547)
      },1.76)
    }else if(!end)course(face,w,0,0x98523d,L,H-.45,.041,.378)
  }
  if(detail&&tile===2){
    for(let k=1;k<5;k++)bays(L,(u,l)=>s.rect(0xa19788,u,floor+k*h,.014,l,.055))
    const n=end?4:sections*4
    for(let j=1;j<n;j++)
      s.rect(j%4?0xb7aa96:0x9f907c,j*L/n,H*.5,.019,j%4?.04:.073,H-.42)
  }
  function pane(u,y,width,height,depth,seed){
    face(w,(width>2.2?30:20)+seed%9,0xf5f2e8,u,y,depth,width,height,.955,seed)
    if(detail)s.rect(enamel,u,y-.5*height-.04,depth+.019,width+.126,.072)
  }
  function window(u,j,width=1.723,stair=false){
    const landing=entrances.some(p=>Math.abs(p.u-u)<width*.5+1.29)
    for(let k=landing||stair||shops?1:0;k<5;k++){
      const seed=residenceSeed(b.id,i,j,k),y=floor+h*(k+(stair?.212:.569))
      pane(u,y,width,stair?1.18:1.518,.055,seed)
      if(detail&&!stair&&k&&seed%19===1){
        s.box(0xcfccbf,u-.247,y-1.071,.201,.702,.39,.357)
        s.rect(0x81827a,u-.357,y-1.071,.386,.402,.319)
      }
    }
  }
  // 23A has narrow landing lights and full-height bands of glazing.
  // The return wraps the corner beside stair 4, marked by yellow panels.
  if(b.id===1095&&(i===2||i===3)){
    function ribbon(a,z,j){
      const size=z-a,u=(a+z)*.5
      for(const x of [a,z]){
        s.box(0xdaba7d,x,H*.5,.319,.157,H-.118,.658)
        if(detail)for(let k=1;k<5;k++)s.rect(0x9b865e,x,k*h+floor,.663,.161,.058)
      }
      const panels=Math.max(2,Math.round(size/1.94))
      for(let k=0;k<5;k++){
        const d=k?.685:.175,y=floor+k*h,open=i===2&&j===3&&k===4
        const hue=k===0?0xc1cabd:aprons[(j*3+k)%aprons.length]
        s.rect(hue,u,y+.481,d,size,1.005)
        s.box(0x8c877e,u,y+.033,d*.51,size,.124,d+.063)
        if(detail)for(let p=1;p<panels*2;p++)
          s.rect(0x897562,a+size*p/(panels*2),y+.51,d+.032,.031,1.01)
        for(let p=0;p<panels;p++){
          const x=a+size*(p+.5)/panels
          if(open&&p===panels-1){
            s.rect(0x84684b,x,y+1.926,.062,size/panels,1.933)
            continue
          }
          pane(x,y+1.963,size/panels,1.835,d+.051,residenceSeed(b.id,i,j*5+p,k))
        }
      }
      s.box(0x777168,u,H-.269,.376,size+.21,.13,.953)
    }
    if(i===3){
      s.rect(0xd4ad63,1.094,H*.5,.033,2.185,H-.22)
      ribbon(2.139,L-1.625,0)
      if(detail){
        const [x,y,z]=s.point(1.639,3.151,.074)
        g.sign('23А',x,y,z,e.nx,e.nz,.62,.345,'#1c344b','#f4f3e7')
        g.sign('СТРОИТЕЛЕЙ',...s.point(.667,3.151,.075),e.nx,e.nz,1.149,.226,'#d4ad63','#403421')
      }
    }else{
      const stairs=entrances.map(p=>p.u).sort((a,b)=>a-b)
      for(const [j,u]of stairs.entries()){
        const next=stairs[j+1]
        if(next)ribbon(u+5.726,next-1.892,j+1)
        for(let k=0;k<4;k++){
          const y=3.63+h*k
          s.rect(0x746e5f,u,y,.056,1.385,1.004)
          pane(u,y,1.235,.808,.079,residenceSeed(b.id,i,40+j,k))
        }
        window(u+3.474,50+j,1.452)
        if(!next)window(u+7.932,60,1.631)
      }
      window(1.907,61,1.508)
      if(detail)bays(L,u=>s.ring(0x62584f,u,H-.514,.044,.086,0,8),1.934)
    }
    return
  }
  function loggia(u,j,width){
    const D=b.id===1123?1.059:.912,wall=b.id===1123?0xcabdac:cement
    const reveal=width-.279
    // At 17A pale side slabs frame a continuous band of narrow glass.
    for(const dir of [-1,1])
      s.box(wall,u+dir*(width*.5-.071),floor+3*h,D*.48,.142,4*h,D)
    for(let k=1;k<5;k++){
      const y=floor+k*h,key=residenceSeed(b.id,i,j,k),open=key%13===1
      const color=aprons[key%aprons.length],panels=width>5.4?3:2
      s.box(cement,u,y,D*.478,width+.044,.141,D+.053)
      if(open){
        s.rect(0x857867,u,y+h*.51,.054,reveal,h-.18)
        pane(u-.25,y+1.719,1.983,1.748,.081,key)
        s.rect(color,u,y+.539,D+.015,reveal,.891)
      }else{
        s.rect(color,u,y+.613,D+.012,reveal,1.069)
        for(let p=0;p<panels;p++)
          pane(u+reveal*((p+.5)/panels-.5),y+2.068,reveal/panels,1.719,D+.03,residenceSeed(b.id,i,j+p,k))
        if(detail&&key%3===0)for(let f=1;f<6;f++)s.rect(0x978e7e,u,y+.088+.178*f,D+.024,reveal,.023)
      }
      if(detail)s.rect(enamel,u,y+1.104,D+.064,reveal,.085)
    }
    s.box(0x978b7b,u,floor+5*h,D*.5,width+.194,.135,D+.172)
    windowGround(u,j)
  }
  function windowGround(u,j){
    if(shops||b.id===1088&&(i===0||b.stroiteley70&&i===1&&u<5.34)||entrances.some(p=>Math.abs(p.u-u)<2.36))return
    pane(u,floor+h*.56,2.61,1.514,.053,residenceSeed(b.id,i,j,0))
  }
  if(end){
    if(b.id===1088&&i===0){
      loggia(L*.584,0,L*.344)
      return
    }
    if(b.id===1078||b.id===1088)for(const j of [1,3]){
      const u=L*(j-.376)/4
      if(!front&&!entrances.length&&b.doors.some(d=>d.tenants.length&&Math.abs((d.x-e.x)*e.nz-(d.z-e.z)*e.nx-u)<2.71))
        window(u,j,1.428,true)
      else window(u,j,1.537)
    }
    if(b.id===1123&&i===2)window(L*.252,1,1.421)
    return
  }
  if(front&&b.id===1078){
    // The frontage above the dental practice has four plain groups of
    // windows to the left of the first stack and five to its right.
    const pitch=L/20
    for(let j=0;j<20;j++){
      const u=pitch*(j+.5)
      if(j===4||j===11||j===15)loggia(u,j,pitch*1.263)
      else window(u,j,1.995)
    }
    return
  }
  if(front&&b.id===1088){
    // Tall glazed stack above the ochre storefront.
    let prev=0,j=0
    for(const u of [6.44,15.92,24.62,33.66,45.04,55.74,65.16,L+1.86]){
      const width=u-prev-1.86,count=Math.round(width/2.884)
      for(let t=0;t<count;t++){
        window(prev+width*(t+.5)/count,j,[1.36,1.421,1.863,1.571][j%4])
        j++
      }
      if(u<L)loggia(u,j++,3.42)
      prev=u+1.86
    }
    return
  }
  if(front){
    if(detail&&b.id===1123){
      const [x,y,z]=s.point(.748,3.126,.108)
      g.sign('17А',x,y,z,e.nx,e.nz,.607,.336,'#23438a','#eeeedd')
      s.cylinder(0x877970,.114,.217,.092,.057,H-.402,.057,7)
      for(let k=0;k<5;k++)s.cylinder(0x6a6860,.114,.45+k*h,.092,.077,.055,.077,7)
    }
    const pitch=L/sections
    for(let j=0;j<sections;j++){
      const mid=pitch*(j+.5),n=j*7
      if(b.id===1123){
        for(const [a,width]of [[.327,1.829],[.121,1.673]]){
          const u=mid-a*pitch
          window(u,n+(a<.2?1:0),width)
          if(!j&&detail)for(let k=0;k<9;k++)
            s.rect(0xb7b4a7,u+width*(k/9-.44),1.983,.086,.029,1.559)
        }
        loggia(mid+.221*pitch,n+2,pitch*.344)
      }else{
        window(mid-.401*pitch,n,1.443)
        window(mid-.214*pitch,n+1,1.626)
        loggia(mid+.062*pitch,n+2,pitch*.241)
        window(mid+.338*pitch,n+3,2.315)
      }
    }
    return
  }
  // The actual entrance coordinates define the landing windows. Partition
  // the remaining facade into independent spans between the stair cores.
  const stairs=entrances.map(p=>p.u).sort((a,b)=>a-b)
  let a=.39,j=0
  for(const u of [...stairs,L+1.19]){
    const length=u-1.58-a,n=Math.floor(length/2.881)
    for(let t=0;t<n;t++){
      const x=a+length*(t+.5)/n
      window(x,j++,t%3===1?2.176:1.576)
    }
    if(u<L)window(u,j++,1.582,true)
    a=u+1.58
  }
}
