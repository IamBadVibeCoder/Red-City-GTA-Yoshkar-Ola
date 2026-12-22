import {mainIce} from './ice45.js'
import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {arc,line,pi,sides,red,blue,white,chrome} from './sport-floor.js'

function board(r,a,b){
  const [x,z]=a,[X,Z]=b,len=Math.hypot(X-x,Z-z)
  const f=display(r,(x+X)/2,(z+Z)/2,-Math.atan2(Z-z,X-x))
  f.box(white,0,.607,0,len+.02,1.083,.113)
  f.box(0xe6b436,0,.153,0,len+.018,.283,.132)
  f.box(blue,0,1.158,0,len+.014,.074,.154)
  const n=Math.max(1,Math.round(len/2.01))
  for(let i=0;i<n;i++)f.box(chrome,(i/n-.5)*len,.663,0,.016,.819,.119)
  const m=Math.abs(x-X)<.001||Math.abs(z-Z)<.001?1:4
  for(let i=0;i<m;i++)f.block(len*((i+.5)/m-.5),0,len/m,.146)
}

// The gates on both long sides preserve the public access axis from
// the lobby. The boards and both goals have separate solid footprints.
export function icePalace(r,net){
  const major=r.profile.code==='ice45'
  const {kit:k,width:w,depth:d}=r,x=major?0:w/2-30.401
  k.box(0xd5e9ec,x,-.037,0,60,.089,30)
  line(k,red,x,-15,x,15,.168,.011)
  arc(k,blue,x,0,4.486)
  k.rod(blue,x,.026,0,.536,.007,.536)
  for(const s of sides){
    const end=x+s*30
    board(r,[end,-8],[end,8])
    line(k,blue,x+s*7.5,-15,x+s*7.5,15,.213,.013)
    const goal=x+s*28.421
    line(k,red,goal,-12.211,goal,12.211,.064,.013)
    arc(k,red,goal,0,1.893,s>0?pi/2:-pi/2,s>0?1.5*pi:pi/2,.056,.016)
    for(const q of sides){
      const z=q*15
      board(r,[s*1.52,z],[x+s*23,z])
      for(let j=0;j<8;j++){
        const point=a=>[x+s*(23+7*Math.cos(a)),q*(8+7*Math.sin(a))]
        board(r,point(pi*j/16),point(pi*(j+1)/16))
      }
      arc(k,red,x+s*21,q*6.82,4.468,0,2*pi,.052,.013)
      k.rod(red,x+s*21,.024,q*6.82,.427,.008,.427)
      k.rod(red,x+s*6,.024,q*6.82,.427,.008,.427)
    }
    if(major)continue
    const f=display(r,0,s*d/2,s>0?pi:0)
    for(let i=-6;i<=6;i++){
      const u=i*4.635
      f.box(0x899cab,u,5.916,.148,4.141,3.718,.181)
      for(let j=-2;j<=2;j++){
        f.box(0xe7e6df,u+j*1.025,5.917,.254,.067,3.829,.077)
        f.box(0xe7e6df,u,5.917+j*.932,.259,4.165,.059,.071)
      }
      if(i)plaque(f,u,3.249,.14,4.524,.988,
        ['СПОРТ • 12','ЙОШКАР-ОЛА','МАРИЙ ЭЛ','ДРУЖБА'][Math.abs(i)%4],i%2?blue:0x8e4b45)
    }
    if(s>0)continue
    for(const q of sides){
      const flag=display(r,q*2.581,-d/2+3.28)
      flag.box(chrome,0,8.231,0,4.32,.074,.096)
      for(const a of sides)flag.box(chrome,a*1.76,9.246,0,.026,1.954,.026)
      if(q<0)for(let j=0;j<3;j++)flag.box([white,blue,red][j],0,7.757-j*.905,0,4.14,.912,.051)
      else{
        flag.box(white,0,6.859,0,4.14,2.733,.05)
        for(let j=-4;j<=4;j++)flag.box(red,-1.786,6.851+.27*j,.038,.29,.221,.044,0,pi/4)
        flag.box(0xab6431,.054,6.827,.047,.571,1.14,.059)
        flag.box(0xe4b746,.054,7.554,.057,.679,.191,.076)
      }
    }
  }
  if(major)mainIce(r)
  net(display(r,x-30.4,0,pi/2),true,.915,1.22)
}
