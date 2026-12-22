import {autumn} from './graphics.js'
import {display,desk} from './retail-fixtures.js'
import {bottle,espresso,plant} from './food-display.js'
import {text} from './press.js'

const pi=Math.PI,both=[-1,1]
const steel=0x262227,brass=0xcd8c45,oak=0xd0965f,red=0x9b2623,amber=0xffd68b

// Repeated prismatic glass blocks behind the bar, sharing one atlas tile.
function glass(ctx,w,h){
  ctx.fillStyle='#b4beb7'
  ctx.fillRect(0,0,w,h)
  const n=28
  for(let y=0;y<h;y+=n)for(let x=0;x<w;x+=n){
    const g=ctx.createLinearGradient(x,y,x+n,y+n)
    const bright=Math.cos(x*7+y*13)>.15
    g.addColorStop(0,'#55605c')
    g.addColorStop(.21,bright?'#fdfae6':'#9da99c')
    g.addColorStop(.56,bright?'#91a39e':'#656e6d')
    g.addColorStop(.88,'#c7c9b8')
    g.addColorStop(1,'#697774')
    ctx.fillStyle=g
    ctx.fillRect(x+1,y+1,n-2,n-2)
    ctx.strokeStyle='#324a4a75'
    ctx.strokeRect(x+4,y+4,n-8,n-8)
    ctx.fillStyle=bright?'#ffffeed0':'#b0c1bba3'
    ctx.fillRect(x+6,y+5,n*.36,2)
  }
}
function lightbox(ctx,w,h){
  ctx.fillStyle='#5e171b'
  ctx.fillRect(0,0,w,h)
  for(let y=2;y<h;y+=8)for(let x=2;x<w;x+=8){
    ctx.fillStyle='#2d1818';ctx.fillRect(x,y,3,3)
  }
  ctx.shadowColor='#ff2020';ctx.shadowBlur=15
  ;[...'МОСТ'].forEach((a,i)=>text(ctx,a,w*(.164+i*.224),h*.57,w*.205,'bold 111px sans-serif'))
  ctx.fillStyle='#fe463a';ctx.fillRect(w*.308,9,w*.16,10)
}
function bar(r){
  const k=r.kit,z=r.zCounter,f=display(r,0,-r.depth/2)
  desk(r,0x4e3530,brass,6.14)
  for(let i=-21;i<=21;i++)k.box(i%2?0x392722:0x5c362a,i*.142,.434,z+.391,.116,.61,.039)
  k.lamp(amber,0,.795,z+.424,6.12,.025,.042)
  k.box(steel,0,.451,-r.depth/2+.24,6.42,.89,.456)
  r.block(0,-r.depth/2+.24,6.42,.47)
  for(const s of both){
    f.label('most-glass',336,336,glass,s*1.6,2.25,.079,3.2,2.82)
    f.box(steel,s*3.23,1.82,.129,.135,3.64,.261)
    for(let i=0;i<3;i++){
      const y=.899+i*.494
      f.box(steel,s*2.087,y,.245,2.07,.043,.402)
      f.lamp(amber,s*2.087,y+.046,.129,2.066,.03,.046)
      for(let j=0;j<8;j++)bottle(f,s*(1.197+j*.25),y+.024,.29,i+j)
    }
    // Two manifolds of five taps each. Leave a clear sightline to the bartender.
    const x=s*1.916
    k.rod(steel,x,1.449,z,.118,1.675,.118,0,pi/2)
    for(const a of both)k.rod(steel,x+.782*a,1.24,z,.095,.46,.095)
    for(let i=-2;i<=2;i++){
      const u=x+i*.3
      k.rod(brass,u,1.442,z-.1,.059,.21,.059,0,0,pi/2)
      k.rod(steel,u,1.538,z-.131,.045,.244,.045)
      k.rod(0xf1dfbb,u,1.639,z-.119,.122,.052,.122,0,0,pi/2)
      k.rod(i%2?red:steel,u,1.639,z-.086,.074,.022,.074,0,0,pi/2)
    }
  }
  espresso(f,-2.61,.923,.22,red)
  f.box(steel,0,2.659,.141,2.66,1.12,.25)
  f.label('most-letters',352,144,lightbox,0,2.659,.274,2.567,1.041,false)
  f.lamp(0xfa3a23,0,2.042,.149,2.636,.045,.083)
}

