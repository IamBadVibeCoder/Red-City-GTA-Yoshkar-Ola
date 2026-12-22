import {song,completeSong,invitation} from './show.js'
import {icon} from './icons.js'
import './ivory.css'

const cells=['До','До♯','Ре','Ре♯','Ми','Фа','Фа♯','Соль','Соль♯','Ля','Ля♯','Си','До']
const keys='AWSEDFTGYHUJK'
const notes=[0,.615,1,1.726,2,3,3.643,4,4.713,5,5.745,6,7]
const black=n=>!Number.isInteger(notes[n])
export function playPiano(ui){
  if(!ui.open('piano'))return
  const g=ui.g,layer=ui.layer,$=s=>layer.querySelector(s)
  layer.classList.add('ivory')
  layer.innerHTML='<section aria-label="Рояль"><header><div><h2>До антракта</h2><p></p></div><button id="leavePiano" aria-label="Встать">'+icon('exit',22)+'</button></header>'+
    '<nav><button id="demo">'+icon('play',16)+' Послушать</button><button id="freestyle">Без подсказок</button>'+
    '<output aria-live="polite"></output></nav><div class="piano">'+cells.map((name,i)=>
      '<button class="'+(black(i)?'dark':'light')+'" data-key="'+i+'" style="--key:'+notes[i]+'" aria-label="'+name+'">'+
      (g.mobile?'':'<kbd>'+keys[i]+'</kbd>')+(black(i)?'':'<span>'+name+'</span>')+'</button>').join('')+'</div></section>'
  $('#leavePiano').onclick=()=>ui.close()
  const guide=$('output'),target=$('header p'),freestyle=$('#freestyle'),demo=$('#demo')
  const buttons=Array.from(layer.querySelectorAll('[data-key]'))
  const tasks=new Set(),release=new Map(),touches=new Map()
  let cursor=0,free=false,playing=false,done=false
  const reset=()=>{
    for(const id of tasks)clearTimeout(id)
    tasks.clear();playing=false;cursor=0;done=false
  }
  const cue=()=>{
    for(let i=0;i<buttons.length;i++)buttons[i].classList.toggle('want',!free&&!done&&i===song[cursor])
    target.textContent=done?'Мелодия сыграна':free?'Свободная игра':playing?'Слушайте мелодию':
      g.inventory[invitation]?'Повторите по подсказкам':'Сыграйте мелодию и получите билет'
    guide.textContent=done?'Браво!':free?'':(cursor+1)+' / '+song.length+' · '+cells[song[cursor]]
    if(!g.settings.audio)guide.textContent+=(guide.textContent?' · ':'')+'Звук выключен'
    freestyle.textContent=free?'С подсказками':'Без подсказок'
    demo.disabled=playing
  }
  const sound=i=>{
    const key=buttons[i]
    key.classList.add('down')
    clearTimeout(release.get(i))
    release.set(i,setTimeout(()=>key.classList.remove('down'),212))
    g.sound.piano(i)
  }
  const hit=i=>{
    if(i<0||playing)return
    sound(i)
    if(free||done)return
    if(i===song[cursor])cursor++
    if(cursor>=song.length){
      done=true
      cursor=0
      const gift=completeSong(g)
      cue()
      g.sound.fx('applause')
      if(gift)target.textContent='Билет ждёт в кассе на первом этаже'
    }else cue()
  }
  const later=(fn,at)=>tasks.add(setTimeout(fn,at))
  demo.onclick=()=>{
    reset()
    playing=true;free=false
    cue()
    let clock=30
    song.forEach((value,i)=>{
      later(()=>{cursor=i;cue();sound(value)},clock)
      clock+=[338,279,376,621,296,331,428,596,304,339,317,771][i]
    })
    later(()=>{reset();cue()},clock)
  }
  freestyle.onclick=()=>{reset();free=!free;cue()}
  const keysArea=$('.piano')
  keysArea.onpointerdown=e=>{
    const btn=e.target.closest('[data-key]')
    if(!btn)return
    e.preventDefault()
    const n=+btn.dataset.key
    touches.set(e.pointerId,n);keysArea.setPointerCapture(e.pointerId);hit(n)
  }
  keysArea.onpointermove=e=>{
    if(!touches.has(e.pointerId))return
    const key=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]')
    if(!key)return
    const n=+key.dataset.key
    if(n===touches.get(e.pointerId))return
    touches.set(e.pointerId,n);hit(n)
  }
  keysArea.onpointerup=keysArea.onpointercancel=keysArea.onlostpointercapture=e=>touches.delete(e.pointerId)
  const down=e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||!e.code.startsWith('Key'))return
    const i=keys.indexOf(e.code.slice(3))
    if(i===-1)return
    e.preventDefault();e.stopImmediatePropagation()
    if(!e.repeat)hit(i)
  }
  buttons.forEach((b,i)=>b.onclick=e=>{if(e.detail===0)hit(i)})
  document.addEventListener('keydown',down,true)
  ui.cleanup=()=>{
    document.removeEventListener('keydown',down,true)
    reset()
    for(const id of release.values())clearTimeout(id)
    touches.clear()
    layer.classList.remove('ivory')
  }
  cue()
}
