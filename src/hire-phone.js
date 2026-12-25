import points from './cab-stops.json' with {type:'json'}
import {preview} from './cab-phone.js'
import {icon,escape} from './icons.js'
import {meters,rub} from './hud.js'
import {gap} from './life/math.js'
import {atCab,boardCab,requestCab,cancelCab,hireBlock,quotation,skipCab,skipPrice,remainingRide,stopCab} from './hire.js'
import './hire-phone.css'

const stops=['Патриаршая площадь','Республиканский автовокзал','Центральный парк культуры и отдыха',
  'Музей истории города Йошкар-Олы','Медведево','Аэропорт'].map(name=>points.find(q=>q.name===name)).filter(Boolean)
const btn=(id,label,symbol='next',dim=false)=>'<button data-hire="'+id+'" '+(dim?'disabled':'')+'>'+icon(symbol,19)+'<span>'+escape(label)+'</span></button>'
const address=target=>target?.label||target?.name||'Метка на карте'
export function hirePhone(ui,selected,{review=false,warning=''}={}){
  if(!ui.open('hire'))return
  const g=ui.g,h=g.hire,root=ui.layer
  const bind=(id,fn)=>{
    const a=root.querySelector('[data-hire="'+id+'"]')
    if(a)a.onclick=()=>{if(a.isConnected&&!a.disabled)fn()}
  }
  if(!h&&selected)g.hireDraft={x:selected.x,z:selected.z,label:address(selected)}
  // Keep the draft independent of both the story route and the GPS pin.
  // Leaving the map without choosing a new point must not replace it.
  review=review&&!h
  const pin=g.pin&&!g.pin.vehicle?g.pin:null
  const task=g.guidance
  const list=[pin&&{...pin,label:'Моя метка · '+address(pin)},task&&{...task,label:'Задание · '+address(task)},...stops].filter(Boolean)
  const target=h?.target||g.hireDraft||pin||task
  const block=h?null:hireBlock(g)
  const q=h||(!block&&target?quotation(g,target):null)
  const course=h?.driver.course||q?.course
  const ride=!!h?.paid
  const fee=skipPrice(h)
  const pay=ride?(g.net?0:fee):q?.price
  const short=pay>g.money
  const able=!!h&&!ride&&atCab(g)
  const where=q?.from?g.world.location(q.from.x,q.from.z).street||'У дороги':''
  const note=block||q?.error
  const details=note?(target?'<h3>'+escape(address(target))+'</h3>':'')+'<p role="status">'+escape(note)+'</p>':!course?
    '<h3>Куда едем?</h3><p>Укажите адрес на карте или выберите место из списка. Стоимость будет известна до вызова.</p>':
    (review?'<small>Куда едем</small>':'')+'<h3>'+escape(address(target))+'</h3>'+
    '<p>'+(ride?'Осталось '+meters(remainingRide(h))+' · оплачено '+rub(q.price):
      (h?h.approach?'Подъезжает':'Жёлтый Спутник':'Посадка')+' · '+escape(where)+' · '+meters(gap(g.player,q.from)))+'</p>'+
    '<p>'+(g.net?(ride?'Поездка в реальном времени':meters(course.length)+' по дорогам · при посадке '+rub(q.price)):ride?(fee?'При пропуске спишется ещё '+rub(fee):'Из-за задержки можно пропустить поездку бесплатно.'):meters(course.length)+' по дорогам · при посадке '+rub(q.price)+' · пропуск +'+rub(fee))+'</p>'+
    (short?'<p class="hire-warning">Не хватает наличных · нужно ещё '+rub(pay-g.money)+'</p>':'')
  const actions=ride?
    (g.net?'':btn('skip',fee?'Пропуск · '+rub(fee):'Пропустить бесплатно','skip',short||h.stop))+btn('resume','Ехать дальше','play')+btn('stop','Остановить','exit',h.stop):
    h?(able?btn('enter','Сесть за '+rub(q.price),'car',short):btn('resume','К месту посадки','nav'))+btn('cancel','Отменить бесплатно','close'):
    course?btn('order','Вызвать за '+rub(q.price),'car',short):''
  // The old list put a new destination directly under the finger that
  // confirmed the map. A second tap must land on the inert preview.
  const sidebar=review?'':'<aside>'+(h?'<h3>'+(ride?'В пути':'Машина вызвана')+'</h3><p>'+escape(where)+'</p>'+actions:
    (!block?btn('map','Выбрать на карте','nav'):'')+list.map((p,i)=>btn(i,address(p),'map-pin',!!block)).join(''))+'</aside>'
  root.innerHTML='<section id="taxi-app"><header><button aria-label="'+(review?'К списку адресов':'В телефон')+'" data-hire="back">'+icon('back')+'</button>'+
    '<h2>Такси <em>12</em></h2><strong>'+icon('money',17)+rub(g.money)+'</strong><button aria-label="Закрыть" data-hire="exit">'+icon('close')+'</button></header>'+
    '<div class="hire-body'+(review?' hire-review':'')+'">'+sidebar+
    '<div class="hire-view"><canvas aria-label="Маршрут такси"></canvas><div class="hire-price"><div class="hire-info">'+
    details+(warning&&!note?'<p role="alert" class="hire-warning">'+escape(warning)+'</p>':'')+'</div>'+
    (review?btn('change','Изменить адрес','map-pin'):'')+(h?'':actions)+'</div></div></div></section>'
  const canvas=root.querySelector('canvas')
  const paint=()=>{
    if(!canvas.isConnected)return
    const a=ride?h.car:q?.from||g.location,b=target||a
    const path=course?[a,...course.links.slice(ride?h.driver.edge:0).map(l=>l.b)]:[a]
    preview(g,canvas,{clientRide:true,empty:!target,goals:[a,b],pickup:ride?[a]:[g.location,a],path})
  }
  const observer=new ResizeObserver(paint)
  observer.observe(canvas)
  // The trip can finish or the cab can arrive while its panel is open.
  // Update the existing panel without rebuilding focused buttons each tick.
  const approaching=!!h?.approach
  let distance=ride?meters(remainingRide(h)):null
  const live=g.net&&h&&setInterval(()=>{
    if(!canvas.isConnected||document.hidden||g.paused)return
    if(g.hire!==h)return ui.close()
    if(!ride){
      if(approaching!==!!h.approach||able!==atCab(g))hirePhone(ui)
      return
    }
    const stop=root.querySelector('[data-hire="stop"]')
    if(stop)stop.disabled=!!h.stop
    const left=meters(remainingRide(h))
    if(left===distance)return
    distance=left
    root.querySelector('.hire-info p').textContent='Осталось '+left+' · оплачено '+rub(h.price)
    paint()
  },1000)
  ui.cleanup=()=>{observer.disconnect();if(live)clearInterval(live)}
  if(!review&&!h)for(let i=0;i<list.length;i++)bind(i,()=>hirePhone(ui,list[i]))
  bind('back',()=>review?hirePhone(ui):ui.phone())
  bind('change',()=>ui.map(undefined,true))
  bind('map',()=>ui.map(undefined,true))
  bind('exit',()=>ui.close())
  bind('resume',()=>ui.close())
  bind('order',()=>{
    if(requestCab(g,q))return ui.close()
    // Keep an updated quote and the same destination visible on failure.
    // Never submit a changed fare without a new confirmation.
    hirePhone(ui,target,{review,warning:'Место посадки занято. Проверьте новую точку подачи и подтвердите вызов.'})
  })
  bind('cancel',()=>{cancelCab(g);ui.close()})
  bind('enter',()=>{if(boardCab(g))ui.close()})
  bind('skip',()=>{if(skipCab(g))ui.close()})
  bind('stop',()=>{stopCab(g);ui.close()})
}
