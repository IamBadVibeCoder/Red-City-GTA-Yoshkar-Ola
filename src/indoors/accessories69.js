import {display,desk} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'

const dark=0x292b2e,brass=0xb08e58,pale=0xe6ded1

function cabinet(f,length,tone,closed){
  const n=Math.max(2,Math.round(length/.724)),pitch=length/n
  f.block(0,.224,length,.448)
  f.box(dark,0,1.176,.181,length,2.351,.349)
  for(let i=0;i<n;i++){
    const u=(i+.5)*pitch-length/2
    f.box(tone,u,.381,.349,pitch-.015,.624,.038)
    f.box(0xa19788,u,.641,.388,.196,.035,.04)
    if(closed){
      f.box(tone,u,1.506,.357,pitch-.014,1.594,.041)
      f.box(brass,u+pitch*.363,1.182,.391,.038,.251,.041)
      continue
    }
    for(let j=0;j<4;j++){
      const y=.732+.385*j
      f.box(tone,u,y,.388,pitch,.034,.099)
      if(j%2===0)f.lamp(0xffedc9,u,y+.348,.394,pitch-.028,.017,.025)
      for(let k=0;k<4;k++){
        const x=u+(k-1.5)*pitch*.227,h=.182+.027*((i+j+k)%4)
        const c=[0xb89775,0x76504c,0x6e7769,0x46525c,0x928e87][(i+j*2+k)%5]
        f.box(c,x,y+.019+h/2,.378,pitch*.197,h,.109)
        f.box(pale,x,y+h*.494,.436,pitch*.124,.047,.006)
      }
    }
    f.box(tone,u-pitch/2,1.525,.391,.026,1.633,.107)
  }
  f.box(tone,0,2.346,.374,length+.051,.065,.114)
}

// Accessory displays and closed stock cupboards. No price boards or
// products are taken from the generic grocery aisles.
export function accessories69(room){
  const {profile:p,width:w,depth:d,zCounter:z,kit:k}=room
  const side=p.side,back=display(room,0,-d/2),span=w-.44
  const tone=p.frame
  desk(room,dark,tone,2.528)
  for(let i=-9;i<=9;i++)k.box(tone,.128*i,.388,z+.393,.089,.479,.054)
  k.lamp(0xffebc4,0,.634,z+.414,2.45,.017,.036)
  cabinet(back,span,tone,true)
  plaque(back,0,2.648,.242,Math.min(span,3.713),.461,room.scene.name,p.accent)
  const length=d-3.943
  const sideCase=display(room,side*(w*.5-.036),.542,-side*Math.PI*.5)
  cabinet(sideCase,length,tone,false)
  const opposite=display(room,-side*(w*.5-.036),.53,side*Math.PI*.5)
  if(p.double)cabinet(opposite,length,tone,false)
  else{
    opposite.box(tone,0,.456,.013,length,.911,.026)
    opposite.box(dark,0,.922,.032,length,.043,.063)
    plaque(opposite,0,1.729,.065,1.241,.427,'АКСЕССУАРЫ',p.accent)
  }
  const till=display(room,.832,z+.186)
  till.box(dark,0,1.192,0,.366,.36,.069)
  plaque(till,0,1.196,.044,.344,.332,'18+',0x813837)
}
