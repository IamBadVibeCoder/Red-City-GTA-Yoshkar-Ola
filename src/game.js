import {Online,onlineCount} from './net/client.js'
import {installOnline} from './net/ui.js'
import {opening} from './blues/places.js'
import {tickRidePhone} from './ride-phone.js'
import {primeStreets} from './render/textures.js'
import {preloadTown} from './render/town-materials.js'
import {Run} from './run.js'
import {CityMap} from './geo/map.js'
import {Input} from './input.js'
import {UI} from './ui.js'
import {Graphics} from './render/graphics.js'
import {repairCar} from './vehicles/index.js'
import {$} from './icons.js'

export class Game extends Run {
  suspended=new Set()
  constructor(config){
    super({...config,edition:true})
    this.canvas=$('#world')
    this.full=config.full;this.adjust=config.adjust
    this.graphics=new Graphics(this.canvas,this.world,config.cast,config.image,this.settings.quality,this.mobile)
    this.ui=new UI(this,new CityMap(this.world))
    this.input=new Input(this)
    this.sound.radio=this.settings.station??1
    this.canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();this.suspend('context',true);this.save()
      this.hint('Браузер освободил видеопамять. Восстанавливаем графику…')
    })
    this.canvas.addEventListener('webglcontextrestored',()=>{
      this.quality(0);this.suspend('context',false)
    })
    this.frame=this.frame.bind(this)
  }
  onlineCount(){return onlineCount()}
  lobbyMenu(enter){
    const ui=this.onlineMenu=installOnline(this,async options=>{
      const session=new Online(this,ui,options)
      this.sound.unlock()
      const m=await session.connect(options)
      try{await enter(session,m)}catch(error){
        session.closed=true
        session.socket.close()
        throw error
      }
    })
  }
  async prepare(slot){
    preloadTown()
    // Warm the address shown on Continue. Visiting Uraeva on every launch
    // would build and then immediately discard a second neighbourhood.
    const spot=slot?.location,e=this.world.extent
    const saved=Number.isFinite(spot?.x)&&Number.isFinite(spot.z)&&
      e&&spot.x>=e.left&&spot.x<=e.right&&spot.z>=e.top&&spot.z<=e.bottom
    const at=saved?{x:spot.x,z:spot.z}:opening.start
    const view=saved&&Number.isFinite(slot.view)?slot.view:opening.start.yaw
    this.graphics.terrain.update(at,0,.4,true,view)
    this.graphics.landmarks.update(at,saved&&Number.isFinite(slot.minutes)?slot.minutes:978,0)
    this.graphics.cast.create({role:'Макс'}).userData.rig.skeleton.dispose()
  }
  prime(stop){
    const {renderer,scene}=this.graphics
    primeStreets(renderer,scene.environment,stop)
    this.graphics.primeShaders(stop)
  }
  start(free,wedding=false,state){
    if(this.started)return
    this.load(free,state,wedding)
    this.last=performance.now()
    this.started=true
    this.ui.root.hidden=false
    this.input.layout()
    requestAnimationFrame(this.frame)
  }
  suspend(reason,value){
    if(value)this.suspended.add(reason)
    else this.suspended.delete(reason)
    if(value)this.input.release()
    if(this.started&&reason==='portrait')this.sound.visibility(value)
  }
  repair(){
    if(this.money<850||this.life.wanted||this.car.hp>=100)return this.hint('Ремонт недоступен')
    this.money-=850
    repairCar(this.car);this.save()
    this.sound.fx('cash')
  }
  pause(){if(this.started&&!this.menu&&!this.ui.editing)this.ui.pause()}
  quality(q){
    this.graphics.quality(q);this.life.quality=q
  }
  snapshot(stamp=false){
    const c=document.createElement('canvas')
    c.width=480;c.height=Math.round(480*innerHeight/innerWidth)
    this.graphics.draw(this,0)
    c.getContext('2d').drawImage(this.canvas,0,0,c.width,c.height)
    if(stamp){
      const s=document.createElement('canvas')
      s.width=248;s.height=Math.round(c.height*248/480)
      s.getContext('2d').drawImage(c,0,0,s.width,s.height)
      this.stamp=s.toDataURL('image/jpeg',.72)
    }
    return c.toDataURL('image/jpeg',.78)
  }
  frame(now){
    const elapsed=Math.max(0,(now-this.last)*.001)
    this.last=now
    this.net?.frame(elapsed)
    if(!this.paused){
      if(!this.ui.editing&&!this.net?.dead){
        if(this.t>1.3&&!this.phoneOnRide)this.graphics.adapt(elapsed)
        const keys=this.phoneOnRide?{}:this.input.read()
        let left=Math.min(.135,elapsed)*(this.input.arms.open?.18:1)
        while(left>1e-6){
          const dt=Math.min(left,1/30)
          this.step(dt,keys)
          left-=dt
        }
      }
      if(this.phoneOnRide)tickRidePhone(this.ui)
      if(!this.phoneOnRide||!this.lastPhoneDraw||now-this.lastPhoneDraw>=82){
        this.graphics.draw(this,Math.min(this.lastPhoneDraw?(now-this.lastPhoneDraw)*.001:elapsed,.135))
        this.lastPhoneDraw=this.phoneOnRide?now:0
        this.ui.update()
      }
    }
    if(!this.wasPaused||!this.paused)this.sound.tick(this)
    this.wasPaused=this.paused
    requestAnimationFrame(this.frame)
  }
}