// The sides of the arch mask the top corners of the rectangular live view.
function windowBay(r,x,z,side){
  const yaw=side?-pi/2:pi,f=display(r,x,z,yaw)
  const radius=.864,spring=2.228,low=.617
  const top=spring+radius
  autumn(r,...f.point(0,(low+top)/2,.072),2*radius,top-low,1,yaw)
  for(const s of both){
    f.box(steel,s*radius,(spring+low)/2,.135,.091,spring-low,.217)
    for(let i=0;i<13;i++)f.box(i%2?0xa35d42:0x995539,s*(radius+.128),low+.063+i*.125,.122,.192,.117,.253)
  }
  const span=pi/22
  for(let i=0;i<22;i++){
    const a=span*(i+.5),c=Math.cos(a),s=Math.sin(a)
    f.box(steel,c*radius,spring+s*radius,.137,.136,.092,.218,0,a-pi/2)
    f.box(i%3?0xab5e3d:0xc07e66,c*(radius+.117),spring+s*(radius+.117),.122,.132,.179,.251,0,a-pi/2)
    const a0=i*span,a1=a0+span,left=radius*Math.cos(a1),right=radius*Math.cos(a0)
    const height=radius*(1-Math.max(Math.sin(a1),Math.sin(a0)))
    if(height>.001)f.box(r.profile.color,(left+right)/2,top-height/2,.083,right-left+.002,height,.013)
  }
  f.box(steel,0,spring,.117,1.729,.065,.114)
  f.box(steel,0,1.409,.119,.054,1.575,.115)
  f.box(oak,0,low,.146,2.07,.077,.312)
  f.block(0,.121,2.061,.255)
}

