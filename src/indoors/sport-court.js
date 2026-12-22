import {pairedCourts} from './gyms45.js'
import {athleticsHall} from './arena45.js'
import {icePalace} from './ice44.js'
import {BoxGeometry,CanvasTexture,CylinderGeometry,MeshLambertMaterial,MeshBasicMaterial,
  SphereGeometry,SRGBColorSpace} from 'three'
import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {css} from './press.js'
import {prop,scorecard,trial} from './sport-trial.js'
import {arc,line,segment,coachSign,blue,chrome,gray,ink,pi,red,sides,tan,white} from './sport-floor.js'

const rack=0x203c6a,mark=0xffbc38,orange=0xe56826
const hitColor=0x60ef95,missColor=0xff7252
function basket(room,f){
  const k=room.kit,paired=!!room.profile.goalPlane,x=room.profile.goalPlane??room.width/2
  const left=paired?x-28.36:-x+3.022
  if(paired)pairedCourts(room)
  // Court lines and key, lane hashes and the half circle at the free throw.
  const length=paired?15:Math.min(room.depth-5.3,14.05)
  for(const s of sides){
    const z=length*.5*s
    line(k,white,left,z,x-.36,z)
    line(k,white,x-.36,2.447*s,x-5.84,2.447*s)
    for(let i=0;i<5;i++)line(k,white,x-1.6-.773*i,2.447*s,x-1.6-.773*i,2.671*s)
  }
  line(k,white,left,-length*.5,left,length*.5)
  line(k,white,x-.36,-length*.5,x-.36,length*.5)
  line(k,white,x-5.84,-2.447,x-5.84,2.447)
  arc(k,white,x-5.84,0,1.81)
  arc(k,white,x-1.338,0,1.28,pi/2,1.5*pi)
  const r=Math.min(length/2-.487,6.69)
  arc(k,white,x-1.42,0,r,pi/2,1.5*pi)
  for(const s of sides)line(k,white,x-.36,s*r,x-1.42,s*r)
  // Second colour for multi-use court markings.
  const center=paired?x-14.36:.27
  line(k,mark,center,-length*.5,center,length*.5,.049,.016)
  for(const s of sides)line(k,mark,left,s*length*.213,x-.362,s*length*.213,.044,.017)
  const y=3.05,v=.95
  for(const s of sides){
    const u=s*.498
    f.box(rack,u,y-.053,.269,.111,.134,.603,0,0,.343)
    f.box(rack,u,y+.369,.274,.096,1.218,.111,0,0,.469)
    f.box(gray,u,y+.883,.211,.119,.133,.446)
  }
  f.box(rack,0,3.389,.521,1.873,1.164,.089)
  f.box(0xd0ded8,0,3.401,.571,1.759,1.036,.016)
  f.box(rack,0,3.254,.583,.694,.49,.012)
  f.box(0xe4e9e1,0,3.253,.591,.615,.404,.008)
  f.box(red,0,y-.06,.697,.141,.129,.222)
  for(let i=0;i<22;i++){
    const a=pi*i/11
    f.box(0xd73616,.23*Math.cos(a),y,v+.23*Math.sin(a),.018,.024,.073,-a)
    if(i%2===0)for(const s of sides){
      const b=a+s*.844
      segment(f,white,.225*Math.cos(a),y-.012,v+.225*Math.sin(a),
        .16*Math.cos(b),y-.398,v+.16*Math.sin(b),.009)
    }
    for(const j of [1,2,3]){
      const r=.226-.023*j
      f.box(white,r*Math.cos(a),y-j*.124,v+r*Math.sin(a),.01,.012,r*.297,-a)
    }
  }
  // White tape on the measuring rail marks the central scoring window.
  f.box(ink,0,2.379,.149,2.108,.258,.081)
  f.box(gray,0,2.382,.201,1.932,.054,.052)
  f.lamp(0x49db93,0,2.378,.22,.52,.163,.048)
  for(const s of sides)for(let i=1;i<6;i++)f.box(white,s*i*.156,2.38,.26,.009,i===2?.194:.085,.019)
  // Equipment cart outside the sideline.
  const pos=room.depth/2-1.163
  const support=display(room,x-1.704,pos)
  support.block(0,.01,1.742,.849)
  for(const s of sides){
    for(const t of sides){
      support.box(chrome,s*.798,.659,t*.29,.034,1.104,.038)
      support.rod(ink,s*.798,.103,t*.29,.129,.064,.135,0,0,pi/2)
    }
    for(const j of [0,1]){
      const y=.246+j*.541
      for(const depth of [.087,.118])support.box(gray,0,y,s*depth,1.589,.036,.027)
      support.box(chrome,s*.798,y+.077,0,.039,.037,.651)
      for(let i=-2;i<=2;i++){
        const u=.286*i
        support.ball(orange,u,y+.103,s*.108,.282,.289,.264)
        support.rod(0x572a19,u,y+.104,s*.108,.255,.016,.255,0,0,i%2?pi/2:.44)
      }
    }
  }
}

