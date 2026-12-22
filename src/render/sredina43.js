import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'

// In these two blocks the glazed stacks are already in the OSM polygon.
// Adding the ordinary balcony on top would make each one a metre too deep.
// Keep panes in both detail levels. Narrow frames only enter the near mesh.
const ivory=0xf2eee3,basement=0x684338
const tiers=[0xd99074,0xe29d7e,0xecd082,0xf3db99]
export function sredinaElevation(g,b,e,i,detail,face){
  if(i>=36||b.p.length!==176||b.levels!==9||
      b.addr!=='улица Дмитрия Средина, '+(b.id===30345?1:3))return false
  const {length:L,x,z,angle}=e
  const wall=new Wall(g.use('district'),x,z,angle)
  const trim=detail?new Wall(g.use('details'),x,z,angle):null
  const h=b.h,base=.79,f=(h-base)/9
  const tower=i===4||i===28
  const glazed=tower||i===10||i===14||i===18||i===22
  const narrow=i%2===1&&i!==1&&i<31||L<3.6
  const bays=Math.max(1,Math.round(L/3.27))
  const span=L/bays
  const doors=[]
  for(const d of b.doors){
    const q=d.porch||d,dx=q.x-x,dz=q.z-z
    if(q.nx*e.nx+q.nz*e.nz>.97&&Math.abs(dx*e.nx+dz*e.nz)<.11)
      doors.push(dx*e.nz-dz*e.nx)
  }
  face(wall,7,basement,L/2,base*.5,0,L,base,.64)
  if(trim&&L>2.7){
    const count=Math.floor(L/2.98)
    for(let n=0;n<count;n++){
      const u=L*(n+.5)/count
      if(!doors.some(a=>Math.abs(a-u)<1.17))trim.rect(0x362621,u,.461,.012,.51,.239)
    }
  }
  for(let k=0;k<9;k++){
    const low=base+k*f,y=low+f*.5
    if(glazed&&(!tower||k)){
      const shells=tower?1:2
      for(let j=0;j<shells;j++){
        const w=L/shells,u=(j+.5)*w,seed=residenceSeed(b.id,i,j,k)
        const tint=seed%9===1?0xedece1:seed%13===0?0xd4cdc0:0xe6e4dd
        face(wall,1,tint,u,y,0,w,f,.914)
        const width=w-.255,height=f*.584
        face(wall,30+seed%10,0xeeeef1,u,low+f*.641,.043,width,height,1,seed)
        if(trim){
          trim.rect(ivory,u,low+f*.319,.081,w,.111)
          trim.rect(0xb7bbb4,u,low+f*.076,.051,w,.046)
          for(let m=0;m<=6;m++)trim.rect(ivory,u-width*.5+width*m/6,low+f*.641,.074,m===0||m===6?.084:.057,height+.164)
        }
      }
      continue
    }
    const tone=narrow?0xeed9a2:k<3?tiers[k]:tiers[3]
    if(narrow){
      face(wall,1,tone,L/2,y,0,L,f,.79)
      continue
    }
    for(let j=0;j<bays;j++){
      const u=(j+.5)*span,seed=residenceSeed(b.id,i,j,k)
      const blocked=!k&&doors.some(a=>Math.abs(a-u)<1.09+span*.235)
      const corner=!k&&tower
      const w=corner?span*.752:Math.min(1.924,span*.643),hh=corner?1.84:1.55
      face(wall,1,tone,u,y,0,span,f,.95)
      if(blocked)continue
      face(wall,20+seed%10,0xfffcf6,u,low+f*.509,.052,w,hh,1,seed)
      if(trim&&k<4)trim.rect(0xf0eee4,u,low+f*.509-hh*.5-.027,.072,w+.12,.077)
    }
    if(tower&&!k&&trim){
      trim.box(0xddd8cb,L/2,low+f-.195,.18,L,.317,.41)
      for(const u of [.18,L-.18])trim.box(0x9e6650,u,1.744,.093,.3,3.478,.234)
    }
  }
  return true
}
