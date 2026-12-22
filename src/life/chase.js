import {roadWetness} from '../weather.js'
import { sin, cos, abs, gap, clamp, min, max, clear, insideCar, distance2 } from './math.js'
import { canFit, collision } from './traffic.js'
import { RoadDriver, roadCourse, aheadOn } from './road-driver.js'
import { hurtCar } from '../vehicles/damage.js'

const meters = d => Math.ceil(max(0,d))+' м'
const seconds = t => Math.max(1,Math.ceil(t))+' с'
const copy = p => ({ x:p.x, z:p.z })
const counters=['elapsed','away','alarm','hold','out','wait','fired','pressure','honks','hornAt']

// Scripted routes are only destinations. The driver's tyres, steering,
// impacts and brakes are shared with the playable car. The ordinary traffic
// manager sees this vehicle and yields to it, but never drives or retires it.
export class Chase {
  constructor(life,goal) {
    this.life=life
    this.goal=goal
    this.ammo=goal.ammo
    this.mode=goal.mode||'tail'
    this.escape=this.mode==='escape'
    this.target=copy(goal)
    this.hint='Подъезжайте на машине'
    this.reason=''
    this.car=null
    this.active=false
    this.elapsed=this.away=this.alarm=this.hold=this.out=this.wait=this.approach=0
    this.fired=this.nextSight=this.nextRoute=this.pressure=this.honks=this.hornAt=0
    const anchors=[goal,...(goal.route||[])]
    if(this.escape&&goal.from)anchors.unshift(goal.from)
    this.course=roadCourse(life.world,anchors)
    if(this.course){
      this.driver=new RoadDriver(this.course)
      const approach=!this.escape&&goal.from&&roadCourse(life.world,[goal.from,goal])
      this.corridor=approach?[...approach.links,...this.course.links]:this.course.links
      this.life.pursuit=this
      this.finish=copy(this.course.links.at(-1).b)
    }
  }

  // Persist the live encounter independently from traffic streaming. Rebuild
  // the route from the mission so saves never contain a copy of the street graph.
  snapshot(storeCar) {
    if(!this.active||this.disposed||this.result||!this.car)return
    const saved={id:this.goal.id,car:storeCar(this.car),at:this.driver.at,
      length:this.course.length,shaken:!!this.shaken,yielded:!!this.yielded}
    if(this.ammo!=null)saved.ammo=this.ammo
    for(const k of counters)saved[k]=this[k]
    return saved
  }
  restore(saved) {
    if(!saved||!this.course||this.goal.id!==saved.id||this.car)return false
    const c=saved.car
    if(!c||!Number.isFinite(c.x+c.z+c.yaw+c.hp+saved.at+saved.length)||
      c.variant!==(this.goal.variant??1)||abs(this.course.length-saved.length)>1||
      counters.some(k=>!Number.isFinite(saved[k])||saved[k]<0))return false
    if(!this.escape){
      const driver=this.driver
      driver.at=driver.best=clamp(saved.at,0,this.course.length)
      while(driver.edge+1<this.course.links.length&&this.course.links[driver.edge+1].at<driver.at)driver.edge++
    }
    for(const k of counters)this[k]=saved[k]
    if(this.goal.ammo!=null&&Number.isInteger(saved.ammo))this.ammo=clamp(saved.ammo,0,this.goal.ammo)
    this.shaken=!!saved.shaken
    this.yielded=!!saved.yielded
    this.active=true
    // Both cars resume at rest. The player can set down the phone and
    // reopen the page without coasting into a wall during the first frame.
    this.car={...c,speed:0,chase:true,parked:this.shaken,police:false,driven:false,
      turn:0,brake:false,siren:false,quality:this.life.quality,rain:this.life.rain}
    this.life.cars.push(this.car)
    this.target=this.escape?this.finish:this.car
    this.hint=this.goal.label
    return true
  }

