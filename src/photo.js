import {gateStone} from './geo/clock.js'
import points from './photo-spots.json' with {type:'json'}
import {scenery,throughCar,throughTrain} from './ballistics.js'
import {dist} from './geo/index.js'
import {rayBox} from './destruction.js'

// A narrow strip of foreground is enough to hide a cyclist or a face.
// Ignore the person riding the vehicle we are trying to photograph.
function foreground(eye,q,life,fixtures,ray,limit){
  if(ray.y<-.999||ray.y>.999)return false
  for(const n of life?.people||[]){
    if(n===q.subject?.rider||n.hp<=0||n.ragdoll||n.ride?.progress>.55)continue
    const dx=n.x-eye.x,dz=n.z-eye.z
    const d=(dx*ray.x+dz*ray.z)/(1-ray.y**2)
    if(d<=0||d>=limit)continue
    const y=eye.y+d*ray.y-(n.ground||0)
    if(y<.08||y>1.82-(n.crouch||0)*.46)continue
    if((dx-d*ray.x)**2+(dz-d*ray.z)**2<(y>1.58?.204:.31)**2)return true
  }
  for(const o of fixtures?.objects?.values()||[]){
    if(o.hp<=0||o.kind==='glass'||Math.abs(o.x-eye.x)>limit+3||Math.abs(o.z-eye.z)>limit+3)continue
    const cross=Math.abs((o.x-eye.x)*ray.z-(o.z-eye.z)*ray.x)
    if(cross>2.2)continue
    if(rayBox(o,eye,ray,limit)<limit)return true
    // The displayed route plate is wider than its collision post.
    if(o.kind==='stop'&&cross<.58&&rayBox({...o,width:.996},eye,ray,limit)<limit)return true
  }
  return false
}

// A façade point can be a few cm inside the OSM polygon. The subject
// also has volume. Limit the test to the unobstructed space in front of it.
export function sightline(world,eye,q,life,fixtures){
  const height=q.y+(q.ground||0)-eye.y
  const length=Math.hypot(q.x-eye.x,q.z-eye.z,height)
  const room=q.surface??(q.y<2?.55:q.y<5?1.12:2.7)
  if(length<=room+.23)return 'close'
  const ray={x:(q.x-eye.x)/length,y:height/length,z:(q.z-eye.z)/length}
  const limit=length-room
  if(fixtures&&foreground(eye,q,life,fixtures,ray,limit))return 'obstructed'
  if(life){
    if(throughTrain(life,eye,ray,limit)<limit)return 'traffic'
    for(const c of life.cars){
      if(c===q.subject)continue
      if(Math.abs(c.x-eye.x)>limit+7||Math.abs(c.z-eye.z)>limit+7)continue
      if(throughCar(eye,ray,c,limit)<limit)return 'traffic'
    }
  }
  const wall=scenery(world,eye,ray,limit)
  if(wall===limit)return 'ready'
  // Here the subject is the whole four-sided clock tower. Seeing one of
  // its masonry faces counts even if the centre is inside the upper stage.
  if(q.id==='cab-shadow-2'&&gateStone(eye.x+ray.x*wall,eye.y+ray.y*wall,eye.z+ray.z*wall))return 'ready'
  return 'obstructed'
}

export function shotStatus(g){
  const p=g.player,q=g.goal
  if(p.terrace||p.wheelPass||!g.photo||q?.kind!=='photo')return ''
  const d=dist(q,p)
  if(d>q.radius)return 'far'
  if(d<1.45)return 'close'
  const a=g.graphics.project(q)
  if(!a.visible||Math.abs(a.x/innerWidth-.5)>=.225||Math.abs(a.y/innerHeight-.5)>=.27)return 'framing'
  return sightline(g.world,g.graphics.camera.position,q,g.life)
}
export const photoHint={
  back:'Снимите с лицевой стороны',
  close:'Отойдите немного назад',far:'Подойдите ближе к цели',
  traffic:'Транспорт закрыл обзор',obstructed:'Цель загорожена. Смените ракурс',
  framing:'Поместите цель в центр кадра'
}

const cache=new WeakMap()
export function photoSpot(q){
  if(!q||q.kind!=='photo'||!points[q.id])return q
  if(!cache.has(q))cache.set(q,{id:q.id,...points[q.id],kind:'photo',label:'Место съёмки · '+q.label})
  return cache.get(q)
}
