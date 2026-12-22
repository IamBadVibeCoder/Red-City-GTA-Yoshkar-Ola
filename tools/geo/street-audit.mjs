// Offline camera planner. No map tiles, panoramas or API calls are made here.
import {parseArgs} from 'node:util'
import {World,along,contains,dist} from '../../src/geo/index.js'
import {edge} from '../../src/geo/blocks.js'
import {trackWood} from '../../src/geo/wood.js'
import {normalize} from '../../src/geo/places.js'
import records from '../../src/geo/housing-records.json' with {type:'json'}
import data from '../../public/data/world.json' with {type:'json'}

const defaults=[448,9604,7398,7409,4902,7163,13408,1349,29756,29757,29758]
const help='node tools/geo/street-audit.mjs [--json] [--housing | 448 "Павленко 5" ...]'
const caution='Ракурсы расчётные. Наличие панорам и совпадение фасадов не проверено. Сверьте позицию, направление и дату снимка вручную.'
const round=(x,n=2)=>Number(x.toFixed(n))
const rad=Math.PI/180
const eye=1.67

export function selectBuildings(world,queries){
  const ids=new Set()
  for(const query of queries){
    const address=normalize(String(query))
    const found=/^\d+$/.test(query)?[world.buildings[Number(query)]].filter(Boolean):
      world.buildings.filter(b=>b.addr&&normalize(b.addr)===address)
    if(!found.length)throw Error('Не найден адрес или контур «'+query+'»')
    // Keep every matching footprint. Equal street names occur across villages.
    for(const b of found)ids.add(b.id)
  }
  return [...ids].map(id=>world.buildings[id])
}

function geo(w,p){
  const [lat,lon]=w.origin,[dz,dx]=w.metresPerDegree
  return {x:round(p.x),z:round(p.z),lat:round(lat-p.z/dz,7),lon:round(lon+p.x/dx,7)}
}

function url(base,params){
  return base+'?'+new URLSearchParams(params)
}

function links(from,heading,pitch){
  const point=[from.lon,from.lat].join(',')
  const qa=[from.x,from.z,round(heading*rad,6),round(-pitch*rad,6),892]
  return {
    yandex:url('https://yandex.ru/maps/',{l:'stv,sta',ll:point,'panorama[point]':point,
      'panorama[direction]':[heading,pitch].join(','),z:18}),
    google:url('https://www.google.com/maps/@',{api:1,map_action:'pano',
      viewpoint:[from.lat,from.lon].join(','),heading,pitch,fov:80}),
    qa:url(new URL('qa.html',process.env.HOST_URL||'http://127.0.0.1:5187/').href,
      {q:1,pos:qa.join(',')})
  }
}

function visibility(w,a,b,d,y){
  let trees=false
  // The target lies on the wall. Stop just short of the contact tolerance.
  for(let u=.25;u<d-.1;u+=.4){
    const t=u/d
    const x=a.x+t*(b.x-a.x),z=a.z+t*(b.z-a.z)
    if(w.solid(x,eye+t*(y-eye),z))return
    if(w.trunks.hit(x,z,2,0))trees=true
  }
  return {trees}
}

function plan(w,b,faces,street,previous){
  const choices=[]
  const reach=street?95:58
  const roadName=normalize(b.addr?.split(',')[0]||'')
  for(const {e,i} of faces){
    const spots=e.length>10?[.5,.25,.75]:[.5]
    for(const fraction of spots){
      const target=e.point(e.length*fraction)
      if(!contains(target.x-.1*e.nx,target.z-.1*e.nz,b))continue
      for(const s of w.near(target.x,target.z,reach,'segments')){
        const r=s.r
        if(!r.drive||r.bridge||r.passage||r.tunnel||r.type==='track')continue
        const local=r.type==='service'||r.type==='living_street'
        if(street===local)continue
        const centre=(target.x-s.a.x)*s.dx+(target.z-s.a.z)*s.dz
        const t=Math.max(0,Math.min(s.len,centre))
        const offsets=s.len>4?[0,-3,3,-7,7]:[0]
        for(const offset of offsets){
          if(t+offset<0||t+offset>s.len)continue
          const a=along(s,t+offset)
          const d=dist(a,target)
          if(d<6||d>reach||previous&&dist(a,previous.from)<8)continue
          const incidence=((a.x-target.x)*e.nx+(a.z-target.z)*e.nz)/d
          if(incidence<.51)continue
          const ideal=Math.max(16,Math.min(46,b.h*1.52))
          const sameStreet=roadName&&r.name&&normalize(r.name)===roadName
          // Prefer another side of the house on the second pass. Two
          // different road IDs may share one junction or the same approach.
          const cosine=previous?((target.x-a.x)*Math.sin(previous.heading*rad)-
            (target.z-a.z)*Math.cos(previous.heading*rad))/d:0
          const score=Math.abs(d-ideal)+35*(1-incidence)-.75*Math.min(e.length,45)+
            Math.max(0,b.h-d)*2+cosine*22-(sameStreet?28:0)+Math.abs(.5-fraction)*14
          choices.push({a,target,i,d,s,score})
        }
      }
    }
  }
  const y=Math.max(eye,b.h*.46)
  let fallback
  for(const {a,target,i,d,s} of choices.sort((a,b)=>a.score-b.score)){
    trackWood(w,a)
    if(w.blocked(a.x,a.z,.42)||Number.isFinite(w.clearance(a.x,a.z,.42)))continue
    const view=visibility(w,a,target,d,y)
    if(!view)continue
    const from=geo(w,a)
    const heading=round((Math.atan2(target.x-a.x,a.z-target.z)/rad+360)%360,1)%360
    const pitch=round(Math.atan2(y-eye,d)/rad,1)
    const shot={kind:street?'Улица':'Местный проезд',road:s.r.name||s.r.type,segment:s.id,trees:view.trees,
      from,target:{...geo(w,target),y:round(y)},edge:i,distance:round(d),heading,pitch,
      links:links(from,heading,pitch)}
    if(!view.trees)return shot
    fallback??=shot
  }
  return fallback
}

