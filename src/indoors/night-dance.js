import {BoxGeometry,MeshBasicMaterial} from 'three'
import {scorecard,prop} from './sport-trial.js'

// Keep the music and both dancers on a single room clock. Beat numbers
// below are absolute, so a round may safely straddle the end of the loop.
export function dance(room,focus){
  const half=room.width/2,bpm=room.profile.bpm,duration=64*60/bpm
  const x=half-3.916,z=.029
  let time=0,game=null,start=0,mask=0,miss=0,points=0,high=0,streak=0,again=0,prior
  const board=scorecard(room,focus,'Танцпол  •  '+bpm,0,2.906,.072,3.514)
  // The tracking bar passes through a pair of cyan brackets on each
  // beat. It bounces at the ends. One small moving mesh, no light flashes.
  focus.box(0x141629,0,1.871,.189,3.68,.275,.078)
  const locator=beat=>{const u=Math.sin(beat*Math.PI);return .36*u+1.245*u*u*u}
  const edge=locator(.134*bpm/60)
  for(const s of [-1,1])focus.lamp(0x52eeed,s*edge,1.871,.231,.028,.245,.023)
  for(let i=-5;i<6;i++)focus.lamp(0xe7d2ea,.31*i,1.857,.227,.03,.064,.02)
  const meter=prop(room,'Ритм',new BoxGeometry(.159,.211,.047),new MeshBasicMaterial({color:0xffae51}))
  const track=room.track={kind:'dance',bpm,duration,get seconds(){return time%duration},
    get performing(){return !!game},get score(){return points},get record(){return high}}
  const pulse=()=>time*bpm/60
  const target=()=>Math.round(pulse()-start)
  const window=()=>Math.abs(pulse()-start-target())*60/bpm<=.134
  const ready=()=>target()>=0&&target()<16&&window()
  function release(){
    if(game&&game.player?.task?.kind==='dance')game.player.task=prior
    game=null
  }
  function stop(){
    release()
    again=0
    board('ТАНЦЫ',high?'РЕКОРД  '+high+' / 16':'ПОЙМАЙ РИТМ')
  }
  function end(){
    const g=game
    high=Math.max(high,points)
    const result=points>13?'Бис!':points>8?'Вот это шаг!':points>3?'Уже лучше':'Попробуйте ещё'
    board(points+' / 16',result)
    g.hint?.(result+'  ·  '+points+' из 16',3000)
    if(points>7)for(const n of g.room.visitors)if(n.job==='dancer')n.respond=1.81
    release()
    again=.886
  }
  const task={kind:'dance',inside:true,weight:0,turn:3,beat:0,phase:0}
  const o={x,z,ground:0,get prompt(){
    if(!game)return high?'Танцевать · '+high+' / 16':'Танцевать'
    if(again>0)return 'Ещё такт'
    if(pulse()-start<-.29)return 'Приготовьтесь'
    return ready()&&!(mask&(1<<target()))?'В такт!':'Ритм · '+points+' / 16'
  },read(g){
    if(g.room.alarm||g.raid||g.player?.ragdoll)return 'Танцы прерваны'
    if(g.weapon)return 'Сначала уберите оружие'
    if(!game){
      game=g
      prior=g.player.task
      g.player.task=task
      task.weight=0
      mask=miss=points=streak=again=0
      // At least three beats of lead-in. Half a bar is enough for the
      // shoulder camera to settle before the first timed button press.
      start=Math.ceil((pulse()+3)*.5)*2
      board('В ТАКТ','НАЖИМАЙТЕ НА СЕРЕДИНЕ')
      return 'Нажимайте в такт, когда метка в центре. 16 ударов.'
    }
    const i=target(),idx=1<<i
    if(i<0)return 'Дождитесь первого удара'
    if(i>=16||again>0||mask&idx)return 'Один шаг на удар'
    mask|=idx
    if(!ready()){
      miss++
      streak=0
      again=.197
      board(points+' / 16',pulse()-start<i?'РАНО':'ПОЗДНО',0xffaf99)
      return 'Не спешите. Следите за меткой.'
    }
    points++
    streak++
    board(points+' / 16',streak>2?'ПОДРЯД  × '+streak:'ТОЧНО!',0x63ffe4)
    return streak>2?points+' / 16  ·  Серия × '+streak:'В такт!'
  }}
  function advance(dt,p){
    if(!(dt>0))return
    time+=dt
    again=Math.max(0,again-dt)
    const beat=pulse(),a=beat-start
    meter.position.set(...focus.point(locator(beat),1.871,.269))
    meter.material.color.set(window()?0x7affda:0xffb258)
    // Slow background wash. The timing cue remains visible when muted.
    room.lighting.color.setRGB(.86+.082*Math.cos(beat*.7854),.408+.052*Math.sin(beat*1.57),.776+.168*Math.sin(beat*.3927))
    if(!game)return
    if(game.room.alarm||game.raid||game.weapon||globalThis.document?.hidden||p.ragdoll||
      Math.hypot(p.x-x,p.z-z)>1.55||Math.abs(p.speed||0)>.8)return stop()
    if(a>=15.45)return end()
    const n=Math.floor(a-.27)
    if(n>=0&&n<16&&!(mask&(1<<n))){
      mask|=1<<n
      miss++
      streak=0
      board(points+' / 16','ПРОПУСК  '+miss,0xffaf99)
    }
    const target=-1.571+.074*Math.sin(beat*.786)
    p.yaw+=(Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw)))*Math.min(1,dt*7)
    task.weight=Math.min(1,task.weight+dt*2.7)
    task.beat=beat
    task.energy=.63+.37*Math.min(1,streak/4)
    if(a<0&&!mask)board('В ТАКТ',a<-.6?String(Math.ceil(-a)):'НАЧАЛИ!')
  }
  room.drill=(camera,p)=>{
    if(!game||game.room.alarm||p.ragdoll||p.speed>.76)return false
    const sway=.298*Math.sin(.421*pulse())
    // Keep the bracket visible above the player's head even if he
    // triggered the activity at the near edge of the interaction area.
    camera.position.set(x-4.194,2.369,sway)
    camera.lookAt(x+.71,1.361,.086)
    camera.fov=46.3*Math.max(1,1.63/camera.aspect)
    return true
  }
  room.objects=[o]
  room.hosts=[-1,1].map((s,i)=>({
    x:x+1.052,z:z+s*1.67,yaw:-Math.PI*.5+s*.345,variant:i?13:18,job:'dancer',speed:0,phase:1.55*i,
    stageRole:room.profile.code==='stone'?(i?'f':'m'):undefined,
    danceDelay:i?.038:-.021,danceShift:i?0:1,
  }))
  room.demonstration={stop,advance}
  stop()
  meter.position.set(...focus.point(0,1.871,.269))
}
