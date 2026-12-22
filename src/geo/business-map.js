// One symbol per entrance, kept upright as the compass turns. Templates
// are cached, but shop choice and projections follow the current camera.
const groups=new Map()
function mark(types,color,path,weight=0){
  const symbol={color,path,weight}
  for(const name of types.split(' '))groups.set(name,symbol)
}
mark('retail shop','#f7c56d','M2 5H12L13 12H1ZM5 6V3A2 2 0 0 1 9 3V6',1)
mark('mall department_store','#ffc262','M1 4H13M2 4L4 1H10L12 4M2 6V13H12V6M5 13V8H9V13',5)
mark('bank atm','#77c6ff','M4 13V1.6H8.5A3 3 0 0 1 8.5 7.6H2M2 10H8',4)
mark('pharmacy clinic hospital doctors','#6be5bc','M7 2V12M2 7H12',4)
mark('supermarket convenience grocery butcher food dairy greengrocer deli beverages wholesale farm seafood cheese','#ffce62','M1 1.5H3L5 9H11L13 4H4M5 12h.2M11 12h.2',3)
mark('cafe bakery restaurant fast_food canteen ice_cream coffee','#ff9965','M1 4H10V7Q10 10 5 10Q1 10 1 7ZM10 5Q15 5 10 9M1 12.5H11M5 1V2',3)
mark('bar pub nightclub biergarten wine alcohol','#f197da','M1 2H13L7 8ZM7 8V13M4 13H10',4)
mark('outpost logistics post_office','#c79cff','M1.5 4 7 1 12.5 4V10L7 13 1.5 10ZM2 4 7 7 12 4M7 7V12.5',3)
mark('fuel','#ffe492','M1 13H10M3 13V2H9V13M3 7H9M9 8H11V10Q13 13 13 9V5L11 3',5)
mark('car car_parts car_repair car_wash motorcycle tyres parking_entrance','#87dedf','M2 6 4 2H10L12 6ZM1 6H13V10H1ZM3 10V12M11 10V12',2)
mark('hotel motel guest_house hostel','#98d2ed','M1 2V12M1 9H13V12M4 6h.1M7 8V5H11L13 7V8',3)
mark('pawnbroker jewelry','#f8e98f','M1 5 4 2H10L13 5 7 12ZM1 5H13M5 5 7 12 9 5',4)
mark('clothes shoes sports second_hand tailor','#edacfb','M4.6 1.5Q7 5 9.4 1.5L13 4 11.6 7 10 6V12H4V6L2.4 7 1 4Z',2)
mark('museum theatre cinema gallery attraction events_venue','#ff9d98','M7 1 9 5 13 5.2 10 8.4 11 13 7 11 3 13 4 8.4 1 5.2 5 5Z',4)
mark('hairdresser beauty cosmetics','#ffaac4','M12 2 5.6 9A2.1 2.1 0 1 1 4 8M2 2 8.4 9A2.1 2.1 0 1 0 10 8',2)
mark('station bus_station','#a1bffa','M2 2H12V11H2ZM2 7H12M4 11V13M10 11V13',3)
mark('_','#b6c8cf','M1 5H13L11 2H3ZM3 5V12H11V5M7 12V9')
export function businessAt(door,filter){
  let best
  for(const t of door.retailEntry?[door.retailEntry.tenant]:door.tenants||[]){
    if(t.type==='residential'||!t.name)continue
    if(filter&&(!filter[2]?.includes(t.type)||filter[3]&&!filter[3]({label:t.name,type:t.type,door})))continue
    const symbol=groups.get(t.type)||groups.get('_')
    if(!best||best.symbol.weight<symbol.weight)best={symbol,t}
  }
  if(!best)return null
  const {symbol,t}=best
  return {symbol,entry:{label:t.name,point:door,b:door.b,door,type:t.type,detail:t.addr||door.b?.addr}}
}
export function businessPins(w,v,small=false,filter=null,cache){
  const {x,z,k,w:width,h:height}=v
  const reach=small?width/2:Math.hypot(width,height)/2
  if(!small&&(k<(filter?.048:.147)))return []
  const margin=small?12/k:0
  if(cache&&(!cache.doors||cache.r<reach/k+Math.hypot(cache.x-x,cache.z-z))){
    cache.r=reach/k+margin
    cache.x=x;cache.z=z
    cache.doors=w.near(x,z,cache.r,'doors').map(d=>businessAt(d)).filter(Boolean)
  }
  const sources=cache?.doors||w.near(x,z,reach/k,'doors').map(d=>businessAt(d,filter)).filter(Boolean)
  const c=Math.cos(v.yaw||0),s=Math.sin(v.yaw||0),list=[]
  for(const {symbol,entry} of sources){
    const u=(entry.point.x-x)*k,t=(entry.point.z-z)*k
    const distance=Math.hypot(u,t)
    if(small&&distance>reach-9)continue
    const px=u*c+t*s,py=t*c-u*s
    if(Math.abs(px)>width/2-7||Math.abs(py)>height/2-7)continue
    if(!filter&&!symbol.weight&&(small&&distance>reach*.65||!small&&k<.42))continue
    const push=small&&distance<17?17/(distance||1):1
    list.push({x:width/2+(distance?px*push:small?17:0),y:height/2+py*push,
      entry,symbol,distance,rank:distance-symbol.weight*(small?1.18:22)})
  }
  list.sort((a,b)=>a.rank-b.rank||a.entry.door.id-b.entry.door.id)
  if(!small)return list
  const pins=[]
  for(const q of list){
    if(pins.some(a=>(q.x-a.x)**2+(q.y-a.y)**2<17**2))continue
    pins.push(q)
    if(pins.length>=Math.max(4,Math.min(7,Math.floor(width/22))))break
  }
  return pins
}
export function drawBusiness(ctx,pin,r){
  const {x,y,symbol}=pin
  const ink='#0f1b23'
  ctx.save()
  ctx.translate(x,y)
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2)
  ctx.fillStyle=symbol.color;ctx.fill()
  ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.stroke()
  ctx.scale(r/10,r/10)
  ctx.translate(-7,-7)
  ctx.lineWidth=symbol===groups.get('pharmacy')?3.9:r<9?2.45:1.9
  ctx.lineCap=ctx.lineJoin='round'
  symbol.shape??=new Path2D(symbol.path)
  ctx.stroke(symbol.shape)
  ctx.restore()
}
