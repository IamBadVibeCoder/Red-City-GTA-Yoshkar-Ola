import {desk,display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'

const both=[-1,1],half=Math.PI*.5,black=0x262831,alloy=0xcad3d6,green=0x056441

function wheelchair(k,x,z,chair,frame){
  // Wheels lie in the XY plane. The foot plates face the middle of the shop.
  k.box(chair,x,.489,z,.486,.054,.478)
  k.box(chair,x+.211,.709,z,.059,.443,.471,0,-.077)
  for(const s of both){
    const u=z+s*.246,v=z+s*.299,a=x+.155
    k.rod(frame,a,.563,u,.026,.909,.026)
    k.rod(black,a+.072,1.005,u,.039,.183,.039,0,half)
    k.rod(frame,x-.009,.469,u,.023,.541,.023,0,half)
    k.rod(frame,x-.154,.564,u,.024,.273,.024)
    k.box(black,x,.697,u,.424,.058,.054)
    k.rod(frame,x-.307,.294,u,.027,.441,.027,0,-.332)
    k.box(black,x-.454,.101,z+s*.147,.19,.034,.181)
    k.rod(alloy,a,.31,v,.073,.097,.073,0,0,half)
    for(let i=0;i<20;i++){
      const b=i*Math.PI*.1
      k.box(black,a+.291*Math.cos(b),.31+.291*Math.sin(b),v,.037,.099,.039,0,b)
      if(i%2===0)k.box(alloy,a,.31,v,.539,.006,.006,0,b*.5)
    }
    k.rod(frame,x-.209,.203,u,.033,.256,.033)
    k.rod(black,x-.221,.095,u,.176,.052,.176,0,0,half)
    k.rod(alloy,x-.221,.095,u,.069,.061,.069,0,0,half)
  }
}

function walker(k,x,z,height,color){
  for(const s of both){
    const u=z+s*.256
    for(const a of both){
      const v=x+a*.155
      k.rod(color,v,height*.5,u,.025,height,.025,0,-a*.065)
      k.rod(black,v-a*.025,.045,u,.039,.089,.039)
    }
    k.rod(color,x,.359,u,.022,.322,.022,0,half)
    k.rod(alloy,x,height,u,.026,.381,.026,0,half)
    k.rod(black,x,height,u,.044,.211,.044,0,half)
    k.rod(color,x+.17,height-.219,z+s*.124,.027,.287,.027,0,0,half)
  }
  k.rod(alloy,x+.17,height-.318,z,.023,.511,.023,0,0,half)
}

export function medprokat(r){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=r
  const side=w*.5,end=d*.5
  const board=[0xd5b994,0xcbab82,0xd7c098,0xdabc91,0xc1a480]
  for(let i=0;i<24;i++)for(let j=0;j<7;j++){
    const length=(d-.08)/7
    k.box(board[(i*5+j*29+(i%7))%5],(i-11.5)*(w-.08)/24,.027,(j-3)*length,(w-.08)/24-.004,.022,length-.005)
  }
  for(const s of both){
    k.box(green,s*(side-.068),h*.5,0,.063,h-.055,d-.092)
    k.box(0x075737,s*(side-.114),.061,0,.035,.114,d-.082)
    for(let i=0;i<6;i++)k.box(0x188456,s*(side-.104),1.497,(i-2.5)*d/6,.021,.023,d/6-.06)
  }
  k.box(green,0,h*.5,-end+.066,w-.081,h-.02,.086)
  k.lamp(0xf6f5f2,0,1.751,-end+.122,3.719,1.937,.055)
  for(let i=0;i<36;i++)k.box(i%2?0xd4d8df:0xe9e9eb,(i-17.5)*.109,1.458,-end+.197,.095,2.685,.038,i%2?.31:-.31)
  desk(r,0xe1e0d9,0xc5ac86,2.079)
  plaque(display(r,0,z),0,.498,.387,1.925,.341,'МедПрокат 12',green)
  for(let i=0;i<6;i++)wheelchair(k,side-.659,-2.698+i*.846,i===1?0x354c8b:black,i===2?0x273b71:alloy)
  r.block(side-.633,-.563,1.248,5.043)
  for(let i=0;i<10;i++){
    const u=-2.971+i*.161
    for(const s of both)k.rod(alloy,-side+.413,.985,u+s*.094,.022,.769,.022,0,0,s*.035)
    k.rod(0xd0a868,-side+.413,1.358,u,.051,.211,.047,0,0,half)
    k.rod(alloy,-side+.413,.339,u,.032,.609,.032)
    k.rod(black,-side+.413,.047,u,.044,.083,.05)
    k.rod(0xdeb077,-side+.413,.914,u,.031,.194,.031,0,0,half)
  }
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)walker(k,-side+.319+j*.255,-.764+i*.626,.913-j*.058,i===2?0x42434a:alloy)
  r.block(-side+.439,-.683,.806,4.963)
  const f=display(r,-side+.523,2.289,half)
  f.box(black,0,.438,0,.521,.081,.529)
  f.box(black,0,.703,-.21,.52,.535,.05)
  for(const i of both)for(const j of both)f.rod(alloy,i*.22,.224,j*.213,.031,.391,.031)
  f.block(0,.041,.641,.678)
  r.waiting=[{x:-side+.58,z:2.289,phase:2.184,speed:0,yaw:half,seated:.476,variant:8}]
  const a=display(r,-side+.79,1.496,half)
  plaque(a,0,.514,.109,.398,.769,'ПРОКАТ',green,'Ходунки и костыли')
  const labels=['В прокате есть ходунки и костыли.','Кресла-коляски справа от входа.']
  let i=0
  r.objects=[{x:-side+1.328,z:1.496,ground:0,prompt:'Прочитать объявление',read(){return labels[i++%2]}}]
}
