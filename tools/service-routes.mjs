import {World,dist} from '../src/geo/index.js'
import {driveways,lanes,servicePin} from '../src/geo/service-route.js'
import {pathToFileURL} from 'node:url'
import data from '../public/data/world.json' with {type:'json'}

export function checkPaths(w,stress=false){
  const starts=[{x:2435,z:-474},{x:-3967,z:289},{x:-53,z:-211},{x:1360,z:-4976},{x:684,z:4117}]
  let ways=0,plans=0,wrong=0,noPath=0,reverse=0,noAisle=0,longest=0,turns=0
  const examples=[],cost=[],short=[]
  function warn(tag,...args){if(examples.length<9)examples.push([tag,...args])}
  for(const [type,stops] of [['fuel',w.sites.fuelStops],['car_wash',w.sites.carWashes]]){
    for(const door of stops){
      const row={door,type,label:door.tenants[0].name}
      for(const [index,bay] of lanes(row).entries()){
        const pin=servicePin({...row,lane:index+1})
        const paths=driveways(w,pin)
        ways+=paths.length
        if(!paths.length){noAisle++;warn('no access',door.id,index)}
        for(const start of starts.slice(0,stress?5:1)){
          const t=performance.now()
          const route=w.path(start,pin)
          cost.push(performance.now()-t)
          plans++
          if(route.length<2||dist(route.at(-1),pin)>.004){noPath++;warn('no path',door.id,index);continue}
          let matched=false
          for(const [i,path] of paths.entries()){
            const at=route.length-path.length
            if(at<=0||dist(path[0],route[at])>.0015||!path.every((q,i)=>dist(q,route[at+i])<.0015))continue
            matched=true
            const a=route[at],b=route[at-1],s=path[0].s,dir=bay.approaches[i][0].dir
            if(((a.x-b.x)*s.dx+(a.z-b.z)*s.dz)*dir<-.001){
              wrong++
              warn('wrong way',door.id,index,i)
            }
            if(at>=2){
              const prev=route[at-2],d=dist(prev,b)*dist(b,a)
              if(d>.0001&&((a.x-b.x)*(b.x-prev.x)+(a.z-b.z)*(b.z-prev.z))/d<-.96){
                turns++
                warn('turn',door.id,index,i)
              }
            }
            break
          }
          if(!matched){noAisle++;warn('missing',door.id,index)}
        }
        for(const [i,path] of paths.entries())for(let j=1;j<path.length;j+=stress?1:4){
          const t=performance.now()
          const r=w.path(path[j],pin)
          short.push(performance.now()-t)
          if(!r.length||dist(r.at(-1),pin)>.0015||r.length>path.length-j+3){
            reverse++;warn('local',door.id,index,i,j,r.length,path.length)
          }
          if(r.length)longest=Math.max(longest,r.length)
        }
      }
    }
  }
  const metrics=a=>{
    a.sort((a,b)=>a-b)
    return [a.length,...[.5,.95,.99].map(k=>+a[Math.floor(k*a.length)].toFixed(3))]
  }
  return {ways,plans,wrong,noPath,reverse,noAisle,turns,longest,cost:metrics(cost),short:metrics(short),examples}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(checkPaths(new World(data),process.argv.includes('--stress')))
