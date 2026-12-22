// Footbridges are landmarks at a much smaller map scale than paths.
// Inferred shore connections are still ordinary paths. Never mark them
// as full bridges just because they cross the edge of a water polygon.
const cache=new WeakMap()
export function bridgeMap(w){
  if(cache.has(w))return cache.get(w)
  const entries=[],lines=[],named=new Map()
  for(const b of w.sites?.riverBridges||[])if(b.walk){
    const row={label:b.name,type:'bridge',point:{x:b.x,z:b.z},length:b.length,
      detail:'Малая Кокшага · '+Math.round(b.length)+' м',yaw:Math.atan2(b.c,-b.s)}
    entries.push(row)
    named.set(w.roads[b.id],row)
  }
  for(const r of w.roads||[]){
    if(r.drive||!(r.bridge&&!r.inferredBridge||r.walkbridge||r.spanApproach||r.riverWalk))continue
    const p=r.p
    let l=p[0],h=p[0],t=p[1],b=p[1]
    for(let i=2;i<p.length;i+=2){
      l=Math.min(l,p[i]);h=Math.max(h,p[i]);t=Math.min(t,p[i+1]);b=Math.max(b,p[i+1])
    }
    const extent=Math.hypot(h-l,b-t)
    if((r.name==='Понтонный мост'||r.name==='Парковый мост')&&!named.has(r)){
      const row={label:r.name,type:'bridge',point:{x:(l+h)/2,z:(t+b)/2},length:extent,
        detail:r.name==='Понтонный мост'?'Ширяйково · сезонная переправа':'Вантовый · '+Math.round(extent)+' м',
        yaw:Math.atan2(p.at(-2)-p[0],p[1]-p.at(-1))}
      entries.push(row)
      named.set(r,row)
    }
    lines.push({p,l,h,t,b,extent,entry:named.get(r),width:r.width||1.8,approach:!r.bridge})
  }
  const result={entries,lines}
  cache.set(w,result)
  return result
}

export function drawBridges(ctx,w,v,radar){
  const {x,z,k}=v,dx=(v.w*.5+14)/k,dz=(v.h*.5+14)/k
  for(const r of bridgeMap(w).lines){
    if(x+dx<r.l||x-dx>r.h||z+dz<r.t||z-dz>r.b)continue
    const major=!!r.entry
    if(!major&&r.extent*k<(r.approach?2.36:1.55))continue
    const pixels=Math.max(k*r.width,major?(radar?3.5:3.85):r.approach?1.38:2.08)
    const p=r.p
    ctx.beginPath()
    ctx.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
    ctx.lineWidth=(pixels+(major?2.58:1.27))/k
    ctx.strokeStyle='#122333';ctx.stroke()
    ctx.lineWidth=pixels/k
    ctx.strokeStyle=major?'#ffd9a8':r.approach?'#b8b2a1':'#dfc99e'
    ctx.stroke()
    if(major&&pixels>4.7){
      ctx.lineWidth=(pixels-2.6)/k
      ctx.strokeStyle='#bf986b';ctx.stroke()
    }
  }
}

// Keep the full label and deck selectable even when the map is rotated.
export function bridgeAt(w,q,k){
  for(const r of bridgeMap(w).lines){
    if(!r.entry)continue
    const p=r.p
    const u=p.at(-2)-p[0],v=p.at(-1)-p[1]
    const t=((q.x-p[0])*u+(q.z-p[1])*v)/(u*u+v*v)
    if(t<0||t>1)continue
    if(Math.hypot(q.x-p[0]-u*t,q.z-p[1]-v*t)<Math.max(7/k,r.width*.5))return r.entry
  }
}