  // Reserve the immediate corridor when streaming new traffic. Keep
  // existing cars, pedestrians, cross streets and public transport.
  // This avoids producing a new stationary queue directly in the target's
  // path as it leaves the previous simulation cell.
  blocksSpawn(c) {
    if(this.disposed)return false
    const width=c.parked||this.escape||this.mode==='tail'?9:5.8
    const range=width*width
    for(const l of this.corridor){
      const x=c.x-l.a.x,z=c.z-l.a.z
      const t=clamp(x*l.ux+z*l.uz,0,l.len)
      const d=(x-t*l.ux)**2+(z-t*l.uz)**2
      if(d<range)return true
      if(c.parked||d>(width+22)**2)continue
      // The first seconds after a spawn can put another vehicle across
      // the mission path at a blind corner. Let traffic approach naturally
      // from farther down the side street instead.
      const k=clamp((c.speed||0)*2.5,8,22)
      const u=x+sin(c.yaw)*k,v=z-cos(c.yaw)*k
      const w=clamp(u*l.ux+v*l.uz,0,l.len)
      if((u-w*l.ux)**2+(v-w*l.uz)**2<range)return true
    }
    return false
  }

  spawn(player) {
    const {life,goal,course}=this
    const car={
      variant:goal.variant??1,color:goal.color??0xc48e35,hp:100,
      chase:true,speed:0,parked:true,police:false,driven:false,turn:0,
      brake:false,siren:false,quality:life.quality,rain:life.rain,
    }
    const last=min(64,course.length*.31)
    for(let d=0;d<=last;d+=3.2){
      Object.assign(car,aheadOn(course,d))
      if(life.hooks?.fixture&&[-1.45,0,1.45].some(offset=>
        life.hooks.fixture(car.x+offset*sin(car.yaw),car.z-offset*cos(car.yaw),.95)))continue
      if(!canFit(life.world,car,car,car.yaw)||gap(player,car)<(this.mode==='tail'?18:5)||
         life.cars.some(c=>collision(car,car,car.yaw,c)||distance2(car,c)<4.8**2)||
         life.people.some(p=>insideCar(p,car,.62)))continue
      this.car=car
      this.driver.at=d
      if(!this.escape)this.target=car
      life.cars.push(car)
      return true
    }
    return false
  }

  // Visibility follows the map, including the occlusion behind a corner.
  // A short interruption or ordinary traffic close to a traffic light
  // should not fail a tail as soon as the sight line breaks.
  tracking(player,d,dt) {
    if(this.elapsed>=this.nextSight) {
      this.visible=d<175&&!player.hidden&&clear(this.life.world,player,this.car)
      this.nextSight=this.elapsed+.22
    }
    const tail=this.mode==='tail'
    const far=d>(tail?119:149)||!this.visible&&d>68
    const patience=tail?15:10
    this.away=clamp(this.away+(far?dt:-2*dt),0,patience)
    if(this.away>=patience)return this.lose('Машина скрылась. Держитесь ближе к цели.')
    if(far)this.hint='Догоняйте · '+meters(d)+' · '+seconds(patience-this.away)
    if(!tail)return null
    if(this.car.hp<=0||this.car.dents?.some(d=>d.bullet)||player.car?.hitCar===this.car)return this.lose('Водитель заметил нападение и отказался от встречи.')
    const tooClose=this.elapsed>1.3&&this.visible&&d<16&&
      (d<8||abs(this.car.speed)>1||abs(player.speed)>1)
    this.alarm=clamp(this.alarm+(tooClose?dt:-dt*.87),0,5)
    if(this.alarm>=4.5)return this.lose('Вас заметили. Держите дистанцию от 16 до 100 м.')
    if(tooClose||this.alarm>.8)this.hint='Отстаньте · подозрение '+Math.ceil(this.alarm/4.5*100)+' %'
    else if(!far)this.hint='Слежка · '+meters(d)+' · держите 16–100 м'
    return null
  }

  horn(player) {
    if(!this.active||this.disposed||this.mode!=='intercept'||this.hornAt>this.elapsed||
       !player?.car||gap(player,this.car)>14||!clear(this.life.world,player,this.car))return
    this.honks++
    this.hornAt=this.elapsed+1.25
  }

