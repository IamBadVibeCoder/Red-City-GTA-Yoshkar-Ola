import {deckPoint} from '../vehicles/deck.js'
import {Vector3} from 'three'
import {cabinMount} from '../vehicles/cabin.js'
import {heavyFor} from '../vehicles/heavy-spec.js'
import {throughCar,scenery} from '../ballistics.js'
import {rayBox,specs} from '../destruction.js'
import takes from './taxi-takes.json' with {type:'json'}

// UE5 control points are local to the standard cab. Scale the baseline with
// the distance between seats and move the tripod to the right eye height.
const aim=new Vector3(),ray=new Vector3(),eye=new Vector3(),target=new Vector3(),tripod=new Vector3()
function view(point,car,side,height,depth){
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw)
  const x=point.x*side,z=(point.z+.098)*side+depth
  point.set(car.x+c*x-s*z,point.y+height-1.177+.015,car.z+s*x+c*z)
  deckPoint(point,car)
}
export function taxiDialogue(g){
  return !!(g.player.car&&g.fares?.[0]==='Соня'&&/^d03-l[1-5]$/.test(g.dialogue?.id))
}

// Query only the local 16 m cell. The 5 m overlap covers the whole
// dolly move, checked from its initial position to keep the take stable.
function occluded(fixtures,reach){
  if(!fixtures?.colliders)return false
  for(const o of fixtures.colliders((tripod.x+target.x)/2,(tripod.z+target.z)/2)){
    if(o.hp<=0)continue
    const dx=o.x-tripod.x,dz=o.z-tripod.z
    const along=dx*ray.x+dz*ray.z
    if(along< -2||along>reach+2)continue
    const side=Math.abs(dx*ray.z-dz*ray.x)
    if(side>2)continue
    if(rayBox(o,tripod,ray,reach)<reach)return true
    // Cover the face and adjacent passenger window as well as the
    // optical centre when a vertical post is close to the camera.
    const [width,,height]=specs[o.kind]
    if(height>=2.6&&along>=0&&along<reach&&side<width*.5+along*.234){
      const y=tripod.y+ray.y*along-(o.ground||0)
      if(y>0&&y<height)return true
    }
  }
  return false
}

export function taxiLens(g,cam,age,fov){
  const c=g.player.car,d=g.dialogue
  const [pilot,h,z]=heavyFor(c)?.eye||cabinMount(c)
  const scale=Math.abs(pilot)/.373
  const driver=d.speaker==='Даня'
  const first=d.id==='d03-l1'
  const names=c.pendingSeats&1?['approach','kerb','nose','right','pair']:first?['pair','right','left']:
    driver?['insideDriver','driver','left','pair']:['insideFare','passenger','right','pair']
  for(const option of names){
    const orbit=option==='kerb'?.943:option==='nose'?-.776:0
    const name=orbit?'approach':option
    const from=name==='pair'&&c.cab&&takes.cab?takes.cab:takes[name]
    eye.fromArray(from.eye)
    aim.fromArray(from.dir)
    target.copy(eye).addScaledVector(aim,from.focus??(name==='approach'?5.47:name==='pair'?2.54:1.858))
    const push=Math.min(4,age)*(from.focus?.006:name==='approach'?.137:.026)
    eye.addScaledVector(aim,push)
    if(orbit){
      // Swing the original moving rig around its focus. A lamp beside
      // the starting parking bay otherwise cuts the shot in two.
      const x=eye.x-target.x,z=eye.z-target.z,u=Math.cos(orbit),v=Math.sin(orbit)
      eye.x=target.x+x*u-z*v
      eye.z=target.z+x*v+z*u
    }
    let width=from.fov
    if(from.focus){
      // The forward-control van and the sports coupe have a low mirror
      // bracket. Pull behind it, keeping the same centre of attention.
      const clearance=c.model==='bread'?.422:c.model==='sport'?.367:c.variant===1?.203:0
      if(clearance){
        eye.lerp(target,clearance)
        width=2*Math.atan(Math.tan(width*Math.PI/360)/(1-clearance*.86))*180/Math.PI
      }
      if(driver){
        target.x-=.033
        if(!c.cab)target.y-=c.variant===2?.069:.042
      }else if(c.variant===2)target.y-=.023
    }
    view(eye,c,scale,h,z)
    view(target,c,scale,h,z)
    ray.subVectors(target,eye)
    const length=ray.length()
    ray.normalize()
    if(scenery(g.world,eye,ray,length)<length)continue
    if(!from.focus){
      tripod.copy(eye).addScaledVector(ray,-push*scale)
      if(occluded(g.fixtures,length+push*scale))continue
    }
    if(g.life.cars.some(other=>other!==c&&Math.abs(eye.x-other.x)<length+8&&
      Math.abs(eye.z-other.z)<length+8&&throughCar(eye,ray,other,length)<length))continue
    cam.position.copy(eye)
    cam.lookAt(target)
    cam.fov=fov(width)
    return true
  }
  return false
}
