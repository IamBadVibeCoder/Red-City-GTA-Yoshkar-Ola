import {locomotive} from './locomotive.js'
import {Wall} from './masonry.js'
import {stationBridge} from './overpass.js'
import {drawViaducts} from './rail-heights.js'
import {platformFurniture} from './rail-furniture.js'
import {railPanels} from './rail-panels.js'
const railHeight=.061
const iron=0x5d5249, edge=0xb3ada1

function deck(g,s,detail){
  const w=new Wall(g.use('plain'),s.x,s.z,s.angle)
  const length=s.len
  w.box(0x756f69,0,-.418,0,length+.08,.89,4.52)
  for(const k of [-1,1]){
    w.box(0x61584e,0,-.593,1.974*k,length+.078,.81,.298)
    w.box(0x989d9a,0,1.14,k*2.17,length+.04,.083,.061)
    w.box(0x666d6e,0,.485,k*2.17,length+.04,.051,.048)
    if(detail){
      const n=Math.ceil(length/2.87)
      for(let j=0;j<=n;j++)w.box(0x6a6964,length*(j/n-.5),.58,2.17*k,.072,1.119,.061)
    }
  }
  if(s.offset>.1&&s.bridge===87986425){
    w.box(0x948977,-length*.5,-2.337,0,2.411,3.98,4.342)
    w.box(0x68675f,-length*.5,-1.02,0,2.774,.555,4.714)
  }
}
function track(g,s,detail){
  const high=g.world.trackHeight
  const raised=high&&(high.call(g.world,s.x,s.z)||high.call(g.world,s.a.x,s.a.z)||high.call(g.world,s.b.x,s.b.z))
  const n=raised?Math.ceil(s.len/3.6):1
  const y=raised?-.015:s.bridge?.031:-.017
  const steel=detail&&g.use('details'),top=y+railHeight
  const h=s.halfWidth
  if(s.bridge&&!raised)deck(g,s,detail)
  for(let i=0;i<n;i++){
    const l=i*s.len/n-.031,r=(i+1)*s.len/n+.031
    const a=(s.offset+l)/4.8,b=(s.offset+r)/4.8
    const h0=raised?g.world.trackHeight(s.a.x+s.dx*l,s.a.z+s.dz*l):0
    const h1=raised?g.world.trackHeight(s.a.x+s.dx*r,s.a.z+s.dz*r):0
    const p=(u,t,y)=>[s.a.x+s.dx*t-s.dz*u,y+(t===l?h0:h1),s.a.z+s.dz*t+s.dx*u]
    g.use('ballast').quad(0xffffff,p(-h,l,y),p(h,l,y),p(h,r,y),p(-h,r,y),[0,a,1,a,1,b,0,b])
    if(!detail)continue
    for(const side of [-.76,.76]){
      const u=side-.038,v=side+.038
      steel.quad(edge,p(u,l,top),p(v,l,top),p(v,r,top),p(u,r,top))
      for(const k of [u,v])steel.quad(iron,p(k,l,y),p(k,r,y),p(k,r,top),p(k,l,top))
    }
  }
}

function passenger(g,s,detail){
  const main=s.platform===116231142
  const island=s.platform===833816192
  const stop=s.platform===839837611
  const y=main?.078:.073
  const p=(t,u,h=y)=>{
    const d=t===0?-.086:s.len+.086
    return [s.a.x+s.dx*d-s.dz*u,h,s.a.z+s.dz*d+s.dx*u]
  }
  const a=s.a.w,b=s.b.w,v0=s.offset/4.27,v1=(s.offset+s.len)/4.27
  const color=main?0xd4c9bd:stop?0x9b9792:0xb4aea3
  g.use(main||stop?'paving':'tar').quad(color,p(0,-a),p(0,a),p(1,b),p(1,-b),
    [-a/4.27,v0,a/4.27,v0,b/4.27,v1,-b/4.27,v1])
  const batch=g.use('plain')
  for(const k of [-1,1]){
    if(main&&k===1)continue
    const outside=k===(s.platform===834183720||s.platform===1274673764||s.platform===1274673760?-1:1)
    const l=a*k,r=b*k
    batch.quad(0xd3cabb,p(0,l,-.11),p(1,r,-.11),p(1,r),p(0,l))
    if(!main&&!island&&outside)continue
    batch.quad(0xddd8c9,p(0,l,y+.004),p(1,r,y+.004),p(1,r-k*.122,y+.004),p(0,l-k*.122,y+.004))
    if(!stop)batch.quad(0xf4cc57,p(0,l-k*.321,y+.008),p(1,r-k*.321,y+.008),p(1,r-k*.47,y+.008),p(0,l-k*.47,y+.008))
  }
  if(stop&&detail)for(let t=1.38;t<s.len;t+=1.38){
    const x=s.a.x+s.dx*t,z=s.a.z+s.dz*t
    batch.box(0x726d60,x,y+.002,z,.017,.007,2*(a+(b-a)*t/s.len),s.angle)
  }
}

