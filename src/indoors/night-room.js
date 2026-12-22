import {hookah67} from './hookah-place67.js'
import {atmosfera67} from './atmosfera67.js'
import {light64} from './light64.js'
import {alibi61} from './night-alibi61.js'
import {tapRoom} from './sem-shops43.js'
import {surface} from './retail-surface.js'
import {bar,sideTables} from './night-furniture.js'
import {sides,instruments,pillar} from './night-wall.js'
import {club} from './night-club.js'
import {muller} from './night-muller.js'
import {culture} from './night-culture.js'
import {relab} from './food-relab.js'
import {most} from './night-most.js'
import {bulldog} from './night-bulldog.js'
import {smena66} from './bar-smena66.js'
import {stoika66} from './bar-stoika66.js'
import {sangrita66} from './bar-sangrita66.js'
import {both,ink,lit} from './inn-fit.js'

export function nightRoom(room){
  if(room.profile.code==='light'&&room.profile.secondFloor)return light64(room)
  if(room.profile.code==='relab')return relab(room)
  if(room.profile.code==='most')return most(room)
  const p=room.profile,w=room.width,h=room.height,d=room.depth
  const k=room.kit
  room.waiting=[]
  room.lighting.color.set(p.neon?0xe7a9e3:p.mode==='marine'?0xc2e1ff:0xffd096)
  if(p.code==='atmosfera67')return atmosfera67(room)
  if(p.code==='hookah67')return hookah67(room)
  if(p.code==='smena66')return smena66(room)
  if(p.code==='stoika66')return stoika66(room)
  if(p.code==='sangrita66')return sangrita66(room)
  if(p.code==='alibi61')return alibi61(room)
  if(p.mode==='tap')return tapRoom(room)
  bar(room)
  if(p.code==='bulldog')bulldog(room)
  if(p.code==='culture')return culture(room)
  if(p.mode==='bowl')return muller(room)
  room.fabric=surface(room,'Сиденья и портьеры')
  sideTables(room,-1)
  sides(room,-1)
  if(p.bpm)club(room)
  else if(p.mode==='rock'||p.code==='fox'){
    instruments(room)
    for(const s of both)pillar(room,w*.5-1.947,s*2.569)
  }else{
    sides(room,1)
    sideTables(room,1)
  }
  if(p.mode==='irish'||p.mode==='brick'){
    for(const s of both)pillar(room,s*(w*.5-2.243),1.893)
  }
  // Heading to the bar, follow the string of pendants. The brighter
  // ceiling lights by the entrance are independent of the timing game.
  for(let i=-1;i<=1;i++){
    const z=d*.253*i
    k.box(ink,-.69,h-.244,z,2.911,.091,.092)
    for(let j=-2;j<=2;j++){
      const x=-.69+.558*j,y=h-.622-.149*Math.cos(j*2.34)
      k.rod(ink,x,(h-.226+y)*.5,z,.013,h-.226-y,.013)
      k.rod(0x935633,x,y,z,.097,.083,.097)
      k.lamp(p.neon?p.accent:lit,x,y-.09,z,.112,.128,.112)
    }
  }
  room.fabric.finish()
}
