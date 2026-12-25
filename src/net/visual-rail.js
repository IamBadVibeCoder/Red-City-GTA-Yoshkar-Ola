import {Trains} from '../vehicles/trains.js'
import {nearest,cabPose,trainSize} from '../life/railway.js'

// A passenger packet is a point in the carriage, not its centre. Project
// onto the local railway polyline and bend each carriage over its bogies.
export class RemoteRail {
  constructor(scene){
    this.render=new Trains(scene)
    this.list=[]
    this.dir={}
  }
  add(g,p){
    let route,at,sign,best=3.5
    for(const t of g.life?.trains||[]){
      const s=nearest(t.route,p,this.dir)
      const distance=Math.abs(this.dir.side)
      if(distance>=best||s<=0||s>=t.route.length)continue
      best=distance
      route=t.route
      at=s
      sign=Math.sin(p.yaw)*this.dir.ux-Math.cos(p.yaw)*this.dir.uz>0?1:-1
    }
    if(!route)return
    // Do not draw another body over an already visible local service.
    for(const trains of [g.life.trains,this.list])for(const t of trains){
      if(t.route===route&&t.coaches.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<15))return
    }
    const half=trainSize.spacing*.5
    const centre=at-sign*(half+(p.car==='trainDriver'?9.338:0))
    const train={route,dir:sign,speed:p.speed,riders:[],coaches:[]}
    for(const side of [sign,-sign]){
      const car={side,doors:0,front:side===sign}
      cabPose(route,car,centre+side*half,side)
      train.coaches.push(car)
    }
    train.x=train.coaches[0].x;train.z=train.coaches[0].z
    this.list.push(train)
  }
  update(g,t,night,dt){
    this.render.update({player:g.player,quality:g.life?.quality||0,trains:this.list},t,night,null,g,dt)
    this.list.length=0
  }
  dispose(){
    this.render.dispose()
  }
}
