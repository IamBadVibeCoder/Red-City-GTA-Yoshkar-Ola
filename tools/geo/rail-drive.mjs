// Run cars with actual steering and grip over the bridges, below their
// decks and through every crossing. Include a closed gate in the signal test.
import {World} from '../../src/geo/index.js'
import data from '../../public/data/world.json' with {type:'json'}
import {overpasses,yard,railRiver} from '../../src/geo/rail-heights.js'
import {matchDeck} from '../../src/vehicles/deck.js'
import {testDrive} from '../vehicles-drive.mjs'
const w=new World(data)
const cases=[]
for(const b of overpasses){
  for(const sign of [-1,1]){
    for(const lane of b.id===891?[1.67,4.89]:[1.522]){
      const points=[]
      if(b.id===18649){
        for(const [t,v] of b.knots){
          if(t< -55||t>63)continue
          points.push(b.at(t,v+lane*sign))
        }
      }else{
        for(let i=0;i<=6;++i){
          const t=b.start+(b.end-b.start)*i/6
          points.push(b.at(t,b.offset(t)+sign*lane))
        }
      }
      cases.push([b.id+' '+sign+' '+lane,sign<0?points.reverse():points,true])
    }
  }
}
function sides(name,p,offset){
  for(const side of [-1,1]){
    const q=p.map((a,i)=>{
      const b=p[Math.min(i+1,p.length-1)],c=p[Math.max(i-1,0)]
      const ux=b.x-c.x,uz=b.z-c.z,scale=offset*side/Math.hypot(ux,uz)
      return {x:a.x-uz*scale,z:a.z+ux*scale}
    })
    cases.push([name+' '+side,side<0?q.reverse():q,false])
  }
}
for(const [id,p] of [[84,0],[7197,0]]){
  const pts=[],r=w.roads[id]
  for(let i=0;i<r.p.length;i+=2){
    const x=r.p[i],z=r.p[i+1]
    if(Math.abs(yard.v(x,z))<68)pts.push({x,z})
  }
  cases.push([id,pts,false])
}
sides('под Герцена',[[-18.65,17.44],[-15.1,19.65],[-4.64,26.02],[34.53,49.93],[40.7,53.78]]
  .map(([v,t])=>overpasses[0].at(t,v)),.67)
sides('под ж/д мостом',[railRiver.at(22.3,-13),railRiver.at(22.3,17)],.38)

for(const q of w.sites.railCrossings){
  const p=t=>({x:q.x+q.dx*t,z:q.z+q.dz*t})
  sides('переезд '+q.id,[p(-14),p(-7),p(0),p(7),p(14)],Math.min(1.43,q.width*.19))
}
let failed=0,count=0,impact=0,sum=0,peak=0,travel=0
for(const [name,path,high] of cases){
  for(const variant of [0,2]){
    let max=0,step=0,rise=0,prev
    const a=path[0],b={...path.at(-1),radius:3}
    const result=testDrive(w,{a,b,path},{variant,rain:variant===2?1:0,fixtures:true,
      onRoad:(scene,c)=>{
        matchDeck(w,c)
        const y=c.ground||0
        if(prev!=null)step=Math.max(step,Math.abs(prev-y))
        prev=y
        max=Math.max(max,y)
        rise=Math.max(rise,Math.abs(c.grade||0))
      }})
    const ok=result.ok&&(high?max>6.36:max<.3)&&step<.182&&result.peak<.01
    sum+=result.length;peak=Math.max(peak,result.peak);travel=Math.max(travel,step)
    if(result.peak>.01)impact++
    if(!ok||process.argv.includes('--verbose')){
      console.log(ok?'OK':'FAIL',name,'v'+variant,'(',result.x.toFixed(2),result.z.toFixed(2),')',
        'y',max.toFixed(3),'step',step.toFixed(3),'grade',rise.toFixed(3),'impact',result.peak.toFixed(2))
    }
    count++
    if(!ok)failed++
  }
}
console.log({count,failed,impact,sum,peak,travel})
if(failed)process.exitCode=1
