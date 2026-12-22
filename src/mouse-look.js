// Native pointer lock delivers relative motion, including beyond the edge of
// the display. Some embedded views only permit ordinary pointer events.
// Never require a pressed button to look around in either case.
export class MouseLook{
  free=false
  pending=false
  owned=false
  wanted=false
  constructor(input){
    this.input=input
    this.g=input.g
    document.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&!this.locked)this.lastClick={x:e.clientX,y:e.clientY}
    },true)
    document.addEventListener('pointerlockchange',()=>this.changed())
    document.addEventListener('pointerlockerror',()=>{this.pending=false})
  }
  get locked(){return !!this.g.canvas&&document.pointerLockElement===this.g.canvas}
  get active(){
    const g=this.g
    return g.started&&!g.menu&&!g.paused&&!g.dialogue&&!g.cinema&&!g.drone&&
      !g.player?.pullUp&&!g.ui?.editing&&!document.hidden
  }
  get desktop(){
    return !this.g.mobile||this.seenMouse||window.matchMedia?.('(pointer:fine)')?.matches
  }
  request(starting=false){
    const g=this.g
    if(!this.desktop||this.free||!starting&&!this.active)return
    this.wanted=true
    if(this.locked||this.pending||!g.canvas?.requestPointerLock)return
    if(typeof navigator!=='undefined'&&navigator.userActivation?.isActive===false)return
    this.pending=true
    const tryId=this.tryId=(this.tryId||0)+1
    const fail=()=>{if(this.tryId===tryId)this.pending=false}
    try{g.canvas.requestPointerLock()?.catch(fail)}catch{fail()}
  }
  release(){
    this.wanted=false
    this.owned=false
    this.pending=false
    this.anchor=null
    if(this.locked)document.exitPointerLock?.()
  }
  changed(){
    this.pending=false
    this.anchor=null
    if(this.locked){
      // A late promise must not recapture the cursor on a map or dialogue.
      if(!this.wanted||this.free||this.g.started&&!this.active)return this.release()
      this.lockOrigin=this.lastClick
      this.lastClick=null
      this.owned=true
      return
    }
    const escaped=this.owned&&this.wanted&&this.active
    this.owned=false
    this.input.clear()
    // Browsers often consume Escape while unlocking, without a keydown.
    if(escaped){
      this.wanted=false
      if(this.g.photo)this.g.photo=false
      else this.g.pause?.()
    }
  }
  toggle(){
    this.free=!this.free
    if(this.free){
      this.release()
      this.input.clear()
      this.g.hint?.('Курсор свободен · L для обзора',1550)
    }else{
      this.anchor=null
      this.request()
    }
  }
  relative(e){
    if(!this.locked||!this.active||!(e.movementX||e.movementY))return
    const origin=this.lockOrigin
    this.lockOrigin=null
    // Chromium can report the return from a menu click to the origin
    // as the first locked delta on button down. Ignore only that exact
    // displacement. Large, intentional turns must continue to work.
    if(origin&&e.clientX===0&&e.clientY===0&&
      Math.abs(e.movementX+origin.x)<1&&Math.abs(e.movementY+origin.y)<1)return
    this.input.look(e.movementX,e.movementY,true)
  }
  hover(e){
    if(e.pointerType!=='mouse')return
    this.seenMouse=true
    if(this.locked||this.free||e.buttons||!this.active||this.input.arms.tracking||
      e.target!==this.g.canvas&&!['hud','pads','photo-view'].includes(e.target?.id)){
      this.anchor=null
      return
    }
    const prev=this.anchor
    this.anchor={x:e.clientX,y:e.clientY}
    // Absolute client coordinates keep hover and drag independent of
    // browser-specific movementX scaling. Re-anchor after menus and blur.
    if(!prev)return
    const x=e.clientX-prev.x,y=e.clientY-prev.y
    if(x||y)this.input.look(x,y,true)
  }
}