function rink(room,f){
  const {width:w,depth:d}=room,x=w/2,k=room.kit
  const side=Math.min(9.4,d/2-2.966)
  const back=x-3.07
  const centre=(x+3.066)*.5
  k.box(0xd8e8ec,centre,-.046,0,x-3.066,.128,2*side+.05)
  for(const s of sides){
    const z=s*side
    k.box(white,centre,.557,z,x-3.066,1.1,.089)
    k.box(0xffcc37,centre,.172,z-.061*s,x-3.067,.269,.041)
    k.box(red,centre,1.135,z,x-3.022,.064,.117)
    for(let i=0;i<x-3.687;i+=1.744)k.box(0x879a9d,x-i-.58,.66,z-.044*s,.016,.918,.019)
    arc(k,red,x-6.827,4.7*s,2.231,0,2*pi,.065,.016)
    k.rod(red,x-6.827,.023,4.7*s,.398,.008,.398)
  }
  line(k,red,x-2,-side,x-2,side,.057,.015)
  line(k,blue,x-11.327,-side,x-11.327,side,.148,.014)
  arc(k,red,x-2,0,1.812,pi/2,pi*1.5,.047,.015)
  for(const v of [0,back]){
    const gap=v===0?0:.703,length=side-gap
    for(const s of sides){
      const u=s*(side+gap)*.5
      const depth=v||.311
      f.box(white,u,.541,depth,length,1.067,.096)
      f.box(0xe5b323,u,.111,depth+.047,length,.221,.044)
      f.box(red,u,1.108,depth,length,.097,.126)
      for(let i=0;i<5;i++)f.box(0x778893,s*(gap+length*i/5),.612,depth+.053,.021,.926,.011)
      f.block(u,depth,length,.13)
    }
  }
  for(const s of sides)room.block(centre,side*s,x-3.052,.114)
  // Open boards at the training bay, so the puck has a clear path.
  room.block((x+3.066)/2,0,x-3.066,side*2)
  f.block(0,.561,1.841,1.091)
}

