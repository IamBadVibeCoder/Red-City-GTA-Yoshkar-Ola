import {archways} from './arches.js'
import {category,doorOccupant} from './places.js'

// A single postal address can occupy several building polygons. Avoid
// joining houses with the same street name in neighbouring settlements.
function connected(a,b){
  if(a.boulevard&&a.boulevard===b.boulevard)return true
  const dx=Math.max(0,b.left-a.right,a.left-b.right)
  const dz=Math.max(0,b.top-a.bottom,a.top-b.bottom)
  if(dx*dx+dz*dz>441)return false
  for(let i=0;i<a.p.length;i+=2){
    for(let j=0;j<b.p.length;j+=2){
      if((a.p[i]-b.p[j])**2+(a.p[i+1]-b.p[j+1])**2<441)return true
    }
  }
  return false
}
const alpha='АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ'
const tag=i=>(i<alpha.length?'':alpha[Math.floor(i/alpha.length)-1])+alpha[i%alpha.length]
const postal=b=>b.addr?.toLowerCase().replace(/\s+/g,' ').replace(/ё/g,'е').trim()
function side(d,c){
  const compass=['восток','юго-восток','юг','юго-запад','запад','северо-запад','север','северо-восток']
  return compass[(Math.round(Math.atan2(d.z-c.z,d.x-c.x)*4/Math.PI)+8)%8]
}

export function addressDoors(world,b){
  if(!b)return []
  const doors=new Set(b.doors)
  const addr=postal(b)
  if(addr){
    const buildings=new Set([b])
    // Continue from every connected wing. Starting at the far end of a
    // long building must yield the same list and letters at both ends.
    for(const member of buildings){
      const {x,z,left,right,top,bottom}=member
      const range=Math.max(60,(right-left)*.5+22,(bottom-top)*.5+22)
      const group=member.boulevard?world.sites.boulevard:world.near(x,z,range,'buildings')
      for(const wing of group)if(!buildings.has(wing)&&postal(wing)===addr&&connected(wing,member)){
        buildings.add(wing)
        for(const d of wing.doors)doors.add(d)
      }
    }
  }
  for(const d of doors)if(d.savedAlias)doors.delete(d)
  if(doors.size<2)return []
  const ordered=[...doors].sort((a,b)=>a.id-b.id)
  const center={x:0,z:0}
  for(const d of ordered){center.x+=d.x/doors.size;center.z+=d.z/doors.size}
  const angle=d=>Math.atan2(d.x-center.x,center.z-d.z)
  const sorted=ordered.sort((a,b)=>angle(a)-angle(b)||a.id-b.id)
  return sorted.map((d,i)=>{
    const t=doorOccupant(d),house=d.theme==='residential'
    const label=house?(d.porch?.ref?'Подъезд № '+d.porch.ref:d.porch?.stairNo?d.label:'Подъезд'):(t?.name||d.label||category(d.theme))
    const part=side(d,center)
    const detail=d.b.childHospital56&&d.exitLabel?(d===d.b.childHospital56?'Со стороны улицы Волкова':'Со двора'):house?(d.porch?.estimated?'Ориентировочно · ':'')+part:
      d.tenants.length>1?'Ещё '+(d.tenants.length-1)+' · '+part:category(t?.type||d.theme)+' · '+part
    return {tag:tag(i),door:d,b:d.b,point:d,label,type:house?'residential':t?.type||d.theme,detail}
  })
}

