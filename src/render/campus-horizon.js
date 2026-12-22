import {Wall,lathe} from './masonry.js'
import {opera} from '../geo/opera.js'
import {square} from '../geo/academic-square.js'

// Preserve the roofline as full facades switch to the background batch.
export function campusCrown(batch,b){
  if(b.opera){
    const w=new Wall(batch,0,0,0)
    for(const [x,z,r,h,dh] of [[39.9,101.56,10.093,15.5,10],[18.647,114.339,5.863,27.9,5]]){
      lathe(w,0x34604f,x,h,z,[[0,r],[dh*.35,r*.97],[dh*.7,r*.79],[dh*.9,r*.52],[dh,0]],10)
    }
    const a=new Wall(batch,opera.x,opera.z,opera.angle)
    a.box(0xd09971,.25,10.129,2.088,10.47,11.538,4.17)
    for(const k of [-1,1]){
      const x=.25+7.721*k
      a.box(0xe4d6c3,x,18.42,2.041,5.956,.399,4.843)
      a.box(0x356251,x,19.624,2.041,3.722,2.051,2.781)
    }
    return
  }
  if(b.academic!=='hall')return
  const w=new Wall(batch,square.x,square.z,square.angle)
  w.box(0xe1b783,0,17.13,-6.262,37.27,2.566,12.746)
  const p=(u,y,d)=>w.point(u,y,d)
  const t=d=>batch.quad(0xe1b783,p(-18.91,18.41,d),p(18.91,18.41,d),p(0,24.49,d),p(0,24.49,d))
  t(0)
  t(-64.311)
  for(const k of [-1,1]){
    batch.quad(0x666b6b,p(0,24.515,.347),p(19.316*k,18.412,.347),
      p(19.316*k,18.412,-64.58),p(0,24.515,-64.58))
    w.box(0xe8c99f,k*11.01,8.814,-2.486,1.988,14.279,1.993)
    w.box(0xeee9da,k*16.19,8.814,-2.486,1.988,14.279,1.993)
    w.box(0xeee9da,k*6.912,8.814,-2.486,1.988,14.279,1.993)
    w.box(0xeee9da,k*2.559,8.814,-2.486,1.988,14.279,1.993)
  }
}
