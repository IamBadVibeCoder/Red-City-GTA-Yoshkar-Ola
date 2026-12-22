// The Park bridge has two existing paths under its approaches. The
// seasonal crossing in Ширяйково has boats sailing on the water
// under the raised middle. Keep three levels distinct in world space.
const clamp=(t,a,b)=>Math.max(a,Math.min(t,b))
const abs=Math.abs
export const parkRise=3.56,parkSteps=23
export const floatLevel=-2.82,archLevel=-1.047,archSteps=10
export const floatCenter=25.3
export const parkLandings=[8.93,101.18]
export const pontoonT=[0,9.82,15.87,18.79,21.8,28.8,31.81,34.72,40.86]
export function parkStair(t,L){
  const first=t<L*.5
  const d=first?t:L-t
  const run=first?7.77:7.94
  // Two short landings in the flight. The straight strips on the east
  // edge are sloped wheel channels, kept flush with the landings.
  const gap=.694,step=(run-2*gap)/parkSteps
  let k=d
  for(const n of [8,16])k-=clamp(k-step*n,0,gap)
  return clamp(k/step,0,parkSteps)
}
export function parkT(step,L,side){
  let t=step*((side?7.94:7.77)-1.388)/parkSteps
  if(step>=8)t+=.694
  if(step>=16)t+=.694
  return side?L-t:t
}
export function parkLevel(t,L,surface=false,v=0){
  if(t<=0||t>=L)return 0
  if(t<parkLandings[0]||t>parkLandings[1]){
    let k=parkStair(t,L)
    if(surface&&k>0&&k<parkSteps&&abs(k-8)>.0001&&abs(k-16)>.0001){
      if(abs(v-1.42)<.151||abs(v-2.116)<.151)return parkRise*k/parkSteps+.084
      k=Math.floor(k)+.5
    }
    return parkRise*k/parkSteps
  }
  const u=(t-parkLandings[0])/(parkLandings[1]-parkLandings[0])
  return parkRise+.89*4*u*(1-u)
}
export function floatHeight(t,surface=false,v=0){
  const a=abs(t-floatCenter)
  if(a<3.5)return archLevel
  if(a<6.51){
    const d=(a-3.5)*archSteps/3.01
    const k=surface&&abs(v)<.883?Math.floor(d)+.5:d
    return archLevel+(floatLevel-archLevel)*k/archSteps
  }
  if(t<15.87)return floatLevel*clamp((t-9.82)/6.05,0,1)
  if(t>34.72)return floatLevel*clamp((40.86-t)/6.14,0,1)
  return floatLevel
}
export const nearParkBridge=(x,z)=>x>427&&x<541&&z>781&&z<840
export const nearPontoon=(x,z)=>x>1195&&x<1248&&z>1836&&z<1849
const beneath=t=>t>parkLandings[0]&&t<15.37||t>94.9&&t<parkLandings[1]
const along=(b,x,z)=>(x-b.x0)*b.c+(z-b.z0)*b.s
const across=(b,x,z)=>(z-b.z0)*b.c-(x-b.x0)*b.s
// A wheel can reach the first riser before the frame centre reaches
// the tagged line. Never use this margin on the paths below it.
export function localFlight(w,x,z){
  const id=nearParkBridge(x,z)?138:nearPontoon(x,z)?12085:0
  const b=id&&w.sites?.localSpans?.[id]
  if(!b||abs(across(b,x,z))>b.right)return false
  const t=along(b,x,z)
  return b.pontoon?t>8.61&&t<42.1:t> -1.12&&t<=8.91||t>b.length-9.07&&t<b.length+1.12
}
// Ease the shoulder camera in before the narrow flight. The original
// ground may belong to a person walking beneath the Park bridge.
export function bridgeView(w,p){
  const {x,z,ground}=p
  const id=nearParkBridge(x,z)?138:nearPontoon(x,z)?12085:0
  const b=id&&w.sites?.localSpans?.[id]
  if(!b||p.swimming)return 0
  const t=along(b,x,z)
  if(abs(ground-b.deck(t))>.32)return 0
  const d=b.pontoon?Math.min(t-9.82,40.86-t):Math.min(t,b.length-t)
  const mix=clamp(Math.min((d+4.41)/4.41,(b.right+2.8-abs(across(b,x,z)))/2.8),0,1)
  return mix*mix*(3-2*mix)
}
export function bridgeOffset(w,p,sx,cz,offset,mix){
  const b=w.sites.localSpans[nearPontoon(p.x,p.z)?12085:138]
  const v=across(b,p.x,p.z),delta=offset*(b.c*sx-b.s*cz)
  // Keep the following camera on the walking side of the rail as the
  // deck turns downwards behind the player. Do not swivel an aimed view.
  if(Math.abs(delta)<.002)return offset
  const safe=(b.right-.438-Math.sign(delta)*v)/Math.abs(delta)
  return offset*(1-mix+mix*clamp(safe,0,1))
}
export function localWalk(w,x,z,previous,surface){
  const id=nearParkBridge(x,z)?138:nearPontoon(x,z)?12085:0
  const b=id&&w.sites.localSpans?.[id]
  if(!b)return 0
  const t=along(b,x,z),v=across(b,x,z)
  if(t<=0||t>=b.length||abs(v)>b.width*.5+.017)return 0
  if(id===138&&previous<1.6&&beneath(t))return 0
  return (id===138?parkLevel(t,b.length,surface,v):floatHeight(t,surface,v))+(surface?.026:0)
}
export function parkCeiling(w,x,z,ground){
  const b=w.sites.localSpans?.[138]
  if(!b||ground>=1.6||abs(across(b,x,z))>b.width*.5+.18)return Infinity
  const t=along(b,x,z)
  return beneath(t)?b.deck(t)-.953:Infinity
}
export function localSolid(w,x,y,z){
  const b=w.sites.localSpans?.[nearPontoon(x,z)?12085:138]
  if(!b)return null
  const t=along(b,x,z),v=abs(across(b,x,z))
  if(t<=0||t>=b.length||v>b.right+.474)return null
  const h=b.deck(t)
  if(!b.pontoon)for(const a of b.joints){
    const d=abs(a-t),top=b.deck(a)
    if(v<2.77&&d<1.17&&y<top-.48)return true
    if(d<.682&&v>b.right-.107&&y<=top+10.53)return true
    if(d<.351&&y>=top+8.41-v*.182&&y<=top+9.26)return true
  }
  if(v>b.right+.144)return null
  if(!b.pontoon&&y<h-.953&&(beneath(t)||t>15.37&&t<94.9))return y<=-3.2||y<0&&!w.submerged?.(x,z)
  if(b.pontoon&&t>9.82&&t<40.86&&y<h-.251)return y<=-3.2
  if(y<=h+.026)return true
  return localLimit(w,x,z,.024,h,y)
}
export function localLimit(w,x,z,r,ground,rayHeight){
  const b=w.sites.localSpans?.[nearPontoon(x,z)?12085:138]
  if(!b)return false
  const t=along(b,x,z),v=abs(across(b,x,z))
  if(t< -r||t>b.length+r||v>b.right+r+1.6)return false
  const h=b.deck(t)
  if(b.pontoon&&rayHeight<0&&rayHeight<h-.289&&t>9.82&&t<40.86)return false
  if(!b.pontoon){
    if(ground<1.6&&beneath(t)&&(!rayHeight||rayHeight<h-.972))return false
    for(const a of b.joints){
      if(abs(t-a)<1.17+r&&v<2.77+r&&ground<h-.56&&(!rayHeight||rayHeight<h-.48))return true
      if(abs(t-a)<.68+r&&abs(v-b.right-.168)<.283+r&&(!rayHeight||rayHeight<h+10.41))return true
    }
    if(t<.51-r||t>b.length-.51+r)return false
    if(abs(Math.min(t, b.length-t)-(t<b.length*.5?4.699:4.869))<.402+r&&
       abs(v-b.right-.171)<.255+r&&(!rayHeight||rayHeight<h+.387))return true
  }else if(t<.78-r||t>b.length-1.58+r)return false
  const stair=!b.pontoon&&(t<7.77||t>b.length-7.94)
  return abs(v-b.right)<r+(b.pontoon?.079:.095)&&(!rayHeight||rayHeight<h+(stair?.145:1.14))
}
export function localWater(b,t,v,r){
  if(b.pontoon&&abs(abs(t-floatCenter)-6.3)<1.07+r&&abs(v)<2.57+r)return 0
  if(!b.pontoon)for(const a of b.joints)if(abs(t-a)<1.17+r&&abs(v)<2.77+r)return 0
  if(abs(v)>b.right+r+.164)return Infinity
  if(b.pontoon){
    // Leave the full 1.90 m opening beneath the bridge. The stair floats
    // are wider than the walkway at the feet of the raised section.
    return abs(t-floatCenter)<3.5-r?1.90:0
  }
  return b.deck(t)+3.2-.953
}
export function localSpans(w,layer,crossing){
  const spans=w.sites.localSpans={}
  for(const id of [138,12085]){
    const r=w.roads[id],pontoon=id===12085
    if(!r?.bridge||r.name!==(pontoon?'Понтонный мост':'Парковый мост'))continue
    const half=pontoon?1:2.325,b=crossing(r,id,-half,half,false)
    const deck=pontoon?t=>floatHeight(t):t=>parkLevel(t,b.length)
    const joints=pontoon?[0,21.8,28.8,b.length]:[16.54,93.73]
    Object.assign(b,{walk:true,local:true,first:0,last:0,rise:0,pontoon,joints,deck})
    r.shortSpan=id
    r.width=b.width
    layer.insert(b,b.x0,b.z0,r.p.at(-2),r.p.at(-1),6)
    spans[id]=b
  }
}
