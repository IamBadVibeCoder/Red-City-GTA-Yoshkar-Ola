import {showUmbrella} from './stage-puppets.js'
import {trolleyFilm} from './stage-trolley.js'

export function project(room,seat,opening){
  const film=room.profile.mode==='film'
  const title=film?'Последний троллейбус':'Забытый зонт'
  const {width:w,base,wall}=opening
  const centre=base+w*(film?.249:.223)
  const target={x:wall-(film?.044:w*.161),y:centre,z:0}
  const camera={x:film?-1.881:Math.min(-.908,target.x-w*.849),y:film?2.301:base+w*.163,z:0}
  const dist=Math.hypot(camera.x-target.x,camera.y-target.y)
  const fov=360/Math.PI*Math.atan(w*(film?.273:.263)/dist)
  const animate=film?trolleyFilm(room,opening,title):showUmbrella(room,opening)
  const duration=36
  let seconds=0,last=0
  const sheet=room.screen={
    cue:film?'trolley':'umbrella',title,duration,playing:false,
    pass:room.scene.name+' · '+title,seat,camera,target,fov,
    get remaining(){return Math.max(0,duration-seconds)},
    play(){last=seconds=0;this.playing=true;animate(0)},
    stop(){this.playing=false}
  }
  room.projection=dt=>{
    last=seconds
    const time=seconds+Math.max(0,dt)
    seconds=sheet.playing?Math.min(time,duration):time%duration
    if(last<32&&seconds>=32)for(const n of room.waiting){
      n.outcome=1;n.respond=1.81
    }
    animate(seconds)
  }
  animate(0)
}
