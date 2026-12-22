import {localWater} from './local-spans.js'
import {coffeeInWater,nearCoffeePier} from './coffee-pier.js'
import {nearDock,dockInWater} from './bruges-dock.js'
import {localBanks} from './foreshore.js'
import {byLanding,stageLocal} from './landing-stage.js'
import {railRiver,railPiers,pierOffsets} from './rail-heights.js'
const {abs,max,min}=Math

// Clear height is measured from the surface, even where an upper deck
// is flagged as walkable. Dimensions match render/river-bridges.js.
export const surfaceY=-3.2
export function spanClearance(w,x,z,r=0){
  let limit=Infinity
  if(w.sites?.viaducts&&x>2240-r&&x<2408+r&&z>3036-r&&z<3140+r){
    const t=railRiver.t(x,z),v=railRiver.v(x,z)
    if(t>14-r&&t<174.36+r&&v>=-4.537-r&&v<=2.307+r){
      limit=railRiver.top-.797-surfaceY
      for(const u of railPiers){
        if(abs(t-u)>1.41+r)continue
        for(const d of pierOffsets)if((t-u)**2+(v-d)**2<(1.387+r)**2)return 0
        limit=min(limit,4.006-surfaceY)
      }
    }
  }
  for(const b of w.layers.riverDeck?.at(x,z)||[]){
    const dx=x-b.x0,dz=z-b.z0,t=dx*b.c+dz*b.s,v=dz*b.c-dx*b.s
    if(t< -1.65-r||t>b.length+1.65+r)continue
    if(b.local){
      limit=min(limit,localWater(b,t,v,r))
    }else if(b.walk){
      if(abs(v)>.665*b.width+r)continue
      const theatre=b.id===4557
      for(const joint of b.joints){
        const edge=!joint||joint===b.length
        if(abs(t-joint)<(edge?1.62:1.215)+r&&abs(v)<r+b.width*(edge?.58:theatre?.665:.395))return 0
      }
      if(abs(v)<r+b.width*.5){
        const end=min(abs(t-b.joints[1]),abs(t-b.joints[2]))
        const thickness=theatre?.78+max(0,1.49-end*.18):.65+max(0,.84-end*.168)
        limit=min(limit,b.deck(t)-surfaceY-thickness)
      }
    }else if(v>=b.left-r&&v<=b.right+r){
      // Follow both spans of the divided road and all four supports
      // on the central bridge, including its set-back abutments.
      const central=b.id===92
      limit=min(limit,b.deck(t,v)-surfaceY-(central?1.056:1.324))
      for(let j=central?0:1;j<b.joints.length-(central?0:1);j++){
        const d=abs(t-b.joints[j])
        if(b.id===117){
          if(d*d+(abs(v)-3.611)**2<(.764+r)**2)return 0
        }else if(d<1.32+r){
          const end=central&&(!j||j===b.joints.length-1)
          for(const sign of [-1,1]){
            const edge=sign<0?b.left:b.right
            const inner=b.median+sign*(b.gap||0)*.5
            const width=abs(edge-inner)
            if(abs(v-(inner+edge)*.5)<width*(end?.476:.408)+r)return 0
          }
        }
      }
    }
  }
  return limit
}

export function pierInWater(w,x,z,r=0){
  if(w.sites?.brugesDock&&nearDock(x,z)&&dockInWater(x,z,r))return true
  if(w.sites?.coffeePier&&nearCoffeePier(x,z)&&coffeeInWater(x,z,r))return true
  if(!w.sites?.pier||!byLanding(x,z))return false
  const {u,d}=stageLocal(x,z)
  return d> -13.27-r&&d<4.8+r&&u> -22.47-r&&u<24.52+r
}
export function navigable(w,x,z,r=.29,height=.64){
  const e=w.extent
  if(e&&(x<=e.left+r||x>=e.right-r||z<=e.top+r||z>=e.bottom-r))return false
  return !!w.submerged?.(x,z)&&!pierInWater(w,x,z,r)&&spanClearance(w,x,z,r)>height
}

// Near the natural shoreline continue the bank into the shallows.
// Query neighbouring cells when the walking toe crosses a grid edge.
function depthAt(w,x,z,cellX,cellZ,limit){
  for(const {s:a,t:b,l,r,top,bottom} of localBanks(w,cellX,cellZ)){
    if(x<l-2.6||x>r+2.6||z<top-2.6||z>bottom+2.6)continue
    const u=b.x-a.x,v=b.z-a.z
    const t=max(0,min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1)))
    const dx=x-a.x-u*t,dz=z-a.z-v*t
    limit=min(limit,dx*dx+dz*dz)
  }
  return limit
}
export function swimDepth(w,x,z){
  const h=2.49
  let d=depthAt(w,x,z,x,z,h*h)
  const dx=x-Math.floor(x/32)*32,dz=z-Math.floor(z/32)*32
  const u=dx<h?-h:dx>32-h?h:0,v=dz<h?-h:dz>32-h?h:0
  if(u)d=depthAt(w,x,z,x+u,z,d)
  if(v)d=depthAt(w,x,z,x,z+v,d)
  if(u&&v)d=depthAt(w,x,z,x+u,z+v,d)
  return min(1.35,.09+.52*Math.sqrt(d))
}