  pursue(player,dt,d) {
    const {car,driver,life}=this
    const tail=this.mode==='tail'
    const remain=driver.course.length-driver.at
    const dx=player.x-car.x,dz=player.z-car.z
    const ahead=dx*sin(car.yaw)-dz*cos(car.yaw)
    const side=dx*cos(car.yaw)+dz*sin(car.yaw)
    const trap=!tail&&player.car&&ahead>0&&ahead<10.5&&abs(side)<3.05
    if(!tail&&player.car&&!this.yielded){
      const close=d<=14&&ahead<1.6&&abs(side)<5.4&&cos(car.yaw-player.yaw)>.5
      const strength=car.variant===2?4.7:6.7
      this.pressure=clamp(this.pressure+dt*(close?1:-.39),0,strength)
      if(!this.pressure)this.honks=0
      if(this.honks>=2&&this.pressure>=strength)this.yielded=true
    }
    const disabled=!tail&&(this.yielded||car.hp<58||(car.punctures&(car.punctures-1)))
    const end=remain<=4.2||gap(this.finish,car)<4.3
    const limit=this.goal.speed||(tail?13:car.variant===2?15.6:20.8)
    const catchUp=tail?clamp(1.48-d*.007,.44,1):1
    const speed=limit*catchUp*(1-roadWetness(life)*.12)*(car.punctures?.63:1)
    driver.step(life,car,player,dt,speed,disabled||end)
    if(!tail){
      if(this.yielded)car.hazard=2.1
      const stopped=abs(car.speed)<1.9
      const holding=stopped&&((disabled&&d<33)||trap)
      this.hold=clamp(this.hold+(holding?dt:-dt*1.35),0,3)
      if(this.hold>=(disabled?.65:2.1))return this.win()
      if(this.hold>0)this.hint='Удерживайте машину · '+seconds((disabled?.65:2.1)-this.hold)
      else if(disabled)this.hint=this.yielded?'Водитель сдаётся · тормозите':'Машина повреждена · подъезжайте ближе'
      else if(end)this.hint='Перекройте выезд · '+seconds(5-this.wait)
      else if(this.pressure>.01||d<=14)this.hint=this.honks<2?
        'Держитесь сзади и сигнальте · '+this.honks+'/2':
        'Не отставайте · '+seconds((car.variant===2?4.7:6.7)-this.pressure)
      else this.hint='Подрежьте или прижмитесь сзади · '+meters(d)
    }
    const lost=this.tracking(player,d,dt)
    if(lost)return lost
    // A fully blocked street is a credible place for the target to pull
    // over. Keep the vehicle in the scene and let the player close in.
    if(!end&&driver.stall>12&&d<55){
      if(tail&&this.visible&&d>=15&&driver.stall>19)return this.win()
      if(!tail&&player.car&&d<10&&abs(player.speed)<2)return this.win()
      this.hint=tail?'Машина встала · остановитесь в 16–50 м':'Путь перекрыт · остановитесь у машины'
    }
    if(end){
      this.wait+=dt
      if(tail&&d<101&&d>=11&&this.visible&&this.alarm<2.8)return this.win()
      if(tail&&!this.alarm)this.hint='Машина приехала · найдите её за '+seconds(16-this.wait)
      if(!disabled&&this.wait>(tail?16:5))return this.lose(tail?
        'Вы упустили водителя у места встречи.':'Водитель добрался до укрытия. Перекройте ему путь раньше.')
    }
    return null
  }

