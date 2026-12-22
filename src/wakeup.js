import {panel} from './panel.js'
import {icon,$} from './icons.js'
import {clockText} from './hud.js'
import {forecast} from './weather.js'
import {rest,restLength,restLimit,strength} from './stay.js'
import './wakeup.css'

export function wakeup(ui){
  const g=ui.g,limit=restLimit(g)
  if(!limit||!g.room?.suite||!ui.open('alarm'))return
  let hours=Math.min(7,limit)
  panel(ui.layer,'Будильник · '+g.room.suite.label,
    '<div class="wakeup"><div class="alarm-day"></div><div class="alarm-time">'+
    '<button aria-label="На час раньше" data-btn="earlier">'+icon('out',27)+'</button>'+
    '<output aria-live="polite"></output><button aria-label="На час позже" data-btn="later">'+icon('in',27)+'</button></div>'+
    '<div class="alarm-info"></div><button data-btn="sleep">'+icon('bell',20)+'<span></span></button></div>',()=>ui.close())
  const box=$('.wakeup'),less=box.querySelector('[data-btn="earlier"]'),more=box.querySelector('[data-btn="later"]')
  const go=box.querySelector('[data-btn="sleep"]')
  function refresh(){
    const minutes=restLength(g,hours)
    const duration=Math.ceil(minutes)
    const time=g.minutes+minutes
    const weather=forecast(time,g.day)
    less.disabled=hours===1;more.disabled=hours===limit
    box.querySelector('.alarm-day').textContent=(time>=1440?'Завтра':'Сегодня')+' · '+weather.label
    box.querySelector('output').textContent=clockText(time%1440)
    box.querySelector('.alarm-info').textContent='Здоровье '+Math.floor(g.player.hp)+' → '+Math.floor(strength(g.player.hp,minutes))
    go.querySelector('span').textContent='Поспать '+(duration>=60?Math.floor(duration/60)+' ч ':'')+(duration%60?duration%60+' мин':'')
  }
  less.onclick=()=>{hours--;refresh()}
  more.onclick=()=>{hours++;refresh()}
  go.onclick=()=>{ui.close();rest(g,hours)}
  const press=e=>{
    const button={ArrowLeft:less,ArrowRight:more,Enter:go}[e.code]
    if(!button)return
    e.preventDefault();e.stopImmediatePropagation()
    if(!e.repeat||button!==go)button.click()
  }
  document.addEventListener('keydown',press,true)
  ui.cleanup=()=>document.removeEventListener('keydown',press,true)
  refresh()
}