function crossing(g,{x,z}){
  const h=g.world.nearest(x,z,3.42)
  if(!h)return
  const w=new Wall(g.use('details'),x,z,Math.atan2(h.s.dz,h.s.dx))
  const d=h.s.r.width*.5+1.031
  for(const k of [-1,1]){
    const u=k*6.311,v=-k*d
    const [X,,Z]=w.point(u,0,v)
    if(g.world.blocked(X,Z,.61)||g.world.rail(X,Z,.37))continue
    w.cylinder(0x757675,u,.012,v,.064,3.145,.048,5)
    w.box(0x343b3c,u,1.376,v,.209,.591,.487)
    for(const sign of [-1,1]){
      const arm=(color,m,r,off)=>w.bar(color,[u+off,2.846-.358*m,v-.629*sign*m],
        [u+off,2.846+.358*m,v+.629*sign*m],r,4)
      arm(0xcc392a,1,.112,0)
      arm(0xf9eed6,.91,.059,k*.087)
      w.box(0x252928,u,1.984,v+.19*sign,.263,.346,.34)
      w.box(0xae3f36,u+.137*k,1.984,v+.19*sign,.029,.193,.193)
    }
  }
}
function bumper(g,{x,z}){
  const s=g.world.layers.railGround.at(x,z).find(a=>!a.platform&&(
    a.a.x===x&&a.a.z===z||a.b.x===x&&a.b.z===z))
  if(!s||g.world.blocked(x,z,.42))return
  const w=new Wall(g.use('details'),x,z,s.angle+(s.a.x===x&&s.a.z===z?0:Math.PI))
  const lift=g.world.trackHeight?.(x,z)||0
  if(lift)w.point=(u,h,d=0)=>Wall.prototype.point.call(w,u,h+lift,d)
  for(const k of [-.76,.76]){
    w.bar(iron,[0,.025,k],[.139,1.168,k],.107,4)
    w.bar(iron,[1.539,.025,k],[.139,1.128,k],.089,4)
  }
  w.box(0xb8422d,.153,1.059,0,.276,.321,2.474)
  for(const k of [-1,0,1])w.box(0xe4ddca,.157,1.059,k*.816,.291,.33,.323)
}
export function railway(g,x,z,within,detail) {
  drawViaducts(g,x,z,within,detail)
  platformFurniture(g,x,z,within,detail)
  for(const s of g.world.near(x,z,96,'railways')){
    if(!within(s.x,s.z))continue
    if(s.roadRail)levelCrossing(g,s.roadRail,detail)
    else if(s.platform)passenger(g,s,detail)
    else if(s.crossing){if(detail)crossing(g,s)}
    else if(s.buffer){if(detail)bumper(g,s)}
    else track(g,s,detail)
  }
  stationBridge(g,within,detail)
  const engine=g.world.sites.locomotive
  if(engine&&within(engine.x,engine.z))locomotive(g,engine,detail)
}

function levelCrossing(g,c,detail){
  const w=new Wall(g.use('details'),c.x,c.z,Math.atan2(c.dz,c.dx))
  const width=c.width
  // Steel rails remain visible within the rubber panels.
  railPanels(g,c,detail)
  for(const k of [-1,1]){
    w.box(0xe4ddca,k*c.stop,.031,0,.33,.018,width*.93)
    if(c.kind)w.box(0xe5e0d9,k*(c.stop+2.45),.031,0,4.9,.018,.104)
  }
  for(const p of c.posts){
    const wall=new Wall(g.use('details'),p.x,p.z,p.angle)
    wall.cylinder(0x787777,0,.024,0,.076,3.717,.063,7)
    wall.box(0x797771,0,.428,0,.233,.847,.223)
    for(const k of [-1,1]){
      const arm=(color,m,r,off)=>wall.bar(color,[-.684*m,3.237-.377*k*m,off],
        [.684*m,3.237+.377*k*m,off],r,4)
      arm(0xbe3527,1,.141,.064)
      arm(0xffefd7,.927,.076,.155)
      if(!c.kind)continue
      wall.box(0x2d2927,0,2.25,0,.716,.107,.116)
      wall.box(0x262524,k*.299,2.238,.073,.457,.478,.197)
      wall.box(0x52241c,k*.299,2.238,.179,.257,.244,.045)
      wall.box(0x272324,k*.299,2.445,.244,.459,.048,.224)
    }
    if(detail)for(let i=0;i<2;i++)wall.box(0xefe9d2,0,.171+i*.366,0,.237,.148,.229)
  }
}
