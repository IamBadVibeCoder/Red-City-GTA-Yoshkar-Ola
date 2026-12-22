import {Wall} from './masonry.js'
import {promenade,parkPoint,cycleAt,driveways} from '../geo/parkway.js'

const iron=0x303134,bronze=0x76614a,edge=0xa19a8b,wood=0xc28242,white=0xf5ebce
const unit=(g,p,rot=0)=>new Wall(g.use('venue'),p.x,p.z,promenade.angle+rot)
function strip(g,batch,color,a,b,width,y){
  g.use(batch).strip(color,a.x,a.z,b.x,b.z,width,y,batch==='tar'?4.6:3.631)
}
function slab(g,p,w,d,color,height){
  const u=w*.5,c=promenade.c*u,s=promenade.s*u
  g.use('paving').strip(color,p.x-c,p.z-s,p.x+c,p.z+s,d,height,3.54)
}
// Open diamonds in each cast screen. The gaps remain transparent from
// either side without a cutout texture or a separate draw call per swing.
function diamond(w,u,y,d,r,t=.036){
  const q=(x,z)=>w.point(u+x,y+z,d)
  const p=[q(r,0),q(0,r),q(-r,0),q(0,-r)],a=r-t
  const b=[q(a,0),q(0,a),q(-a,0),q(0,-a)]
  for(let i=0;i<4;i++)w.batch.quad(iron,p[i],p[(i+1)%4],b[(i+1)%4],b[i])
}
export function canopySeat(g,p,detail){
  const w=unit(g,p)
  for(const k of [-1,1]){
    for(const z of [-.584,.584]){
      w.box(iron,k*1.435,1.148,z,.086,2.294,.099)
      if(detail)w.box(bronze,k*1.435,.095,z,.159,.196,.137)
    }
    w.box(iron,k*1.435,1.18,0,.082,.068,1.185)
    w.box(iron,k*1.435,.158,0,.081,.217,1.192)
    // The seat itself is an interactive fixture. Both chains remain
    // hanging from the hinge if the timber is broken by a collision.
    w.bar(iron,[k*.737,2.222,0],[k*.737,.379,-.196],.019,4)
    w.bar(iron,[k*.737,2.222,0],[k*.737,.848,.219],.016,4)
    if(!detail)continue
    const f=unit(g,{x:w.x+k*1.435*w.cos,z:w.z+k*1.435*w.sin},Math.PI*.5)
    for(const y of [.687,1.697]){
      diamond(f,0,y,0,.516,.064)
      diamond(f,0,y,0,.299,.058)
      for(const q of [-1,1]){
        diamond(f,q*.422,y,0,.146,.039)
        diamond(f,0,y+q*.409,0,.141,.032)
      }
    }
    for(const j of [-1,1])w.box(iron,k*1.436,1.21,j*.319,.039,2.024,.033)
  }
  w.box(iron,0,2.268,0,3.022,.186,1.307)
  w.box(wood,0,2.194,0,2.846,.052,1.325)
  w.box(iron,0,2.387,0,3.133,.06,1.363)
  if(detail)for(let k=-4;k<=4;k++)w.box(0x885827,k*.31,2.161,0,.032,.029,1.336)
}
function arch(g,p,detail){
  const w=unit(g,p,Math.PI*.5),H=1.734,R=2.186
  for(const k of [-1,1]){
    const x=k*R
    w.box(iron,x,.096,0,.344,.195,.369)
    for(const a of [-1,1])w.box(iron,x+.096*a,H*.5,0,.048,H,.125)
    if(detail)for(let j=0;j<7;j++)diamond(w,x,.304+j*.218,0,.116,.031)
  }
  const n=detail?22:14
  w.ring(iron,0,H,.034,R+.122,R+.079,n,0,Math.PI)
  w.ring(iron,0,H,.034,R-.079,R-.119,n,0,Math.PI)
  const q=(a,r,d)=>w.point(Math.cos(a)*r,H+Math.sin(a)*r,d)
  for(let j=0;j<n;j++){
    const a=j*Math.PI/n,b=(j+1)*Math.PI/n
    w.batch.quad(iron,q(a,R+.119,-.062),q(b,R+.119,-.062),q(b,R+.119,.061),q(a,R+.119,.061))
  }
  if(!detail)return
  for(let i=0;i<31;i++){
    const a=i*Math.PI/31,b=(i+.5)*Math.PI/31,c=(i+1)*Math.PI/31
    for(const k of [-1,1]){
      const r=R+k*.106,s=R+k*.071
      w.batch.quad(iron,q(a,R,.025),q(b,r,.025),q(b,s,.025),q(a,R-.026*k,.025))
      w.batch.quad(iron,q(b,r,.025),q(c,R,.025),q(c,R-.026*k,.025),q(b,s,.025))
    }
  }
}
function light(g,p,detail){
  const w=unit(g,p)
  w.cylinder(iron,0,0,0,.089,4.173,.058,6)
  w.cylinder(0x545047,0,0,0,.146,.539,.111,6)
  if(detail)w.bar(iron,[0,3.837,0],[0,4.429,0],.039,4)
  for(const k of [-1,1]){
    const x=k*.537
    if(detail){
      w.bar(iron,[0,4.037,0],[x*.35,4.33,0],.031,4)
      w.bar(iron,[x*.35,4.33,0],[x*.764,4.33,0],.031,4)
      w.bar(iron,[x*.764,4.33,0],[x,4.171,0],.031,4)
      w.bar(iron,[x,4.19,0],[x,3.971,0],.029,4)
    }else w.bar(iron,[0,4.182,0],[x,3.994,0],.048,4)
    w.cylinder(0xeee1bc,x,3.584,0,.139,.337,.213,6)
    w.cylinder(iron,x,3.881,0,.251,.169,.074,6)
    if(detail)w.cylinder(iron,x,3.545,0,.093,.076,.155,6)
  }
  w.box(iron,1.619,.245,0,.657,.493,.591)
  w.box(wood,1.619,.241,0,.663,.403,.604)
  if(detail){
    for(let i=-4;i<=4;i++)w.box(0x70462c,1.619+i*.067,.236,0,.014,.392,.616)
    w.box(iron,1.619,.495,0,.662,.043,.601)
    w.box(0x584538,1.619,.521,0,.592,.023,.541)
    // Planted containers alternate with empty timber boxes.
    if(Math.sin(p.u*2.35)>.09)for(let i=-1;i<=1;i++){
      const x=1.618+i*.116
      w.cylinder(i?0x758943:0x5b8236,x,.518,i*.083,.094,i?.131:.221,.122,5)
      w.cylinder(i?0xa73a42:0xe1b976,x,i?.635:.724,i*.083,.053,.077,.092,4)
    }
  }
}
function glyph(g,u){
  const v=cycleAt(u)
  function trace(x,y,X,Y,r=.046){
    strip(g,'stripes',white,parkPoint(u+x,v+y),parkPoint(u+X,v+Y),r,.0193)
  }
  for(const c of [-.514,.514]){
    for(let i=0;i<11;i++){
      const a=i*Math.PI*2/11,b=(i+1)*Math.PI*2/11
      trace(c+Math.cos(a)*.292,Math.sin(a)*.292-.194,c+Math.cos(b)*.292,Math.sin(b)*.292-.194,.055)
    }
    trace(c,-.194,-.015,-.129)
  }
  trace(-.514,-.194,-.237,.27);trace(-.237,.27,.273,.27)
  trace(.274,.27,-.015,-.129);trace(-.015,-.129,-.237,.27)
  trace(-.355,.27,-.145,.27,.087);trace(.514,-.194,.266,.452)
  trace(.266,.452,.459,.452);trace(.459,.452,.456,.34)
}
const cuts=[-318.47,-311.1,-263.78,-214,-154.51,-96,-51,-34.9,0,51.58,87.46,124,155.48,204]
export function parkway(g,x,z,within,detail){
  const a=g.world.sites.parkway
  if(!a||x<1130||x>1510||z< -440||z>258)return
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i],u=(l+r)*.5,p=parkPoint(u,.38)
    if(!within(p.x,p.z))continue
    slab(g,p,r-l+.009,8.398,0xe1ceba,-.002)
    strip(g,'paving',0xb7a58d,parkPoint(l,-3.718),parkPoint(r,-3.718),.174,.001)
    if(i===1)continue
    const line=(mat,color,v,w,h)=>strip(g,mat,color,parkPoint(l,cycleAt(l)+v),parkPoint(r,cycleAt(r)+v),w,h)
    line('paving',0xca5a4d,0,2.21,.004)
    for(const k of [-1,1])line('stripes',white,k*1.088,.083,.01)
    if(detail&&r-l>14)glyph(g,l+4.152)
  }
  // The access lane shares a paved apron with the shops. Keep the
  // cross paths at their own height instead of painting grass between
  // the cycling strip and the OSM road centreline.
  for(let u=-302;u<196;u+=43){
    const end=Math.min(u+43,196),p=parkPoint((u+end)*.5,8.489)
    if(within(p.x,p.z)){
      strip(g,'tar',0xddd8d3,parkPoint(u,8.489),parkPoint(end,8.489),8.263,-.024)
      strip(g,'paving',0xc7b19c,parkPoint(u,12.531),parkPoint(end,12.531),3.29,-.019)
      strip(g,'paving',edge,parkPoint(u,4.524),parkPoint(end,4.524),.174,.0012)
    }
  }
  for(const s of a.seats)if(within(s.x,s.z)){
    const width=s.swing?5.485:4.171
    const p=parkPoint(s.u,(s.v-4.471)*.5)
    slab(g,p,width,Math.abs(s.v+4.471)+3.218,0xcebbab,-.005)
    if(detail)slab(g,s,s.swing?3.619:2.297,1.083,0x948778,-.003)
  }
  for(const p of a.lights)if(within(p.x,p.z))light(g,p,detail)
  for(const p of a.arches)if(within(p.x,p.z))arch(g,p,detail)
  if(!detail)return
  for(const p of a.beds)if(within(p.x,p.z)){
    // Slender granite edging and bark mulch along the shrub row.
    const w=unit(g,p)
    w.box(edge,0,-.021,0,4.601,.132,1.476)
    w.box(0x665342,0,.013,0,4.417,.075,1.315)
  }
  for(const u of driveways){
    const p=parkPoint(u,cycleAt(u))
    if(!within(p.x,p.z))continue
    for(const k of [-1,1])for(let i=-3;i<=3;i++){
      const x=u+i*.689,d=cycleAt(x)+k*1.054
      strip(g,'stripes',white,parkPoint(x-.207,d),parkPoint(x+.207,d),.173,.029)
    }
  }
}
