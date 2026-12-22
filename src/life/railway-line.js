import {nearest,railPoint,cabPose,trainExits,trainSize} from './railway.js'
import forms from '../geo/railway-data.json' with {type:'json'}

// Follow only connected rail polylines. At Куяр, Аксаматово and Нолька
// the passenger service takes the loop adjacent to the actual platform.
// Numbers reference world.rails from the same regional extract as the city.
// Positive orders use the OSM direction, negative orders run in reverse.
const line=[-164,-161,-178,-165,-20,-15,-187,-186,-14,-21,-50,-49,-78,117,-185,-77,-180,182,-2]
const stops=[
  [11382423794,'92 км',7658.7,11341.2,839837611,1],
  [2002692988,'Куяр',5990.8,8969.3,840891835,-1,1582],
  [325744374,'Йошкар-Ола',-625.5,1372.9,833816192,-1,196],
  [11835510787,'Интеграл',-2316.6,962.7,834183720,1],
  [11835510786,'Аксаматово',-5316.2,557.4,834280986,1,632],
  [11835510772,'Нолька',-13948.3,-3900.8,1274673764,1,1695],
  [11835510759,'Лесная',-14774.4,-8115.4,1274673760,1]
]
const cache=new WeakMap()
// Long survey chords create instantaneous direction changes at a few
// bends. A quadratic transition is tangent to both adjoining chords. Keep
// all junctions and way ends, and stay within 1.18 m of the surveyed point.
// The simulation, visible rails, ballast, map and clearance index share
// these exact coordinates, including the small reduction in chainage.
export function railwayCurves(w){
  if(!w.borderCore||w.rails?.[14]?.[0]!==2245.9||w.sites.railCurves)return
  const joins=new Set()
  for(const p of w.rails){
    joins.add(p[0]*1e6+p[1])
    joins.add(p.at(-2)*1e6+p.at(-1))
  }
  const corrections=w.sites.railCurves={count:0,saved:0,maximum:0}
  for(const k of line){
    const id=Math.abs(k),p=w.rails[id]
    if(!p||p.length<6)continue
    const out=[p[0],p[1]]
    for(let i=2;i<p.length-2;i+=2){
      const x=p[i],z=p[i+1],a=x-p[i-2],b=z-p[i-1],u=p[i+2]-x,v=p[i+3]-z
      const f=Math.hypot(a,b),g=Math.hypot(u,v)
      const cos=(a*u+b*v)/(f*g)
      if(!(cos<.9961947&&cos>.81)||joins.has(x*1e6+z)){
        out.push(x,z)
        continue
      }
      const sine=Math.sqrt((1-cos)*.5)
      const span=Math.min(.443*f,.443*g,2.36/sine,387*sine)
      const n=Math.max(6,Math.ceil(span*.452))
      const dx=a*span/f,dz=b*span/f,ex=u*span/g,ez=v*span/g
      let cut=2*span
      for(let j=0;j<=n;j++){
        const t=j/n,r=(1-t)*(1-t),s=t*t
        const px=x-r*dx+s*ex,pz=z-r*dz+s*ez
        if(j)cut-=Math.hypot(px-out.at(-2),pz-out.at(-1))
        out.push(px,pz)
      }
      corrections.count++
      corrections.saved+=cut
      corrections.maximum=Math.max(corrections.maximum,sine*span*.5)
    }
    if(out.length!==p.length-2)w.rails[id]=out.concat(p.slice(-2))
  }
}
function halt(route,index){
  const [id,name,x,z,way,side,door]=stops[index]
  const p=forms.platforms.find(q=>q.way===way).p
  const ends=[nearest(route,{x:p[0],z:p[1]}),nearest(route,{x:p.at(-2),z:p.at(-1)})]
  const start=Math.min(...ends),end=Math.max(...ends),length=end-start
  const target=nearest(route,{x,z})
  // Keep the outside vestibule inside the platform. Интеграл has a
  // short landing with small extensions at both ends in the game.
  const at=length<44?(end+start)*.5:Math.min(end-21.22,Math.max(start+21.22,target))
  const centre=railPoint(route,at),ground=.073,platforms=[]
  for(const sign of [1,-1]){
    const coach={}
    cabPose(route,coach,at+sign*trainSize.spacing*.5,sign)
    for(const z of trainExits){
      const dx=-coach.uz*sign*side,dz=coach.ux*sign*side
      platforms.push({x:coach.x-coach.ux*z+dx*2.293,z:coach.z-coach.uz*z+dz*2.293,
        dx,dz,ground,coach:sign>0?0:1,side:side*sign,exit:z})
    }
  }
  const median=platforms[1]
  const approach={x:median.x+median.dx*.432,z:median.z+median.dz*.432,ground}
  return {id,index,name,...centre,at,start,end,length,side,ground,platforms,way,door,approach}
}

export function throughRoute(world){
  if(!world?.rails?.length)return null
  if(cache.has(world))return cache.get(world)
  const links=[]
  let length=0,lastX,lastZ
  for(const signed of line){
    const id=Math.abs(signed),p=world.rails[id]
    if(!p||p.length<4)return null
    const step=signed>0?2:-2
    const first=step>0?0:p.length-2
    if(links.length&&(lastX!==p[first]||lastZ!==p[first+1]))return null
    for(let i=first,j=i+step;j>=0&&j<p.length;i=j,j+=step){
      const x=p[i],z=p[i+1],u=p[j],v=p[j+1]
      const len=Math.hypot(u-x,v-z)
      if(len<.01)continue
      links.push({x,z,len,dx:(u-x)/len,dz:(v-z)/len,start:length,track:id})
      length+=len
      lastX=u;lastZ=v
    }
  }
  if(Math.abs(length+(world.sites?.railCurves?.saved||0)-37390.235)>.05)return null
  const route={links,length,through:true,height:(x,z)=>world.trackHeight?.(x,z)||0}
  const stations=stops.map((_,i)=>halt(route,i))
  const station=stations[2]
  Object.assign(route,{stations,station:station.at,platforms:station.platforms,
    east:stations[0].at,west:stations.at(-1).at,stops:stations.map(s=>s.at)})
  cache.set(world,route)
  return route
}
