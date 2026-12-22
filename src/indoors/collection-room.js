import {desk,display} from './retail-fixtures.js'
import {plaque,rest} from './hardware-desk.js'
import {walnut,gold,pine,cream,pi,trim} from './collection-kit.js'
import {thicket} from './collection-forest.js'
import {gallery,canvas} from './collection-art.js'
import {loom,silver,figures} from './collection-cloth.js'
import {town,tale,music,bells} from './collection-home.js'
import {voices} from './collection-chime.js'

const rooms={forest:thicket,canvas:gallery,tales:tale,town,violin:music,show:music,silver,stitch:loom,loom,bells,chime:voices}
// Brief close-ups only after the player asks an exhibit to move. The
// walking camera is never rotated, and movement gives control back at once.
function viewExhibit(room,code){
  const views={
    forest:[6.211,1.681,.748,1.986,1.799,-.091,46,5.64],
    canvas:[4.198,1.702,.036,.472,1.619,.168,35,2.77],
    tales:[5.682,2.191,.171,1.249,2.062,.193,43,4.91],
    town:[3.461,1.328,.93,.579,1.241,-.356,47,3.456],
    stitch:[3.433,1.592,.941,1.491,1.041,.081,42,4.516],
    silver:[2.947,1.848,.532,.611,1.478,.088,36,2.83],
    bells:[2.962,1.513,.664,.608,1.473,.014,43,3.46],
    chime:[2.428,1.683,.403,.672,1.251,.116,39,2.368]
  }
  const view=views[code==='loom'?'stitch':code]
  if(!view)return
  const [offset,height,z,target,high,side,fov,duration]=view
  const main=room.objects[0],read=main.read,active=room.demonstration
  let time=0,x0=0,z0=0
  main.read=g=>{
    const show=code!=='chime'||main.prompt==='Открыть шкатулку'
    const line=read.call(main,g)
    if(show&&g?.player){
      time=duration
      x0=g.player.x
      z0=g.player.z
    }
    return line
  }
  room.drill=(camera,p)=>{
    if(!time||p.ragdoll||p.speed>.72||Math.hypot(p.x-x0,p.z-z0)>.19){
      time=0
      return false
    }
    camera.position.set(room.width/2-offset,height,z)
    camera.lookAt(room.width/2-target,high,side)
    camera.fov=fov*Math.max(1,1.588/camera.aspect)
    return true
  }
  room.demonstration={advance(dt,p){
    time=Math.max(0,time-dt)
    active?.advance(dt,p)
  },stop(){time=0;active?.stop()}}
}

export function collectionRoom(room){
  const {width:w,depth:d,profile:p,zCounter:z}=room
  const secret=p.code==='chime'
  const classic=p.code==='violin'
  trim(room)
  desk(room,walnut,pine,2.304)
  const f=display(room,0,-d*.5)
  f.box(p.accent,0,1.759,.092,w-1.163,2.891,.065)
  const tip=secret?'Сначала прочтите записку справа':p.code==='show'?'Настройка · проверка звука':'Открытая экспозиция'
  plaque(f,0,2.111,.181,3.271,.652,p.title,p.accent,tip)
  plaque(f,0,.438,2.338,1.813,.418,room.scene.name,p.accent)
  for(const s of [-1,1]){
    const x=s*Math.min(3.289,w/2-1.217)
    canvas(f,x,1.789,1.491,s===1?2:0,.173)
    for(let i=0;i<4;i++)f.box(i===3?p.accent:cream,s*.753,1.038+i*.012,2.121,.354,.009,.221,.044*i)
  }
  room.objects=[]
  rooms[p.code](room)
  viewExhibit(room,p.code)
  if(['forest','stitch','loom','silver','bells'].includes(p.code))figures(room)
  if(!secret){
    const small=classic||p.code==='show'
    const x=-w/2+(small?1.94:2.398)
    rest(room,-1,x,d*.5-.861,p.accent,25,true)
    room.hosts=[{x:1.602,z:z+1.585,job:'presenter',variant:9,yaw:-pi+.616,speed:0}]
    if(!small){
      // A museum visitor keeps a safe distance from the rope and from
      // the standing control point in front of the active exhibit.
      room.hosts.push({x:-2.76,z:1.182,job:'skyline',variant:17,yaw:-pi*.5+.047,speed:0})
    }
  }
}
