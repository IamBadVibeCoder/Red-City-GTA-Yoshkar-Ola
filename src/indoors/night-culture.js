import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {cruiser} from './restaurant-bike.js'
import {marker} from './restaurant-art.js'
import {brick,match} from './restaurant-decor.js'
import {laneRoom,billiards,food} from './night-muller.js'
import {game} from './night-bowl.js'

const dark=0x2b221f,oak=0x96643a,gold=0xd4a051,pi=Math.PI

function motorWall(r){
  const k=r.kit,x=-8.996
  const f=display(r,x,0,pi/2)
  f.box(dark,0,1.803,0,3.988,3.606,.196)
  brick(f,0,1.863,.117,3.827,3.471,true)
  f.box(oak,0,.761,.639,3.383,.114,1.141)
  f.box(dark,0,.378,.581,3.241,.757,1.064)
  f.block(0,.554,3.967,1.345)
  const trim=surface(r,'Мотоцикл над столиком')
  // Reuse the game's own chrome and tyre meshes without borrowing the
  // photography prompt, name or collision logic from the Chicago restaurant.
  const elevated=display(r,x,0,pi/2)
  for(const key of ['point','box','rod','ball','flare','lamp']){
    const draw=elevated[key]
    elevated[key]=key==='point'?(u,y,...args)=>draw(u,y+.842,...args):
      (color,u,y,...args)=>draw(color,u,y+.842,...args)
  }
  cruiser(trim,elevated)
  trim.finish()
  marker(f,'Пивная Культура',0x342927,0,2.737,.142,3.148,.529,0xffcb71)
  for(const side of [-1,1]){
    k.box(dark,x,2.146,side*1.961,.233,4.292,.218)
    k.lamp(0xffcd6c,x+.167,2.452,side*1.959,.036,1.542,.112)
  }
}

export function culture(r){
  const {kit:k,width:w,depth:d,height:h}=r
  laneRoom(r)
  motorWall(r)
  const end=display(r,-w/2,0,pi/2)
  for(const s of [-1,1]){
    for(const i of [-1,0,1]){
      const x=-13.917+s*2.589
      billiards(r,x,4.995*i,s===1)
      food(r,-4.519+s*1.922,i*3.976,i===0)
    }
    const f=display(r,0,s*d/2,s>0?pi:0)
    brick(f,6.51*s,2.069,.106,5.336,4.036,true)
    match(f,5.919*s,2.376,.169)
    end.box(dark,5.318*s,1.628,.075,4.118,2.343,.139)
    marker(end,s<0?'ПУЛ':'БИЛЬЯРД',0x224537,5.318*s,1.628,.166,3.888,1.033)
    for(let i=0;i<5;i++){
      const x=-2.248-3.682*i,z=s*3.54
      k.box(dark,x,h-.14,0,.239,.237,d)
      k.rod(dark,x,h-.591,z,.027,1.051,.027)
      k.rod(gold,x,3.197,z,.743,.299,.743)
      k.rod(oak,x,3.021,z,.571,.093,.571)
      k.lamp(0xffdd94,x,2.962,z,.343,.058,.341)
    }
    k.box(dark,-8.781,h-.311,s*3.897,21.616,.234,.264)
    k.lamp(0xffdd96,-7.283,h-.443,s*3.897,16.029,.026,.076)
  }
  k.box(0x543521,11.673,2.263,0,12.717,.167,10.54)
  r.hosts=[{job:'coach',x:-1.418,z:-2.346,yaw:1.946,variant:14,speed:0}]
  game(r)
}
