import {courtApron} from './court-aprons.js'

// A row is located by its centre along an OSM driveway plus a signed
// normal offset. Counts are conservative estimates after leaving gaps at
// entrances, pedestrian cut-throughs and both ends of a turn.
const rows=[
  [3216,10523,1,25,7],
  [6306,23799,1,16.9,9],
  [208,57109,-1,56,4,'gravel'],
  [208,57109,-1,73,5,'gravel'],
  [23714,23763,1,13.3,5,'gravel'],
  [23714,23763,1,28,3,'gravel'],
  [13193,59995,1,8.35,3],
  [13193,59995,1,26,4],
  [13193,59995,1,44,3],
  [13193,59995,-1,20.2,4],
  [13193,59995,-1,38,4],
  [13194,59994,1,17.55,5],
  [13194,59994,1,37.9,4],
  [13194,59994,-1,11,4],
  [13194,59994,-1,31.8,4],
  [13195,59991,-1,25,6],
  [13195,59991,-1,47,6],
  [13195,59991,-1,70,6]
]
const active=w=>w.buildings[3216]?.addr==='улица Петрова, 18А'&&w.sites.nurseryAisle
function point({a,dx,dz},t,d){return [a.x+dx*t-dz*d,a.z+dz*t+dx*d]}
export function petrovaParking(w){
  if(!active(w))return []
  const result=[]
  for(const [house,id,sign,t,n,mark='unmarked'] of rows){
    const s=w.segments[id],angle=Math.atan2(sign*s.dz,sign*s.dx)
    result.push([-house,...point(s,t,sign*5.935),angle,n,true,mark])
  }
  return result
}

export function petrovaGround(w){
  if(!active(w))return
  const pad=(s,local,material='tar',kerbs)=>{
    const p=[]
    for(let i=0;i<local.length;i+=2)p.push(...point(s,local[i],local[i+1]))
    courtApron(w,{p,material,kerbs,access:false})
  }
  for(const [,id,side,t,count,finish] of rows){
    const s=w.segments[id],half=count*1.42+.214,a=t-half,b=t+half
    if(finish==='gravel'){
      pad(s,[a,side*2.15,a,side*9.02,b,side*9.02,b,side*2.15],'grit')
    }else{
      pad(s,[a-.64,side*2.18,b+.64,side*2.18,b,side*8.98,a,side*8.98],'tar',[1,3])
    }
  }
  const walk=(id,a,b,c,d,material='stone')=>pad(w.segments[id],[a,c,b,c,b,d,a,d],material)
  walk(10523,3.54,48,-2.16,-4.18)
  walk(10524,29,60,-2.16,-4.18)
  walk(10525,5,96,-2.16,-3.93)
  walk(23795,3,44,-2.16,-4.24)
  walk(23796,3,48,-2.16,-4.12)
  walk(23799,3,31,-2.16,-4.12)
  walk(23801,3,31,-2.16,-4.12)
  walk(57109,3,96,2.16,4.12)
  walk(23763,4,36,-2.16,-4.17)
  walk(32270,3,69,2.16,4.13)
  walk(59994,2,49,10.43,12.29)
  walk(59995,3,46,9.41,11.31)
  walk(59991,10,109,3.21,5.21)
}
