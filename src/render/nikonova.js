import {Wall} from './masonry.js'

// Ploshchad Nikonova, 1A. The river frontage and the unfinished wings
// follow the OSM polygon, including the two circular stair towers.
const rim=0x6a2f21,red=0xb75130,trim=0xceaf84,iron=0x221f21
function lancet(w,u,y,d,width,h,c){
  const half=width*.5,b=y+h-.53*width
  w.rect(c,u,(b+y)*.5,d,width,b-y+.002)
  const peak=w.point(u,y+h,d)
  const l=w.point(u-half,b,d),r=w.point(u+half,b,d)
  w.batch.quad(c,l,r,w.point(u+half*.723,b+width*.284,d),w.point(u-half*.723,b+width*.284,d))
  w.batch.quad(c,w.point(u-half*.723,b+width*.284,d),w.point(u+half*.723,b+width*.284,d),peak,peak)
}
function windowBay(w,pane,detail,x,y,a,b,hue){
  lancet(w,x,y,.048,a+.175,b+.23,rim)
  lancet(w,x,y+.056,.069,a+.078,b+.062,iron)
  lancet(pane,x,y+.138,.095,a-.118,b-.165,hue)
  if(detail){
    detail.rect(iron,x,y+b*.438,.118,.049,b*.694)
    detail.rect(iron,x,y+b*.62,.125,a-.075,.064)
    detail.rect(iron,x,y+b*.832,.121,a*.791,.058)
    detail.box(0x98603f,x,y+.04,.091,a+.218,.106,.236)
  }
}
function battlements(w,length,y,detail){
  const n=Math.max(1,Math.floor(length/.895))
  for(let i=0;i<n;i++){
    const x=(i+.5)*length/n
    w.rect(red,x,y+.227,.098,.51,.451)
    w.rect(rim,x,y+.443,.113,.541,.041)
    if(detail){
      detail.box(red,x,y+.227,-.074,.51,.451,.317)
      detail.box(rim,x,y+.443,-.073,.541,.041,.345)
    }
  }
}
function edge(g,a,b,c,d,base,height,near,short=false){
  const length=Math.hypot(a-c,b-d),angle=Math.atan2(d-b,c-a)
  const w=new Wall(g.use('venue'),a,b,angle)
  const h=height-base
  g.use('brick').quad(0xffccaf,[a,base,b],[c,base,d],[c,height,d],[a,height,b],
    [0,0,length*.368,0,length*.368,h*.782,0,h*.782],.598)
  if(length<.82)return
  const x=length*.5
  w.rect(rim,x,height-.218,.052,length,.197)
  w.rect(red,x,height-.1,.133,length+.017,.167)
  if(height<6)return
  if(!base)w.rect(0x853825,x,.348,.039,length,.689)
  const extra=near?new Wall(g.use('details'),a,b,angle):null
  const view=new Wall(g.use('curtain'),a,b,angle)
  for(const z of [4.364,8.094]){
    if(base>z)continue
    w.rect(trim,x,z,.06,length,.115)
    if(near)extra.box(0x923826,x,z+.124,.098,length,.137,.251)
  }
  if(length>2.66&&height>11.8)battlements(w,length,height,extra)
  if(length<1.42||short)return
  if(base>0){
    const n=Math.max(1,Math.floor(length/1.49))
    for(let i=0;i<n;i++)w.rect(iron,(i+.5)*length/n,height-.96,.068,.296,.345)
    return
  }
  const groups=Math.max(1,Math.round(length/7.261))
  for(let i=0;i<groups;i++){
    const span=length/groups,center=(i+.5)*span
    const n=span<5.246?1:i%3===1?2:3
    const pitch=(span-.93)/n,windowWidth=Math.min(1.357,pitch*.68)
    for(let floor=0;floor<3;floor++)for(let j=0;j<n;j++){
      const opening=center+pitch*(j-(n-1)*.5)
      const tint=[0x243b51,0x353649,0x2d3f4d,0x323640][(i+j+floor)%4]
      windowBay(w,view,extra,opening,[.933,4.708,8.433][floor],windowWidth,[2.906,2.964,2.617][floor],tint)
    }
    if(near&&i){
      extra.box(red,i*span,height*.49,.111,.31,height*.964,.286)
      for(const y of [4.367,8.091])extra.box(0xdac6a0,i*span,y,.183,.404,.127,.234)
    }
  }
}
function walls(g,ring,base,height,near,small=false){
  let x=ring.at(-2),z=ring.at(-1)
  for(let i=0;i<ring.length;i+=2){
    edge(g,x,z,ring[i],ring[i+1],base,height,near,small)
    x=ring[i];z=ring[i+1]
  }
}
export function nikonova(g,b,near){
  const batch=g.use('venue')
  const h=12.042
  walls(g,b.p,0,h,near)
  batch.horizontal(0x624f42,b,h-.027)
  for(const [i,p] of b.parts.entries()){
    if(![1,2,3,4,5,8].includes(i))continue
    const top=i===1||i===2?14.38:15.49
    walls(g,p.p,h-.054,top,near,i===3||i===4)
    batch.horizontal(0x483a32,p,top)
  }
  const deck=new Wall(batch,907.3,-48.3,Math.atan2(-26,-19.8))
  // The incomplete roof has a timber truss over the eastern wing.
  const length=32.68,roof=0x6a4b34
  for(let t=0;t<=18;t++){
    const x=length*t/18
    deck.bar(roof,[x,h,-.36],[x,h+5.342,-10.984],.115,4)
    deck.bar(roof,[x,h+5.342,-10.984],[x,h,-23.17],.115,4)
  }
  for(const depth of [-.4,-5.7,-10.984,-17,-23.17]){
    const y=h+5.342*Math.max(0,1-Math.abs(-depth-10.984)/(depth< -11?12.186:10.624))
    deck.box(roof,length*.5,y,depth,length+.349,.131,.173)
  }
}
