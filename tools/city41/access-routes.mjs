import {w,walkers,stream,open,along,dist,site,store} from './access-core.mjs'
import {valid,line,pointsClear,route} from './access-router.mjs'
await walkers()
let results={}
for(const k of process.argv.slice(2)){
  const [a,b]=k.split(':').map(Number)
  let s=w.segments[Math.abs(a)],last=w.segments[Math.abs(b||a)]
  const from=a>0?s.a:s.b,to=b<0?last.a:last.b
  const p=along(s,0)
  let path,radius
  for (const r of [.76,.54,.42,.35]){
    if(!valid(from,r)||!valid(to,r))continue
    path=route(from,to,r)
    if(path){radius=r;break}
  }
  const len=path?.reduce((a,p,i)=>i?a+dist(p,path[i-1]):a,0)
  const list=path?.map(p=>[p.x,p.z])
  results[k]={from:site(from),to:site(to),list,radius,len}
  console.log(k,radius,Math.round(dist(from,to)),Math.round(len||0),JSON.stringify(list))
}
store('candidate-routes',results)
