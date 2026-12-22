import {display} from './retail-fixtures.js'
import {expression} from './restaurant-decor.js'
import {board} from './restaurant-art.js'
import {plant,bottle} from './food-display.js'

const pi=Math.PI,ink=0x202021,cream=0xfff5e1

export function deepHall(r){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=r
  const side=display(r,-w/2,0,pi/2),back=display(r,0,-d/2)
  side.box(0x302e32,0,h/2,.016,d,h,.028)
  for(let i=0;i<5;i++){
    const u=(i-2)*1.489-.482
    expression(side,u,i)
    side.rod(ink,u,2.907,.286,.147,.207,.142,0,0,-.344)
    side.lamp(0xffedc4,u,2.801,.257,.122,.025,.096)
  }
  side.box(ink,0,h-.172,.221,d,.195,.447)
  for(let j=0;j<4;j++){
    const v=(j-1.5)*2.534+.187
    // Flat central rafts and semi-circular ends, suspended from a charcoal grid.
    k.box(0xf6efda,0,h-.065,v,w-3.508,.076,1.943)
    for(const a of [-1,1])k.rod(0xf6efda,a*(w-3.508)/2,h-.065,v,1.94,.07,1.94)
    const x=-w/2+1.376
    k.rod(ink,x,h-.326,v,.023,.596,.023)
    k.rod(ink,x,h-.594,v,.136,.164,.136)
    k.ball(cream,x,h-.682,v,.603,.373,.603)
    k.rod(cream,x,h-.733,v,.624,.08,.624)
    k.lamp(0xfff9d1,x,h-.81,v,.239,.045,.244)
    k.box(ink,0,h-.111,v-1.18,w,.146,.227)
  }
  const right=display(r,w/2,0,-pi/2)
  right.box(0x50443d,-2.962,1.806,.077,1.907,1.948,.139)
  board(r,right,-2.962,1.806,.159,1.737,1.824,true)
  right.box(ink,.483,1.601,.055,2.417,2.729,.082)
  right.lamp(0xffe6bc,.483,2.731,.133,2.269,.043,.115)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const u=.483+s*.364+i*.184*s
      plant(right,u,.919,.181,.543)
      right.box(0x61473a,u,.881,.137,.203,.072,.286)
    }
    const a=3.246*s
    plant(back,a,0,.511,1.794)
    back.block(a,.421,.666,.809)
  }
  const front=display(r,0,z)
  for(let i=0;i<6;i++)bottle(front,1.228+.134*i,1.014,.104,i)
  plant(front,2.083,1.013,-.118,.74)
  // Small plaster bust on the cake cabinet.
  const x=-1.514
  front.rod(cream,x,1.586,0,.201,.102,.2)
  front.ball(cream,x,1.684,0,.291,.144,.146)
  front.rod(cream,x,1.767,0,.102,.116,.094)
  front.ball(cream,x,1.889,0,.175,.209,.177)
  front.ball(cream,x,1.884,.091,.029,.054,.037)
  for(let i=0;i<9;i++)front.ball(cream,x+.067*Math.cos(i*.736),1.955,.069*Math.sin(i*.736),.069,.083,.061)
}
