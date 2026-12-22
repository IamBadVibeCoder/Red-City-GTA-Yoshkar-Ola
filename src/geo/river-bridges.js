import {localSpans,localWalk,nearParkBridge,nearPontoon} from './local-spans.js'
import {roadProfile,roadDeck,deckSkin} from './road-deck.js'
import {railWalkY,railZone,flightY} from './rail-heights.js'

// River crossings retain the OSM road graph, including both carriageways
// and the approaches. Distances are measured along the first mapped way.
const walkers=[
  [3045,'Воскресенский мост',4.5,12.83,11.73,1.278,.789,0xe88943],
  [4242,'Гоголевский мост',5.2,12.61,11.57,1.278,.746,0x24cf76],
  [4557,'Театральный мост',8,0,0,0,1.438,0xdbeeff]
]
const traffic=[
  [92,'Центральный мост',[4582,3528,5732],-26.089,7.982],
  [2618,'Вознесенский мост',[2620,4599,3527],-26.936,7.166],
  [117,'Вараксинский мост',[10797,10801],-7.632,7.143]
]
const clamp=(x,a,b)=>x<a?a:x>b?b:x
export const treadCount=13
function crossing(r,id,left,right,primary=true){
  const [x0,z0]=r.p,x1=r.p.at(-2),z1=r.p.at(-1),length=Math.hypot(x1-x0,z1-z0)
  const c=(x1-x0)/length,s=(z1-z0)/length,angle=Math.atan2(s,c)
  const at=(t,v=0)=>({x:x0+t*c-s*v,z:z0+t*s+c*v})
  const {x,z}=at(length*.5,(left+right)*.5)
  if(primary)r.river=id
  return {x,z,x0,z0,c,s,at,length,angle,id,name:r.name,left,right,width:right-left,lamps:[],underlights:[],ramps:[],rails:[]}
}
function rail(w,b,t,v,u,q,top,r=.064){
  const a=b.at(t,v),d=b.at(u,q),len=Math.hypot(u-t,q-v)
  if(len<=.03)return
  const s={a,b:d,len,dx:(d.x-a.x)/len,dz:(d.z-a.z)/len}
  w.layers.fixed.insert({s,r,top,riverBridge:b.id},a.x,a.z,d.x,d.z,5.24)
  b.rails.push({t,v,u,q,top})
}
function ramp(w,b,side){
  // The mapped switchbacks run down the opposite side of the main stair
  // at either end of Gogol's bridge. Level corners join three sloping runs.
  const sign=side?1:-1,end=side?b.length:0
  const points=[[0,2.62],[0,3.717],[10.78,3.717],[10.78,6.292],[0,6.292],[0,8.867],[side?11.607:15.423,8.867]]
  let height=b.rise
  const at=(u,v)=>[end+sign*u,sign*v]
  const Y=[b.rise,b.rise,b.rise*2/3,b.rise*2/3,b.rise/3,b.rise/3,0]
  for(let i=1;i<points.length;i++){
    const [t,v]=at(...points[i-1]),[u,q]=at(...points[i])
    const flat=t===u,lo=Math.min(t,u),hi=Math.max(t,u),a=Math.min(v,q),c=Math.max(v,q)
    const h=Y[i],s={t,v,u,q,lo:lo-1,hi:hi+1,a:a-1,c:c+1,start:height,end:h,flat}
    b.ramps.push(s)
    height=h
  }
  const f=(t,v,u,q,h)=>rail(w,b,...at(t,v),...at(u,q),h+1.009,.046)
  f(-1,2.62,-1,4.717,b.rise)
  f(-1,4.717,9.78,4.717,b.rise)
  f(1,2.717,11.78,2.717,b.rise)
  f(11.78,2.717,11.78,7.292,b.rise*2/3)
  f(9.78,4.717,9.78,5.292,b.rise*2/3)
  f(-1,5.292,9.78,5.292,b.rise*2/3)
  f(-1,5.292,-1,9.867,b.rise/3)
  f(1,7.292,11.78,7.292,b.rise*2/3)
  f(1,7.292,1,7.867,b.rise/3)
  f(1,7.867,points.at(-1)[0],7.867,b.rise/3)
  f(-1,9.867,points.at(-1)[0],9.867,b.rise/3)
}
function walk(w,layer,r,[id,name,width,first,last,rise,crown,color]){
  const b=crossing(r,id,-width*.5,width*.5),L=b.length
  const theatre=id===4557,gogol=id===4242
  const joints=theatre?[0,L*.5-42,L*.5+42,L]:[0,L*.308,L*.692,L]
  const deck=t=>{
    if(t<0||t>L){
      const a=t<0?first:last
      if(!a)return 0
      return rise*clamp((a-(t<0?-t:t-L)-.63)/(a-1.955),0,1)
    }
    const u=t*2/L-1
    return rise+crown*(1-u*u)
  }
  Object.assign(b,{walk:true,first,last,rise,crown,color,joints,deck})
  r.width=width
  if(!theatre)for(const p of [first,last]){
    const end=p===first?0:L
    const q=b.at(end),link=w.near(q.x,q.z,3,'segments').find(s=>s.r.type==='steps'&&Math.abs(s.len-p)<.24&&
      Math.min(Math.hypot(s.a.x-q.x,s.a.z-q.z),Math.hypot(s.b.x-q.x,s.b.z-q.z))<.2)
    if(link)link.r.spanApproach=true
  }
  if(gogol){
    ramp(w,b,false);ramp(w,b,true)
    b.rampRails=b.rails.slice()
    for(const start of [45742,46184])for(let i=start;i<=start+6;i++){
      const link=w.segments[i]
      if(link?.r.type==='footway'&&Math.hypot(link.a.x-b.x,link.a.z-b.z)<74)
        link.r.spanApproach=true
    }
  }
  for(const sign of [-1,1]){
    const v=sign*(width*.5+.047)
    const a=theatre?2.36:gogol&&sign===-1?1.031:0
    const z=L-(theatre?2.86:gogol&&sign===1?1.031:0)
    // Short rail sections follow the gradient for projectile/camera tests.
    const n=Math.ceil((z-a)/7.1)
    for(let i=0;i<n;i++){
      const t=a+(z-a)*i/n,u=a+(z-a)*(i+1)/n
      rail(w,b,t,v,u,v,deck((t+u)*.5)+(theatre?1.321:1.126),theatre?.163:.064)
    }
    if(!theatre){
      for(const end of [0,L]){
        const start=end?last:first,k=end?1:-1
        const gap=gogol&&sign===k?1.035:0
        for(let i=0;i<5;i++){
          const t=end+k*(gap+(start-gap)*i/5),u=end+k*(gap+(start-gap)*(i+1)/5)
          rail(w,b,t,v,u,v,deck((t+u)*.5)+.976)
        }
      }
      const n=gogol?7:6
      for(let j=0;j<=n;j++){
        const t=2.305+(L-4.61)*j/n
        for(const k of [-1,1])b.lamps.push({...b.at(t+k*.324,v),y:deck(t)+4.238,t,v,k})
      }
    }
    if(theatre){
      for(let j=0;j<8;j++){
        const t=10.63+j*(L-21.26)/7,d=v-sign*1.592
        b.lamps.push({...b.at(t,d),t,v,d,y:deck(t)+5.996,arm:true})
      }
      for(let i=0;i<19;i++){
        const t=4.2+i*(L-8.4)/18
        b.underlights.push({...b.at(t,v),t,v,y:deck(t)-.599,color})
      }
    }else for(const t of joints.slice(1,-1))for(const off of [-3.261,0,3.261]){
      b.underlights.push({...b.at(t+off,v),t:t+off,v,y:deck(t+off)-1.046,color})
    }
  }
  const a=b.at(-first-1),c=b.at(L+last+1)
  layer.insert(b,a.x,a.z,c.x,c.z,13)
  return b
}
export function spanHeight(b,t,v){
  if(Math.abs(v)<=b.width*.5+.164)return b.deck(t)
  if(!b.ramps.length)return 0
  for(const r of b.ramps){
    if(t<r.lo||t>r.hi||v<r.a||v>r.c)continue
    if(r.flat)return r.start
    const d=r.u>r.t?t-r.t:r.t-t
    return r.start+(r.end-r.start)*clamp((d-1)/(Math.abs(r.u-r.t)-2),0,1)
  }
  return 0
}
export function riverHeight(w,x,z,surface=false,previous){
  if(w.sites.viaducts&&railZone(x,z)){
    const y=flightY(w,x,z,previous,surface)
    if(y!=null)return y
  }
  const road=roadDeck(w,x,z,previous)
  if(road){
    const y=road.height(x,z)
    return y&&surface?y+deckSkin:y
  }
  if(nearParkBridge(x,z)||nearPontoon(x,z))return localWalk(w,x,z,previous,surface)
  if(x<545||x>1164||z< -377||z>571)return railZone(x,z)?railWalkY(w,x,z,previous,surface):0
  for(const b of w.layers.walkSpan.at(x,z)){
    const dx=x-b.x0,dz=z-b.z0,t=dx*b.c+dz*b.s,v=dz*b.c-dx*b.s
    if(Math.abs(v)<10.3&&t>-16.8&&t<b.length+16.8){
      const y=spanHeight(b,t,v)
      if(!surface){if(y)return y;continue}
      if(Math.abs(v)>b.width*.5)return y?y+.042:0
      if(t>=0&&t<=b.length){
        const step=b.length/Math.ceil(b.length/2.5),a=Math.floor(t/step)*step
        return b.deck(a)+(b.deck(a+step)-b.deck(a))*(t-a)/step+.031
      }
      const end=t<0?b.first:b.last,d=t<0?-t:t-b.length
      if(d>end||!end)return 0
      if(d<1.325)return b.rise+.019
      if(d>end-.63)return .031
      if(Math.abs(Math.abs(v)-b.width*.5+.338)<.309)return y+.073
      const q=clamp((d-1.325)/(end-1.955)*treadCount,0,treadCount-.0001)
      const j=Math.floor(q)
      return b.rise*(1-(j+.5)/treadCount)+.024+(q-j>1-.132*treadCount/(end-1.955)?.015:0)
    }
  }
  return 0
}
export function riverDry(w,x,z){
  for(const b of w.layers.riverDeck.at(x,z)){
    const dx=x-b.x0,dz=z-b.z0,t=dx*b.c+dz*b.s,v=dz*b.c-dx*b.s
    if(t>=0&&t<=b.length&&v>=b.left-.095&&v<=b.right+.095)return true
    if(b.walk&&b.rise&&t>-16.8&&t<b.length+16.8&&spanHeight(b,t,v)>0)return true
  }
  return false
}
export function riverIndex(w,Layer){
  // The regional file stores the winter note as part of the pontoon's
  // name. The city recorded its operation in September, before removal
  // on 27 November 2026. Preserve both road geometry and segment IDs.
  const pontoon=w.roads[12085],park=w.roads[138]
  if(pontoon?.bridge&&pontoon.p[0]===1200.3&&pontoon.p[1]===1841.7)
    pontoon.name='Понтонный мост'
  if(park?.bridge&&park.p[0]===432.6&&park.p[1]===789.6)
    park.name='Парковый мост'
  const layer=w.layers.walkSpan=new Layer(),list=w.sites.riverBridges=[]
  for(const spec of walkers){
    const r=w.roads[spec[0]]
    if(r?.bridge&&r.name===spec[1])list.push(walk(w,layer,r,spec))
  }
  const roadBridges=w.sites.roadBridges={}
  for(const [id,name,other,left,right] of traffic){
    const r=w.roads[id]
    if(!r?.bridge||r.name!==name||other.some(i=>!w.roads[i]?.bridge))continue
    const b=crossing(r,id,left,right)
    const L=b.length
    roadBridges[id]=roadProfile(b,[id,...other])
    for(const i of other)w.roads[i].river=id
    // Reserve room for guards on both sides of the mapped sidewalk.
    // The source carries lane counts, widths were an estimate from them.
    if(id===92)w.roads[4582].width=12.3
    if(id===2618)r.width=9.6
    // Collision tops follow the curve in short pieces. The middle of
    // the twin bridge is closed by the barriers on both carriageways.
    const fence=(v,clearance,r,top)=>{
      const n=Math.ceil((L-2*clearance)/5.5)
      const span=(L-2*clearance)/n
      for(let j=0;j<n;j++){
        const a=clearance+span*j
        rail(w,b,a,v,a+span,v,b.deck(a+.5*span,v)+top,r)
      }
    }
    for(const v of [left,right])fence(v,1.743,.069,1.135)
    if(b.median!=null)fence(b.median,1.21,.321+b.gap*.5,.885)
    for(const v of b.outer)fence(v,1.62,.092,.742)
    list.push(b)
  }
  localSpans(w,layer,crossing)
  const decks=w.layers.riverDeck=new Layer()
  for(const b of [...list,...Object.values(w.sites.localSpans)]){
    const a=b.at(-(b.first||0)-4),c=b.at(b.length+(b.last||0)+4)
    decks.insert(b,a.x,a.z,c.x,c.z,Math.max(14,-b.left+1))
  }
}
