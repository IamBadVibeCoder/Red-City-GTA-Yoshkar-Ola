import {w,site,dist} from './access-core.mjs'
import {pointsClear} from './access-router.mjs'
import {insideCar} from '../../src/life/math.js'

// A short path may reach a road more quickly by dropping off the side of
// the landing. Require the first leg to descend the full flight instead.
// Keep existing corners and the same street connection at the far end.
export function stepApproach(d,path){
  if(!d.porch||path.length<2)return
  const [a,b]=path,s=w.steps(a.x,a.z)
  if(!s||s.porch!==d.porch||s.height<=.2||s.count<2)return
  const u=(b.x-a.x)*s.nz-(b.z-a.z)*s.nx
  if(Math.abs(u)<=s.half)return
  const start=(a.x-s.x)*s.nx+(a.z-s.z)*s.nz
  const end=(b.x-s.x)*s.nx+(b.z-s.z)*s.nz
  const side=start+(end-start)*s.half/Math.abs(u)
  if(side>=s.depth)return
  const cars=w.near(a.x,a.z,dist(a,b)+6,'parking').map(q=>({...q,variant:2}))
  function flat(points){
    for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i],n=Math.max(1,Math.ceil(dist(p,q)/.14))
      for(let j=0;j<=n;j++){
        const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n
        if(w.floor(x,z)>.164||cars.some(c=>insideCar({x,z},c,.405)))return false
      }
    }
    return true
  }
  for(const r of [.703,.57,.45,.375]){
    for(const lead of [.73,.48,.28,.13]){
      const foot=site(s.at(0,s.depth+lead))
      if(!pointsClear([a,foot],r))continue
      for(const width of [0,1.9,3.8,7.2,12.5,23,Math.abs(u)]){
        if(width>Math.abs(u))continue
        const part=[foot]
        if(width)part.push(site(s.at(Math.sign(u)*width,s.depth+lead)))
        part.push(b)
        if(flat(part)&&pointsClear(part,r))
          return {path:[a,...part,...path.slice(2)],r}
      }
    }
  }
  return null
}