function pitch(room,f){
  const {width:w,depth:d}=room,x=w/2,k=room.kit
  const z=Math.min(11.947,d/2-3.383)
  const end=x-Math.min(w-6.22,x+5.774)
  const length=x-end
  const color=room.profile.code==='arena'?0x497e4b:0x568750
  for(let i=0;i<10;i++){
    const size=length/10
    k.box(i%2?color+0x040704:color,end+(i+.5)*size,-.033,0,size+.001,.079,2*z+.641)
  }
  line(k,white,x-1.983,-z,x-1.983,z,.094,.012)
  const box=Math.min(z*.713,6.117)
  for(const s of sides){
    const z1=s*z
    line(k,white,end+.19,z1,x-1.982,z1,.079,.014)
    line(k,white,x-1.981,s*box,x-6.781,s*box,.081,.013)
    arc(k,white,x-1.98,z1,.806,s>0?pi:pi/2,s>0?1.5*pi:pi,.078,.014)
    f.rod(white,z1,.76,1.983,.043,1.52,.045)
    f.box(0xffd435,z1+s*.216,1.334,1.983,.434,.373,.027)
    f.block(z1,1.983,.061,.061)
    for(let i=0;i<3;i++)line(k,white,-x+2.889+i*.954,-z-1.263,-x+2.889+i*.954,z+1.481)
  }
  line(k,white,x-6.783,-box,x-6.783,box,.089,.015)
  arc(k,white,x-5.414,0,2.562,2.137,4.146,.082,.014)
  k.rod(white,x-5.41,.016,0,.252,.007,.252)
  for(let j=0;j<4;j++)plaque(f,Math.sign(j-1.5)*(2.067+Math.abs(j-1.5)*(z-2.067)/2),.589,.325,
    (z-2.067)*.491,1.05,
    ['МАЛАЯ КОКШАГА','КУБОК  •  12','ЙОШКАР-ОЛА','ЗОЛОТАЯ ОСЕНЬ'][j],j%2?blue:0x314053)
  for(const s of sides)f.block(s*(z+2.067)/2,.172,z-2.067,.357)
}

function net(f,ice,width,height){
  const c=ice?red:white,r=ice?.044:.077
  const near=1.98,far=near-(ice?.811:1.074)
  f.block(0,.5*(near+far),2*width+.168,near-far+.096)
  for(const s of sides){
    const u=s*(width+r/2)
    f.rod(c,u,height*.5,near,r,height,r)
    f.rod(c,u,height*.5,far,r,height,r)
    for(const y of [height,.066])segment(f,c,u,y,near,u,y,far,r)
    for(let j=0;j<9;j++)segment(f,0xd7d9d4,u,0,near-j*.096,u,height,near-j*.096,.013)
  }
  f.rod(c,0,height,near,r,2*width+2*r,r,0,pi/2)
  f.rod(c,0,height,far,r,2*width+2*r,r,0,pi/2)
  const steps=Math.ceil(width/.051)
  for(let i=0;i<=steps;i++){
    const u=width*(2*i/steps-1)
    f.box(0xb8c3c4,u,height*.5,far,.017,height,.015)
    segment(f,0xc3cdd1,u,height,far,u,height,near,.012)
  }
  for(let y=.069;y<height;y+=.111)f.box(0xa6b2b4,0,y,far,2*width,.013,.017)
  f.box(gray,0,.033,2.12,width*1.92,.024,.076)
}

