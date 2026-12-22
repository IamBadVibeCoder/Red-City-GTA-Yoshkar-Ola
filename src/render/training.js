import {track,trackFence,trackGates,parkingBay,garageBox,turnPad,snake} from '../geo/training.js'
import {side,face,sash} from './academic-base.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'

const grey=0x5b6568,red=0xcc2720,enamel=0xe6e5d6
function banner(g,b,detail){
  const w=venueWall(g,b,detail,{...track.at(25.852,-.035),angle:track.angle+Math.PI})
  w.box(0x302d30,0,2.973,0,5.589,2.011,.095)
  w.rect(red,-.686,2.691,.051,3.713,.448)
  w.ring(red,1.77,3.128,.074,.671,.538,19)
  w.ring(0xc8bcad,1.77,3.128,.07,.421,.372,17)
  w.ring(red,1.77,3.128,.078,.164,0,11)
  const p=w.point(1.77,2.094,.071)
  w.batch.quad(red,p,p,w.point(2.255,2.682,.071),w.point(1.285,2.682,.071))
  if(detail){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      w.bar(enamel,[1.77,3.128,.067],[1.77+.397*Math.cos(a),3.128+.397*Math.sin(a),.067],.024,4)
    }
    caption(w,-.722,3.652,.061,2.858,.445,'АВТОШКОЛА','#302d30','#f4e3d7')
    caption(w,-.997,3.187,.061,2.164,.448,'ДЖЕК12','#302d30','#f4e3d7')
    caption(w,-.682,2.691,.064,3.459,.407,'АВТОДРОМ','#cc2720','#fff3e9')
    caption(w,-.647,2.232,.057,3.817,.228,'ЛЕНИНСКИЙ  11Г','#302d30','#e9dad0')
  }
  for(const u of [-2.661,0,2.661])w.box(grey,u,2.094,-.095,.079,3.927,.072)
}
function fence(g,b,detail,p){
  const [a,d,c,f]=p,length=Math.hypot(c-a,f-d)
  const w=venueWall(g,b,detail,{...track.at(a,d),angle:track.angle+Math.atan2(f-d,c-a)})
  const n=Math.max(1,Math.round(length/2.692))
  const step=length/n
  for(let i=0;i<=n;i++)w.box(grey,i*step,.94,0,.074,2.072,.079)
  for(const h of [.172,1.727])w.box(grey,length/2,h,0,length,.047,.061)
  // Two-sided painted steel rods. At the far level just retain rails.
  if(detail)for(let i=0;i<n;i++)for(let j=1;j<14;j++)
    w.rect(j%3===0?0x68706e:0x555e61,step*(i+j/14),1.006,0,.029,1.879)
}
function layout(g){
  const mark=g.use('stripes')
  const stripe=(a,b,c,d,width=.132,tone=0xdedbc8)=>{
    const m=track.at(a,b),n=track.at(c,d)
    mark.strip(tone,m.x,m.z,n.x,n.z,width,.034,1,.018)
  }
  for(const v of [30.74,43.26])stripe(5.5,v,92,v)
  for(const a of [6.5,91.271])stripe(a,31.05,a,42.95,.261)
  for(const [h,r] of [[43.26,14.585],[30.74,2.065]]){
    const at=i=>[92+r*Math.sin(i*Math.PI/24),h+r*(Math.cos(i*Math.PI/24)-1)]
    for(let i=0;i<24;i++)stripe(...at(i),...at(i+1))
  }
  for(const v of snake){
    const y=snake.indexOf(v)%2?40.3:33.7
    stripe(v-1.6,y,v+1.6,y,.218)
    for(const k of [-1,1])stripe(v+.588,y+k*.58,v+1.638,y,.237)
    for(let i=0;i<10;i++){
      const p=a=>[v+.362*Math.cos(a*.62832),37+.362*Math.sin(a*.62832)]
      stripe(...p(i),...p(i+1),.093,0xebd775)
    }
  }
  const outlines=[
    [parkingBay,parkingBay.l/2,parkingBay.w/2,2],
    [garageBox,garageBox.w/2,garageBox.l/2,0],
    [turnPad,turnPad.l/2,turnPad.w/2,1]
  ]
  for(const [{u,d},x,z,j] of outlines){
    const p=[[u-x,d-z],[u+x,d-z],[u+x,d+z],[u-x,d+z]]
    for(let i=0;i<4;i++)if(i!==j)stripe(...p[i],...p[(i+1)%4],.16)
    else for(let h=0;h<1;h+=.2){
      const xy=t=>p[i].map((q,k)=>q+(p[(i+1)%4][k]-q)*t)
      stripe(...xy(h),...xy(h+.095),.134,0xecc664)
    }
  }
  for(let u=24;u<91;u+=4.24)stripe(u,14.091,u+2,14.091,.103)
  for(const v of [40.855,45.145])stripe(v,5.53,v,11.316)
  stripe(40.855,5.53,45.145,5.53,.174)
  for(const u of [67,51.25])stripe(u,17.777,u,21.911,.195)
  stripe(24.4,16.688,24.4,22.823,.23)
  for(const v of [24,5.3]){
    stripe(51,v,92,v,.134)
    for(let x=51;x<92;x+=4.1)stripe(x,v,x,v+(v>20?-1:1)*2.276)
  }
}
export function schoolGround(g,b,detail){
  const a=track.at(-.128,23.562),e=track.at(108.3,23.562)
  g.use('tar').strip(0xe9e5e3,a.x,a.z,e.x,e.z,47.284,.016,5.31)
  layout(g)
  for(const p of trackFence)fence(g,b,detail,p)
  for(const y of trackGates)for(const d of [-3.23,3.23]){
    const p=track.at(y+d,.024)
    const w=venueWall(g,b,detail,{...p,angle:track.angle})
    w.box(0x575958,0,.939,0,.193,2.252,.189)
    for(const v of [.43,.971,1.447])w.box(enamel,0,v,0,.194,.154,.191)
  }
  banner(g,b,detail)
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),u=w.len*.5
    face(w,0xe4e3d6,u,.439,0,w.len,.918,0)
    face(w,0xaab1ad,u,2.246,0,w.len,2.704,11)
    w.box(grey,u,3.612,0,w.len+.362,.138,.369)
    w.box(0x696b65,u,.859,0,w.len+.04,.188,.18)
    w.box(grey,.07,2.198,.013,.117,2.705,.127)
    if(i===0){
      const d=b.doors[0],x=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
      steps(w,x,d.stairs,true,0x6a6c68)
      doors(w,x,d.stairs.height,.016,1.039,2.346,0x565858,0xa4a4a0,1)
      for(const k of [-1,1])sash(w,x+2.005*k,2.359,.013,1.728,1.411,k+1,0x889da2,true)
    }else if(i!==3){
      const n=i===2?3:1
      for(let j=0;j<n;j++)sash(w,(j+.5)*w.len/n,2.359,.014,1.668,1.407,j,0x92a6a7,true)
    }
  }
  g.use('plain').horizontal(0x575a58,b,3.652)
}
