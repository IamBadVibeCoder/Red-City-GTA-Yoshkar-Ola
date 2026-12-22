// The street map shows physical platforms. A departure or a valid change
// requires an actual service on this side of the road.
const rows=new WeakMap()
export function stopRow(world,p){
  let entry=rows.get(p)
  if(entry)return entry
  const road=world.nearest(p.x,p.z,45,s=>s.r.drive&&s.r.name)
  const name=p.name?.trim()
  const label=!name||name==='Остановка'?'Остановка'+(road?' · '+road.s.r.name:''):name
  const detail=road&&name!==road.s.r.name?'Остановка · '+road.s.r.name:'Остановка'
  entry={label,detail,type:'stop',point:p}
  rows.set(p,entry)
  return entry
}

export function stopPins(w,v,small=false,filter=null){
  const {x,z,k,w:width,h:height}=v
  if(!w.layers?.stops||filter&&!filter[2]?.includes('stop')||!small&&!filter&&k<.32)return []
  const reach=small?width/2:Math.hypot(width,height)*.5
  const cos=Math.cos(v.yaw||0),sin=Math.sin(v.yaw||0),list=[]
  for(const p of w.near(x,z,reach/k,'stops')){
    const u=(p.x-x)*k,t=(p.z-z)*k,d=Math.hypot(u,t)
    if(small&&d>reach-9)continue
    const px=u*cos+t*sin,py=t*cos-u*sin
    if(Math.abs(px)>width/2-7||Math.abs(py)>height/2-7)continue
    const push=small&&d<17?17/(d||1):1
    list.push({x:width/2+(d?px*push:small?17:0),y:height/2+py*push,
      distance:d,entry:stopRow(w,p)})
  }
  list.sort((a,b)=>a.distance-b.distance)
  if(!small)return list
  const result=[]
  for(const pin of list){
    if(!result.some(o=>(o.x-pin.x)**2+(o.y-pin.y)**2<16**2))result.push(pin)
    if(result.length>=3)break
  }
  return result
}

export function drawStop(ctx,{x,y},r){
  ctx.save()
  ctx.translate(x,y)
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2)
  ctx.fillStyle='#66cbee';ctx.fill()
  ctx.strokeStyle='#101927';ctx.lineWidth=1.6;ctx.stroke()
  ctx.scale(r/10,r/10)
  ctx.fillStyle='#101927'
  ctx.fillRect(-5.4,-5.7,10.8,10.1)
  for(const u of [-4.6,2.4])ctx.fillRect(u,4,2.2,2.1)
  ctx.fillStyle='#b9edff'
  ctx.fillRect(-3.92,-3.78,7.84,4.2)
  for(const u of [-3.88,2.27])ctx.fillRect(u,1.63,1.61,1.55)
  ctx.restore()
}
