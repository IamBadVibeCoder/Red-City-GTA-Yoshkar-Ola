import {stationRoute,railPoint,linkAt} from '../life/railway.js'
import {throughRoute} from '../life/railway-line.js'

const cache=new WeakMap()
export function platforms(w){
  if(cache.has(w))return cache.get(w)
  const rows=[]
  for(const route of [throughRoute(w),stationRoute(w)]){
    if(!route)continue
    for(const s of route.stations){
      const door=s.platforms[1],main=route.through
      const centre=s.name==='Йошкар-Ола'
      const label=s.name+(centre?main?' · путь 2':' · путь 1':'')
      const detail=main?'Пригородный поезд · 75 ₽':'Прогулочный поезд · 40 ₽'
      const info=main?'92 км — Куяр — Йошкар-Ола — Интеграл — Аксаматово — Нолька — Лесная. На платформе можно выбрать рейс и дождаться поезда.':
        'Короткая поездка вдоль вокзала с возвращением на первую платформу.'
      rows.push({label,point:s.approach,type:'platform',detail,info,platform:s.id,yaw:Math.atan2(-door.dx,door.dz)})
    }
  }
  cache.set(w,rows)
  return rows
}

// A train is constrained to its own segment of the line even at a junction.
// Redraw a small neighbourhood of the player on the rotating map.
const dark='#10212a',light='#fcfbf2',blue='#6ee0f6',mauve='#eab4fc'
function stroke(ctx,t,v,zoom,radar){
  const r=t.route
  const start=Math.max(r.east,zoom.low),end=Math.min(r.west,zoom.high)
  if(end<start)return
  const a=railPoint(r,start),b=railPoint(r,end)
  ctx.save()
  ctx.translate(v.w*.5,v.h*.5)
  ctx.rotate(-v.yaw)
  const k=v.k
  ctx.beginPath()
  ctx.moveTo((a.x-v.x)*k,(a.z-v.z)*k)
  for(let i=linkAt(r,start)+1;i<r.links.length;i++){
    const p=r.links[i]
    if(p.start>=end)break
    ctx.lineTo((p.x-v.x)*k,(p.z-v.z)*k)
  }
  ctx.lineTo((b.x-v.x)*k,(b.z-v.z)*k)
  ctx.lineJoin=ctx.lineCap='round'
  ctx.strokeStyle=dark;ctx.lineWidth=radar?4.6:6.4;ctx.stroke()
  ctx.strokeStyle=r.through?blue:mauve;ctx.lineWidth=radar?2.3:3.5;ctx.stroke()
  ctx.restore()
}

function trainArrow(ctx,x,y,yaw,colour,small){
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(yaw)
  if(small)ctx.scale(.7,.7)
  ctx.beginPath()
  ctx.moveTo(0,-11)
  ctx.lineTo(7,-3);ctx.lineTo(7,9);ctx.lineTo(-7,9);ctx.lineTo(-7,-3)
  ctx.closePath()
  ctx.fillStyle=colour;ctx.fill()
  ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.stroke()
  ctx.fillStyle=dark;ctx.fillRect(-4,-2,8,4)
  ctx.restore()
}

export function paintRail(ctx,state,v,radar,project,rows,pin){
  const riding=state.player.rail?.train,wait=state.awaitRail?.train
  if(!state.life?.trains?.length||!(riding||rows||pin||wait))return []
  const hits=[],labels=[]
  const focus=project(state.player,v)
  labels.push({x:focus.x-17,end:focus.x+17,y:focus.y})
  ctx.save()
  for(const t of state.life.trains){
    const active=riding===t||wait===t
    if(!active&&!rows&&!t.route.stations.some(s=>s.id===pin))continue
    if(!active&&riding&&radar)continue
    const radius=radar&&riding?Math.hypot(v.w,v.h)/v.k:Infinity
    stroke(ctx,t,v,{low:t.at-radius,high:t.at+radius},radar)
    const colour=t.route.through?blue:mauve
    for(const s of t.route.stations){
      const q=project(s.approach,v)
      if(q.x< -8||q.y< -8||q.x>v.w+8||q.y>v.h+8)continue
      const marked=pin===s.id||active&&t.station===s
      const size=radar?4:marked?7:5
      ctx.beginPath();ctx.arc(q.x,q.y,size,0,Math.PI*2)
      ctx.fillStyle=marked?'#ffd665':light;ctx.fill()
      ctx.strokeStyle=dark;ctx.lineWidth=1.6;ctx.stroke()
      ctx.fillStyle=colour;ctx.fillRect(q.x-2,q.y-2,4,4)
      if(!rows)continue
      const entry=rows.find(p=>p.platform===s.id)
      if(entry)hits.push({...q,entry})
      if(!t.route.through&&v.k<1.6)continue
      const name=s.name==='Йошкар-Ола'&&v.k>=1.6?(t.route.through?'Путь 2':'Путь 1'):s.name
      ctx.font='bold 13px "Roboto Condensed Variable",sans-serif'
      const w=ctx.measureText(name).width
      ctx.textAlign='left';ctx.textBaseline='middle'
      for(const [x,y] of [[q.x+10,q.y-13],[q.x-w-10,q.y+13],[q.x+10,q.y+13],[q.x-w-10,q.y-13],[q.x+6,q.y-25],[q.x-w-6,q.y+25]]){
        if(x<3||x+w>v.w-6||y<10||y>v.h-36||x+w>v.w-65&&Math.abs(y-v.h/2)<97||labels.some(a=>Math.abs(y-a.y)<17&&x<a.end&&x+w>a.x))continue
        labels.push({x,y,end:x+w})
        ctx.lineWidth=3.3;ctx.strokeStyle=dark;ctx.strokeText(name,x,y)
        ctx.fillStyle=light;ctx.fillText(name,x,y)
        break
      }
    }
    const p=project(t,v)
    if(t===riding){
      const a=project(railPoint(t.route,Math.min(t.route.west,Math.max(t.route.east,t.at+31/v.k*t.dir))),v)
      if(Math.hypot(p.x-a.x,p.y-a.y)>16)trainArrow(ctx,a.x,a.y,t.yaw-v.yaw,colour,true)
    }else trainArrow(ctx,p.x,p.y,t.yaw-v.yaw,colour,radar)
  }
  ctx.restore()
  return hits
}
