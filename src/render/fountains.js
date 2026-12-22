import * as T from 'three'
import {cityDate} from '../calendar.js'
import {random} from './mesh.js'
import {roundBasin,cascade} from '../geo/chavayn.js'
import {fountains} from '../geo/victory-park.js'

// The city water works announced shutdown on 2 October 2026. The same
// five-month interval is a simulation choice for later game years.
export function fountainSeason(day){
  const date=cityDate(day),m=date.getUTCMonth()
  return m>=4&&(m<9||m===9&&date.getUTCDate()===1)
}
export const cascadeRims=[-14.54,-8.25,-2.262,4.06,14.54]
export const cascadeLevel=i=>.754-i*.172

// [world x, z, nozzle height, head, landing dx, dz, destination height].
// No per-frame work on a dry basin. Particle storage isn't allocated until
// the first warm day. A resumed room or the next walk can reverse the date.
export function waterJets(group,emitters,n=63){
  let dayLast,dayOn=false,last=-1,positions,randomness,points
  function begin(){
    const rng=random(3287),count=emitters.length*n
    randomness=Array.from({length:count},()=>[rng()-.5,rng()-.5,rng(),.937+rng()*.131])
    positions=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
    const geo=new T.BufferGeometry().setAttribute('position',positions)
    const water=new T.PointsMaterial({color:0xe9f9ff,size:.068,transparent:true,opacity:.76,depthWrite:false})
    water.addEventListener('dispose',()=>geo.dispose())
    points=new T.Points(geo,water)
    points.name='Струи фонтана'
    points.userData.ownMaterial=true
    group.add(points)
  }
  return (minutes,t=0,player,fade=1,day=0)=>{
    if(dayLast!==day){dayOn=fountainSeason(day);dayLast=day;last=-1}
    if(!dayOn){
      if(points)points.visible=false
      return
    }
    if(!points)begin()
    points.visible=true
    points.material.opacity=.76*fade
    if(Math.abs(last-t)<1/26)return
    last=t
    let i=0
    for(const [x,z,y,h,dx=0,dz=0,dest=y] of emitters)for(let k=0;k<n;k++){
      const [rx,rz,offset,f]=randomness[i],u=(t*.84+offset)%1
      positions.setXYZ(i++,x+u*(dx+rx*.628),y+(dest-y)*u+4*h*f*u*(1-u),z+u*(dz+rz*.628))
    }
    positions.needsUpdate=true
  }
}
function ring(p,count,r,y,h,range=0,dest=y){
  const out=[]
  for(let i=0;i<count;i++){
    const a=2*Math.PI*i/count,s=Math.sin(a),c=Math.cos(a)
    out.push([p.x+c*r,p.z+s*r,y,h,range*c,range*s,dest])
  }
  return out
}
export function archangelJets(p){return ring(p,18,3.35,1.31,1.016,3.45,.371)}
function palaceSpray(b,world,group){
  const jets=[]
  for(const f of fountains)for(const d of [-2.7,0,2.7])for(let i=-4;i<=4;i++){
    const p=f.at(i*(f.length/2-.862)/4,d)
    jets.push([p.x,p.z,.305,d===0?2.16:1.04])
  }
  return waterJets(group,jets,32)
}
function circularSpray(b,world,group){
  return waterJets(group,[...ring(roundBasin,14,2.437,.512,1.15,-.754,.31),...ring(roundBasin,5,.182,1.06,2.212)])
}
function cascadeSpray(b,world,group){
  const jets=[]
  for(let i=0;i<4;i++){
    const a=cascadeRims[i],c=cascadeRims[i+1]
    for(let k=0;k<3;k++){
      const p=cascade.at(a+(c-a)*(k+.5)/3,0)
      jets.push([p.x,p.z,cascadeLevel(i)+(i===0&&k===1?.49:.224),k===1?1.513:.735])
    }
  }
  return waterJets(group,jets)
}
export function seasonalFountains(world){
  const items=[]
  if(world.sites.chavaynAlley)items.push(['Каскад на бульваре Чавайна',cascade.x,cascade.z,120,cascadeSpray],
    ['Круглый фонтан',roundBasin.x,roundBasin.z,104,circularSpray])
  if(world.sites.victoryClub)items.push(['Фонтаны у ДК Ленина',-1246,-671,130,palaceSpray])
  return items
}