// Rolled metal arches between cast concrete piers. Each bottom chord
// follows a parabola and the diagonal web alternates direction.
function bridge(r,x,z,width){
  const f=display(r,x,z,pi/2),top=r.height-.296
  const chord=u=>top-.122-1.09*(2*u/width)**2
  function beam(a,b,c,d,size){
    f.box(steel,(a+c)/2,(b+d)/2,0,Math.hypot(c-a,d-b)+.02,size,.119,0,Math.atan2(d-b,c-a))
  }
  f.box(steel,0,top,0,width,.124,.211)
  for(let i=0;i<12;i++){
    const a=width*(i/12-.5),b=a+width/12
    beam(a,chord(a),b,chord(b),.091)
    beam(a,i%2?top:chord(a),b,i%2?chord(b):top,.044)
  }
}
function table(r,x,z,seated=false,round=false){
  const k=r.kit
  r.block(x,z,1.205,2.075)
  k[round?'rod':'box'](oak,x,.736,z,1.192,.076,round?1.09:.797)
  k.rod(steel,x,.366,z,.107,.687,.107)
  k.rod(steel,x,.049,z,.47,.064,.47)
  for(const s of both){
    const dist=round?.782:.686,yaw=s>0?pi:0
    const f=display(r,x,z+s*dist,yaw)
    for(const a of both)for(const b of both)
      f.rod(steel,a*.182,.221,b*.168,.031,.437,.031,0,-.116*a,.117*b)
    f.rod(0x362925,0,.418,0,.546,.104,.499)
    for(let j=-2;j<=2;j++){
      const a=j*.465
      f.box(steel,.252*Math.sin(a),.731,-.221*Math.cos(a),.139,.238,.052,-a)
    }
    for(const a of both)f.box(steel,.212*a,.571,-.119,.032,.372,.03)
    if(seated)r.waiting.push({variant:s===1?10:17,x,z:z+s*dist,yaw:s===1?0:pi,seated:.47,
      speed:0,phase:s>0?2.36:1.291,table:{snack:true,side:s,height:.774,distance:dist}})
  }
  for(const a of both){
    const u=x+.344+a*.049
    k.rod(a===1?steel:0xe1c293,u,.861,z,.058,.176,.058)
    k.ball(a===1?steel:0xe1c293,u,.958,z,.066,.059,.066)
  }
  k.box(steel,x-.377,.878,z,.136,.208,.073)
  k.box(0xffefd7,x-.377,.932,z,.081,.156,.082)
}
function kitchen(f){
  f.label('most-glass',336,336,glass,0,1.842,.093,3.146,3.615)
  for(const s of both){
    f.box(0x603e2a,s*.419,1.103,.122,.82,2.214,.043)
    f.rod(brass,s*.381,1.43,.152,.358,.051,.358,0,0,pi/2)
    f.rod(0x43332a,s*.381,1.43,.192,.311,.041,.311,0,0,pi/2)
    f.rod(0x906045,s*.418,2.184,.121,.821,.037,.821,0,0,pi/2)
  }
}
function overhead(r){
  const {kit:k,height:h,depth:d}=r
  for(const s of both){
    const x=s*2.211
    k.box(red,x,h-.115,0,.374,.221,d)
    k.box(steel,s*1.176,h-.043,0,.037,.056,d)
    for(const z of [-5.32,-1.774,1.774,5.32]){
      k.box(red,x,h-.287,z,.697,.234,.591)
      for(let i=-3;i<=3;i++)k.box(0x632523,x,h-.412,z+i*.072,.589,.025,.032)
      const u=s*3.867
      k.rod(steel,u,h-.297,z,.018,.605,.018)
      k.rod(steel,u,h-.791,z,.416,.47,.416)
      k.rod(brass,u,h-1.019,z,.439,.052,.439)
      k.rod(amber,u,h-1.054,z,.366,.022,.366,0,0,0,false)
    }
  }
}
export function most(r){
  const k=r.kit,w=r.width/2,d=r.depth/2
  r.waiting=[]
  r.lighting.color.set(0xffba79)
  bar(r)
  overhead(r)
  for(const z of [-4.75,-1.55,1.65,4.85])windowBay(r,w,z,true)
  for(const s of both)windowBay(r,s*3.742,d,false)
  for(let i=0;i<3;i++){
    const z=4.4*i-4.4
    bridge(r,-3.071,z,4.4)
    if(!i)kitchen(display(r,-w,z,pi/2))
    else{
      const f=display(r,-w,z,pi/2)
      f.label('most-glass',336,336,glass,0,1.88,.059,4.379,3.512)
      f.box(0x795239,0,.319,.481,4.263,.421,.711)
      f.box(0x76462c,0,.802,.177,4.263,.793,.251)
      f.block(0,.423,4.263,.854)
    }
  }
  for(const z of [-6.6,-2.2,2.2,6.6]){
    k.box(0x978273,-3.071,r.height*.5,z,.419,r.height,.363)
    k.box(steel,-3.071,2.11,z,.465,.118,.417)
    r.block(-3.071,z,.42,.365)
  }
  for(const z of [0,4.382])table(r,-4.191,z)
  for(const z of [-2.341,.987,4.596])table(r,3.982,z,z<0,z>4)
  table(r,-1.817,.118,true)
  table(r,-1.817,4.182)
  for(const [x,z] of [[1.94,2.836],[2.16,-.984],[-1.754,-2.128],[-4.076,-2.232],[4.231,-5.841]]){
    plant(k,x,0,z,1.86)
    k.box(steel,x,.265,z,.588,.536,.588)
    r.block(x,z,.582,.582)
  }
}
