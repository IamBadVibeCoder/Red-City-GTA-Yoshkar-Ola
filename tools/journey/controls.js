import {Input} from '../../src/input.js'

// Use the same key handler for conversations, F/E, the camera and weapons
// as real key presses. Only the DOM event transport and menu are absent
// in the Node simulation. Player movement always goes through Input.read.
export function headless(g){
  g.started=true
  g.settings.sensitivity=1
  const keys=new Set(),holds=new Map(),stick={x:0,y:0}
  g.input=Object.assign(Object.create(Input.prototype),{
    g,keys,holds,stick,points:new Map(),arms:{update(){}},
    clear(){keys.clear();holds.clear();this.points.clear();stick.x=stick.y=0;g.lockAim=false;g.raiseShot=null}
  })
}

export function press(g,code){
  if(typeof document!=='undefined'){
    const options={code,bubbles:true,cancelable:true}
    document.body.dispatchEvent(new KeyboardEvent('keydown',options))
    document.body.dispatchEvent(new KeyboardEvent('keyup',options))
    return
  }
  g.input.onKey({code,preventDefault(){},target:{matches(){return false}}})
  g.input.keys.delete(code)
}

export function summon(g){
  if(typeof document==='undefined')return g.callCar()
  const pin=g.pin
  press(g,'KeyT')
  if(g.menu!=='phone')return false
  document.querySelector('[data-btn="services"]')?.click()
  document.querySelector('[data-btn="app6"]').click()
  const button=document.querySelector('[data-btn="call"]')
  if(!button||button.disabled){press(g,'Escape');return false}
  button.click()
  return g.pin?.vehicle&&g.pin!==pin
}

export function read(g,state,wish){
  const input=g.input,{keys,stick}=input
  keys.clear()
  if(g.player.car){
    // Throttle is digital. Tap or hold the gas/brake pads, never supply a
    // partial pedal angle. Steering uses the game's own analogue thumbstick.
    const gas=wish.gas||0
    if(state.ticks<=0||gas*state.throttle<0||!gas||wish.handbrake){
      state.pressure=gas?Math.max(-1,Math.min(1,state.pressure+gas)):0
      state.throttle=Math.round(state.pressure)
      state.pressure-=state.throttle
      state.ticks=3
    }
    state.ticks--
    if(state.throttle)keys.add(state.throttle<0?'KeyS':'KeyW')
    if(wish.handbrake)keys.add('Space')
    stick.x=wish.steer||0
    stick.y=0
  }else{
    state.pressure=state.ticks=state.throttle=0
    const x=wish.side||0,y=-(wish.forward||0),r=Math.max(1,Math.hypot(x,y))
    stick.x=x/r;stick.y=y/r
    if(wish.sprint)keys.add('ShiftLeft')
    if(wish.guard||wish.aim)keys.add('Aim')
    if(wish.fire)keys.add('ControlLeft')
  }
  return input.read()
}
