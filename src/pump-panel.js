import {attachPump,buyService,fuelType,level,quoteService,tank,treads,pumpAt} from './vehicles/fuel.js'
import {escape,icon} from './icons.js'
import {panel} from './panel.js'
import {carName} from './vehicles/chassis.js'
import './pump.css'

const cash=n=>n.toLocaleString('ru')+' ₽'
const num=n=>(Math.round(n*10)/10).toLocaleString('ru')
const typeLabel={regular:'АИ-92',premium:'АИ-95',diesel:'ДТ'}
export function pumpPanel(ui,station){
  const g=ui.g,c=g.player.car
  if(!c||!station?.point||pumpAt(g)?.point!==station.point||!ui.open('pump'))return
  const {door}=station
  const name=door.tenants.find(t=>t.type==='fuel')?.name||'АЗС'
  const address=door.b?.addr||''
  let pending='',receipt=''
  function paint(){
    const trolley=c.transit&&!c.bus
    const left=level(c),cap=tank(c),use=!trolley&&g.settings.fuel,style=c.tyres||'city'
    const line=(key,title,detail,iconName)=>{
      const job=quoteService(g,key),current=style===key
      const status=current?'Стоят':job?cash(job.price):'Готово'
      const poor=job&&job.price>g.money
      const price=poor?'Не хватает '+cash(job.price-g.money):status
      return '<button class="pump-line" data-service="'+key+'" '+(!job||poor?'disabled':'')+'>'+icon(iconName,20)+
        '<span>'+escape(title||job.label)+'<small>'+escape(detail)+'</small></span><b>'+price+'</b></button>'
    }
    const job=quoteService(g,pending)
    const fill=quoteService(g,'fill'),repair=quoteService(g,'tank')
    const minimum=repair||quoteService(g,'five')||fill
    const guidance=use&&minimum&&g.money<minimum.price&&(repair||left<cap*.12)
      ?g.free?'Можно ехать на резерве. Чтобы бесплатно сменить машину, выйдите из неё и откройте «Гараж» на телефоне.':
        'Можно ехать на резерве. В заданиях он не ограничивает скорость.':''
    const summary='<section class="pump-car">'+
      '<div><b>'+escape(carName(c))+'</b><small>'+num((c.metres||0)*.001)+' км · '+(trolley?'Контактная сеть':typeLabel[fuelType(c)])+'</small></div>'+
      (use?'<div class="pump-scale"><i style="width:'+100*left/cap+'%"></i></div><b>'+num(left)+' / '+cap+' л</b>':'')+
      '<strong>'+cash(g.money)+'</strong></section>'
    const products=(trolley?'':'<button class="pump-toggle" aria-pressed="'+!!use+'" data-pump="mode">'+icon('fuel',19)+'Учитывать расход топлива<b>'+(use?'Вкл':'Выкл')+'</b></button>')+
      (repair?line('tank',null,use?'Устранить утечку перед заправкой':'Устранить повреждение после удара','fuel'):
      use?'<div class="pump-order">'+(quoteService(g,'five')?line('five','Пять литров',typeLabel[fuelType(c)],'fuel'):'')+
        (fill?line('fill','Полный бак','Долить '+num(fill.amount)+' л','fuel'):'<p>Бак заполнен</p>')+'</div>':'')+
      (guidance?'<small class="pump-note">'+guidance+'</small>':'')+
      '<div class="pump-tyres">'+
      (c.punctures?line('patch',null,'Сохранить текущий комплект','slider'):'')+
      treads.map(([key,title,,detail])=>line(key,title,detail,'circle')).join('')+'</div>'+
      (guidance||trolley?'':'<small class="pump-note">'+(use?'Если бензин кончится, на резерве можно добраться до заправки.':'Машина едет без расхода топлива. Режим можно изменить и в настройках.')+'</small>')
    const confirm=job?'<section class="pump-ask"><h3>'+escape(job.label)+'</h3>'+
      '<p>'+(job.kind==='refuel'?typeLabel[fuelType(c)]+' · '+num(job.amount)+' л':job.kind==='tank'?'Устранить утечку. Заправка оплачивается отдельно.':job.kind==='patch'?'Кузов и фары останутся как есть.':'В комплект входит замена проколотых шин.')+'</p>'+
      '<button data-pump="pay">Оплатить '+cash(job.price)+'</button><button data-pump="return">Отмена</button></section>':''
    panel(ui.layer,name,'<div class="pump">'+
      (address?'<small>'+escape(address)+'</small>':'')+summary+
      (receipt?'<p role="status">'+escape(receipt)+'</p>':'')+(job?confirm:products)+'</div>',()=>ui.close())
    const root=ui.layer
    const bind=(key,fn)=>root.querySelector('[data-pump="'+key+'"]')?.addEventListener('click',fn)
    bind('mode',()=>{
      g.settings.fuel=!use
      g.adjust();receipt='';paint()
    })
    for(const node of root.querySelectorAll('[data-service]'))node.onclick=()=>{
      pending=node.dataset.service
      receipt='';paint()
    }
    bind('return',()=>{pending='';paint()})
    bind('pay',()=>{
      if(!pending||!job)return
      if(job.kind==='refuel'&&attachPump(g,station,pending)){
        pending='';ui.close();return
      }
      const ok=job.kind!=='refuel'&&buyService(g,station,pending)
      pending=''
      receipt=ok?(job.kind==='tank'?'Бак отремонтирован':job.kind==='refuel'?'Заправлено '+num(job.amount)+' л':'Готово')+' · −'+cash(job.price):'Заказ отменён'
      paint()
    })
    root.querySelector('.pane-body').scrollTop=0
  }
  paint()
}
