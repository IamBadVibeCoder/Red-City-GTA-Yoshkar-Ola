import {weapons,isMelee} from './activities.js'
import {dist} from './geo/index.js'
import {insideCar} from './life/math.js'

const lifetime=120,limit=24,foeLimit=128
const validSource=s=>typeof s==='string'&&s.length>0&&s.length<=160
export function saveCash(g){
  const items=[]
  for(const d of g.cashDrops){
    if(d.room||d.end<=g.t)continue
    const {x,z,ground,yaw,amount,source}=d
    // Two people can fall in the same spot with the same amount.
    // Use inventory slots, not the coordinates, to identify saved bundles.
    items.push({slot:items.length,x,z,ground,yaw,amount,source,left:d.end-g.t})
  }
  const spent=Array.from(g.lootedFoes)
  return items.length||spent.length?{items,spent}:undefined
}
function restoreCash(g,cash){
  g.cashDrops=[]
  g.cashChecked=new WeakSet()
  g.lootedFoes=new Set(Array.isArray(cash?.spent)?cash.spent.slice(-foeLimit).filter(validSource):[])
  if(!Array.isArray(cash?.items))return
  const seen=new Set()
  for(const item of cash.items.slice(-limit)){
    if(!item||item.room)continue
    const {slot,x,z,ground,yaw,left,amount,source}=item
    if(!Number.isInteger(slot)||slot<0||slot>=limit||seen.has(slot))continue
    if(![x,z,ground,yaw,left].every(Number.isFinite)||left<=0||!Number.isInteger(amount))continue
    if(!(amount>=50&&amount<=1500||amount>=2000&&amount<=5000))continue
    if(source!=null&&(!validSource(source)||seen.has(source)))continue
    seen.add(slot)
    if(source)seen.add(source)
    g.cashDrops.push({x,z,ground,yaw,amount,source,room:null,end:g.t+Math.min(lifetime,left)})
  }
}
export function restoreDrops(g,records,cash){
  restoreCash(g,cash)
  g.dropped=new WeakSet()
  g.drops=[]
  if(!Array.isArray(records))return
  for(const item of records.slice(-limit)){
    if(!item)continue
    const {x,z,ground,yaw,id,count,left}=item
    if(![x,z,ground,yaw,left].every(Number.isFinite)||left<=0||!Number.isInteger(id)||!weapons[id]||id<1)continue
    if(!Number.isInteger(count)||count<(isMelee(id)?0:1)||count>weapons[id].clip)continue
    g.drops.push({x,z,ground,yaw,id,count,room:null,end:g.t+Math.min(lifetime,left)})
  }
}
export function saveDrops(g){
  const out=[]
  for(const d of g.drops){
    if(d.room||d.end<=g.t)continue
    const {x,z,ground,yaw,id,count}=d
    out.push({x,z,ground,yaw,id,count,left:d.end-g.t})
  }
  return out.length?out:undefined
}
function blocked(g,x,z,y,room){
  if(room)return room.blocked?.(x,z,.09,y)
  return g.world.blocked(x,z,.1,y)||g.fixtures?.at(x,z,.1)
}
function obstructed(g,point){
  return g.life.cars?.some(c=>insideCar(point,c,.015))
}
function accessible(g,a,b,room,skip=0,taking=false){
  const gap=dist(a,b)
  const vehicles=taking&&!room&&g.life.cars?.length
  if(vehicles&&obstructed(g,b))return false
  for(let f=skip+.14;f<gap;f+=.14){
    const x=a.x+(b.x-a.x)*f/gap,z=a.z+(b.z-a.z)*f/gap
    if(blocked(g,x,z,b.ground,room)||vehicles&&obstructed(g,{x,z,ground:b.ground}))return false
  }
  return true
}
function dropCash(g,n,room){
  if(!g.cashChecked||n===g.player||!Number.isFinite(n.hp)||n.hp>0||g.cashChecked.has(n))return
  g.cashChecked.add(n)
  // A checkpoint can respawn the same wave with new actor objects.
  // Remember empty pockets too, otherwise a reload would reroll them.
  let source
  if(n.hostile&&g.combat&&Number.isInteger(n.serial)){
    const goal=g.goal
    if(goal){
      source=[g.campaign?.slot?.id||g.side?.index,goal.id,goal.x,goal.z,g.combat.index,n.serial].join(':')
      if(g.lootedFoes.has(source))return
      g.lootedFoes.add(source)
      if(g.lootedFoes.size>foeLimit)g.lootedFoes.delete(g.lootedFoes.values().next().value)
      g.nextSave=0
    }
  }
  const roll=Math.random()
  if(roll<.4)return
  const d=scatter(g,n,room,3.08)
  if(!d)return
  // Common amounts lean towards small bills. A rare bundle can carry
  // two to five thousand in 500-ruble steps.
  d.amount=roll>=.97?2000+500*Math.min(6,Math.floor((roll-.97)*7/.03)):
    50*(1+Math.floor(((roll-.4)/.57)**2*30))
  d.source=source
  if(g.cashDrops.length>=limit)g.cashDrops.shift()
  g.cashDrops.push(d)
  g.nextSave=0
}
export function dropWeapon(g,n,id=n.weapon,room=null){
  dropCash(g,n,room)
  if(!g.dropped||!Number.isInteger(id)||id<1||!weapons[id]||g.dropped.has(n))return
  g.dropped.add(n)
  if(g.owned[id]&&isMelee(id))return
  // Late assault teams provide an occasional way to replenish grenades
  // after all finite caches have been searched.
  const item=place(g,n,id,room,1.2)
  if(id===7&&n.unit==='special'&&n.level===5&&n.rank%4===0)place(g,n,9,room,-1.2)
  return item
}
function place(g,n,id,room,side){
  const clip=weapons[id].clip
  // A spent magazine can still yield a few spare rounds, never a full loadout.
  const remaining=n.ammo??n.rounds
  const count=clip?Math.min(clip,Math.ceil(clip*.25)+Math.floor(.5*(Number.isFinite(remaining)?Math.max(0,remaining):clip))):0
  const d=scatter(g,n,room,side)
  if(!d)return
  d.id=id;d.count=count
  if(g.drops.length>=limit)g.drops.shift()
  g.drops.push(d)
  return d
}
function scatter(g,n,room,side){
  const y=n.ground||0
  for(let i=0;i<13;i++){
    const yaw=(n.yaw||0)+side+i*2.4,r=i===12?0:i<7?.79:.38
    const x=n.x+r*Math.sin(yaw),z=n.z-r*Math.cos(yaw)
    const ground=room?y:g.world.floor(x,z,y)
    if(!Number.isFinite(ground)||Math.abs(ground-y)>.62||blocked(g,x,z,ground,room))continue
    const d={x,z,ground,yaw,room,end:g.t+lifetime}
    // The guard's own 43 cm collider is part of the bank layout.
    // Ignore its footprint only when placing, never when taking a drop.
    if(!accessible(g,n,d,room,room&&n.security ? .32 : 0))continue
    return d
  }
}
function canTake(g){
  const p=g.player
  return p.hp>0&&!p.car&&!p.passenger&&!p.scooter&&!p.boat&&!p.swimming&&!p.ragdoll&&!p.terrace&&
    !p.rail&&!p.climb&&!p.support&&!p.descent&&!(p.y>0)&&
    !p.ride?.hero&&!p.wheelPass&&!p.pullUp&&!p.caseReach&&!g.life.yielding&&!g.dialogue&&!g.photo&&!g.cinema
}
function near(g,d,r){
  return d.room==g.room&&d.end>g.t&&Math.abs((g.player.ground||0)-d.ground)<.68&&dist(g.player,d)<r&&accessible(g,g.player,d,d.room,0,true)
}
export function pickupPrompt(g){
  if(!g.drops?.length||!canTake(g))return null
  let best,range=2.1
  for(const d of g.drops){
    if(g.owned[d.id]||!near(g,d,range))continue
    best=d;range=dist(g.player,d)
  }
  return best?['Подобрать · '+weapons[best.id].name,'pickup',best]:null
}
export function takeWeapon(g,d){
  if(!canTake(g)||!g.drops.includes(d)||g.owned[d.id]||!near(g,d,2.1))return
  const {id,count}=d
  g.drops.splice(g.drops.indexOf(d),1)
  g.owned[id]=true
  g.clip[id]=count
  if(!g.raid)g.switchTo(id)
  g.hint('Подобрано · '+weapons[id].name+(count?' · '+count:''))
  g.sound.fx('pickup')
  g.save()
}
export function updateDrops(g){
  if(!g.room){
    for(const list of [g.enemies,g.life.people]){
      for(const n of list)if(n.hp<=0)dropWeapon(g,n)
    }
  }
  if(!g.drops.length&&!g.cashDrops.length)return
  const ready=canTake(g)
  let message='',cash=0
  for(let i=g.cashDrops.length-1;i>=0;i--){
    const d=g.cashDrops[i]
    if(d.end<=g.t||d.room&&d.room!==g.room){
      g.cashDrops.splice(i,1)
      continue
    }
    if(!ready||!near(g,d,1.35))continue
    g.cashDrops.splice(i,1)
    cash+=d.amount
  }
  if(cash){
    g.money+=cash
    message='Наличные +'+cash.toLocaleString('ru')+' ₽'
  }
  for(let i=g.drops.length-1;i>=0;i--){
    const d=g.drops[i]
    if(d.end<=g.t||d.room&&d.room!==g.room||g.owned[d.id]&&isMelee(d.id)){
      g.drops.splice(i,1)
      continue
    }
    const {id,count}=d
    if(!ready||!g.owned[id]||!near(g,d,1.56))continue
    g.drops.splice(i,1)
    if(id===9&&!g.clip[9]&&!g.rounds[9])g.clip[9]=count
    else g.rounds[id]+=count
    message+=(message?'  •  ':'')+weapons[id].short+' +'+count
  }
  if(message){
    g.sound.fx(cash?'cash':'pickup')
    g.hint(message,1600)
    g.save()
  }
}
