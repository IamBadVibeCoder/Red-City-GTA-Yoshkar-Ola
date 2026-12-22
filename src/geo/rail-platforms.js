import forms from './railway-data.json' with {type:'json'}
import {throughRoute} from '../life/railway-line.js'

// The mapped platforms are lines. Keep their running direction, including
// the two opposite faces at the central station. These small adjustments
// leave an outer landing at Интеграл and room for passengers in Нолька.
export function centreline(way){
  const [x,z,u,v]=way.p
  if(way.way===1274673764)return [x+.19,z-.08,u+.19,v-.08]
  if(way.way!==834183720)return way.p
  const k=2.49/Math.hypot(u-x,v-z)
  return [x-(u-x)*k,z-(v-z)*k,u+(u-x)*k,v+(v-z)*k]
}

const entries=[
  [[7643.9,11319.2,[7661,11286],[7680,11257],[7688.4,11219]]],
  [[5969.5,8939.4,[5966.6,8934.3]]],
  [[-672.6,1320,[-660.3,1312.5],[-615.5,1367.5]],[-504,1528.72,[-491.6,1524.2]]],
  [[-2333.8,969.2,[-2345.5,944.6]]],
  [],
  [[-13946,-3905,[-13929,-3910.1]],[-13927.5,-3858.1,[-13914.3,-3858]]],
  [[-14771.17,-8119.4,[-14763.8,-8111.2],[-14763.8,-8102.7]]]
]
function mark(w,s,i){
  s.railWalk=true
  s.perron=i
  s.r.railWalk=true
  w.sites.railWalks.push(s)
}
export function platformWalks(w,vertex){
  if(!w.borderCore)return
  const route=throughRoute(w)
  if(!route)return
  w.sites.railWalks=[]
  w.sites.stationCrossings=[]
  const piece=(points,i,spine)=>{
    const width=spine?(i===5?1.4:1.7):i===2?2.36:1.54
    const r={type:'footway',width,drive:false,p:points[0].slice(),railApproach:!spine}
    w.roads.push(r)
    let a=vertex(...points[0])
    for(let k=1;k<points.length;k++){
      const [x,z]=points[k-1],[u,v]=points[k]
      const n=Math.ceil(Math.hypot(u-x,v-z)/17.9)
      for(let j=1;j<=n;j++){
        const b=vertex(x+(u-x)*j/n,z+(v-z)*j/n)
        if(a===b)continue
        const len=Math.hypot(b.x-a.x,b.z-a.z)
        const s={id:w.segments.length,a,b,len,freight:0,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,r}
        if(spine)mark(w,s,i)
        else if(i===2&&k===1)w.sites.stationCrossings.push(s)
        a.links.push(s)
        b.links.push(s)
        w.segments.push(s)
        r.p.push(b.x,b.z)
        w.layers.segments.insert(s,a.x,a.z,b.x,b.z,width*.5)
        a=b
      }
    }
  }
  for(const station of route.stations){
    const i=station.index
    if(i===4){
      mark(w,w.segments[54883],i)
      continue
    }
    const [x,z,u,v]=centreline(forms.platforms.find(q=>q.way===station.way))
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),order=[0,1]
    for(const [a,b,...rest] of entries[i]){
      const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(len*len)))
      order.push(t)
      piece([[x+t*dx,z+t*dz],...rest],i,false)
    }
    piece(order.sort((a,b)=>a-b).map(t=>[x+t*dx,z+t*dz]),i,true)
  }
}
