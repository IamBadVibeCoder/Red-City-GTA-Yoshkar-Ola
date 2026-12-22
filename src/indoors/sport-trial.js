import {CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three'
import {text} from './press.js'
import {white,ink} from './sport-floor.js'

// The room owns all movable props. Use the existing room clock, including
// pause, scene transitions, the mobile action button and Web Audio mute.
export function prop(room,name,geometry,material){
  const mesh=new Mesh(geometry,material)
  mesh.name=name
  room.scene.add(mesh)
  room.extra.push(mesh)
  return mesh
}
export function trial(room,point,state,logic){
  let g,linger=0
  function stop(){
    g=null
    linger=0
    logic.reset()
    state.phase='idle'
  }
  function note(key){
    if(g?.settings?.audio&&!globalThis.document?.hidden)g.sound?.piano?.(key)
  }
  const cue={
    note,
    hint(s,last=2800){g?.hint?.(s,last)},
    stop,
    result(won){
      if(!g?.room)return
      for(const n of [...g.room.waiting,...g.room.visitors]){
        if(n.cheer||n.job==='coach'){n.outcome=won?1:-1;n.respond=1.81}
      }
    }
  }
  const o={...point,ground:0,get prompt(){return logic.prompt()},read(game){
    if(game?.room?.alarm)return 'Тренировка остановлена'
    g=game
    linger=0
    return logic.press(cue)
  }}
  function advance(dt,p){
    if(!(dt>0)||state.phase==='idle')return
    const a=g?.player||p
    // Do not demand a button press in the dead zone of the exit or desk.
    if(g?.room?.alarm||globalThis.document?.hidden||a&&(a.ragdoll||
      Math.hypot(a.x-o.x,a.z-o.z)>1.55||Math.hypot(a.x,a.z-room.zCounter-1.03)<1.82||
      Math.hypot(a.x,a.z-room.depth/2+.58)<1.32))return stop()
    logic.step(dt,cue)
    if(state.phase==='finish'||state.phase==='result')linger+=dt
  }
  room.objects=[o]
  room.demonstration={advance,stop}
  // Capture only the active attempt. The view and aim used for walking are
  // preserved, so stepping away resumes the same direction immediately.
  const {mode,code}=room.profile,half=room.profile.goalPlane??room.width*.5
  const {x,z}=point
  const view=mode==='swim'?[.548,Math.min(room.height-.93,5.84),-.19,5.43,.094,-.19,62]:
    mode==='hoops'?[x+.24,1.654,-.41,half-.846,3.713,0,54]:
    mode==='pitch'||mode==='rink'?[x+.594,1.594,-.408,half-1.833,mode==='rink'?2.248:2.715,0,
      mode==='rink'?31.5:Math.min(46,29*20.25/(half-x-.595))]:
    mode==='tennis'?[x-1.064,1.879,.492,1.93,1.218,-.389,44]:
    code==='pass'?[x-1.812,1.544,z+.071,x+.661,1.556,z,49]:
    [x-.593,1.654,z+.239,x+1.689,1.787,z,53]
  room.drill=(camera,p)=>{
    if(!g||state.phase==='idle'||linger>1.67||p.speed>1.25||p.ragdoll||g.room?.alarm)return false
    const [eye,y,side,focus,high,lateral,angle]=mode==='swim'&&state.phase==='finish'&&linger>.81?
      [x-.892,1.638,z-.619,x+.906,1.628,-1.47,44]:view
    camera.position.set(eye,y,side)
    camera.lookAt(focus,high,lateral)
    camera.fov=angle*Math.max(1,1.56/camera.aspect)
    return true
  }
  stop()
}

// Small independent display. Pixels change only on a score, start or result.
// The timer and the active target move in world space without texture uploads.
export function scorecard(room,f,label,u,y,v,w){
  const c=typeof document!=='undefined'&&document.createElement('canvas')
  let ctx,map,last=''
  if(c){
    c.width=320;c.height=100
    ctx=c.getContext('2d',{alpha:false})
    map=new CanvasTexture(c)
    map.colorSpace=SRGBColorSpace
  }
  const h=w*100/320
  f.box(ink,u,y,v,w+.096,h+.09,.107)
  const panel=prop(room,'Табло · '+label,new PlaneGeometry(w,h),new MeshBasicMaterial({map:map||null}))
  panel.rotation.y=f.yaw
  panel.position.set(...f.point(u,y,v+.061))
  function show(a,b='',color=0xffce51){
    const key=a+' '+b+' '+color
    if(last===key)return
    panel.userData.line=last=key
    if(!ctx)return
    ctx.fillStyle='#192330';ctx.fillRect(0,0,320,100)
    ctx.fillStyle='#2e3c4d';ctx.fillRect(0,0,320,29)
    text(ctx,label.toLocaleUpperCase('ru'),160,16,295,'bold 19px Arial',white)
    text(ctx,a,160,b?52:67,302,b?'bold 36px Arial':'bold 47px Arial',color)
    if(b)text(ctx,b,160,86,301,'bold 19px Arial',white)
    map.needsUpdate=true
  }
  return show
}
