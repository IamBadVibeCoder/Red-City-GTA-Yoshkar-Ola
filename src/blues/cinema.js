import {besideRoad} from '../life/people.js'
import {crewVariant} from '../rendezvous.js'
import {names} from './speech.js'
const palette={dymar:14,nina_pvz:7,katya_stream:13,olga_energy:19,sveta_buh:9,bashnya:12,voron:6,markel:16,mayor_strizh:4,kostya_drift:2,pasha_drone:18,rustam_truck:22,lesnik:8,uncle_vova:20,zhora_dj:10}
const looks={dymar:'Грач',nina_pvz:'Тоня',katya_stream:'Соня',olga_energy:'Лида',sveta_buh:'Тётя Зоя',
  bashnya:'Ротор',voron:'Зубр',markel:'Семён',mayor_strizh:'Ротор',kostya_drift:'Витя Плюс',
  pasha_drone:'Марат',rustam_truck:'Грач',lesnik:'Зубр',uncle_vova:'Ротор',zhora_dj:'Витя Плюс'}
const bearing=(p,n)=>Math.atan2(n.x-p.x,p.z-n.z)
const {sin,cos,hypot}=Math
function space(g,x,z,ground,r){
  return !g.world.blocked(x,z,r,ground)&&!g.fixtures.at?.(x,z,r)&&
    !g.life.cars.some(c=>hypot(x-c.x,z-c.z)<(c.transit?4.8:1.55)+r)
}
function actor(g,p,id,yaw,i){
  for(const a of [0,.48,-.48,.96,-.96,1.56,-1.56,2.1,-2.1,Math.PI]){
    const angle=yaw+a,d=i?2.16:1.85
    const x=p.x+sin(angle)*d,z=p.z-cos(angle)*d
    if(!space(g,x,z,p.ground,.33)||g.film?.actors.some(n=>hypot(n.x-x,n.z-z)<.85))continue
    return {x,z,ground:p.ground,yaw:bearing({x,z},p),role:names[id],who:id,castVariant:palette[id.slice(5)],appearance:looks[id.slice(5)]||'Семён',
      poseSeed:[...id].reduce((s,c)=>s+c.charCodeAt(0),0)*.023,hp:100,speed:0}
  }
}
// Mark the actors once per conversation. A cut only changes the lens,
// never their world transforms, idle cycles, or the simulation clock.
function atGate(g,d,q){
  const {player:p,life}=g
  if(!q?.gate&&!d?.gate&&!q?.collectors){
    if(g.creditors){
      for(const n of g.creditors){
        Object.assign(n,{roadRole:false,rejoin:true,gesture:'idle',noRide:life.time+12,nextChat:life.time+15})
        life.people.push(n)
      }
      g.creditors=null
    }
    return
  }
  g.creditors??=[-1,1].map((s,i)=>{
    const x=-7972+s*1.14,z=203.73+.16*i
    const n=besideRoad(life,{x,z},crewVariant(i,{collectors:true}))
    return Object.assign(n,{x,z,ground:0,speed:0,yaw:Math.PI+s*.21,poseSeed:3.3+2*i,roadRole:true,noRide:Infinity,nextChat:Infinity})
  })
  if(q?.collectors){
    // The pair by the doors becomes the actual first wave. meetCrew
    // will hand a blocked fighter back to ordinary street navigation.
    life.people.push(...g.creditors)
    if(g.crowd)g.crowd.actors=g.creditors
    g.creditors=null
  }else if(d?.gate){
    for(const n of g.creditors)n.yaw=bearing(n,p)
    p.yaw=bearing(p,{x:-7972,z:203.8})
  }
}
export function stageCinema(g,d,q){
  atGate(g,d,q)
  const p=g.player
  if(!d){
    g.film=null
    if(q?.person&&q.person!=='char_max'){
      g.partner={x:q.x,z:q.z,ground:q.ground||0,yaw:q.yaw,role:names[q.person],who:q.person,castVariant:palette[q.person.slice(5)],
        appearance:looks[q.person.slice(5)]||'Семён',hp:100,speed:0}
    }
    return
  }
  if(g.film?.key!==d.sceneKey){
    const first=d.sceneKey==='m_1_01-g0'
    const previous=g.film
    g.film={key:d.sceneKey,actors:[],first,side:previous?.side}
    if(!p.car&&!p.passenger&&!g.room){
      const cast=d.options&&previous&&!d.gate?previous.actors.map(n=>n.who):d.actors||[]
      for(const id of cast){
        const i=g.film.actors.length
        const standing=g.previousPartner
        const reach=standing&&hypot(standing.x-p.x,standing.z-p.z)
        const n=previous?.actors.find(a=>a.who===id)||(standing?.who===id&&reach>1.17&&reach<2.8?standing:null)||actor(g,p,id,(first?1.06:p.yaw)+[0,.72,-.72,1.25][i],i)
        if(n){
          n.yaw=bearing(n,p)
          g.film.actors.push(n)
        }
        if(g.film.actors.length===4)break
      }
      if(g.film.actors.length)p.yaw=bearing(p,g.film.actors[0])
    }
  }
  for(const n of g.film.actors){
    n.speaking=n.who===d.who
    n.speechClip=n.speaking?d.voice:null
  }
  p.armed=false
  p.gesture='idle'
  g.film.shot=null
}
export function tickScene(g,dt){
  if(g.room)return
  const p=g.player,life=g.life
  p.armed=false
  g.viewRanges()
  life.filming=true
  try{
    life.update(dt,p)
    if(p.car){p.car.speed=0;p.speed=0}
  }finally{life.filming=false}
}

