import {courtShell} from './tennis44.js'
import {MeshLambertMaterial,SphereGeometry} from 'three'
import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {arc,blue,chrome,gray,ink,line,pi,red,white,sides} from './sport-floor.js'
import {prop,scorecard,trial} from './sport-trial.js'

// One practice court. The net is off the entrance axis, so walking from the
// door to the desk never cuts through a fixture or an active rally target.
export function tennis(room){
  const k=room.kit,mid=1.529,L=11.885,w=5.485
  const mesh=display(room,mid,0,-pi/2)
  const nola=room.profile.code==='nola'
  if(nola)courtShell(room)
  k.box(nola?0x83a47b:0x356f9e,mid,-.037,0,L*2,.087,w*2)
  for(const s of sides){
    const x=mid+L*s
    line(k,white,x,-w,x,w)
    line(k,white,mid-L,s*w,mid+L,s*w)
    line(k,white,mid-L,s*4.112,mid+L,s*4.112)
    line(k,white,mid+6.406*s,-4.107,mid+6.406*s,4.107)
    mesh.rod(blue,s*5.927,.561,0,.088,1.128,.088)
    mesh.box(white,s*5.923,1.122,0,.131,.054,.127)
  }
  mesh.block(0,0,12.05,.121)
  line(k,white,mid-6.391,0,mid+6.391,0)
  for(let j=0;j<147;j++){
    const u=(j-73)*.081
    const h=.911+.156*(u/5.93)**2
    mesh.box(0x244348,u,h/2,0,.013,h,.014)
  }
  for(const s of sides){
    for(let i=0;i<11;i++)mesh.box(ink,s*2.961,.079+i*.077,0,5.935,.018,.024,0,s*.029)
    mesh.box(white,s*2.961,.993,0,5.942,.054,.037,0,s*.027)
  }
  mesh.box(white,0,.461,0,.057,.921,.044)
  const xA=mid-10.963,xB=mid+10.917
  for(const s of sides){
    const f=display(room,s<0?xA:xB,0,s<0?pi/2:-pi/2)
    f.block(0,-.183,.856,.846)
    f.box(blue,0,.419,-.141,.544,.556,.617)
    f.box(ink,0,.072,-.161,.612,.048,.692)
    f.box(chrome,0,.765,-.18,.568,.146,.551)
    for(const a of sides){
      f.rod(ink,a*.188,.915,.027,.194,.164,.191)
      f.rod(blue,a*.188,1.003,.027,.171,.035,.166)
      f.rod(ink,a*.271,.128,-.372,.192,.076,.191,0,pi/2)
      f.box(white,a*.228,.939,-.293,.034,.234,.198)
    }
    f.lamp(s>0?0xffba24:0xa7ebff,0,.59,.177,.383,.061,.033)
  }
  const stand=display(room,xA+1.246,-1.774,-pi/2)
  stand.block(0,0,1.429,.228)
  for(const s of sides)stand.box(ink,s*.514,.657,0,.076,1.361,.088)
  const show=scorecard(room,stand,'На приёме',0,1.47,0,1.376)
  const wall=display(room,room.width*.5,0,-pi/2)
  plaque(wall,0,2.38,.284,3.396,.87,nola?'БОЛЬШАЯ НОЛЯ':'ЙОШКАР-ОЛА',nola?0x175842:blue,nola?'ДРУЖБА':'ТЕННИСНЫЙ КОРТ')
  const ball=prop(room,'Мяч на корте',new SphereGeometry(.071,16,10),new MeshLambertMaterial({color:0xd9fb34}))
  const o={x:xA-1.355,z:1.034}
  arc(k,0xf5c436,o.x,o.z,.445,0,2*pi,.039,.023)
  let travel=0,streak=0,best=0,clock=0,from=xB,to=xA,lift=.91,bias=0
  const state=ball.userData
  function reset(){
    ball.position.set(xB,1.019,0)
    state.best=best
    show('Подача','Рекорд  '+best)
  }
  function launch(incoming){
    state.phase=incoming?'in':'out'
    clock=0
    lift=ball.position.y
    from=ball.position.x
    bias=ball.position.z
    to=incoming?xA:xB
    travel=Math.max(1.071,1.824-streak*.083)
  }
  function move(t){
    const hit=.733
    const a=t/hit,b=(t-hit)/(1-hit)
    const v=t<hit?.08+lift*(1-a)+6.367*a*(1-a):.08+.943*b*(2-b)
    const lateral=(state.phase==='out'?1.343:.484)*Math.sin(t*pi)*Math.sin(1.18+streak*4.016)
    ball.position.set(from+(to-from)*t,v,bias*(1-t)+lateral)
  }
  function done(cue){
    cue.result(false)
    cue.note(4)
    cue.stop()
    show('Мимо','Серия  '+streak+'   Рекорд  '+best,0xff7946)
    return 'Мимо. Серия · '+streak+'   Лучшая за визит · '+best
  }
  trial(room,o,state,{
    reset,
    prompt(){
      return state.phase==='idle'?'Серия на корте':state.phase==='ready'?'Вернуть мяч!':'Жди отскока'
    },
    press(cue){
      if(state.phase==='idle'){
        streak=0
        launch(true)
        cue.note(12);show('На приёме','Дождись отскока')
        return 'После отскока у ближнего края нажми действие, чтобы вернуть мяч через сетку.'
      }
      if(state.phase!=='ready')return done(cue)
      best=Math.max(best,++streak)
      launch(false)
      show('Серия  '+streak,'Рекорд  '+best,0x82eabd)
      state.best=best
      cue.result(true);cue.note(16)
      return 'Серия · '+streak+'   Лучшая за визит · '+best
    },
    step(dt,cue){
      clock+=dt
      const t=Math.min(1,clock/travel)
      move(t)
      if(state.phase==='in'&&t>=.756){
        state.phase='ready'
        show('Вернуть!','Серия  '+streak,0x89f39c)
        cue.note(10)
      }
      if(state.phase==='out'&&t>=1){
        const left=clock-travel
        launch(true)
        clock=left
        cue.note(19)
      }else if(clock>travel+.138)cue.hint(done(cue))
    }
  })
}
