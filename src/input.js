import {MouseLook} from './mouse-look.js'
import {land} from './blues/drone.js'
import {readyAim} from './hold-up.js'
import {controlBounds} from './screen-edges.js'
import {isGun,isMelee,isThrowable} from './activities.js'
import {ArmsPicker,hasWeapon} from './arms-picker.js'
import {clamp} from './render/mesh.js'
import {writeSettings} from './storage.js'

const digitSlot=code=>/^Digit[0-9]$/.test(code)?(+code[5]||10)-1:-1
const indoorMelee=g=>!!g.room&&isMelee(g.weapon)&&g.canBrawlInside
const movingKeys=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space','ControlLeft','ControlRight']
export class Input {
  keys=new Set()
  points=new Map()
  holds=new Map()
  get holdingPedal(){
    if(this.keys.has('KeyW')||this.keys.has('KeyS')||this.keys.has('ArrowUp')||this.keys.has('ArrowDown'))return true
    for(const key of this.holds.values())if(key==='gas'||key==='brake')return true
    return false
  }
  cancelReverse(){
    this.keys.delete('KeyR')
    for(const [finger,k] of this.holds){
      if(k!=='reverse')continue
      this.holds.delete(finger)
      this.points.get(finger)?.pad?.classList.remove('pressed')
    }
  }
  // An extra finger on a shared brake pedal must not enable reverse.
  get brakingPedal(){
    const car=this.g.player?.car||this.g.player?.scooter
    if(car)for(const d of this.points.values())if(d.brakeFor===car)return d.key
  }
  stick={x:0,y:0}
  constructor(game){
    this.g=game
    this.arms=new ArmsPicker(game)
    this.mouse=new MouseLook(this)
    // On touchscreens a compatibility click can be retargeted to a sheet
    // inserted under the finger by pointerdown. Only let a fresh gesture
    // select an entry. Keyboard activation has no click count.
    let opened=null
    const down=e=>{
      if(e.isPrimary)opened=null
      const menu=game.menu,dialogue=game.dialogue
      this.down(e)
      if(e.pointerType!=='mouse'&&(game.menu!==menu||game.dialogue!==dialogue)){
        opened={x:e.clientX,y:e.clientY,id:e.pointerId}
      }
    }
    document.addEventListener('click',e=>{
      if(!opened||!e.detail)return
      const q=opened
      opened=null
      if(e.pointerId===q.id||Math.hypot(e.clientX-q.x,e.clientY-q.y)<32){
        e.stopImmediatePropagation()
        e.preventDefault()
      }
    },true)
    const move=e=>this.move(e)
    const up=e=>this.up(e)
    document.addEventListener('keydown',e=>this.onKey(e))
    document.addEventListener('keyup',e=>{
      this.keys.delete(e.code)
      if(e.code==='Tab'||e.code==='KeyI')this.arms.release(e.code,true)
    })
    window.addEventListener('blur',()=>this.release())
    document.addEventListener('pointerdown',down)
    document.addEventListener('pointermove',move)
    document.addEventListener('pointerout',e=>{if(!e.relatedTarget)this.mouse.anchor=null})
    for(const evt of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(evt,up)
    document.addEventListener('contextmenu',e=>{if(!e.target.closest('a'))e.preventDefault()})
    document.addEventListener('wheel',e=>{
      if(!game.started||game.menu||game.paused||game.dialogue||game.room&&!game.canAimInside&&!game.canBrawlInside)return
      if(this.arms.tracking){this.arms.cycle(Math.sign(e.deltaY)||1);return}
      if(game.photo)game.zoom=clamp(game.zoom+e.deltaY*.034,22,70)
      else game.cycle(Math.sign(e.deltaY)||1)
    },{passive:true})
    document.addEventListener('mousemove',e=>{
      if(typeof this.arms.tracking?.id==='string'){
        this.arms.move(this.arms.tracking.id,e.movementX,e.movementY,true)
        return
      }
      this.mouse.relative(e)
    })
    document.addEventListener('mousedown',e=>{
      if(!this.mouse.locked||!this.mouse.active||this.arms.tracking||game.player.ragdoll)return
      if(e.button===0){
        if(game.photo)game.shootPhoto()
        else{
          this.keys.add('MouseFire')
          this.fireTap=true
        }
      }
      if(e.button===2)this.keys.add('Aim')
    })
    document.addEventListener('mouseup',e=>this.keys.delete(e.button===2?'Aim':'MouseFire'))
    window.addEventListener('resize',()=>{this.clear();this.layout()})
  }
  clear(){
    if(this.mouse)this.mouse.anchor=null
    this.arms.cancel()
    this.keys.clear();this.holds.clear();this.points.clear()
    this.fireTap=false
    this.g.raiseShot=null
    this.g.findOpponent=null
    this.g.lockAim=false
    this.stick.x=this.stick.y=0
    if(this.g.ui?.stick)this.g.ui.stick.style.transform=''
    for(const o of document.querySelectorAll('.pressed'))o.classList.remove('pressed')
  }
  release(){
    this.clear()
    this.mouse?.release()
  }
  capture(starting=false){
    this.mouse?.request(starting)
  }
  onKey(e){
    const g=this.g,k=e.code
    if(!g.started||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return
    if(['Tab','Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault()
    if(e.repeat)return
    if(g.ui.editing){if(k==='Escape'||k==='Enter')g.ui.endEdit();return}
    if(g.menu){
      if(g.phoneOnRide&&k==='KeyF')return document.querySelector('#onboard button:not(:disabled)')?.click()
      if(k==='Escape'||k==='KeyI'&&g.menu==='bag'||k==='KeyM'&&g.menu==='map'||k==='KeyT'&&g.menu==='phone'||k==='KeyJ'&&g.menu==='jobs')g.ui.close()
      return
    }
    if(g.paused)return
    if(movingKeys.includes(k)&&!this.mouse?.locked)this.capture()
    if(g.drone){
      if(movingKeys.includes(k))this.keys.add(k)
      if(k==='Escape')land(g)
      return
    }
    if(this.arms.tracking){
      if(k==='Escape')this.arms.cancel()
      const slot=digitSlot(k)
      if(slot>=0&&slot<this.arms.size){
        this.arms.show()
        this.arms.select(slot)
      }
      if(movingKeys.includes(k))this.keys.add(k)
      return
    }
    if(k==='Escape'){
      if(g.photo){g.photo=false;this.clear()}
      else g.pause()
      return
    }
    if(g.player.ragdoll)return
    if(g.player.pullUp){
      if(['KeyE','Space','Enter'].includes(k))g.action()
      if(k==='KeyF')g.ride()
      return
    }
    if(g.cinema){
      if(['KeyE','KeyF','Enter'].includes(k))g.action()
      return
    }
    if(g.raid){
      if(movingKeys.includes(k))this.keys.add(k)
      if(k==='ControlLeft'||k==='ControlRight')this.fireTap=true
      if(k==='KeyE'||k==='Enter')g.action()
      if(k==='KeyF')g.finishRaid()
      if(k==='KeyR')g.reload()
      return
    }
    if(g.dialogue){
      if(k==='KeyR'&&g.dialogue.voice){g.sound.speak(g.dialogue);g.lineStart=g.t}
      else if(k==='KeyE'||k==='Enter'||k==='Space')g.advance()
      else if(/^Digit[1-3]$/.test(k))g.advance(+k.slice(-1)-1)
      return
    }
    if(g.photo){
      if(['KeyE','Space','Enter','KeyP'].includes(k))g.shootPhoto()
      if(k==='KeyT'){g.photo=false;g.ui.phone()}
      return
    }
    if(g.player.wheelPass&&!['KeyF','KeyP','KeyT','KeyM','KeyE','Enter','KeyL'].includes(k))return
    if(movingKeys.includes(k))this.keys.add(k)
    // Keep a press that ends before the next simulation frame, like a mouse tap.
    if((k==='ControlLeft'||k==='ControlRight')&&(!g.room||indoorMelee(g)||g.canAimInside&&isGun(g.weapon)))this.fireTap=true
    const drive=g.player.car||g.player.scooter
    if(drive&&!g.player.rail){
      if(k==='KeyR'&&g.settings.keyboardReverse){
        if(drive.speed>.02)return g.hint('Сначала остановитесь',1050)
        if(this.holdingPedal)return g.hint('Отпустите педали',1050)
        this.keys.add('KeyR')
        return
      }
      if(['KeyW','KeyS','ArrowUp','ArrowDown','KeyF'].includes(k))this.cancelReverse()
    }
    if(k==='KeyF')g.ride()
    if(k==='KeyG')g.driveTransit()
    if(k==='KeyV')g.changeView()
    if(k==='KeyH')g.horn()
    if(k==='KeyL')this.mouse?.toggle()
    if(k==='KeyE'||k==='Enter')g.action()
    if(k==='KeyI')this.arms.start(k,0,0,true)
    if(k==='KeyT')g.ui.phone()
    if(k==='KeyJ')g.ui.jobs()
    if(k==='KeyM')g.ui.map()
    if(k==='KeyP')g.openCamera()
    if(k==='KeyR')g.player.rail?.driver?g.reverseRail():g.reload()
    if(k==='Space')this.jump()
    if(k==='KeyC'&&isGun(g.weapon))g.takeCover()
    if(k==='KeyQ'||k==='Tab'&&!hasWeapon(g))g.cycle()
    else if(k==='Tab')this.arms.start('Tab')
    const slot=digitSlot(k)
    if(slot>=0)g.switchTo(slot)
  }
  jump(){
    const p=this.g.player
    if(p.climb||p.descent||p.pullUp||p.boat||p.swimming||p.terrace||p.ride?.hero||p.rail||p.wheelPass)return
    if(!p.car&&!p.scooter&&!p.passenger&&!this.g.room&&(p.blocking||this.g.aiming||this.g.enemies.length)){
      this.g.dodge(this.read().side);return
    }
    if(!p.car&&!p.scooter&&!p.passenger&&!this.g.room&&p.y===0)p.vy=5.96
  }
  layout(){
    const layout=this.g.settings.layout
    const area=controlBounds(document.documentElement?.dataset?.bars)
    for(const el of document.querySelectorAll('[data-pad]')){
      const q=layout[el.dataset.pad]
      if(q){
        const w=el.offsetWidth||54,h=el.offsetHeight||54
        el.style.left=clamp(q.x*innerWidth-w/2,area.left,innerWidth-w-area.right)+'px'
        el.style.top=clamp(q.y*innerHeight-h/2,area.top,innerHeight-h-area.bottom)+'px'
        el.style.bottom=el.style.right='auto'
      }else el.style.left=el.style.top=el.style.bottom=el.style.right=''
    }
    // A user enabling the new pad over an old custom layout may already
    // have a control in that spot. Respect every explicitly saved location.
    if(layout.reverse||!Object.keys(layout).length)return
    const pad=document.querySelector('[data-pad=reverse]:not([hidden])')
    if(!pad)return
    const rect=pad.getBoundingClientRect(),size=rect.width
    if(!size)return
    const occupied=Array.from(document.querySelectorAll('[data-pad]:not([hidden])'),
      el=>el===pad?null:el.getBoundingClientRect()).filter(r=>r?.width)
    for(const [dx,dy] of [[0,0],[-1.34,0],[1.34,0],[-2.58,0],[0,-1.15],[-1.34,-1.15],[-2.58,1.15]]){
      const x=rect.left+dx*size,y=rect.top+dy*size
      if(x<area.left||y<area.top||x+size>innerWidth-area.right||y+size>innerHeight-area.bottom)continue
      if(occupied.some(r=>x<r.right+2&&y<r.bottom+2&&x+size>r.left-2&&y+size>r.top-2))continue
      if(dx||dy){
        pad.style.left=x+'px';pad.style.top=y+'px'
        pad.style.bottom=pad.style.right='auto'
      }
      break
    }
  }
  down(e){
    const g=this.g
    if(this.mouse)this.mouse.anchor=null
    if(!g.started||g.menu||g.paused||g.dialogue||g.cinema||g.player.ragdoll||document.pointerLockElement)return
    const pad=e.target.closest('[data-pad],#openBag'),key=pad?.id==='openBag'?'gear':pad?.dataset.pad
    const id=e.pointerId
    const x=e.clientX,y=e.clientY
    if(g.ui.editing&&(!pad||key==='gear'))return
    const data={x,y,pad,key}
    if(this.arms.tracking&&key!=='stick')return
    if(pad){
      if(g.ui.editing)data.drag=true
      else if(key==='stick'){
        const r=pad.getBoundingClientRect()
        data.joy=true;data.cx=r.x+r.width/2;data.cy=r.y+r.height/2;data.knob=r.width*.335
        // Let the finger reach the outside of the pad before a full run.
        data.size=!g.player.car&&!g.player.boat&&!g.player.swimming&&!g.drone?r.width*.45:data.knob
      }else{
        const car=g.player.car||g.player.scooter
        const split=car&&g.settings.separateReverse&&!g.player.rail
        if(key==='reverse'&&(!split||car.speed>.02||this.holdingPedal)){
          e.preventDefault()
          if(split)g.hint(car.speed>.02?'Сначала остановитесь':'Отпустите педали',1050)
          return
        }
        // Braking cancels a held R. Releasing the brake must not restart it.
        if(car&&(key==='brake'||key==='gas'||key==='car'))this.cancelReverse()
        this.holds.set(id,key);pad.classList.add('pressed')
        if(car&&(key==='brake'||key==='gas')&&(this.brakingPedal===key||
          (key==='brake'?split||car.speed>(g.player.scooter?.02:.28):car.speed<-.28)))data.brakeFor=car
        if(key==='jump')this.jump()
        if(key==='car'){
          if(pad.dataset.driver==='true')g.driveTransit()
          else g.ride()
        }
        if(key==='act')g.action()
        if(g.player.rail?.mode==='driver'){
          if(key==='left')g.horn()
          if(key==='right')g.reverseRail()
        }
        if(key==='aim'&&(isGun(g.weapon)||isThrowable(g.weapon))){
          g.lockAim=!g.lockAim
          if(g.room)readyAim(g)
          g.findOpponent=isGun(g.weapon)&&g.lockAim&&g.mobile&&g.combat&&g.settings.aim?true:null
        }
        if(key==='cover')g.takeCover()
        if(key==='fire')this.fireTap=true
        if(key==='cycle'||key==='gear')this.arms.start(id,x,y,key==='gear')
      }
    }else if(e.target===g.canvas||e.target.id==='hud'||e.target.id==='pads'||e.target.id==='photo-view'){
      if(e.pointerType==='mouse'&&e.button===2)this.keys.add('Aim')
      // When a browser refuses pointer lock, hover still controls the camera.
      // Only an explicitly freed cursor (L) should reserve LMB for dragging.
      const streetAttack=(!g.room||isGun(g.weapon))&&this.mouse?.active&&!this.mouse.free
      if(e.pointerType==='mouse'&&e.button===0&&(streetAttack||g.aiming||g.raid?.target||g.raid?.cases.length||g.raid&&g.room.responders?.length)&&!g.photo){
        this.keys.add('MouseFire')
        this.fireTap=true
      }
      // Indoors the same button also drags the camera when unlocked.
      // Commit only a click that ends in the same room with the same weapon.
      if(e.pointerType==='mouse'&&e.button===0&&indoorMelee(g)){
        data.strikeRoom=g.room
        data.strikeWeapon=g.weapon
        data.startX=x;data.startY=y
      }
      data.look=true
    }else return
    e.preventDefault()
    // A native touch can already have been cancelled by a sheet or
    // orientation change. The document listeners remain a safe fallback.
    try{(pad||g.canvas).setPointerCapture?.(id)}catch(error){
      if(error.name!=='NotFoundError')throw error
    }
    this.points.set(id,data)
    if(data.joy)this.move(e)
  }
  move(e){
    const d=this.points.get(e.pointerId)
    if(!d)return this.mouse?.hover(e)
    if(e.pointerType==='mouse'&&d.look){
      if(e.buttons&2)this.keys.add('Aim')
      else this.keys.delete('Aim')
      if((e.buttons&3)===3){
        if(!this.keys.has('MouseFire'))this.fireTap=true
        this.keys.add('MouseFire')
      }
      if(!(e.buttons&1))this.keys.delete('MouseFire')
    }
    const x=e.clientX,y=e.clientY
    if(!d.drag&&(d.key==='cycle'||d.key==='gear')){
      this.arms.move(e.pointerId,x,y)
    }else if(d.drag){
      this.g.settings.layout[d.key]={x:x/innerWidth,y:y/innerHeight}
      this.layout()
    }else if(d.joy){
      const u=x-d.cx,v=y-d.cy
      const factor=Math.max(d.size,Math.hypot(u,v))
      this.stick.x=u/factor;this.stick.y=v/factor
      this.g.ui.stick.style.transform='translate('+this.stick.x*d.knob+'px,'+this.stick.y*d.knob+'px)'
    }else if(d.look||d.key==='fire'){
      if(Math.hypot(x-(d.startX??d.x),y-(d.startY??d.y))>1)d.moved=true
      this.look(x-d.x,y-d.y,false)
    }
    d.x=x;d.y=y
  }
  look(x,y,pointer){
    const g=this.g
    if(g.paused||g.menu||g.dialogue||g.cinema||!g.started||g.ui.editing||this.arms.tracking)return
    const zoomFactor=!g.aiming?1:g.weapon===8&&!g.room?0.24:0.66
    const factor=(pointer?.0026:2.75/Math.min(880,innerWidth))*g.settings.sensitivity*zoomFactor*(g.photo?.61:1)
    if(g.findOpponent&&Math.hypot(x,y)>1)g.findOpponent=null
    g.cameraYaw+=x*factor
    g.pitch=clamp(g.pitch+y*factor,g.eyeActive?-1.26:-.92,g.eyeActive?1.368:1.08)
    if(g.inCabin||g.player.boat?.inside){
      const a=(g.player.rail?.coach||g.player.boat||g.player.car||g.player.passenger).yaw
      const offset=g.cameraYaw-a
      g.cameraYaw=a+clamp(Math.atan2(Math.sin(offset),Math.cos(offset)),-1.62,1.62)
      g.pitch=clamp(g.pitch,-.34,.64)
    }
    g.lookAt=g.t
  }
  up(e){
    // preventDefault on pointerdown can suppress the corresponding mouseup.
    if(e.pointerType==='mouse'&&e.type!=='lostpointercapture'){
      if(!(e.buttons&2))this.keys.delete('Aim')
      if(!(e.buttons&1))this.keys.delete('MouseFire')
    }
    const id=e.pointerId,d=this.points.get(id)
    if(!d)return
    this.points.delete(id);this.holds.delete(id)
    if(!d.drag&&(d.key==='cycle'||d.key==='gear'))this.arms.release(id,e.type==='pointerup')
    if(d.drag)writeSettings()
    if(d.pad&&![...this.holds.values()].includes(d.key))d.pad.classList.remove('pressed')
    if(d.joy){
      this.stick.x=this.stick.y=0;this.g.ui.stick.style.transform=''
    }
    if(d.look&&e.pointerType==='mouse'&&e.button===0&&!d.moved&&e.type==='pointerup'){
      if(this.g.photo)this.g.shootPhoto()
      else if(!this.g.raid){
        if(d.strikeRoom&&d.strikeRoom===this.g.room&&d.strikeWeapon===this.g.weapon&&
          !this.g.menu&&!this.g.paused&&!this.g.dialogue&&indoorMelee(this.g))this.fireTap=true
        this.capture()
      }
    }
  }
  read(){
    const g=this.g,p=g.player
    this.arms.update()
    // Sample all contacts once. Several fingers may hold the same pedal.
    const buttons=this.holds.size?Array.from(this.holds.values()):null
    const held=name=>Number(!!buttons?.includes(name))
    const check=(a,b,c)=>Number(this.keys.has(a)||!!b&&this.keys.has(b)||!!c&&this.keys.has(c))
    const walking=!p.boat&&!p.swimming&&!p.ride?.hero&&!p.car&&!p.scooter&&!p.passenger&&!g.drone
    const axis=v=>Math.abs(v)<.11?0:walking&&Math.abs(v)<.22?Math.sign(v)*2*(Math.abs(v)-.11):v
    const forward=clamp(check('KeyW','ArrowUp')-check('KeyS','ArrowDown')-axis(this.stick.y),-1,1)
    const side=clamp(check('KeyD','ArrowRight')-check('KeyA','ArrowLeft')+axis(this.stick.x),-1,1)
    const drive=(p.car||p.scooter)&&!p.rail
    const split=drive&&g.settings?.separateReverse
    const drivingKeys=drive&&g.settings?.keyboardReverse
    const down=check('KeyS','ArrowDown')
    const up=check('KeyW','ArrowUp'),gasPad=held('gas')
    const shift=check('ShiftLeft','ShiftRight')
    const reach=Math.hypot(this.stick.x,this.stick.y)
    const blend=clamp((reach-.56)/.44,0,1)
    let gas=clamp(up-(drivingKeys?check('KeyR'):down)+gasPad-held(split?'reverse':'brake'),-1,1)
    // Keep pedal controls, and also allow one-thumb riding. Small vertical
    // deviations while steering sideways must not start or brake a bike.
    if(p.scooter){
      if(down&&drivingKeys||held('brake')&&split)gas=0
      else if(down||held('brake')||gas<0)gas=-1
      else if(up||gasPad)gas=1
      else if(!g.settings.steering){
        const y=this.stick.y
        gas=y>.42?-1:clamp((-y-.2)/.67,0,1)
      }
    }
    const tap=this.fireTap
    this.fireTap=false
    const onFoot=walking&&!g.dialogue&&!g.photo
    const ranged=isGun(g.weapon)||isThrowable(g.weapon)
    const melee=onFoot&&!ranged&&(!g.room||indoorMelee(g))
    const canFire=!g.room||melee||isGun(g.weapon)&&(g.canAimInside||g.raid)
    g.aiming=!!(onFoot&&ranged&&(!g.room||isGun(g.weapon)&&(g.canAimInside||g.raid&&!g.raid.target&&g.room.responders?.some(n=>n.hp>0)))&&(g.lockAim||check('Aim')))
    return {
      forward,side,sprint:!!shift||reach>.94,runBlend:shift||blend*blend*(3-2*blend),
      fire:!!(canFire&&!this.arms.open&&(tap||held('fire')||check('ControlLeft','ControlRight','MouseFire'))),
      guard:!!(melee&&!this.arms.open&&(held('aim')||check('Aim'))),
      steer:clamp(side+held('right')-held('left'),-1,1),
      gas,
      pedalStop:!!this.brakingPedal||!!(split&&held('brake')||drivingKeys&&down),
      handbrake:!!(check('Space')||held('handbrake')),
    }
  }
}