function compose(g,d,film){
  const p=g.player,y=p.ground||0
  const n=film.actors.find(n=>n.speaking)||film.actors[0]
  const focus=n?.speaking?n:p
  const u=sin(p.yaw),v=-cos(p.yaw)
  const car=p.car||p.passenger
  // Fixed shoulder for both angles keeps eyelines consistent. Evaluate
  // clearance once, so a passing vehicle cannot make the lens jump.
  function clear(x,z){
    for(let i=1;i<=9;i++){
      const tx=focus.x+(x-focus.x)*i/9,tz=focus.z+(z-focus.z)*i/9
      if(g.world.blocked(tx,tz,.125,y,false,y+1.54)&&!car)return false
    }
    return car||space(g,x,z,y,.21)
  }
  const both=!!n&&(d.shotIndex===0||d.shotIndex%4===3)&&!(d.scene_slot==='mid'&&d.id.startsWith('d_4_03'))
  if(d.gate){
    const right=p.x<-7972?1:-1
    if(d.options){
      return {x:-7972+right*3.1,z:208.45,y:1.75,tx:-7972,tz:204.17,ty:1.28,fov:33}
    }
    return {x:-7972+right*2.06,z:203.65,y:1.64,tx:p.x,tz:p.z,ty:1.46,fov:29}
  }
  if(d.id==='d_1_01_04'){
    return {x:-7839.46,z:409.62,y:1.71,tx:-7836.38,tz:404.34,ty:1.51,fov:35}
  }
  if(car){
    const alt=d.shotIndex%2
    const front=alt?3.9:5.2,side=alt?1.66:3.85
    return {x:p.x+u*front-v*side,z:p.z+v*front+u*side,y:y+(alt?1.5:2.31),tx:p.x,tz:p.z,ty:y+1.08,fov:alt?23:36}
  }
  if(d.id==='d_5_03_01'&&p.ground===70){
    return {x:p.x-12,z:p.z-10,y:y+6.6,tx:p.x,tz:p.z,ty:y+.96,fov:41}
  }
  if(d.id==='d_5_05_01'||d.id==='d_5_04_10'){
    return {x:p.x+u*8-v*5,z:p.z+v*8+u*5,y:y+10.2,tx:p.x,tz:p.z,ty:y+.53,fov:47}
  }
  if(film.first&&d.shotIndex===0){
    return {x:-7979.1,z:219.73,y:1.9,tx:-7975.8,tz:212.8,ty:1.32,fov:34}
  }
  if(both){
    const tx=(n.x+p.x)/2,tz=(n.z+p.z)/2
    for(const side of [film.side||1,-1,1]){
      const x=tx-v*side*3.16+.42*u,z=tz+u*side*3.16+.42*v
      if(clear(x,z)){
        film.side=side
        return {x,z,y:y+1.52,tx,tz,ty:y+1.32,fov:33}
      }
    }
  }
  const s=focus===p?1:-1
  const vivid=['angry','alarmed','quiet_rage','shocked','cornered','desperate','cold','relieved','defiant'].includes(d.emotion)
  for(const k of vivid?[.28,.6,.87,-.39,-1.2]:[.48,.75,1.33,-.55,-1.1,2.35]){
    const a=focus.yaw+k*s*(film.side||1),dist=d.options?2.55:vivid?1.66:1.96
    const x=focus.x+sin(a)*dist,z=focus.z-cos(a)*dist
    if(clear(x,z))return {x,z,y:y+1.61,tx:focus.x+s*u*.18,tz:focus.z+s*v*.18,ty:y+(vivid?1.54:1.49),fov:d.options?32:29.5}
  }
  return {x:focus.x+sin(focus.yaw)*1.13,z:focus.z-cos(focus.yaw)*1.13,y:y+1.73,tx:focus.x,tz:focus.z,ty:y+(vivid?1.54:1.49),fov:46}
}
export function filmLens(g,cam){
  const f=g.film
  const s=f.shot??=compose(g,g.dialogue,f)
  const t=1-Math.exp(-Math.max(0,g.t-g.lineStart)*.182)
  const k=t*(f.first&&g.dialogue.shotIndex===0?.193:.064)
  cam.position.set(s.x+(s.tx-s.x)*k,s.y-t*.045,s.z+(s.tz-s.z)*k)
  cam.lookAt(s.tx,s.ty,s.tz)
  cam.fov=s.fov*Math.max(1,1.57/cam.aspect)
}
