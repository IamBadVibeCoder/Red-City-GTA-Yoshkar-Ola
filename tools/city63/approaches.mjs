// Repeat the local street, driveway and footpath audit against the live
// runtime world. Select an entire rectangle with --line= (empty), or a
// corridor by road name. ACCESS_OUT controls where the report is written.
import {w,fixtures,walkers,stream,open,along,cause,tiled,laneAt,site,round,counts,store} from '../city41/access-core.mjs'
const {vehicleWidth,vehicleLength,insideCar}=await import('../../src/life/math.js')
const {canFit}=await import('../../src/life/road-space.js')
const {footOffset}=await import('../../src/life/pavement.js')
const {approachPath}=await import('../../src/geo/walk.js')

const option=(key,value)=>process.argv.find(s=>s.startsWith('--'+key+'='))?.slice(key.length+3)??value
const line=option('line','^(улица Машиностроителей|переулок Машиностроителей|Магистральная улица|улица Магистральная)$')
const pattern=new RegExp(line,'iu')
const box=option('box','-4150,-2300,-678,1420').split(',').map(Number)
const band=Number(option('band','179'))
const tag=option('tag','machine63')
const [left,top,right,bottom]=box
if(box.length!==4||!box.every(Number.isFinite)||left>=right||top>=bottom||!(band>0&&band<1e4)||!/^[a-z0-9_-]+$/i.test(tag))
  throw Error('Expected --box=left,top,right,bottom --band=metres --tag=name')
const inside=p=>p.x>=left&&p.x<=right&&p.z>=top&&p.z<=bottom
const anchors=w.segments.filter(s=>s.r.drive&&inside(s.a)&&pattern.test(s.r.name||''))
if(line&&!anchors.length)throw Error('No matching streets in the bounding box')
const selected=new Set(anchors)
function near(p){
  if(!line)return inside(p)
  for(const s of w.layers.segments.around(p.x,p.z,band)){
    if(!selected.has(s))continue
    const dx=p.x-s.a.x,dz=p.z-s.a.z
    const t=Math.max(0,Math.min(s.len,s.dx*dx+s.dz*dz))
    if((dx-t*s.dx)**2+(dz-t*s.dz)**2<band*band)return true
  }
  return false
}
const segments=w.segments.filter(s=>near(s.a)||near(s.b)).sort((a,b)=>tiled(a.a,b.a))
const homes=w.buildings.filter(near).sort(tiled)
const van={variant:2},radius=vehicleWidth(van)*.51,reach=vehicleLength(van)*.5-.83
const defects=[],doors=[],missing=[]
let probes=0,steps=0,paths=0
await walkers()
for(const s of segments){
  if(s.indoor)continue
  const n=Math.max(1,Math.ceil(s.len/.165)),drive=!!s.r.drive
  const yaw=Math.atan2(s.dx,-s.dz)
  for(const dir of drive?[-1,0,1]:[0]){
    if(dir<0&&s.r.oneway)continue
    const offset=dir?laneAt({world:w},s,dir):0
    let row
    for(let i=0;i<=n;i++){
      const t=i*s.len/n
      // An OSM path to a door ends in its wall plane. Only the five
      // exterior stubs next to the indoor links have this allowance.
      if(t<.56&&[21241,21244,89533].includes(s.id))continue
      if(s.len-t<.56&&[21242,89531].includes(s.id))continue
      const p=along(s,t,drive?offset:footOffset(s,t,offset))
      stream(p)
      probes++
      const blocked=drive?!canFit(w,van,p,yaw)||fixtures.at(p.x,p.z,radius):!open(p,w.floor(p.x,p.z))
      if(!blocked){row=null;continue}
      if(!row){
        const body=drive?[p,along(s,t+reach,offset),along(s,t-reach,offset)]:[p]
        const hit=body.map(q=>cause(q,drive?radius:.33,drive)).find(h=>h.kind!=='terrain')||{kind:'terrain'}
        row={id:s.id,drive,kind:s.r.type,dir,offset:round(offset),first:round(t),...site(p),hit}
        defects.push(row)
      }
      row.last=round(t)
    }
  }
}

for(const b of homes)for(const d of b.doors){
  const path=approachPath(w,d)?.path
  if(!path?.length){missing.push(d.id);continue}
  paths++
  const cars=w.parking.filter(c=>(c.x-d.x)**2+(c.z-d.z)**2<120**2).map(c=>({...c,variant:2}))
  outer:for(let i=1;i<path.length;i++){
    const a=path[i-1],z=path[i],n=Math.max(1,Math.ceil(Math.hypot(z.x-a.x,z.z-a.z)/.128))
    for(let j=0;j<=n;j++){
      const p={x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n}
      stream(p)
      steps++
      const h=w.floor(p.x,p.z)
      const car=cars.find(c=>insideCar(p,c,.76))
      if(!open(p,h)||car){
        doors.push({id:b.id,door:d.id,street:b.addr||b.name,...site(p),
          hit:car?{kind:'car',...site(car)}:cause(p,.33,false,h)})
        break outer
      }
    }
  }
}
const summary={anchors:anchors.length,segments:segments.length,homes:homes.length,probes,
  drives:counts(defects.filter(q=>q.drive)),walk:counts(defects.filter(q=>!q.drive)),
  paths,missing:missing.length,steps,doorIssues:counts(doors)}
store(tag,{line,box,band,summary,defects,doors,missing})
console.log(JSON.stringify(summary))