export function auditBuilding(w,b){
  const faces=Array.from({length:b.p.length/2},(_,i)=>({e:edge(b.p,i),i}))
    .filter(({e})=>e.length>=2).sort((a,b)=>b.e.length-a.e.length)
  const street=plan(w,b,faces,true)
  const views=[street,plan(w,b,faces,false,street)].filter(Boolean)
  // A bounding-box centre can be in the yard. Mark a facade on the actual ring.
  const mark=views[0]?.target||geo(w,faces.length?faces[0].e.point(faces[0].e.length/2):{x:b.p[0],z:b.p[1]})
  const point=[mark.lon,mark.lat].join(',')
  const raw=data.buildings[b.id]
  return {id:b.id,address:b.addr||b.name||'Без адреса',levels:b.levels,height:b.h,
    originalLevels:raw?.levels,year:b.year,structure:b.structure,material:b.material,
    roof:b.roofShape,colour:b.color,doors:b.doors.map(d=>d.id),
    spans:b.spans?.length||0,parts:b.parts?.length||0,
    mark:{lat:mark.lat,lon:mark.lon},
    yandex:url('https://yandex.ru/maps/',{ll:point,pt:point,z:19}),
    osm:url('https://www.openstreetmap.org/',{mlat:mark.lat,mlon:mark.lon})+'#map=19/'+mark.lat+'/'+mark.lon,
    views}
}

function markdown(report){
  const lines=['# Ручная сверка фасадов','',report.caution,'',
    'Снимок карты '+report.snapshot+'. Координаты указаны в порядке широта, долгота. Углы в градусах, азимут от севера по часовой стрелке.','']
  for(const b of report.buildings){
    const model=[b.originalLevels===b.levels?b.levels+' эт.':b.originalLevels+' → '+b.levels+' эт.',
      b.height+' м',b.year&&b.year+' г.',b.structure,b.material,b.colour,b.roof,
      'перекрытий над проходами '+b.spans,'частей '+b.parts,'входы '+(b.doors.join(', ')||'—')]
    lines.push('## '+b.address+' · #'+b.id,'',model.filter(Boolean).join(' · '),'',
      '[Фасад на Яндекс Картах]('+b.yandex+') · [OSM]('+b.osm+') · '+b.mark.lat+', '+b.mark.lon,'')
    if(!b.views.length)lines.push('Свободная точка с прямым обзором не найдена. Выберите ракурс на карте вручную.','')
    for(const v of b.views){
      const {from:f,target:t,links:l}=v
      lines.push('**'+v.kind+' · '+v.road+'** · отрезок '+v.segment+' · грань '+v.edge+
        (v.trees?' · возможны помехи от деревьев':''),'',
        f.lat+', '+f.lon+' → '+t.lat+', '+t.lon+' · '+v.distance+' м · азимут '+v.heading+'° · наклон '+v.pitch+'°','',
        '[Яндекс Панорамы]('+l.yandex+') · [Google Street View]('+l.google+') · [Вид в игре]('+l.qa+')','')
    }
    lines.push('- [ ] Проверены дата и положение снимка, видимые этажи, фасад, входы, арки и проезды.',
      '- [ ] Панорамы нет или сервис перенёс камеру. Требуется другой ракурс.','')
  }
  return lines.join('\n')
}

if(import.meta.main){
  try{
    const {positionals,values}=parseArgs({allowPositionals:true,options:{
      json:{type:'boolean'},housing:{type:'boolean'},help:{type:'boolean',short:'h'}
    }})
    if(values.help)console.log(help)
    else{
      if(values.housing&&positionals.length)throw Error(help)
      const w=new World(data)
      if(!positionals.length&&w.sourceSha256!==records.source)throw Error('Для этой карты требуется сверить индексы домов.')
      const queries=values.housing?records.homes.map(r=>r[0]):positionals.length?positionals:defaults
      const report={snapshot:data.timestamp,caution,
        buildings:selectBuildings(w,queries).map(b=>auditBuilding(w,b))}
      console.log(values.json?JSON.stringify(report,null,2):markdown(report))
    }
  }catch(error){
    console.error(error.message)
    process.exitCode=1
  }
}
