import {activeTrip,beginTrip,cancelTrip,rideLeg} from './life/journey.js'
import {journeys} from './life/connections.js'
import {escape,icon} from './icons.js'
import {clockTime} from './life/timetable.js'
import {advanceTime} from './stay.js'
import {panel} from './panel.js'
import './transit-board.css'

function status(service){
  if(service.state==='closed')return service.timing.next?service.timing.when+' в '+service.timing.next:'Рейсов нет'
  if(service.state==='open')return 'Посадка'
  if(service.state==='delay')return 'Задерживается'
  if(service.state==='signal')return 'На светофоре'
  if(service.seconds==null)return service.chosen?'Ждём':'Следующий рейс'
  return '≈ '+service.seconds+' с'
}

function serviceRow(service,i){
  return '<button class="service-row" data-line="'+i+'" aria-pressed="false">'+
    '<span class="line-tag '+(service.number.endsWith('К')?'shuttle':service.bus?'diesel':'wire')+'">'+escape(service.number)+'</span>'+
    '<span class="line-direction"><b>'+escape(service.next)+'</b><small>'+
    (service.number.endsWith('К')?'Маршрутка':service.bus?'Автобус':'Троллейбус')+' · '+status(service)+(service.chosen?' ✓':'')+'</small>'+
    (service.timing?.timetable?'<small>'+service.timing.timetable+'</small>':'')+
    (service.suggested?'<small class="planned-destination">До «'+escape(service.suggested.to.stop.name)+'»</small>':'')+'</span>'+
    icon('next',16)+'</button>'
}

// Like the directory, this panel suspends the world. Take one snapshot
// from the active vehicles. Resume the world before asking a driver to
// stop or charging a fare through the usual boarding action.
export function transitBoard(ui,platform){
  const g=ui.g,life=g.life,rows=life.departures(platform)
  if(!rows.length||!ui.open('departures'))return
  const trip=activeTrip(g),pin=g.pin
  const proposed=!trip&&pin&&!pin.service&&!pin.vehicle?journeys(life,g.player,pin,platform)[0]:null
  const leg=rideLeg(trip)||proposed?.legs[1]
  const recommended=rows.findIndex(o=>o.key===leg?.from.key)
  if(recommended>=0)rows[recommended].suggested=leg
  const waiting=rows.findIndex(o=>o.chosen)
  const first=waiting>=0?waiting:recommended>=0?recommended:rows.reduce((i,service,j)=>
    (service.seconds??Infinity)<(rows[i].seconds??Infinity)?j:i,0)
  panel(ui.layer,(platform.name||'Остановка')+' · '+clockTime(Math.floor(g.minutes)),
    '<div class="board-columns">'+
      '<section class="service-table"><h3>Маршрут и следующая остановка</h3>'+
      '<div class="board-scroll">'+rows.map(serviceRow).join('')+'</div></section>'+
      '<section class="route-chain"><h3></h3><ol class="board-scroll"></ol></section>'+
    '</div><div class="board-foot">'+
      '<span>40 ₽ при посадке<small>Время рейсов примерное</small></span>'+
      (waiting>=0?'<button data-cancel>Не ждать</button>':'')+
      '<button data-wait></button></div>',()=>ui.close())
  const pane=ui.layer.querySelector('.pane')
  pane.classList.add('transit-panel')
  const rowsEl=[...pane.querySelectorAll('[data-line]')]
  const wait=pane.querySelector('[data-wait]')
  const cancel=pane.querySelector('[data-cancel]')
  const itinerary=pane.querySelector('.route-chain ol')
  const select=i=>{
    const row=rows[i]
    rowsEl.forEach((element,j)=>element.setAttribute('aria-pressed',String(i===j)))
    pane.querySelector('.route-chain h3').textContent='Дальше по маршруту № '+row.number
    const last=row.suggested?.stops.length-2
    itinerary.innerHTML=row.names.map((name,i)=>'<li'+(i===last?' class="alight"':'')+'>'+escape(name)+
      (i===last?'<small>'+(leg!==rideLeg(trip)?'К метке':trip.plan.transfer&&trip.index===0?'Пересадка':'Ваш выход')+'</small>':'')+'</li>').join('')
    itinerary.scrollTop=0
    if(row.suggested)itinerary.querySelector('.alight')?.scrollIntoView?.({block:'nearest'})
    const here=row.state==='open'
    const closed=row.state==='closed'
    const canSkip=closed&&row.timing.wait>0&&g.canTravel&&!g.cabJob&&!g.remaining
    wait.disabled=closed&&!canSkip
    wait.textContent=closed?(canSkip?'Дождаться · '+row.timing.next:'Нет рейсов'):here?'Сесть · 40 ₽':row.chosen?'Продолжить ждать':'Ждать № '+row.number
    wait.onclick=()=>{
      ui.close()
      if(here&&g.money<40)return g.hint('На проезд нужно 40 ₽')
      if(closed){
        if(!canSkip||!g.canTravel)return g.hint('Сейчас рейсов нет')
        advanceTime(g,row.timing.wait)
        life.day=g.day
        life.minutes=g.minutes
        life.nextBus=life.time
        g.canvas?.animate?.([{opacity:0},{opacity:1}],{duration:510})
        g.save()
      }
      if(trip&&!row.suggested){cancelTrip(life);g.plan()}
      if(proposed&&row.suggested){beginTrip(life,proposed,pin,g.player);g.plan()}
      if(!life.requestService(platform,row.key))return g.hint('Подойдите к остановке')
      if(here&&life.nearTransit(g.player))return g.bus()
      g.hint(here?'Подойдите к дверям':'Ждём № '+row.number+' · Оставайтесь у остановки',2600)
    }
  }
  rowsEl.forEach((button,i)=>button.onclick=()=>select(i))
  if(cancel)cancel.onclick=()=>{
    if(trip){cancelTrip(life);g.plan()}
    life.requestService(null)
    ui.close()
    g.hint('Ожидание отменено')
  }
  select(first)
  rowsEl[first].scrollIntoView({block:'nearest'})
}