// A waist-high launcher lets the same interaction work both with a touch
// button and with the keyboard. Its body and wheels are solid obstacles.
function dispenser(f,v,y,ice){
  const base=y-.171
  f.block(0,v,.73,.756)
  f.box(ink,0,.116,v,.638,.142,.451)
  f.box(rack,0,.124+base*.45,v,.387,base,.379)
  f.box(chrome,0,base,v,.649,.093,.554)
  for(const s of sides){
    f.rod(ink,s*.231,y,v,.156,.134,.156)
    f.rod(chrome,s*.231,y+.071,v,.137,.012,.137)
    f.box(blue,s*.138,y-(ice?.034:.129),v,.049,.048,.522)
    for(const q of sides)f.rod(ink,s*.27,.097,v+q*.206,.144,.086,.146,0,pi/2)
  }
  f.box(ink,0,y-.08,v+.23,.357,.143,.165)
  f.lamp(mark,0,y+.004,v+.238,.146,.039,.071)
  f.box(red,0,y+.008,v+.203,.074,.057,.075)
  if(ice)f.box(chrome,0,y-.037,v,.229,.034,.374)
}
function ball(room,basket){
  let map
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas')
    c.width=384;c.height=192
    const ctx=c.getContext('2d',{alpha:false})
    ctx.fillStyle=css(basket?orange:white);ctx.fillRect(0,0,c.width,c.height)
    ctx.fillStyle='#252329';ctx.strokeStyle='#252329';ctx.lineWidth=4
    if(basket){
      for(const s of sides){
        ctx.beginPath()
        for(let i=0;i<=384;i++)ctx.lineTo(i,96+66*Math.sin(i*pi/192)*s)
        ctx.stroke()
      }
      for(const i of [0,96,192,288,384])ctx.fillRect(i-2,0,4,192)
    }else{
      for(let j=0;j<5;j++)for(let i=0;i<7;i++){
        const x=i*64+(j%2?32:0),y=8+44*j
        ctx.beginPath()
        for(let k=0;k<5;k++)ctx.lineTo(x+17*Math.sin(2*pi*k/5),y+17*Math.cos(2*pi*k/5))
        ctx.fill()
        ctx.lineWidth=1.2
        for(let k=0;k<4;k++){
          ctx.beginPath();ctx.moveTo(x,y)
          ctx.lineTo(x+(k%2?1:-1)*32,y+(k<2?1:-1)*44);ctx.stroke()
        }
      }
    }
    map=new CanvasTexture(c)
    map.colorSpace=SRGBColorSpace
  }
  return prop(room,'Мяч тренажёра',new SphereGeometry(basket?.119:.11,24,14),
    new MeshLambertMaterial({map:map||null,color:map?white:basket?orange:white}))
}
export function sportCourt(room){
  const half=room.profile.goalPlane??room.width/2,f=display(room,half,0,-pi/2)
  const hoop=room.profile.mode==='hoops',ice=room.profile.mode==='rink'
  const title=hoop?'Штрафной бросок':ice?'Буллит':'Пенальти'
  const big=room.profile.code==='arena'
  const width=ice?.915:big?3.66:1.55,height=ice?1.22:big?2.44:2
  if(hoop)basket(room,f)
  else{
    if(big)athleticsHall(room,net)
    else if(room.profile.code==='ice'||room.profile.code==='ice45')icePalace(room,net)
    else if(ice)rink(room,f)
    else pitch(room,f)
    net(f,ice,width,height)
  }
  const v=hoop?5.84:big?12.98:ice&&room.profile.code!=='rink'?15.74:ice?half-2.95:half-3.54
  const y=hoop?1.173:ice?.363:.52
  const start={x:half-v-1.153,z:0}
  const shot=ice?prop(room,'Шайба тренажёра',new CylinderGeometry(.064,.064,.035,20),
    new MeshLambertMaterial({color:ink})):ball(room,hoop)
  const mark=prop(room,hoop?'Метка над кольцом':'Заслонка',
    new BoxGeometry(hoop?.1:.135,hoop?.296:height*.854,hoop?.068:width*.618),
    new MeshBasicMaterial({color:hoop?0xffbe28:0xd64731}))
  const show=scorecard(room,f,title,0,hoop?4.637:ice?3.02:3.74,.184,hoop?2.16:3.742)
  dispenser(f,v,y,ice)
  const step=display(room,half-v,1.202,-pi/2)
  step.block(0,.01,1.161,.171)
  for(const s of sides)step.box(gray,s*.468,.636,0,.052,1.264,.058)
  coachSign(step,0,1.238,0,1.537,'01',title,hoop?'Поймай центр':'Дождись просвета')
  arc(room.kit,markFloor,start.x,0,.432,0,2*pi,.039,.023)
  const state=shot.userData
  let clock=0,streak=0,best=0,offset=0,winning=false,attempt=0
  let up=0,forward=0,side=0,u=0,h=0,distance=0,hit=false
  const travel=hoop?1.231:ice?.673:.753
  const target=hoop?.95:2.119,reach=(v-target)/travel
  const gravity=ice?7.62:9.81
  const gt=hoop?3.05:ice?.374:.854
  const radius=ice?.018:hoop?.119:.11
  function aim(){
    // Slowly increasing oscillation. The guard stops on release so judging
    // the opening does not require frame-perfect prediction on a small screen.
    const a=clock*(1.71+Math.min(streak,9)*.133)+pi*.5
    offset=(attempt%2?1:-1)*Math.sin(a)
    const ready=hoop?Math.abs(offset)<.285:Math.abs(offset)>.645
    state.ready=ready
    mark.position.set(...f.point(offset*(hoop?.891:width*.626),hoop?2.379:height*.445,hoop?.305:target))
    if(hoop)mark.material.color.setHex(ready?0xf9ffdc:0xffb028)
    else mark.material.color.setHex(ready?0x2471a5:0xb53f37)
  }
  function reset(){
    shot.position.set(...f.point(0,y,v))
    shot.rotation.set(0,0,0)
    state.best=best
    state.streak=streak
    clock=0;hit=false;aim()
    state.ready=false
    show(best?'Серия  '+streak:'Готов',best?'Рекорд  '+best:'Нажми действие')
  }
  function finish(cue){
    hit=true
    const word=winning?(hoop?'В кольцо!':'Гол!'):hoop?'Мимо':'Сейв!'
    if(winning){
      streak++
      best=Math.max(streak,best)
    }else streak=0
    state.best=best
    state.streak=streak
    show(word,'Серия  '+streak+'   Рекорд  '+best,winning?hitColor:missColor)
    cue.result(winning)
    cue.note(winning?19:5)
    cue.hint(word+' Серия · '+streak+'   Лучшая за визит · '+best,2400)
  }
  function position(dt,cue){
    u+=side*dt
    h+=up*dt-gravity*.5*dt*dt
    up-=gravity*dt
    distance-=forward*dt
    if(!hit&&distance<=target){
      finish(cue)
      if(!hoop){
        if(!winning){
          forward*=-.288
          side=offset>0?-1.057:1.057
          up=ice?.925:.556
        }
      }else if(winning){
        // Net absorption and backspin reduce range below the rim.
        forward*=.074
        side*=.085
      }else if(Math.abs(u)<.334){
        // Contact with the rim.
        forward*=-.33;side*=3.131;up=-up*.44
      }
    }
    const panel=hoop?.719:ice?1.236:1.02
    if(distance<panel){
      distance=panel
      forward*=-.096
      up*=.393
    }
    if(h<radius+.009){
      h=radius+.009
      up=Math.abs(up)>.436?-up*(ice?.19:.624):0
      forward*=.857;side*=.83
    }
    if(ice)shot.rotation.y+=19.27*dt
    else shot.rotation.z-=dt*forward*(hoop?-2.078:1.861)
    shot.position.set(...f.point(u,h,distance))
  }
  function stepFrame(dt,cue){
    if(state.phase==='aim'){
      clock+=dt;aim()
      if(clock>16)cue.stop()
    }else{
      // Substeps resolve the rim and first rebound even at irregular frame times.
      let remaining=Math.min(.39,dt)
      while(remaining>1e-8){
        const part=Math.min(.012,remaining)
        clock+=part
        position(part,cue)
        remaining-=part
      }
      if(clock>=travel+(hoop?1.584:1.121)){
        cue.stop()
      }
    }
  }
  trial(room,start,state,{
    reset,
    prompt(){
      if(state.phase==='aim')return state.ready?(hoop?'Бросай!':'Бей!'):(hoop?'Поймать центр':'Найти просвет')
      return state.phase==='flight'?'В полёте…':title
    },
    press(cue){
      if(state.phase==='flight')return hit?'Серия · '+streak+'   Рекорд · '+best:'Снаряд в полёте'
      if(state.phase!=='aim'){
        state.phase='aim'
        clock=0;attempt++;aim();cue.note(10)
        show('Целься',hoop?'Белая метка по центру':'Синяя заслонка сбоку')
        return hoop?'Снова нажми действие, когда метка войдёт в зелёную полосу.':'Нажми действие ещё раз, когда заслонка уйдёт вбок и станет синей.'
      }
      state.phase='flight'
      clock=0;winning=state.ready
      state.ready=false
      forward=reach
      up=(gt-y)/travel+.5*gravity*travel
      side=hoop?offset*.355/travel:0
      u=0;h=y;distance=v;hit=false
      cue.note(12)
      show(hoop?'Бросок':'Удар')
      return hoop?'Бросок!':'Удар!'
    },
    step:stepFrame
  })
}
const markFloor=0xf7ba4f
