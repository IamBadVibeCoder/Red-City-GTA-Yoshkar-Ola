import {autumn} from './graphics.js'
import {display} from './retail-fixtures.js'
import {lounge,coffeeStand,ink,white,aluminium} from './motor-fit.js'
import {sign} from './finish.js'

const pi=Math.PI,sides=[-1,1]
const blue=0x284f80,grey=0x7d848a,yellow=0xc4841b,black=0x202126

// A public waiting area and a workshop based on two locations shown by
// the same operator. Interior photographs are not labelled per branch.
export function diagnosticBay(r,center){
  const {width:w,depth:d,height:h,profile:p,kit:k}=r
  const X=w/2,end=d/2
  const frames=Math.floor(d/2.63)
  for(let i=0;i<frames;i++){
    const z=d*((i+.5)/frames-.5)
    const length=d/frames-.075
    k.box(0x677077,.217-X,h*.5,z,.165,h-.471,length)
    autumn(r,.315-X,h*.5,z,length-.07,h-.568,i%2?1:-1,pi/2)
    for(const a of sides){
      k.box(white,.349-X,h*.5,z+a*.276*length,.084,h-.492,.039)
      k.box(white,.348-X,h*.5+a*.155*h,z,.078,.044,length)
    }
    k.box(white,.339-X,.352,z,.086,.164,length)
    k.box(white,.332-X,h*.5,z-length*.5,.087,h-.259,.088)
  }
  r.block(.185-X,0,.37,d-.271)

  // Galvanised triangular trusses, the lowered tubes over each lift, and
  // retractable yellow hose reels suspended from the service centre roof.
  for(let i=-1;i<=1;i++){
    const z=i*d/3
    k.box(grey,0,h-.332,z,w,.071,.061)
    for(let j=0;j<20;j++){
      const l=w/20
      k.box(grey,l*(j-9.5),h-.207,z,Math.hypot(l,.223),.048,.052,0,(j%2?1:-1)*Math.atan2(.217,l))
    }
    for(const s of sides){
      const x=s*X*.519
      k.box(aluminium,x,h-.756,z,.231,.102,2.273)
      k.lamp(0xe4f7ff,x,h-.819,z,.196,.035,2.224)
      for(const q of sides)k.rod(black,x,h-.529,z+q*.843,.011,.429,.011)
    }
  }
  for(const s of sides){
    const x=center+1.586,z=s*d*.24
    k.box(ink,x,h-.539,z,.11,.82,.133)
    for(const t of sides){
      k.box(yellow,x,h-.741,z+.189*t,.435,.231,.091)
      k.rod(yellow,x,h-1.024,z+.189*t,.642,.076,.642,0,0,pi/2)
      k.rod(0x72531d,x,h-1.024,z+.233*t,.232,.088,.232,0,0,pi/2)
    }
    for(let j=-2;j<=2;j++)k.rod(0x745734,x,h-1.024,z+.058*j,.457,.053,.457,0,0,pi/2)
    const l=h-2.31
    k.rod(0x76511c,x+.193,h-1.055-l*.5,z,.053,l,.054)
    k.rod(ink,x+.194,1.314,z,.084,.259,.087)
    k.rod(black,x+.224,1.195,z,.079,.186,.078,0,.367)
  }
  for(const s of sides){
    const x=center+s*.622
    k.box(blue,x,.074,.017,.552,.131,4.677)
    k.box(0x929996,x,.141,.017,.535,.031,4.682)
    for(let j=-14;j<=14;j++)k.box(0x4c5860,x,.165,.017+j*.158,.449,.011,.023)
    for(const q of sides)k.box(0xb99641,x,.086,.017+q*2.554,.523,.056,.445,0,0,.243*q)
  }
  const compact=p.code==='diag3'
  const partition=5.034-X
  // The viewing strip ends before the passage from the entrance. Leave
  // the balancer and its approach completely outside the partition.
  const panelLength=d-.887
  k.box(aluminium,partition,.278,0,.209,.536,panelLength)
  r.block(partition,0,.201,panelLength)
  k.box(blue,partition,.509,0,.227,.091,panelLength)
  k.box(grey,partition,2.821,0,.13,.117,panelLength)
  for(let i=-2;i<=2;i++)k.box(aluminium,partition,1.678,i*panelLength*.248,.109,2.246,.112)
  for(const y of [1.124,2.269])k.box(0xa7bab9,partition,y,0,.044,.032,panelLength)
  sign(r,partition+.141,.878,0,1.011,.293,pi/2,blue,'Сервисный пост')

  const workstation=display(r,partition-.837,-1.023)
  workstation.box(blue,0,.449,0,.803,.846,.542)
  workstation.box(0x585956,0,.914,0,.888,.081,.651)
  workstation.box(ink,-.183,1.123,-.211,.073,.433,.049)
  workstation.box(black,-.183,1.376,-.169,.43,.294,.057)
  workstation.lamp(0x72a59b,-.183,1.376,-.132,.386,.261,.021)
  for(let j=0;j<4;j++)workstation.box(white,-.263+.067*j,1.38,-.104,.028,.057+j*.033,.008)
  workstation.block(0,0,.869,.611)
  r.hosts=[{x:partition-.837,z:-.22,job:'mechanic',variant:2,speed:0,yaw:0}]

  const left=display(r,partition+1.133,0,pi/2)
  lounge(r,left,-.113,0,0x353639,compact?20:11)
  const bar=display(r,partition+1.033,end-1.379,pi/2)
  coffeeStand(r,bar,0,0)
  const bed=display(r,partition+.479,-2.588,pi/2)
  bed.block(0,0,1.766,.387)
  bed.box(0xe1e2db,0,.419,0,1.746,.787,.324)
  bed.box(0x49423b,0,.817,0,1.707,.072,.296)
  for(let j=-14;j<=14;j++){
    const u=j*.054,l=.467+.096*Math.sin(1.411*j)
    for(const s of sides)bed.box(j%2?0x4e6636:0x688344,u,.811+l*.5,s*.076,.04,l,.061,0,.164*Math.sin(j),s*.094)
  }
  if(!compact){
    const rear=display(r,3.966,1.374-end)
    lounge(r,rear,0,0,0x38343a,28)
    sign(r,3.967,2.143,.155-end,2.392,.449,0,blue,'Приём заказов')
    const stripe=3.92
    for(let i=0;i<4;i++)k.box(i%2?aluminium:0x646976,stripe+i*.877,h-.843,-end+.066,.018,1.634,.079)
  }
}
