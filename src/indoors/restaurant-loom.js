import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {cushion} from './inn-fabric.js'
import {marker} from './restaurant-art.js'
import {pivot} from './collection-kit.js'
import {autumn} from './graphics.js'

const pi=Math.PI,sides=[-1,1]
const pale=0xffecd4,oak=0xd7a56c,brass=0xb78349,ink=0x2d2320,berry=0x91251f,herb=0x47632c
const clip=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clip(x)**2*(3-2*clip(x))

// Woven shades are ribbons with two-sided triangles, including the fringe.
// They join the same vertex-coloured mesh as the upholstery.
function macrame(m,k,x,y,z){
  const n=24
  function loop(a,h,r,c){
    return m.point(c,x+Math.cos(a)*r,y+h,z+Math.sin(a)*r)
  }
  for(let i=0;i<n;i++){
    const a=2*pi*i/n,t=2*pi/n
    const thread=(h,r,b,h1,r1)=>{
      m.quad(loop(a-.038,h,r,pale),loop(a+.04,h,r,0xf5c779),
        loop(b+.036,h1,r1,0xe2bc7c),loop(b-.04,h1,r1,pale))
    }
    thread(.341,.051,a,.089,.29)
    thread(.091,.29,a+t*2,-.109,.261)
    thread(.091,.29,a-t*2,-.109,.261)
    thread(-.109,.261,a+.013,-.367-.053*Math.cos(4*a),.243)
    const b=a+t*.5
    m.quad(loop(b-.049,-.109,.263,0xd39844),loop(b+.049,-.109,.263,pale),
      loop(b+.026,-.4,.241,pale),loop(b-.026,-.393,.241,0xd39844))
  }
  k.rod(0xebc99e,x,y+.084,z,.609,.026,.605)
  k.rod(0xe2ad64,x,y-.111,z,.549,.024,.549)
  k.lamp(0xffdf8f,x,y,z,.287,.34,.284)
}

