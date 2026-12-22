import {activeTrip,riding}from './life/journey.js'

// Coordinates and widths below are screen pixels. The projection is the
// map's projection, including the rotating and offset dashboard radar.
const ink='#152027',wire='#3fe2ca',diesel='#ffb954',paper='#f7f5eb'
const colour=line=>line.shuttle?'#c9b9ff':line.bus?diesel:wire
function project(v){
  const u=Math.cos(v.yaw)*v.k,w=Math.sin(v.yaw)*v.k
  return p=>({
    x:v.w/2+(p.x-v.x)*u+(p.z-v.z)*w,
    y:v.h/2+(p.z-v.z)*u-(p.x-v.x)*w
  })
}
function spot(ctx,p,r,fill,edge=ink,stroke=2){
  ctx.beginPath()
  ctx.arc(p.x,p.y,r,0,Math.PI*2)
  ctx.fillStyle=fill
  ctx.fill()
  ctx.strokeStyle=edge
  ctx.lineWidth=stroke
  ctx.stroke()
}
function badge(ctx,p,label,paint){
  ctx.font='bold 13px sans-serif'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  const w=Math.ceil(ctx.measureText(label).width+14)
  ctx.beginPath()
  ctx.roundRect(p.x-w/2,p.y-31,w,21,5)
  ctx.fillStyle=paint
  ctx.fill()
  ctx.lineWidth=2
  ctx.strokeStyle=ink
  ctx.stroke()
  ctx.fillStyle=ink
  ctx.fillText(label,p.x,p.y-20)
}
function trail(ctx,list,paint,width,foot,arrows){
  if(list.length<2)return
  ctx.beginPath()
  ctx.moveTo(list[0].x,list[0].y)
  for(let i=1;i<list.length;i++)ctx.lineTo(list[i].x,list[i].y)
  ctx.lineJoin='round'
  ctx.lineCap='round'
  ctx.lineWidth=width+2.7
  ctx.strokeStyle=ink
  ctx.stroke()
  ctx.lineWidth=width
  if(foot)ctx.setLineDash(width>2?[3,5]:[1.6,4.2])
  ctx.strokeStyle=paint
  ctx.stroke()
  if(foot)ctx.setLineDash([])
  if(!arrows||foot)return
  let next=39
  ctx.strokeStyle=ink
  ctx.lineWidth=1.5
  ctx.beginPath()
  for(let i=1;i<list.length;i++){
    const a=list[i-1],b=list[i],length=Math.hypot(b.x-a.x,b.y-a.y)
    if(length<.1)continue
    const u=(b.x-a.x)/length,w=(b.y-a.y)/length
    while(next<length){
      const x=a.x+next*u,y=a.y+next*w
      ctx.moveTo(x-u*2.7+w*2.7,y-w*2.7-u*2.7)
      ctx.lineTo(x+2*u,y+2*w)
      ctx.lineTo(x-u*2.7-w*2.7,y-w*2.7+u*2.7)
      next+=84
    }
    next-=length
  }
  ctx.stroke()
}

function clipped(ride,t,c){
  if(!c||!riding(t)||c.line!==ride.line||t.missed)return ride.path
  if(t.arrived)return [c,ride.to.wait]
  // Wrap at the true ring boundary. A route may cross itself several
  // times, so nearest-point clipping would drop an entire neighbourhood.
  const length=c.line.length
  const at=(c.at-ride.from.stop.at+length)%length
  if(at>ride.distance+.2)return ride.path
  const left=ride.path.length-1
  let i=1
  while(i<left&&ride.path[i].along<at)i++
  return [c,...ride.path.slice(i)]
}

