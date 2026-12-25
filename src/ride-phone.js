import {shortDate} from './calendar.js'
import {remainingRide} from './hire.js'
import {icon} from './icons.js'
import {isTrainStop} from './life/rail-platform.js'
import {journeyPrompt} from './life/journey.js'

function set(el,value){if(el&&el.textContent!==value)el.textContent=value}
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
export function ridePhone(ui,key){
  const g=ui.g
  g.phoneOnRide=!!(g.player.passenger&&!g.player.rail?.driver&&
    (key==='phone'||g.phoneOnRide&&['app','parcels','cab'].includes(key)))
  ui.layer.classList.toggle('ride-phone',g.phoneOnRide)
  ui.tripStrip?.remove()
  ui.tripStrip=null
}

export function tickRidePhone(ui){
  const g=ui.g,p=g.player,c=p.passenger,r=p.rail
  if(!c||g.dialogue||r?.driver||p.hp<=0)return ui.close()
  if(!ui.tripStrip?.isConnected){
    const row=ui.tripStrip=document.createElement('div')
    row.id='onboard'
    row.innerHTML=icon(c.hired||c.netRide&&!c.transit?'car':r?'rail':'bus',21)+'<b></b><span></span><button type="button" disabled>Выйти</button>'
    row.lastElementChild.onclick=()=>{
      if(row.lastElementChild.disabled)return
      ui.close()
      if(r)g.ride()
      else g.bus()
    }
    ui.layer.prepend(row)
  }
  const row=ui.tripStrip
  set(ui.layer.querySelector('#ks .ks-date'),shortDate(g.day))
  if(c.netRide){
    set(row.querySelector('b'),c.routeNumber?'№ '+c.routeNumber:'Пассажир')
    set(row.querySelector('span'),'Вместе с '+c.driverName)
    row.lastElementChild.disabled=false
    set(ui.layer.querySelector('#ks .ks-clock, #device .forecast strong'),clock(g.minutes))
    return
  }
  if(g.hire?.paid){
    set(row.querySelector('b'),'Такси 12')
    set(row.querySelector('span'),g.hire.target.label+' · '+Math.ceil(remainingRide(g.hire))+' м')
    row.lastElementChild.disabled=!!g.hire.stop
    set(row.lastElementChild,g.hire.stop?'Тормозим':'Остановить')
    set(ui.layer.querySelector('#ks .ks-clock, #device .forecast strong'),clock(g.minutes))
    return
  }
  const stop=r?r.mode==='passenger'&&isTrainStop(r.train):c.doorsOpen
  const journey=!r&&g.life.journey&&journeyPrompt(g)
  const name=r?r.train.station?.name:c.doorsOpen?c.lastPlatform?.name||c.stopName:c.next?.name
  const label=journey?.[0]||(name?(stop?'Сейчас · ':'Далее · ')+name:'В пути')
  set(row.querySelector('b'),r?'Поезд':'№ '+c.routeNumber)
  set(row.querySelector('span'),label)
  row.lastElementChild.disabled=!stop
  row.classList.toggle('arrived',!!stop)
  set(ui.layer.querySelector('#ks .ks-clock, #device .forecast strong'),clock(g.minutes))
}
