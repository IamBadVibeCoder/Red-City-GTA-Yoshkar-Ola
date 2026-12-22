import {w,fixtures,stream,site,dist,headroom} from './access-core.mjs'
export function valid(p,r){
  if(!fixtures.focus||Math.abs(fixtures.focus.x-p.x)>90||Math.abs(fixtures.focus.z-p.z)>90)stream(p)
  return !w.blocked(p.x,p.z,r)&&!fixtures.at(p.x,p.z,r)&&headroom(p,0,r)>1.95
}
export function line(a,b,r,step=.115){
  const n=Math.max(1,Math.ceil(dist(a,b)/step))
  for(let i=1;i<=n;i++){
    const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
    if(!valid(p,r))return false
  }
  return true
}
export function pointsClear(path,r){
  return valid(path[0],r)&&path.every((p,i)=>!i||line(path[i-1],p,r))
}
// Walk a local eight-connected grid. Test transitions, not only centres, and
// remove superfluous vertices with a second, denser visibility pass.
export function route(start,end,r,wide=false){
  if(line(start,end,r))return [start,end]
  const unit=wide?.29:.48,max=wide?70000:24000
  const queue=[],best=new Map()
  function push(q){
    let i=queue.length
    queue.push(q)
    while(i>0){
      const p=(i-1)>>1
      if(queue[p].f<=q.f)break
      queue[i]=queue[p];i=p
    }
    queue[i]=q
  }
  function pop(){
    const a=queue[0],q=queue.pop()
    if(queue.length){
      let i=0
      while(i*2+1<queue.length){
        let j=i*2+1
        if(j+1<queue.length&&queue[j+1].f<queue[j].f)j++
        if(q.f<=queue[j].f)break
        queue[i]=queue[j];i=j
      }
      queue[i]=q
    }
    return a
  }
  push({...start,u:0,v:0,c:0,f:0,key:0})
  while(queue.length&&best.size<max){
    const p=pop()
    if(p.c>best.get(p.key))continue
    if(dist(p,end)<1.9&&line(p,end,r)){
      const sample=[end]
      for(let q=p;q;q=q.prev)sample.push(site(q))
      sample.reverse()
      const reduced=[sample[0]]
      for(let i=0;i<sample.length-1;){
        let j=i+1
        // Sparse trial indices make the 500 m rural paths affordable.
        for(let k=i+2;k<sample.length;k+=1+Math.floor((k-i)/12)){
          if(line(sample[i],sample[k],r))j=k
          else if(k-j>9)break
        }
        if(j!==sample.length-1&&line(sample[i],end,r))j=sample.length-1
        reduced.push(sample[j]);i=j
      }
      return reduced
    }
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      if(!i&&!j)continue
      const u=p.u+i,v=p.v+j,key=u*32768+v
      const c=p.c+unit*(i&&j?Math.SQRT2:1)
      if(c>=best.get(key)-1e-8)continue
      const q={x:start.x+u*unit,z:start.z+v*unit}
      if(!line(p,q,r,.15))continue
      best.set(key,c)
      push({...q,u,v,key,c,f:c+dist(q,end)*1.094,prev:p})
    }
  }
}
