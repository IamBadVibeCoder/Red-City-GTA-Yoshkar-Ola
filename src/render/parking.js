import {Wall} from "./masonry.js"
import {bayWidth,bayDepth} from '../geo/parking.js'

export function parking(g,x,z,within,detail) {
  for(const p of g.world.sites.parkingLights)if(within(p.x,p.z))pole(g,p,detail)
  for(const row of g.world.near(x,z,96,'parkingRows')){
    if(!within(row.x,row.z))continue
    const {x:X,z:Z,dx,dz,count}=row
    const lines=g.use('stripes')
    if(row.finish==='gravel')continue
    const onPad=row.roadside||row.yard&&row.finish&&g.world.courtSurface(X,Z,0)
    const mark=(color,a,b,c,d,width,lift=0)=>lines.strip(color,
      X+dx*a+dz*b,Z+dz*a-dx*b,X+dx*c+dz*d,Z+dz*c-dx*d,width,(onPad?.006:-.015)+lift,2.4)
    const w=bayWidth*count*.5,d=bayDepth*.5
    if(row.yard){
      const strip=(b,k)=>g.use('tar').strip(0xe4dfd9,X-dx*w+dz*b,Z-dz*w-dx*b,
        X+dx*w+dz*b,Z+dz*w-dx*b,k,-.026,4.7,.31)
      if(!row.roadside)strip(1.038,bayDepth+2.356)
      for(let j=0;j<count*4;j++){
        const u=(j+.5)*bayWidth*.25-w
        const x=X+dx*u-dz*(d+.095),z=Z+dz*u+dx*(d+.095)
        const color=row.finish?(j%3===0?0xb7b4ac:0xc2bdb2):
          row.id===-23650||row.id===-23655?0xaaa79c:j%2?0xd4ac45:0x5a815a
        g.use('plain').box(color,x,.042,z,bayWidth*.25-.009,.141,.129,row.yaw)
      }
    }
    if(row.finish==='unmarked')continue
    mark(0xd4d0b9,-w,-d,w,-d,.102)
    for(let i=0;i<=count;i++){
      const u=i*bayWidth-w
      mark(0xe0dbca,u,-d,u,d-.407,.097,.001)
      if(!detail)continue
      mark(0xe0dbca,u-.17,-.417+d,u+.17,-.417+d,.116,.002)
      if(i<count){
        const spot=u+bayWidth*.5
        for(const k of [-.786,.786])
          mark(0x736d67,spot+k,-d+.915,spot+k,-d+1.316,.171,-.004)
      }
    }
  }
}

function pole(g,p,detail){
  const w=new Wall(g.use('plain'),p.x,p.z,p.yaw)
  const steel=0x5c6366
  w.cylinder(0xa6a39b,0,-.045,0,.316,.617,.219,6)
  w.cylinder(steel,0,.561,0,.123,5.061,.066,6)
  if(detail){
    for(const k of [-1,1]){
      w.bar(steel,[0,4.58,0],[.528*k,5.666,0],.052,5)
      w.bar(steel,[0,5.448,0],[.859*k,5.853,0],.055,5)
      w.box(0xa5a4a0,1.039*k,5.876,0,.598,.101,.329)
      w.box(0xfff2d2,1.039*k,5.815,0,.493,.045,.276)
    }
    for(let i=0;i<3;i++)w.cylinder(i%2?0x433e37:0xe6bc4f,0,.268+i*.092,0,.286-i*.018,.087,.271-i*.018,6)
  }
}
