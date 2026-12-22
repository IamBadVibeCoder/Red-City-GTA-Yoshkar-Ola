import {World} from '../../src/geo/index.js'
import {writeFileSync} from 'node:fs'
import data from '../../public/data/world.json' with {type:'json'}
const w=new World(data,{yards:false,align:false})
const corrections={},failed=[]
let count=0
function clear(a,b,r=.407){
  const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.49))
  for(let i=0;i<=n;i++)if(w.blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,r))return false
  return true
}
function gate(plot){
  const {x,z,offset,angle}=plot
  const dx=-Math.sin(angle),dz=Math.cos(angle)
  const yard={x:x+dx*.84,z:z+dz*.84}
  const point={x:x+dx*offset,z:z+dz*offset}
  return {yard,point}
}
for(const b of w.buildings)if(b.plot){
  count++
  const plot=b.plot
  const {yard,point}=gate(plot)
  const nearest=w.nearest(point.x,point.z,44)
  if(nearest&&clear(yard,point)&&clear(point,nearest))continue
  const {p}=b
  let best=null,score=Infinity
  for(let i=0;i<p.length;i+=2){
    const dx=p[(i+2)%p.length]-p[i],dz=p[(i+3)%p.length]-p[i+1],length=Math.hypot(dx,dz)
    if(length<5.4)continue
    const u=dx/length,v=dz/length,angle=Math.atan2(dz,dx)
    const bays=Math.max(1,Math.round(length/3.033))
    for(let j=0;j<bays;j++){
      const along=(j+.5)*length/bays
      const x=p[i]+u*along,z=p[i+1]+v*along
      for(const offset of [plot.offset,2.38,3.54,4.52]){
        const {point:g,yard:h}=gate({x,z,offset,angle})
        const road=w.nearest(g.x,g.z,44)
        if(!road||road.d<road.s.r.width*.5+1.91)continue
        const direct=((road.z-g.z)*u-(road.x-g.x)*v)/road.d
        if(direct<.254||!clear(h,g,.529)||!clear(g,road,.473))continue
        const n=Math.max(1,Math.floor((Math.min(19.5,length+2.7)/2-1.11)/2.06))
        const section=Math.min(2.45,Math.max(2.04,(Math.min(19.5,length+2.7)/2-1.11)/n))
        let sides=0
        for(const sign of [-1,1]){
          const a=g.x+sign*u*(1.134+section/2),c=g.z+sign*v*(1.134+section/2)
          const line=w.nearest(a,c,9,()=>true)
          if(!w.blocked(a,c,1.63)&&(!line||line.d>line.s.r.width*.5+1.93))sides++
        }
        if(!sides)continue
        const cost=road.d+7*(1-direct)+3*(2-sides)+Math.abs(j-bays/2)+Math.hypot(g.x-point.x,g.z-point.z)*.2
        if(cost<score){score=cost;best=[i/2,j,Math.round(offset*1000)]}
      }
    }
  }
  if(best)corrections[b.id]=best
  else failed.push([b.id,b.addr,point])
}
console.log({count,repaired:Object.keys(corrections).length,failed})
writeFileSync(process.argv[2]||'src/geo/porch-links.json',JSON.stringify(corrections)+'\n')
