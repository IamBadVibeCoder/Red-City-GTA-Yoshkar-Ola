import {Wall} from './masonry.js'

// Galvanised enclosure of the northern stairs. Its base, two apertures,
// safety rails inside and roof share the measurements used for collisions.
export function stairHouse(g,p,detail){
  const {x,z,angle,width:w,length:l,top:h}=p
  const body=g.use('plain'),frame=new Wall(body,x,z,angle)
  const trim=0x868986,cover=0xb6b9b8,plinth=0x919187
  function section(u,v,U,V,base=0){
    const len=Math.hypot(U-u,V-v)
    const [a,,b]=frame.point((u+U)/2,0,(v+V)/2)
    const f=new Wall(body,a,b,angle+Math.atan2(V-v,U-u))
    f.box(cover,0,(h+base)/2-.02,0,len+.012,h-base+.084,.18)
    if(base===0)f.box(plinth,0,.147,0,len+.029,.499,.273)
    if(!detail)return
    const n=Math.ceil(len/.72)
    for(let i=0;i<n;i++){
      const X=len*((i+.5)/n-.5)
      f.box(i%8===0?0x727674:0xa6a7a5,X,(h+base)*.5,0,.032,h-base,.205)
    }
    f.box(trim,0,h-.19,0,len+.1,.205,.226)
  }
  for(const s of p.sides)section(...s)
  section(w,22.87,w,26.796,3.519)
  frame.box(cover,2.17,3.336,l,4.114,7.043,.18)
  frame.box(trim,2.17,6.91,l,4.298,.241,.287)
  for(const sign of [-1,1]){
    const pitch=w*sign
    body.quad(0x858680,frame.point(pitch*1.043,h,-.411),frame.point(pitch*1.043,h,l+.415),
      frame.point(0,h+1.382,l+.415),frame.point(0,h+1.382,-.411))
    frame.box(0x615e56,pitch*1.017,h-.05,l/2,.287,.271,l+.842)
  }
  for(const v of [0,l]){
    body.quad(cover,frame.point(-w,h-.009,v),frame.point(w,h-.009,v),
      frame.point(.004,h+1.382,v),frame.point(-.004,h+1.382,v))
    for(const sign of [-1,1])frame.bar(0x62615b,[sign*w*1.04,h-.028,v?v+.389:-.391],[0,h+1.382,v?v+.389:-.391],.097)
  }
  if(!detail)return
  for(const sign of [-1,1]){
    for(const v of [1.029,l*.5,l-1.144]){
      frame.cylinder(0x757570,sign*(w+.118),.08,v,.082,h-.107,.087)
      for(const y of [.37,2.381,7.2,h-.315])frame.cylinder(trim,sign*(w+.118),y,v,.107,.099)
    }
    for(const v of [6.472,19.254]){
      frame.box(0x434844,sign*(w+.113),h-1.356,v,.06,.645,2.417)
      for(let j=0;j<7;j++)frame.box(trim,sign*(w+.161),h-1.626+j*.091,v,.061,.038,2.456)
    }
    frame.box(trim,w,1.738,24.833+sign*1.96,.307,3.587,.164)
  }
  frame.box(0x375469,w+.057,3.609,24.833,.211,.429,3.277)
  const [a,,b]=frame.point(w+.17,3.609,24.833)
  g.sign('Переход на платформы',a,3.609,b,frame.cos,frame.sin,3.208,.405,'#375469')
  for(const v of [4,12,20])frame.box(0xfaf2d7,0,h-.56,v,2.618,.121,.279)
}

export function verge(g,points){
  const b=g.use('details')
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],[X,Z]=points[(i+1)%points.length]
    const len=Math.hypot(X-x,Z-z),angle=Math.atan2(Z-z,X-x)
    b.box(i%2?0xd4cdc0:0xc2bdb2,(x+X)/2,.043,(z+Z)/2,len-.008,.177,.169,angle)
  }
}
