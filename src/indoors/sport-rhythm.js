import {BoxGeometry,MeshBasicMaterial} from 'three'
import {display} from './retail-fixtures.js'
import {arc,chrome,gray,ink,pi,red,sides,white} from './sport-floor.js'
import {prop,scorecard,trial} from './sport-trial.js'

// One pass across the moving light bar per beat. Both ends are silent,
// leaving the player one central scoring interval per pass.
const scale=[0,4,7,9,7,4,2,7,4,0,9,12]
const titles={dance:'Чувство ритма',climb:'Смена хвата',lodge:'Темп на старте',paddock:'Ритм галопа'}
const off=0xff805f,warm=0xefd976,perfect=0x89f1b3

export function metronome(room,z=-.36,shift=0){
  const half=room.width*.5
  const p=room.profile,slim=p.code==='pass'
  const f=display(room,half-shift,z,-pi/2)
  const prompt=titles[p.mode]||'Держи темп'
  const w=slim?1.12:1.923,span=w*.44
  const o={x:half-shift-(slim?.851:1.886),z}
  f.block(0,.177,w+.106,.348)
  for(const s of sides){
    f.box(gray,s*(w*.5-.046),.911,.071,.066,1.817,.079)
    f.box(chrome,s*(w*.5-.046),.028,.177,.103,.057,.328)
  }
  f.box(ink,0,1.32,.132,w,.411,.113)
  f.box(0x637084,0,1.32,.213,2*span,.037,.048)
  for(let i=0;i<19;i++){
    const u=(i-9)*span/9
    f.box(Math.abs(i-9)<4?0x2cab68:0x9b5938,u,1.332,.217,.092*span,.187,.041)
    f.box(white,u,1.163,.223,.009,i%3?.041:.074,.013)
  }
  f.box(ink,0,1.097,.161,w,.039,.096)
  const top=1.573+w*.1563
  const show=scorecard(room,f,prompt,0,top,.143,w-.046)
  const dot=prop(room,'Метка ритма',new BoxGeometry(.044,.276,.059),new MeshBasicMaterial({color:warm}))
  const state=dot.userData
  if(!slim)arc(room.kit,0xf5c63a,o.x,z,.446,0,pi*2,.031,.023)
  let bpm=0,age=0,beat=0,scored=false,played=false,success=0,best=0
  function reset(){
    dot.position.set(...f.point(0,1.316,.28))
    dot.material.color.setHex(warm)
    show(best?'Лучший   '+best+'/12':'12 тактов','Поймай зелёную полосу')
    state.best=best;state.ready=false
  }
  function call(){
    const t=age*bpm/60
    const u=Math.sin((t-.5)*pi)*(beat%2?-1:1)
    dot.position.set(...f.point(span*u,1.316,.28))
    state.ready=!scored&&Math.abs(u)<.388
    dot.material.color.setHex(scored?0x6a8195:state.ready?perfect:warm)
  }
  function word(label,color){
    show(label,'Такт  '+(beat+1)+'/12     Счёт  '+success,color)
  }
  function stopBeat(cue){
    if(!scored){
      word('Пропуск',off)
      cue.note(3)
    }
    beat++
    if(beat===12){
      best=Math.max(best,success)
      state.phase='result'
      state.best=best
      state.ready=false
      const title=success>10?'В такт!':success>6?'Почти!':'Сбился'
      show(title+'  '+success+'/12','Рекорд за визит  '+best+'/12',success>=8?perfect:warm)
      cue.result(success>7)
      cue.hint(title+' Точных ударов · '+success+'/12. Лучший результат · '+best+'/12.',3700)
      cue.note(success>7?24:7)
      return
    }
    if(beat%4===0)bpm+=6
    scored=false;played=false
  }
  trial(room,o,state,{
    reset,
    prompt(){
      return state.phase==='play'?(state.ready?'В такт!':scored?'Пауза':'Жди метку'):
        state.phase==='result'?'Повторить ритм':prompt
    },
    press(cue){
      if(state.phase!=='play'){
        state.phase='play';age=0;beat=0;success=0;scored=false;played=false
        bpm=p.mode==='dance'?73:64
        call()
        show('Раз-два…','Метка пройдёт 12 раз')
        return 'Нажимай действие раз за такт. Лови метку в зелёной полосе.'
      }
      if(scored)return 'Подожди следующий такт'
      if(state.ready){
        success++
        word('Точно!',perfect)
        cue.note(12+scale[beat])
      }else{
        word('Мимо',off)
        cue.note(2)
      }
      scored=true;call()
      return 'В такт · '+success+'   Осталось · '+(11-beat)
    },
    step(dt,cue){
      if(state.phase!=='play')return
      age+=dt
      if(age>=60/bpm){
        age-=60/bpm
        stopBeat(cue)
        if(state.phase!=='play')return
      }
      call()
      if(!played&&age>=30/bpm){
        if(!scored)cue.note(scale[beat])
        played=true
      }
    }
  })
}
