import {Wall,ivory,stone,red,dark,green,gold,metal,crown,radial} from './masonry.js'
import {cupolas} from './landmark-distance.js'
const quarter=Math.PI/2, step=Math.PI/4
export {apostles} from './apostles.js'


// Chapel. Four deep portals lead up to the octagonal lantern and gilt cupola.
export function chapel(b){
  const x=1084.85,z=-290.85,a=.321
  const plinth=0x875546,gray=0x635459
  b.box(plinth,x,.69,z,8.08,1.4,8.08,a)
  b.box(red,x,5.02,z,7.53,7.28,7.53,a)
  b.box(green,x,8.99,z,8.18,.27,8.18,a)
  for(const [y,c,w,h] of [[1.38,dark,8.16,.19],[1.61,gray,7.98,.38],[2,stone,7.91,.15],[3.78,ivory,7.69,.105],[4.01,stone,7.76,.11],[7.72,ivory,7.75,.13],[8.49,dark,7.79,.54],[8.73,ivory,8,.27]])
    b.box(c,x,y,z,w,h,w,a)
  radial(b,x,z,3.8,4,a,(f,i)=>{
    const gate=i===1
    for(const [c,w,y,d] of [[green,5.38,6.51,.1],[ivory,5.12,6.31,.14],[gray,4.35,5.92,.17],[stone,4.13,5.8,.21],[red,3.64,5.58,.23]])
      f.arch(c,0,1.37,d,w,y-1.37)
    f.arch(green,0,5.07,.08,2.52,2.72)
    f.arch(ivory,0,5.1,.104,2.32,2.4)
    f.arch(red,0,5.4,.125,1.94,1.68)
    f.box(gold,0,6.56,.157,.058,.8,.085);f.box(gold,0,6.78,.157,.41,.069,.085)
    for(const side of [-1,1]){
      const u=side*1.94
      f.box(gray,u,1.79,.21,.97,.56,.63)
      f.box(ivory,u,3.85,.24,.93,.32,.61)
      for(const v of [-.21,.21]){
        f.cylinder(ivory,u+v,1.99,.26,.23,.49,.134)
        f.cylinder(ivory,u+v,2.48,.26,.135,.58,.216)
        f.cylinder(stone,u+v,3.06,.26,.216,.53,.136)
        f.cylinder(ivory,u+v,3.59,.26,.135,.16,.241)
      }
      f.bay(u,3.93,.36,.91,.74,ivory,green)
      f.box(stone,u,2.08,.19,1.11,.19,.59)
      f.box(stone,u,3.55,.19,1.08,.19,.59)
      f.box(dark,side*3.13,5.24,.005,.24,6,.22)
      f.box(ivory,side*3.13,7.77,.16,.81,1.69,.4)
      f.bay(side*3.13,7.36,.41,.57,1.07,0x92847d,ivory)
      f.bay(side*3.13,8.55,.41,.97,1.01,ivory,green)
    }
    if(gate){
      f.bay(0,1.41,.29,3.09,3.95,ivory,0x341e1c)
      f.box(gold,0,2.65,.32,.054,2.45,.05)
      for(const u of [-.55,.55]){
        f.ring(0xc68a42,u,2.19,.315,.35,.313,8)
        f.ring(0xc68a42,u,2.98,.315,.35,.313,8)
        f.box(gold,u,3.91,.34,.036,.68,.054)
        f.box(gold,u,4.05,.34,.31,.043,.054)
      }
      for(let j=0;j<7;j++){
        f.box(plinth,0,.094+.186*j,2.27-j*.31,3.49,.187,.36)
        for(const s of [-1,1])f.box(0x724233,s*1.67,.252+.186*j,2.27-j*.31,.22,.33,.36)
      }
    }else{
      f.bay(0,1.85,.28,2.36,3.49,ivory,0x382a2a,true)
      f.bay(0,2.01,.36,1.67,3.07,stone,0x273b42,true)
    }
  })
  b.cylinder(green,x,9.06,z,4.29,1.23,3.34,8,a+step/2)
  b.cylinder(red,x,10,z,3.51,2.56,3.51,8,a+step/2)
  radial(b,x,z,3.29,8,a,(f,i)=>{
    f.bay(0,10.06,0,2.69,2.97,ivory,dark)
    f.bay(0,10.25,.04,2.06,2.49,red,0x292426,true)
    f.box(stone,0,10.06,0,2.75,.14,.41)
    f.cylinder(ivory,-1.34,10.05,0,.25,1.85,.21)
    f.cylinder(stone,-1.34,11.86,0,.29,.12,.32)
    f.bay(0,13.01,-1.17,1.24,1.45,ivory,0x482621)
    f.bar(gold,[0,13.71,-1.23],[0,16.33,-2.61],.035)
  })
  b.cylinder(green,x,12.41,z,3.69,1.09,2.24,8,a+step/2)
  b.cylinder(stone,x,13.45,z,2.32,.089,2.32,8,a+step/2)
  b.cylinder(green,x,13.51,z,2.35,2.78,.79,8,a+step/2)
  b.cylinder(ivory,x,16.17,z,.92,.21,.85,12)
  b.cylinder(red,x,16.38,z,.81,1.13,.53,12)
  b.cylinder(ivory,x,17.41,z,.66,.16,.66,12)
  crown(b,x,17.53,z,1.11,gold,a-step)
}

