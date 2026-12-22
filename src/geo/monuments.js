// A named point and a coordinate are both required. In particular there are
// several monuments to Lenin and two busts of Chavayn on this map.
import {cards} from './history.js'
const catalogue=new WeakMap()
export function monuments(world){
  if(!world?.pois)return []
  let list=catalogue.get(world)
  if(list)return list
  list=[]
  const locations=new Map()
  for(const p of world.pois){
    if(['artwork','memorial','monument','cannon','locomotive'].includes(p.type))
      locations.set(p.x+' '+p.z,p)
  }
  for(const [id,x,z,name,text,source,url,radius=5] of cards){
    let poi=locations.get(x+' '+z)
    if(id==='onar70'&&world.buildings?.[3079]?.onar70)poi={name,x,z,type:'monument'}
    if(id==='gate'&&world.buildings?.[10367]?.parkGate)poi={name,x,z,type:'monument'}
    if(!poi)continue
    const type=['cannon','locomotive'].includes(poi.type)?'monument':poi.type
    const angle=id==='gate'?1.227:id==='onar70'?1.19:0
    list.push({id,x,z,name,text,source,url,radius,poi,type,angle})
  }
  catalogue.set(world,list)
  return list
}

// Map lookup only. Do not select an attraction when the player clicked an
// adjacent business, road or mission waypoint.
export function monumentFor(world,p){
  if(!p)return null
  return monuments(world).find(c=>c.x===p.x&&c.z===p.z)??null
}

export function monumentAt(world,p){
  if(!p)return null
  let nearest=null,best=Infinity
  for(const card of monuments(world)){
    const d=(p.x-card.x)**2+(p.z-card.z)**2
    if(d<best&&d<=card.radius**2){nearest=card;best=d}
  }
  return nearest
}

// Keep the actual marker over the sculpture and place visitors facing it
// from outside the plinth or retaining wall.
export function monumentTarget(world,card){
  const {x,z,radius,name}=card
  const gap=Math.min(radius-.43,Math.max(1.69,radius*.644))
  for(let i=0;i<24;i++){
    const a=card.angle??0,phi=a+(i%2?-1:1)*Math.ceil(i*.5)*Math.PI/12
    const u=x+gap*Math.sin(phi),v=z+gap*Math.cos(phi)
    if(world.blocked(u,v,.6))continue
    return {x:u,z:v,label:name,yaw:Math.atan2(x-u,v-z)}
  }
  const p=world.safe(x,z,.56)
  return {...p,label:name,yaw:Math.atan2(x-p.x,p.z-z)}
}
