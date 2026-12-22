import {buyMotor,inspectMotor,motorRange,motorStock,motorTitle} from './motor-stock.js'
import {motorArt} from './motor-art.js'
import {vehicleEntry} from './garage.js'
import {panel} from './panel.js'
import {rub} from './hud.js'
import {escape,icon} from './icons.js'
import './motor-shop.css'

const price=a=>a.price?rub(a.price):'Бесплатно'
const name=v=>v?.name.replace('Такси · ','Такси ')||''
const option=(key,text)=>'<option value="'+escape(key)+'">'+escape(text)+'</option>'

export function openMotor(ui){
  const g=ui.g,t=g.tenant,r=g.room
  if(!r||!motorTitle(t)||!ui.open('motor'))return
  const offered=motorRange(g),active=vehicleEntry(g.currentCar)
  let model=offered.includes(active)?active.key:offered[0]?.key
  let stock=motorStock(g,model),selected=stock[0]?.id,lastOrder=-Infinity
  const models=stock.some(a=>a.fit)
  const groups=[...new Set(stock.map(a=>a.section))]
  const dealer=r.profile?.mode==='dealer'
  const context=dealer?'Заказ автомобиля доступен у терминала в зале':t.type==='fuel'?'Заправка машины у колонки':
    t.type==='car_wash'?'Заезжайте в бокс на машине':t.name
  panel(ui.layer,t.name,
    '<div class="motor-bar"><button type="button" class="mt-prev" aria-label="К кассе">'+icon('back',19)+'Касса</button>'+
    (groups.length>1?'<select class="mt-kind" aria-label="Раздел">'+option('','Все разделы')+groups.map(k=>option(k,k)).join('')+'</select>':'')+
    (models?'<select class="mt-vehicle" aria-label="Подбор по модели">'+offered.map(v=>option(v.key,name(v)+(v===active?' • моя':''))).join('')+'</select>':'')+
    '<strong class="mt-cash"></strong></div>'+
    '<div class="mt-board"><div class="mt-list" aria-label="Ассортимент"></div><article class="mt-detail"></article></div>',
    ()=>ui.close())
  const get=selector=>ui.layer.querySelector(selector)
  get('.pane').classList.add('motor-shop')
  const rows=get('.mt-list'),detail=get('.mt-detail'),cash=get('.mt-cash')
  const filter=get('.mt-kind'),vehicles=get('.mt-vehicle')
  get('.mt-prev').onclick=()=>ui.counter()
  if(vehicles){
    vehicles.value=model
    vehicles.onchange=()=>{model=vehicles.value;render()}
  }
  if(filter)filter.onchange=()=>{selected=null;rows.scrollTop=0;render()}
  function focus(id,notice){
    const a=stock.find(x=>x.id===id)
    if(!a)return
    selected=id
    for(const entry of rows.children)entry.setAttribute('aria-pressed',String(entry.dataset.sku===id))
    const current=a.service?name(active):a.fit?name(vehicleEntry(model)):a.section
    const unit=a.id==='vulc'&&g.car?.punctures?'за все проколы':a.unit
    const caption=a.service&&a.effect==='check'&&!a.reason?inspectMotor(g.car):a.note
    const tag=notice?.message||a.reason||(a.owned?'В вещах ×'+a.owned:context)
    const result=notice?.ok?' success':a.reason||notice?' reason':''
    detail.innerHTML='<div class="mt-intro">'+motorArt(a.art)+'<div><small>'+escape(current)+'</small><h3>'+escape(a.title)+'</h3>'+
      '<span>'+escape(unit)+'</span></div></div><p class="mt-about">'+escape(caption)+'</p>'+
      '<p class="mt-alert'+result+'" role="status">'+escape(tag)+'</p>'+
      '<button class="mt-buy" '+(a.reason?'disabled':'')+' data-item="'+a.id+'">'+a.action+' <b>'+price(a)+'</b></button>'
    const buy=detail.querySelector('.mt-buy')
    buy.onclick=()=>{
      if(t!==g.tenant||r!==g.room||!detail.contains(buy)||g.menu!=='motor'||selected!==id)return
      const now=performance.now()
      if(now-lastOrder<330)return
      const receipt=buyMotor(g,t,id,model)
      if(receipt.ok)lastOrder=now
      render(receipt)
    }
  }
  function render(notice){
    cash.textContent=rub(g.money)
    const offset=rows.scrollTop
    stock=motorStock(g,model)
    const list=filter?.value?stock.filter(a=>a.section===filter.value):stock
    rows.innerHTML=list.map(a=>'<button data-sku="'+a.id+'" type="button"><span>'+escape(a.title)+
      '<small>'+escape(a.section)+' · '+escape(a.unit)+'</small></span><b>'+price(a)+'</b></button>').join('')
    rows.scrollTop=offset
    focus(list.find(a=>a.id===selected)?.id||list[0]?.id,notice)
  }
  rows.onclick=e=>{
    const button=e.target.closest?.('[data-sku]')
    if(button&&rows.contains(button))focus(button.dataset.sku)
  }
  render()
}