export {theatre} from './puppet-castle.js'
export {bells} from './gate.js'

export function cathedral(b){
  const angle=.354
  for(const [x,z,y,r] of cupolas){
    const tall=y>35,H=tall?4.6:8,ratio=tall?.817:1
    const radius=r*ratio
    b.cylinder(dark,x,y-H,z,radius,H,radius,14)
    b.cylinder(stone,x,y-H,z,radius+.082,.249,radius+.164,14)
    b.cylinder(0x56291e,x,y-.762,z,radius,.49,radius+.26,14)
    b.cylinder(ivory,x,y-.277,z,radius+.24,.337,radius+.24,14)
    radial(b,x,z,radius+.03,14,angle,(f,i)=>{
      f.bay(0,y-3.86,.02,.91,2.77,stone,0x211d1e)
      f.box(0xdac29e,.561,y-2.37,.074,.122,2.68,.145)
      if(!tall&&i%2===0)f.bay(0,y-6.02,.08,1.51,1.88,stone,0x53261d)
    })
    crown(b,x,y,z,r,gold,angle+Math.PI/2)
  }
  const X=883.64,Z=122.04
  b.cylinder(dark,X,18.22,Z,6.45,7.88,6.5,12,angle+Math.PI/12)
  b.cylinder(ivory,X,25.9,Z,6.69,.265,6.69,12,angle+Math.PI/12)
  b.cylinder(green,X,26.16,Z,6.69,10.22,2.72,12,angle+Math.PI/12)
  radial(b,X,Z,6.31,12,angle,f=>{
    f.bay(0,19.11,.082,2.81,5.439,stone,0x21262e,true)
    f.box(0xd1b391,1.64,21.93,.11,.24,5.89,.23)
    f.bay(0,24.61,.12,1.411,1.28,stone,0x211e21)
    f.bar(stone,[-1.42,26.2,.23],[-.34,36.3,-3.66],.062)
    f.bay(0,28.67,-.803,1.53,2.53,ivory,dark)
  })
  // West portal and its recessed, twin arches.
  const f=new Wall(b,868.4,116.2,angle+quarter,4.41)
  f.box(red,0,4.96,-2.16,9.16,9.92,4.59)
  f.arch(ivory,0,4.78,.24,8.48,7.11)
  f.arch(dark,0,4.78,.29,7.97,6.83)
  for(const s of [-1,1]){
    f.bay(s*1.72,.38,.42,3.54,4.79,ivory,0x2a2425,true)
    f.cylinder(stone,s*3.48,.46,.54,.24,3.26,.24)
    f.bay(s*1.67,5.62,.37,2.61,3.65,stone,0x28444c)
  }
  f.cylinder(stone,0,.39,.61,.26,3.3,.28)
  f.box(ivory,0,5.25,.236,8.33,.25,.73)
}
