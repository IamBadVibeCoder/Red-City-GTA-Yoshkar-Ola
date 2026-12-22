import {Wall} from './masonry.js'
import {edge} from '../geo/blocks.js'
import {course} from './grade-bands52.js'

const brick=[0xd5c8b3,0xbfb5a4,0xe1d9c9,0xcac0ac]

export function attachedStyle(b,p){
  const {material,parent}=b.attached69
  const slab=material==='panel'||material==='concrete'
  return {...p,home:false,timber:false,hip:false,peak:0,cap:0x666560,roofTile:10,
    tile:slab?6:1,far:slab?50:40,foundation:.459,soffit:0x898581,
    tint:b.id===21320?0xc5bca8:slab?0xbab5a8:brick[parent%brick.length]}
}

function serviceDoor(w,u){
  w.rect(0x5d5650,u,1.103,.046,1.268,2.214)
  w.rect(0x384141,u,1.083,.054,1.129,2.162)
  w.rect(0x515655,u,1.071,.067,1.012,2.01)
  w.rect(0xb7b19e,u+.408,1.021,.083,.036,.247)
  w.rect(0xbcb59d,u,2.389,.084,.269,.094)
}

export function attachedWall(g,b,e,p,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,H=b.h
  course(face,w,p.tile,p.tint,L,H/2,0,H)
  if(i===b.attached69.i)return
  course(face,w,7,b.id===21320?0x844638:0x6a6158,L,.236,.014,.482)
  s.box(0x868179,L*.5,H-.103,.026,L,.191,.114)
  s.rect(0x474846,L*.5,H-.014,.086,L,.061)
  if(L<2.744)return
  if(detail){
    s.box(0x726f68,.319,H*.508,.08,.105,H*.925,.101)
    for(let y=.4;y<H-.2;y+=1.79)s.rect(0x4c4946,.319,y,.139,.149,.045)
  }
  // The mapped north service opening and the return around the west
  // corner have no public entrance numbers. Leave the south end blank.
  const medical=b.id===21320
  if(medical&&i===3)return
  const door=medical&&i===1?4.439:0
  if(door)serviceDoor(s,door)
  const host=g.world.buildings[b.attached69.parent]
  const school=host.type==='school'||host.type==='kindergarten'
  const retail=host.type==='retail'||host.doors.some(d=>d.tenants.some(t=>t.type==='supermarket'||t.type==='pharmacy'))
  const joint=edge(b.p,b.attached69.i)
  const flank=Math.abs(joint.nx*e.nx+joint.nz*e.nz)<.35
  const rear=flank&&!medical&&!school
  const n=Math.max(1,Math.floor(L/(school?2.89:retail?3.11:3.37))),span=L/n
  if(!flank&&!medical){
    s.rect(school?0xb39578:retail?0x777a76:0x9d9585,L/2,H-.382,.035,L,.284)
    if(detail&&L>14)s.box(0x736962,L-.31,H*.497,.078,.109,H*.94,.11)
  }
  for(let k=0;k<b.levels;k++)for(let j=0;j<n;j++){
    const u=(j+.5)*span,y=(k+.57)*H/b.levels
    if(door&&Math.abs(u-door)<1.747)continue
    if(rear||L<3.41){
      if(n>2&&j>0&&j<n-1)continue
      s.rect(0x514f4a,u,y+.286,.036,.622,.365)
      if(detail)for(let l=-2;l<=2;l++)s.rect(0x7f7a6e,u,y+.29+l*.068,.048,.573,.028)
      continue
    }
    const width=school?Math.min(2.39,span*.77):retail?Math.min(2.26,span*.691):Math.min(1.832,span*.551)
    const frame=school?0xe5e4d7:retail?0xb2b4b1:0xcecbbd
    face(w,20+(b.id+i+j+k*2)%9,school?0xcad3d0:0xb0bec0,u,y,.044,width,1.464,.888)
    if(!detail)continue
    for(const sign of [-1,1]){
      s.rect(frame,u,y+sign*.737,.066,width+.116,.068)
      s.rect(frame,u+sign*width*.5,y,.068,.059,1.485)
    }
    if(school||retail)s.rect(frame,u,y+.338,.07,width,.047)
    if(school)for(const side of [-1,1])s.rect(frame,u+side*width/6,y,.073,.052,1.416)
    else s.rect(frame,u,y,.071,.056,1.416)
    s.box(0x8c897e,u,y-.781,.076,width+.19,.055,.137)
  }
}
