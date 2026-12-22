import {display,desk} from './retail-fixtures.js'
import {espresso} from './food-display.js'

const iron=0x202528,oak=0xd39a5a,scarlet=0xbb3024,teal=0x388189,leather=0x613a2e
const pi=Math.PI,sides=[-1,1]
function glow(c,w,h){
  c.fillStyle='#45241f';c.fillRect(0,0,w,h)
  for(let i=0;i<6;i++)for(let j=-1;j<8;j++){
    c.fillStyle=['#64352a','#5b302a','#612e23'][(i*2+j+9)%3]
    c.fillRect(j*w/8+(i%2)*w/16+1,i*h/6+1,w/8-2,h/6-2)
  }
  c.shadowBlur=22;c.shadowColor='#ff2110';c.strokeStyle='#ff5343';c.lineWidth=7;c.textAlign='center'
  for(const [text,px,y] of [['К Е Т Ч У П',67,.461],['BURGERS  &  FRIES',36,.828]]){
    c.font=px+'px sans-serif';c.strokeText(text,w/2,y*h)
    c.fillStyle='#ffdedc';c.fillText(text,w/2,y*h)
  }
}
function pendant(r,x,z){
  const y=2.411,h=r.height
  const k=r.kit
  k.rod(iron,x,h-(h-y)/2,z,.028,h-y,.028)
  k.rod(iron,x,y,z,.198,.124,.198)
  k.rod(0x41494b,x,y-.123,z,.428,.162,.443)
  k.lamp(0xffddb5,x,y-.211,z,.397,.034,.397)
}
function burger(k,x,y,z){
  k.rod(0xe4c491,x,y+.012,z,.307,.021,.307)
  k.rod(0xb16a2a,x,y+.044,z,.192,.045,.192)
  k.rod(0x5b2619,x,y+.077,z,.203,.053,.203)
  k.box(0xefb62d,x,y+.111,z,.172,.022,.184,.619)
  k.rod(0x88aa3b,x,y+.131,z,.219,.021,.219)
  k.rod(0xd38c41,x,y+.168,z,.202,.064,.198)
  k.rod(0xe7a448,x,y+.199,z,.146,.021,.146)
}
function nook(r,s,z,busy,back){
  const x=s*3.47,k=display(r,x,z),color=back?leather:teal
  k.box(oak,0,.733,0,1.56,.075,.766)
  for(const t of sides){
    const u=t*.684
    for(const a of sides)k.box(iron,u,.365,a*.27,.043,.735,.047)
    k.box(iron,u,.056,0,.046,.054,.555)
    if(t===s){
      k.box(color,0,.278,.783*t,1.79,.396,.576)
      k.box(color,0,.714,1.054*t,1.79,.645,.168)
    }else{
      for(const a of sides){
        const p=a*.423
        for(const v of sides)for(const h of sides)
          k.box(scarlet,p+v*.193,.208,.741*t+.17*h,.034,.419,.032,0,-v*.105,.126*h)
        k.box(scarlet,p,.446,t*.741,.457,.069,.412)
        k.box(scarlet,p,.696,t*.937,.422,.462,.035)
        k.box(iron,p,.855,t*.915,.143,.047,.012)
      }
    }
    if(!busy)burger(k,.316*t,.771,.11*t)
    else r.waiting.push({
      variant:t===1?10:17,x:x+.423,z:z+.741*t,yaw:t===1?0:pi,seated:.478,
      speed:0,phase:t===1?2.36:1.291,table:{snack:true,side:t,height:.772,distance:.741}
    })
  }
  k.box(0x4c322b,-.593,.831,0,.203,.12,.171)
  k.box(0xfaf8e9,-.593,.933,0,.174,.196,.034)
  k.block(0,.084*s,1.788,2.159)
  pendant(r,x,z)
}
function greenery(f,x){
  f.box(0x51858b,x,.427,.214,2.673,.864,.426)
  for(let i=-12;i<=12;i++){
    const u=x+i*.097,y=1.011+.063*Math.sin(2.49*i)
    f.box([0x92a753,0x577635,0x638445][(i+12)%3],u,y,.222,.122,.439,.081,.09*i,.54*Math.cos(i),.317)
  }
  f.block(x,.221,2.686,.446)
}
export function ketchup67(r){
  r.waiting=[]
  const {width:w,depth:d,height:h}=r
  const back=display(r,0,-d/2),right=display(r,w/2,0,-pi/2),left=display(r,-w/2,0,pi/2)
  desk(r,teal,oak,4.935)
  const k=display(r,0,r.zCounter)
  espresso(k,1.596,1.01,0,iron)
  burger(k,-1.535,1.012,.051)
  back.box(0x472722,0,h*.5,.052,5.51,h,.104)
  back.label('kt-neon',512,192,glow,0,2.161,.114,3.588,1.368,false)
  for(const s of sides){
    const f=s===1?right:left
    f.box(s<0?teal:0x6f3a29,0,h*.5,.048,d,h,.086)
    if(s>0)for(let j=0;j<20;j++)f.box(0x482d25,0,.176*j,.095,d,.015,.013)
    f.box(iron,0,2.713,.161,d,.051,.23)
    for(let i=-9;i<=9;i++){
      const u=i*.52
      f.rod(i%3?0x49583d:0x693e22,u,2.91,.158,.147,.359,.147)
      f.rod(iron,u,3.124,.158,.076,.124,.076)
    }
    greenery(f,.359*s)
    for(const z of [-2.504,.465,3.431])nook(r,s,z,z===.465,s===1)
  }
  const divider=display(r,-3.344,-.986)
  for(let j=-3;j<=3;j++)divider.box(oak,j*.371,1.555,0,.039,3.109,.054)
  for(let j=0;j<6;j++)divider.box(oak,0,.168+j*.49,0,2.311,.038,.113)
  divider.block(0,0,2.325,.136)
  r.lighting.color.set(0xffebd5)
}
