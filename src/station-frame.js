import {trainSize,railPoint} from './life/trains.js'
import {sightline} from './photo.js'
import {ticketRecord} from './ticket-record.js'

export const calendar='Календарик «Два вокзала»'
export const railTitle='Первый путь · Йошкар-Ола'
export const validPrint=entry=>typeof entry?.pic==='string'&&entry.pic.length<340000&&
  /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(entry.pic)&&Number.isFinite(entry.at)
export function restoreStation(data){
  const story={}
  const ticket=ticketRecord(data?.ticket)
  if(ticket)story.ticket=ticket
  for(const key of ['rail','bus']){
    if(Number.isInteger(data?.[key])&&data[key]>=1&&data[key]<=3)story[key]=data[key]
  }
  if(validPrint(data?.printShot))story.printShot={pic:data.printShot.pic,at:data.printShot.at,label:railTitle}
  else if(data?.forKate===true)story.forKate=true
  return story
}
export function invitePhotographer(g){
  if(g.inventory[calendar]!==1||g.stationStories.printShot)return false
  if(!g.stationStories.forKate){
    g.stationStories.forKate=true
    g.save()
  }
  return true
}

// Position the suggested viewpoint on the station side of the tracks, looking
// down the first platform. This is measured in the simulated railway's frame.
export function platformSpot(g){
  const t=g.life.trains?.[0]
  if(!t)return
  const p=railPoint(t.route,t.route.station-28.6),a=t.route.platforms[0]
  return {x:p.x+9.4*a.dx,z:p.z+9.4*a.dz,yaw:-1.096}
}
export function stationCall(t){
  if(!t)return ''
  if(t.sleeping)return 'Первый путь · рейсы с 07:10'
  if(t.available)return t.doors>.25?'Поезд у платформы':'Первый путь · поезд на станции'
  const d=Math.round(Math.abs(t.at-t.route.station)/10)*10
  if(t.stage%2===1)return t.hold?'Поезд разворачивается':'Поезд уходит · дождитесь следующего'
  return d<70?'Первый путь · прибытие':'До поезда около '+d+' м'
}
export function cameraPlatform(g){
  if(!g.stationStories?.forKate||g.room||!g.inventory[calendar]||g.stationStories.printShot)return
  const p=g.player,d=g.world.doors[196]
  if(!d||p.car||p.scooter||p.passenger||p.ragdoll||p.wheelPass||p.terrace||
    (p.x-d.x)**2+(p.z-d.z)**2>55**2)return
  const t=g.life.trains?.[0]
  if(!t)return
  const a=t.route.platforms[0]
  const setback=(p.x-a.x)*a.dx+(p.z-a.z)*a.dz
  if(setback>=1.32&&setback<=15.6)return t
}

// Use the window band on the side facing the platform. A ray to the centre
// of the car would hit the solid train itself before reaching the subject.
function windowPoint(p,c){
  const side=Math.sign((p.z-c.z)*c.ux-(p.x-c.x)*c.uz)*trainSize.width/2
  const x=c.x-side*c.uz,z=c.z+side*c.ux
  const d=Math.hypot(p.x-x,p.z-z)
  return d<=49?{x,y:2.394,z,surface:.084,zoom:Math.max(25,Math.min(57,529/d)),d}:null
}
export function trainSubject(g){
  const t=cameraPlatform(g)
  if(!t||Math.abs(t.at-t.route.station)>86)return
  let best
  for(const c of t.coaches){
    const q=windowPoint(g.player,c)
    if(q&&(!best||q.d<best.d))best=q
  }
  return best
}
export function trainFrame(g){
  if(!g.photo||!g.graphics?.project)return
  const t=cameraPlatform(g)
  if(!t)return
  const eye=g.graphics.camera.position
  let best
  for(const c of t.coaches){
    const q=windowPoint(eye,c)
    if(!q)continue
    const a=g.graphics.project(q)
    if(!a.visible||Math.abs(a.x/innerWidth-.5)>.256||Math.abs(a.y/innerHeight-.5)>.25){
      best??='framing'
      continue
    }
    const halfHeight=q.d*Math.tan(g.zoom*Math.PI/360)
    if(halfHeight<1.46)best='close'
    else if(halfHeight>12.2)best='far'
    else best=sightline(g.world,eye,q,g.life,g.fixtures)
    if(best==='ready')break
  }
  return best
}
export function printPhoto(g,pic){
  const entry={pic,at:g.minutes,label:railTitle}
  if(!validPrint(entry)||!cameraPlatform(g))return false
  g.stationStories.printShot=entry
  g.stationStories.forKate=false
  g.photos[0].label=railTitle
  g.post('Катя повесила ваш снимок поезда на выставке «Два вокзала». Загляните в старый автовокзал на Кокшайском, 19.')
  g.hint('Снимок для Кати · на выставке и в «Путевых заметках»',4900)
  g.save()
  return true
}