function loom(r){
  const m=r.cushions??=surface(r,'Макраме и обивка')
  const k=r.kit,w=r.width,h=r.height,d=r.depth
  r.lighting.color.set(0xffda9f)
  const side=w/2-1.383
  for(const s of sides){
    const f=display(r,s*w/2,0,-s*pi/2)
    for(let i=0;i<4;i++){
      const u=d*((i+.54)/4-.5),span=Math.min(d/4-.534,2.638)
      if(s>0&&i===2)continue
      f.box(ink,u,1.804,.047,span+.139,2.361,.087)
      autumn(r,...f.point(u,1.804,.102),span,2.249,i%2?1:-1,f.yaw)
      f.box(0x513729,u,1.804,.118,.043,2.23,.041)
      f.box(oak,u,2.206,.119,span,.06,.044)
      f.box(pale,u,.697,.103,span+.203,.057,.234)
      f.box(0xb9793a,u,2.983,.139,span+.191,.071,.207)
      for(let j=0;j<10;j++){
        const a=u+span*((j+.5)/10-.5)
        f.box(0xe9c791,a,2.844,.131,.118,.264,.039,0,j%2?.451:-.451)
      }
    }
    k.box(0x5b4638,s*4.449,h-.075,0,.048,.083,d)
    k.box(0x5b4638,s*2.166,h-.075,0,.031,.072,d)
    for(let i=0;i<4;i++){
      const z=d*((i+.467)/4-.5)
      const x=s*2.166
      k.rod(0x473b30,x,h-.178,z,.129,.143,.134)
      k.lamp(0xffddaa,x,h-.259,z,.085,.027,.084)
      k.rod(ink,s*4.449,(2.799+h)*.5,z,.011,h-2.799,.011)
      if(s===1)macrame(m,k,s*4.449,2.631,z)
      else{
        const u=s*4.449
        k.rod(ink,u,2.662,z,.413,.264,.409)
        k.rod(brass,u,2.587,z,.427,.032,.424)
        k.lamp(0xffebaa,u,2.522,z,.291,.031,.295)
      }
    }
  }
  const f=display(r,-side,.631,pi/2)
  const span=Math.min(d-5.902,8.602)
  f.box(0x9b622f,0,.776,.726,span,.071,1.218)
  f.box(0x69402c,0,.787,.718,span+.033,.018,1.241)
  f.block(0,.726,span+.039,1.238)
  for(const j of [-3,-1,1,3])f.box(oak,j*span/8,.382,.676,.121,.77,1.116)
  f.box(ink,0,.889,.366,span-.131,.166,.389)
  f.lamp(0xffd065,0,.958,.564,span-.183,.033,.011)
  for(let i=0;i<21;i++){
    const x=span*((i+.49)/21-.5)
    for(let j=0;j<5;j++){
      const a=i*3.48+j*2.791
      const u=x+.119*Math.sin(a),z=.358+.112*Math.cos(a)
      f.rod(herb,x,1.123,.352,.011,.414,.011,0,.242*Math.cos(a))
      f.ball([0x365427,0x617537,0x48642d][(i+j)%3],u,1.222+.071*Math.sin(a),z,
        .224,.279,.098,a,1.117*Math.sin(a),.724*Math.cos(a))
    }
  }
  const count=Math.floor(span/.953)
  for(let i=0;i<count;i++){
    const u=span*((i+.5)/count-.5)
    f.rod(pale,u,.826,1.071,.254,.023,.254)
    f.rod(0xf6d3ac,u,.844,1.071,.183,.017,.183)
    f.rod(pale,u-.24,.851,.993,.089,.078,.09)
    f.box(pale,u+.23,.819,1.06,.104,.018,.194)
    f.box(berry,u+.23,.834,1.12,.103,.015,.013)
    f.box(0xb5b8b5,u+.23,.842,1.059,.014,.013,.162)
    for(const j of sides)for(const l of sides){
      f.box(oak,u+j*.213,.223,1.813+l*.178,.043,.435,.047,0,j*.113,l*-.082)
      if(l>0)f.box(oak,u+j*.213,.681,2.009,.034,.477,.047)
    }
    cushion(m,f,0xffdbac,u,.431,1.811,.526,.086,.487)
    cushion(m,f,pale,u,.867,2.046,.538,.194,.117,-.128)
    f.block(u,1.82,.548,.563)
  }
  // The other side has a brick red bench and smaller square tables. The
  // winding handle and the path between the projector and the glass stay free.
  const b=display(r,w*.5,-1.873,-pi/2)
  const length=4.045
  b.box(0x522816,0,.187,.404,length,.371,.617)
  b.block(0,.348,length,.753)
  for(let i=0;i<5;i++){
    const u=(i-2)*.793
    cushion(m,b,berry,u,.424,.423,.806,.129,.563)
    cushion(m,b,0x762420,u,.695,.177,.797,.573,.162,.148)
  }
  for(let i=-1;i<=1;i++){
    const u=i*1.325
    b.rod(ink,u,.039,1.124,.473,.048,.464)
    b.rod(brass,u,.402,1.124,.109,.74,.111)
    b.box(oak,u,.779,1.124,.985,.068,.784)
    b.block(u,1.123,.985,.784)
    for(const s of sides){
      b.rod(pale,u,.829,1.124+s*.177,.255,.027,.257)
      b.rod(herb,u,.843,1.124+s*.177,.223,.008,.227)
      b.rod(pale,u,.851,1.124+s*.177,.208,.009,.21)
      b.box(pale,u+.206*s,.822,1.124+s*.179,.061,.012,.167)
      b.rod(pale,u-.224*s,.868,1.124+s*.107,.079,.084,.082)
      for(const a of sides)b.box(oak,u+s*.207,.237,1.823+a*.18,.041,.453,.039,0,.103*s)
      b.box(oak,u+s*.198,.644,2.025,.036,.461,.042)
    }
    cushion(m,b,0xf6d8ad,u,.432,1.821,.532,.091,.491)
    cushion(m,b,pale,u,.875,2.031,.55,.189,.128,-.122)
    b.block(u,1.821,.546,.547)
    if(i===1)for(const s of sides){
      const [x,,z]=b.point(u,0,1.124+s*.697)
      const guest={x,z,seated:s>0?.475:.489,phase:i+5*s,speed:0,yaw:s>0?pi*.5:-pi*.5,
        variant:s===1?10:21,table:{snack:true,side:s,height:.813,distance:.697}}
      ;(r.waiting??=[]).push(guest)
    }
  }
}