// The three garage-width openings all have two-way access. The exterior
// point is far enough from each portal to place a van on its own wheels.
export function houseGates(b){
  if(b?.boulevard!==4)return []
  return archways.map((a,id)=>{
    const point=a.point(0,6.75)
    return {tag:a.name[0],label:['Восточный въезд','Северный въезд','Западный въезд'][id],
      type:'archway',point,gate:id,yaw:a.angle,line:[point,a.point(0,-a.length-6)],
      detail:a.side?'Арка и боковой проход':'Под автомобильной аркой',
      info:'Проезд во двор дома на Ураева, 4.'+(a.side?' Пешеходы могут пройти сбоку.':'')}
  })
}
// Separate coincident labels with short leader strokes. Each anchor stays
// on its own door. Scale is derived from the display in CSS pixels.
export function spreadPins(entries,v){
  const pins=[]
  const margin=17,min=33
  const compact=v.h<=320
  for(const entry of entries){
    const ax=(entry.point.x-v.x)*v.k+v.w/2,ay=(entry.point.z-v.z)*v.k+v.h/2
    if(ax<0||ax>v.w||ay<0||ay>v.h)continue
    let best=null,loss=Infinity
    for(let i=0;i<101;i++){
      const radius=i?9*Math.sqrt(i):0
      const angle=(entry.door?Math.atan2(entry.door.nz,entry.door.nx):0)+i*2.39996323
      const x=Math.min(v.w-margin,Math.max(margin,ax+radius*Math.cos(angle)))
      const y=Math.min(v.h-38,Math.max(margin,ay+radius*Math.sin(angle)))
      let penalty=Math.hypot(ax-x,ay-y)
      if(x>v.w-80&&y<81)penalty+=870
      if(x>v.w-(compact?123:82)&&Math.abs(y-v.h*.52)<(compact?75:124))penalty+=870
      if(y>v.h-52&&(x>v.w-157||x<133))penalty+=720
      for(const pin of pins){
        const d=(pin.x-x)**2+(pin.y-y)**2
        if(d<min*min)penalty+=3*(min*min-d)
      }
      if(penalty<loss){
        best={ax,ay,x,y,entry}
        loss=penalty
        if(loss<1)break
      }
    }
    pins.push(best)
  }
  return pins
}
export function clusterView(entries,w,h){
  const xs=entries.map(e=>e.point.x),zs=entries.map(e=>e.point.z)
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs)
  const marginX=h<=320?Math.min(126,w*.38):Math.min(93,w*.239)
  const k=Math.max(.21,Math.min(5.4,(w-54-marginX)/(right-left+1),(h-92)/(bottom-top+1)))
  return {x:(left+right)*.5+(marginX-22)*.5/k,z:(top+bottom)*.5+16/k,k,w,h}
}
export function paintPins(ctx,v,entries,selected){
  const pins=spreadPins(entries,v)
  ctx.save()
  ctx.font='bold 14px sans-serif'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.lineWidth=2
  for(const pin of pins){
    if(!pin.entry.line)continue
    const end=pin.entry.line[1],a=pin.entry.yaw
    ctx.save()
    ctx.translate((end.x-v.x)*v.k+v.w/2,(end.z-v.z)*v.k+v.h/2)
    ctx.rotate(a)
    for(const [w,c] of [[7,'#18262b'],[3.5,'#ffcb71']]){
      ctx.lineWidth=w
      ctx.strokeStyle=c
      ctx.lineCap=ctx.lineJoin='round'
      ctx.beginPath()
      ctx.moveTo(0,v.k*30);ctx.lineTo(0,0)
      ctx.moveTo(-6,8);ctx.lineTo(0,0);ctx.lineTo(6,8)
      ctx.stroke()
    }
    ctx.restore()
  }
  for(const p of pins){
    if(Math.hypot(p.ax-p.x,p.ay-p.y)<15)continue
    ctx.strokeStyle='#e2d5a9'
    ctx.fillStyle=ctx.strokeStyle
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.ax,p.ay);ctx.stroke()
    ctx.beginPath();ctx.arc(p.ax,p.ay,3,0,Math.PI*2);ctx.fill()
  }
  for(const p of pins){
    const active=p.entry===selected
    ctx.beginPath();ctx.arc(p.x,p.y,active?14.1:12.9,0,Math.PI*2)
    ctx.fillStyle=active?'#ffcd72':p.entry.line?'#463520':p.entry.type==='residential'?'#213c4d':'#572f32'
    ctx.strokeStyle=active?'#fff5cf':p.entry.line?'#ffcb71':p.entry.type==='residential'?'#b8def4':'#f7bc98'
    ctx.fill();ctx.stroke()
    ctx.fillStyle=active?'#1e1b14':'#f6fbff'
    ctx.fillText(p.entry.tag,p.x,p.y+.7)
  }
  ctx.restore()
  return pins
}
