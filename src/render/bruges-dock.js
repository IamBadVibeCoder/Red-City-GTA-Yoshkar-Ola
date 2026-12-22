import {dock} from '../geo/bruges-dock.js'
import {Wall} from './masonry.js'
import {catamaran} from './berths.js'

const iron=0x545e5d,cap=0xb3b6aa,stone=0xa79988
const planks=[0x805a46,0x765343,0x906652,0x815b49,0x89654f]

export function brugesDock(g,detail){
  const {a,angle,left,right,north,edge,top,foot,steps,level,ribs,front,width,boats,bars}=dock
  const f=new Wall(g.use('plain'),a.x,a.z,angle)
  const slab=(x,z,w,d,y=0,h=.38)=>{
    f.box(0x756c61,x+w/2,y-h/2,z+d/2,w,h,d)
    f.box(stone,x+w/2,y-.013,z+d/2,w+.008,.08,d+.012)
  }
  slab(north,0,left-north,edge,0,1.23)
  slab(left,0,right-left,top,0,.8)
  const count=detail?steps:steps/2,run=(foot-top)/count
  for(let i=0;i<count;i++){
    const y=level*(i+.48)/count
    slab(left,top+i*run,right-left,run,y,.63)
    if(detail)f.box(0xc5b6a2,(left+right)*.5,y+.03,top+(i+.95)*run,right-left,.024,.044)
  }
  function guard(u,d,v,k){
    const length=Math.hypot(u-v,d-k),n=Math.ceil(length/1.94)
    const at=(t,h)=>{
      const x=u+(v-u)*t,z=d+(k-d)*t
      return [x,h+(u===v&&k===foot?level*Math.max(0,z-top)/(foot-top):0),z]
    }
    for(let i=0;i<=n;i++)f.box(iron,...at(i/n,.452),.065,1.13,.065)
    f.bar(cap,at(0,1.02),at(1,1.02),.044)
    f.bar(iron,at(0,.3),at(1,.3),.028)
    if(detail)f.bar(iron,at(0,.66),at(1,.66),.025)
  }
  for(const bar of bars)guard(...bar)
  guard(left,1.96,left,edge)
  for(const [x,X,z,Z] of ribs){
    const side=Z-z>X-x,w=side?X-x:Z-z,l=side?Z-z:X-x
    const t=(i,j,y)=>[side?x+j:x+i,y,side?z+i:z+j]
    f.box(0x464344,(x+X)/2,level-.32,(z+Z)/2,X-x,.45,Z-z)
    f.box(0x694835,(x+X)/2,level-.054,(z+Z)/2,X-x,.1,Z-z)
    const n=Math.ceil(l/(detail?.19:1.55))
    for(let i=0;i<n;i++){
      const lo=l*i/n,hi=l*(i+1)/n-.01
      const verts=[[lo,0],[lo,w],[hi,w],[hi,0]]
      if(side)verts.reverse()
      f.batch.quad(planks[i%planks.length],...verts.map(([a,b])=>f.point(...t(a,b,level))))
    }
    for(const j of [.08,w-.08]){
      f.bar(iron,t(.025,j,level+.038),t(l-.025,j,level+.038),.067)
      if(detail)for(let i=1.56;i<l;i+=3.15){
        f.cylinder(iron,...t(i,j,level+.104),.075,.23,.09)
        f.cylinder(cap,...t(i,j,level+.216),.126,.04)
      }
    }
  }
  // Moor these inside the basin; the navigable channel stays unobstructed.
  const frame=new Wall(f.batch,a.x,a.z,angle,front+width+1.68-11.388)
  for(const u of boats)catamaran(frame,u,false,detail)
}
