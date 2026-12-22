import {collision} from './traffic.js'
import {distance2,insideCar} from './math.js'

// Loading a parking lot must not consume any random samples from traffic or
// alter which police unit is dispatched. A bay has an identity across loads.
const shades=[0xc9c9c7,0x444c57,0x707a7d,0xcac9be,0x25282c,0x486074,0x983f3d,
  0x47544a,0x604e45,0xa7aeb3,0xe0ded4,0x808689,0xb6a477,0x354d68,0x3e3f40,0x592c31]
export function slotKey(p){
  let h=(Math.imul(Math.round(p.x*97),492876847)^Math.imul(Math.round(p.z*91),18298987))>>>0
  h=Math.imul(h^(h>>>16),0x7feb352d)
  h=Math.imul(h^(h>>>15),0x846ca68b)
  return (h^(h>>>16))>>>0
}
function parked(p,id,localModel){
  const n=(id>>>9)%20
  const variant=n===0?2:n<9?1:0
  const yaw=p.yaw+(!p.parallel&&(id>>>25)%7===0?Math.PI:0)
  const c={x:p.x,z:p.z,yaw,slot:id,space:p,variant,color:shades[(id>>>15)%shades.length],
    speed:0,hp:100,parked:true,uncrewed:true,police:false,driven:false}
  localModel(c)
  return c
}

export class Parking {
  constructor(excluded){
    this.absent=new Set(excluded||[])
    this.items=new Map()
    this.vacant=new Map()
  }
  // A local departure frees a bay for the next arrival. Only the player
  // taking that vehicle persists an absent car in the save file.
  depart(c){
    if(c.slot==null)return
    this.vacant.set(c.slot,c.space)
    this.items.delete(c.slot)
    c.bayOrigin=c.slot
    delete c.slot
    delete c.space
  }
  settle(c,space){
    const key=slotKey(space)
    if(this.items.has(key)||this.absent.has(key))return false
    this.vacant.delete(key)
    this.items.set(key,c)
    delete c.bayOrigin
    c.slot=key
    c.space=space
    return true
  }
  release(c){
    const key=c?.slot??c?.bayOrigin
    if(key==null)return
    if(c.slot!=null||!this.items.has(key))this.absent.add(key)
    this.vacant.delete(key)
    if(this.items.get(key)===c)this.items.delete(key)
    delete c.slot
    delete c.space
    delete c.bayOrigin
  }
  update(life,player,localModel){
    if(!life.world.parking)return
    life.parking=this
    const {cars,world}=life
    const removed=[]
    const range=[126,172,226][life.quality]
    if(this.last&&this.range===range&&distance2(this.last,player)<10**2&&this.pool===cars.length)return
    this.last={x:player.x,z:player.z}
    this.range=range
    for(const [key,p] of this.vacant)if(distance2(player,p)>(range+40)**2)this.vacant.delete(key)
    for(const c of this.items.values()){
      if(c.driven||c.borrowed){this.release(c);continue}
      if(distance2(player,c)>(range+40)**2){
        if(!c.hp)this.absent.add(c.slot)
        removed.push(c)
        this.items.delete(c.slot)
      }
    }
    for(const c of removed){
      const i=cars.indexOf(c)
      if(i>=0)cars.splice(i,1)
    }
    const traffic=cars.filter(c=>c.slot==null)
    for(const p of world.near(player.x,player.z,range+24,'parking')){
      const key=slotKey(p)
      // A surveyed row can specify an occupancy fraction without
      // changing the saved slot identity or consuming a random sample.
      if((key&511)>=(p.occupancy??186/512)*512||this.items.has(key)||this.absent.has(key)||this.vacant.has(key))continue
      if(distance2(player,p)>(range+24)**2)continue
      const car=parked(p,key,localModel)
      if(insideCar(player,car,1.36)||life.pursuit?.blocksSpawn(car)||
        traffic.some(c=>collision(car,car,car.yaw,c))||life.people.some(n=>insideCar(n,car,.65)))continue
      this.items.set(key,car)
    }
    // Collision and damage apply throughout the maximum gun range. Parked
    // bodies further away share a render batch and do not enter the AI loops.
    const active=new Set(cars)
    for(const c of this.items.values()){
      const q=distance2(player,c)
      if(q<133**2&&!active.has(c))cars.push(c)
      else if(q>158**2&&active.has(c))cars.splice(cars.indexOf(c),1)
    }
    this.pool=cars.length
  }
}
