import {vehicleLength,vehicleWidth} from '../life/math.js'
import {heavyFor} from '../vehicles/heavy-spec.js'
import {commuter,imported} from '../vehicles/chassis.js'

// Local boxes under the roofs of the vehicles in the rain volume. Only
// points below the tallest roof need an oriented-rectangle test. The
// geometry of a reflected road or a distant vehicle does not change it.
const roof=[1.42,1.51,2.16,1.49,3.3]
export class DryCabins{
  boxes=[]
  count=0
  set(player,cars){
    this.count=0
    this.high=-Infinity
    const focus=player.car||player.passenger||player.ride?.car
    if(player.rail)for(const coach of player.rail.train.coaches)this.add(coach)
    else if(focus)this.add(focus)
    if(cars)for(const car of cars){
      if(car!==focus&&Math.abs(player.x-car.x)<27&&Math.abs(player.z-car.z)<25&&!car.bike)this.add(car)
    }
  }
  add(c){
    const row=this.boxes[this.count]??={}
    this.count++
    const heading=c.yaw||0
    row.x=c.x;row.z=c.z;row.u=Math.sin(heading);row.v=Math.cos(heading)
    const spec=commuter(c)||imported(c)||heavyFor(c)
    const train=c.model==='regional'
    const high=train?4.19:spec?.height||roof[c.variant]||1.56
    row.w=train?1.552:vehicleWidth(c)*.5
    row.d=train?11.2:vehicleLength(c)*.5
    row.grade=Math.tan(c.grade||c.pitch||0)
    row.bank=Math.tan(c.crossfall||0)
    row.ground=c.ground||0
    row.height=high
    row.range=row.d+row.w+.22
    const slope=Math.abs(row.grade)*row.d+Math.abs(row.bank)*row.w
    this.high=Math.max(this.high,row.ground+high+slope+.16)
  }
  covers(x,y,z,margin){
    if(y>this.high+margin)return false
    for(let i=0;i<this.count;i++){
      const box=this.boxes[i],dx=x-box.x,dz=z-box.z
      if(Math.abs(dx)>box.range||Math.abs(dz)>box.range)continue
      const side=dx*box.v+dz*box.u
      if(Math.abs(side)>box.w+margin)continue
      const along=dx*box.u-dz*box.v
      if(Math.abs(along)>box.d+margin)continue
      const h=y-box.ground-box.grade*along-box.bank*side
      if(h>=-.05-margin&&h<box.height+.04+margin)return true
    }
    return false
  }
  stroke(x,y,z,dx=.072,dz=.055){
    // Use the lower end of the wind-blown streak and its horizontal
    // midpoint. Catch a streak crossing a roof without losing its neighbours.
    if(y>this.high+.46)return false
    const margin=.006+Math.max(Math.abs(dx),Math.abs(dz))*.53
    return this.covers(x+dx*.5,y-.39,z+dz*.5,margin)||
           this.covers(x+dx*.5,y,z+dz*.5,margin)
  }
}