  flee(player,dt,d) {
    const {life,car}=this
    const left=gap(player,this.finish)
    // The safe approach starts before the junction if the pursuing car
    // has fallen behind. In a tight chase drive through the crossing.
    const arrival=d>32?27:22
    if(left<arrival&&player.car)return this.win()
    const destination=this.goal.destination
    this.hint='Уходите '+(destination?.toward||'к мосту')+' · '+meters(left)+' · погоня в '+meters(d)
    if(!car.hp||d>155||this.shaken){
      this.shaken=true
      this.hint='Оторвались · '+(destination?.remaining||'до моста')+' '+meters(left)
      car.parked=true
      car.speed=0
      return null
    }
    // A pursuer plans to the last observed position, not to the mission
    // finish. Replan at street speed when the player leaves the road.
    if(this.elapsed>=this.nextRoute&&d>8&&player.car&&!player.hidden) {
      this.nextRoute=this.elapsed+clamp(d*.015,.48,1.35)
      const route=roadCourse(life.world,[car,player])
      if(route&&route.length<d*3+74)this.driver=new RoadDriver(route)
    }
    this.driver.step(life,car,player,dt,23.5)
    if(this.ammo!==0&&player.car&&d<27&&this.elapsed>=this.fired&&clear(life.world,car,player)){
      const bearing=sin(car.yaw)*(player.x-car.x)-cos(car.yaw)*(player.z-car.z)
      if(bearing>-.13*d){
        const {yaw}=player.car
        const side=life.random()>.5?.54:-.54
        const x=player.car.x+2.06*-sin(yaw)+side*cos(yaw)
        const z=player.car.z+2.06*cos(yaw)+side*sin(yaw)
        hurtCar(player.car,x,z,4.2,'shot',.78)
        // The long trip to Semyonovka can include several stationary
        // queues. The escort has two magazines and pauses to reload.
        if(this.ammo!=null)this.ammo--
        this.fired=this.elapsed+(this.ammo===6?10:2.65)
        this.life.hooks.chaseShot?.(car,{x,z,y:.78})
        this.hint='По вам стреляют · ускорьтесь!'
      }
    }
    return null
  }

  step(dt,player) {
    const near=gap(player,this.goal)
    if(!this.course)return this.lose('Проезд к цели закрыт. Повторите погоню.')
    if(this.car&&!this.life.cars.includes(this.car))return this.lose('Погоня прервана. Вернитесь к началу.')
    if(!this.car){
      if(near>(this.life.carRange||285)+48)return null
      if(!this.spawn(player)){
        if(near<=(this.goal.radius||48))this.approach+=dt
        if(this.approach>8)return this.lose('Выезд перекрыт. Освободите место для машины.')
        return null
      }
    }
    if(!this.active){
      const range=this.goal.radius||48
      if(!player.car||player.hidden||min(near,gap(player,this.target))>range)return null
      this.active=true
      this.car.parked=false
      if(this.escape){this.target=this.finish;this.fired=3.1}
    }
    this.elapsed+=dt
    if(!player.car||player.hidden||!player.car.hp)this.out+=dt
    else this.out=0
    if(this.out>11)return this.lose('Погоня прервана. Нужна исправная машина.')
    const d=gap(player,this.car)
    const result=this.escape?this.flee(player,dt,d):this.pursue(player,dt,d)
    if(this.out&&!result)this.hint='Вернитесь за руль · '+seconds(11-this.out)
    return result
  }

  update(dt,player) {
    if(this.result)return this.result
    if(this.disposed||!(dt>0)||!player)return null
    const duration=min(dt,.25),steps=Math.ceil(duration*30)
    for(let i=0;i<steps;i++){
      const outcome=this.step(duration/steps,player)
      if(outcome)return outcome
    }
    return null
  }
  win(){
    this.hint=this.escape?this.goal.destination?.arrival||'Мост впереди':this.mode==='tail'?'Цель на месте':'Машина остановлена'
    return this.result='done'
  }
  lose(reason){
    this.hint=this.reason=reason
    return this.result='lost'
  }
  dispose(){
    if(this.disposed)return
    this.disposed=true
    if(this.life.pursuit===this)this.life.pursuit=null
    const i=this.life.cars.indexOf(this.car)
    if(i<0)return
    if(this.result==='done'&&(!this.life.player||gap(this.car,this.life.player)<(this.life.carRange||285)+4)){
      Object.assign(this.car,{chase:false,speed:0,parked:true,turn:0,brake:false,slide:0,yawRate:0})
    }else this.life.cars.splice(i,1)
  }
}