// A fictional wind-up scene for the window table. The name лудо, “duck”
// in Mari, is the prompt for a tiny wooden procession across the river.
function procession(r){
  const f=display(r,r.width/2,1.832,-pi/2)
  f.box(oak,0,.461,.343,2.851,.913,.659)
  f.block(0,.343,2.881,.679)
  f.box(brass,0,.963,.348,2.876,.096,.651)
  f.box(0x37859a,0,1.013,.395,2.824,.036,.505)
  for(let j=0;j<42;j++){
    const u=(j-20.5)*.064
    f.box(j%2?0xa9dbe0:0x84b0bb,u,1.039,.411+.183*Math.sin(j),.073,.008,.024)
  }
  f.box(0xebe6d3,0,1.816,.052,2.808,1.623,.094)
  for(let i=0;i<17;i++){
    const u=(i-8)*.16,h=(1.34+.188*Math.sin(i*1.263))
    f.box(i%2?0xcd864b:0xab543c,u,(1.04+h)/2,.118,.147,h-1.04,.071)
    f.flare(0x586042,u,h+.063,.118,.177,.176,.09)
    f.box(pale,u,1.123,.161,.046,.078,.017)
  }
  f.rod(0xf7a452,-.789,1.969,.12,.485,.033,.488,0,0,pi/2)
  marker(f,'Л У Д О',0x783520,.321,2.076,.125,1.106,.379)
  for(const s of sides)for(let i=0;i<6;i++){
    const x=s*(1.106+i*.044)
    f.rod(herb,x,1.186,.235,.011,.327,.012,0,.16*Math.sin(i))
    f.rod(brass,x,1.351+.044*Math.sin(i),.235,.037,.081,.037)
  }
  const [x,,z]=f.point(0,0,1.648)
  let t=10,last=0,scene,game
  const notes=[4,7,9,12,9,7,4,2,4,7,2,0]
  const end=6.9
  const at={x,z,ground:0,station:'duck',
    get prompt(){return t<end?'Лудо · Механическая река':'Завести механическую реку'},
    read(g){
      if(t<end)return 'Слышите? Это деревянные лапки стучат по волнам.'
      game=g
      t=last=0
      if(!scene){
        scene=pivot(r,f,'Утка и три утёнка',0,0,0,k=>{
          for(let i=0;i<4;i++){
            const size=i?.61:1,x=-.259+i*.19,h=1.055
            const c=i?0xf8c653:pale
            k.ball(c,x,h+.069*size,0,.236*size,.149*size,.119*size)
            k.ball(c,x-.082*size,h+.164*size,0,.112*size,.122*size,.107*size)
            k.box(0xdc7221,x-.149*size,h+.148*size,.008,.077*size,.026*size,.057*size)
            for(const s of sides){
              k.ball(0xc68535,x+.014,h+.079*size,s*.039*size,.149*size,.083*size,.072*size,0,.262)
              k.ball(ink,x-.101*size,h+.177*size,s*.047*size,.019*size,.021*size,.017*size)
            }
            k.box(brass,x,h-.004,0,.011,.064,.012)
          }
        })
      }
      animate()
      return 'По-марийски «лудо» значит «утка». Куда старшая, туда и трое за ней.'
    }}
  ;(r.objects??=[]).push(at)
  function animate(){
    const a=2*pi*t/end
    scene.visible=true
    scene.position.set(...f.point(.905*Math.cos(a),.006*Math.sin(13*a),.396+.111*Math.sin(a)))
    scene.rotation.set(0,f.yaw+Math.atan2(.32*Math.cos(a),Math.sin(a)),0,'YXZ')
  }
  function stop(){
    t=end;game=null
    if(scene)scene.visible=false
  }
  r.demonstration={stop,advance(dt,p){
    if(!game)return
    if(!p||p.hp<=0||game.room?.alarm||p.ragdoll||p.hitReaction||t+dt>=end)return stop()
    t+=dt
    animate()
    if(t>last*.517&&last<notes.length){
      const note=notes[last++]
      if(game.settings?.audio&&!globalThis.document?.hidden)game.sound?.piano?.(12+note)
    }
  }}
  r.drill=(c,p)=>{
    if(!game||Math.hypot(p.x-x,p.z-z)>1.65)return false
    const u=smooth(t/1.82)*(1-smooth((t-5.632)/1.268))
    c.position.set(...f.point(.427*Math.cos(2*pi*t/end),1.651+.179*u,2.524-.148*u))
    c.lookAt(...f.point(.173*Math.cos(2*pi*t/end),1.431-.036*u,.392))
    c.fov=51
    return true
  }
}

export function loomRoom(r){
  loom(r)
  procession(r)
}