export function paintJourney(ctx,v,plan,t=null,radar=false,player=null){
  const current=t?.index||0,projectAt=project(v)
  const {legs}=plan
  ctx.save()
  for(let j=current;j<legs.length;j++){
    const leg=legs[j],foot=leg.kind==='walk'
    const path=j===current&&t?(foot?t.path:clipped(leg,t,player?.passenger)):leg.path
    if(!path)continue
    if(radar&&j>current+1)break
    trail(ctx,path.map(projectAt),foot?paper:colour(leg.line),radar?(foot?1.87:3.4):foot?3.3:5.7,foot,!radar)
    if(!foot){
      const stops=leg.stops
      const next=j===current&&t?stops.indexOf(player?.passenger?.next):1
      for(let i=Math.max(1,next);i<stops.length-1;i++){
        const point=projectAt(stops[i])
        if(point.x<0||point.x>v.w||point.y<0||point.y>v.h)continue
        if(v.k>.048||!radar)spot(ctx,point,radar?2.45:3.7,ink,colour(leg.line),1.85)
      }
    }
  }
  for(let j=1;j<legs.length;j+=2){
    if(j<current||radar&&j>current+1)continue
    const r=legs[j],a=projectAt(r.from.wait),b=projectAt(r.to.wait)
    if(j>current){
      spot(ctx,a,radar?4.7:7.6,colour(r.line))
      if(!radar)badge(ctx,a,'№ '+r.line.ref,colour(r.line))
    }
    spot(ctx,b,radar?4.5:6.4,paper)
  }
  ctx.restore()
  if(!radar)return plan.end
  const leg=legs[current]
  return leg.kind==='ride'?leg.to.wait:leg.path.at(-1)
}

export function paintActiveRide(ctx,state,v,radar){
  const t=activeTrip(state)
  if(t)return paintJourney(ctx,v,t.plan,t,radar,state.player)
}

const hubs=new Set(['Медведево','Вокзал','Автовокзал','Тарханово','Патриаршая площадь','Рынок','Ремзавод',
  'Дом Быта','Университет','Парк Победы','Кирзавод','Республиканская больница','улица Кирова'])
export function paintLines(ctx,v,graph,selected,player){
  const points=[],projectAt=project(v)
  ctx.save()
  ctx.fillStyle='#06142355'
  ctx.fillRect(0,0,v.w,v.h)
  const lines=selected?[selected]:graph.lines
  ctx.globalAlpha=selected?1:.73
  for(const line of lines){
    const path=line.sections.map(projectAt)
    path.push(path[0])
    trail(ctx,path,colour(line),selected?4.7:2.6,false,selected)
  }
  ctx.globalAlpha=1
  const hero=projectAt(player)
  const boxes=[{x:hero.x-17,right:hero.x+17,y:hero.y}],labels=new Set()
  const list=selected?graph.byLine.get(selected):graph.places.map(q=>q.visits[0]).concat(graph.unserved||[])
  for(const entry of list){
    if(!entry)continue
    const p=projectAt(entry.wait)
    if(p.x< -6||p.x>v.w+6||p.y< -6||p.y>v.h+6)continue
    const name=entry.stop.name,hub=hubs.has(name)
    points.push({...p,entry})
    const size=v.k>.33?5.7:selected?3.3:hub?3.35:v.k<.085?1.55:2.4
    spot(ctx,p,size,entry.unserved?'#86939e':paper,ink,size<2?1:1.5)
    if(!name||name==='Остановка'||(!hub&&v.k<(selected ? .095 : .55))||labels.has(name))continue
    ctx.font='bold 12px sans-serif'
    const w=ctx.measureText(name).width
    if(p.y<13||p.y>v.h-30)continue
    const left=[p.x+8,p.x-w-8].find(x=>x>=4&&x+w<=v.w-5&&
      !(x+w>v.w-(v.w<480?99:55)&&Math.abs(p.y-v.h*.5)<96)&&
      !boxes.some(b=>Math.abs(p.y-b.y)<20&&x<b.right&&x+w>b.x))
    if(left==null)continue
    labels.add(name)
    boxes.push({x:left-11,y:p.y,right:left+w+11})
    ctx.lineWidth=3.35
    ctx.textBaseline='middle'
    ctx.textAlign='left'
    ctx.strokeStyle=ink
    ctx.strokeText(name,left,p.y)
    ctx.fillStyle=paper
    ctx.fillText(name,left,p.y)
  }
  ctx.restore()
  return points
}
