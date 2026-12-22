import {panel} from '../panel.js'
import {escape,icon} from '../icons.js'
import {deliveryGoods,getGoods,goodsIcon,receiveGoods} from './goods.js'
import {venue} from './venues.js'
import {nearby} from './refreshment.js'
import {finder,filterGoods} from './food-finder.js'

const limit=4
const rub=n=>n.toLocaleString('ru-RU')+' ₽'
const minute=g=>Math.floor((g.day||0)*1440+g.minutes)
const address=(d,t)=>t.addr||d.b.addr||'Пункт № '+d.id
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const nice=m=>m>=1000?(m*.001).toFixed(1).replace('.',',')+' км':Math.ceil(m)+' м'
const pad=n=>String(n).padStart(2,'0')
const clock=at=>pad(Math.floor(at/60)%24)+':'+pad(at%60)
const describe=(g,due)=>{
  const left=due-minute(g)
  return left<=0?'Готов к выдаче':(Math.floor(due/1440)>g.day?'Завтра в ':'В ')+clock(due)+' · ещё '+left+' мин'
}
const belongs=(g,d,t)=>!!(d&&g.world.doors[d.id]===d&&t&&d.tenants.includes(t)&&venue(t).label==='Выдача заказов')
const sameDoor=(a,b)=>a&&b&&(a===b||a.alternate===b.id||b.alternate===a.id)
const match=(g,d,t,o)=>belongs(g,d,t)&&sameDoor(d,g.world.doors[o.door])&&
  g.world.doors[o.door].tenants[o.tenant]===t&&o.name===t.name
const origin=g=>g.location||g.door||g.player
const eta=(g,d)=>Math.min(96,24+Math.ceil(distance(origin(g),d)/350))

// Older saves have no list. Never infer a pickup point from an item's title,
// a player's old "Посылка" item or a previous tenant at the same address.
export function restoreOrders(value){
  const out=[]
  if(!Array.isArray(value))return out
  for(const entry of value){
    if(!entry||typeof entry!=='object')continue
    const {door,tenant,name,id,price,at,due}=entry
    if(![door,tenant,at,due,price].every(v=>Number.isSafeInteger(v)&&v>=0))continue
    if(!price||!getGoods(id)||typeof name!=='string'||!name.length||name.length>120||due<=at||due-at>1440)continue
    out.push({door,tenant,name,id,price,at,due,notified:entry.notified===true})
    if(out.length>=limit)break
  }
  return out
}

export function notifyParcels(g){
  if(!g.parcelOrders?.length||g.raid||g.menu||g.dialogue||g.cinema||g.combat||g.chase?.active||g.life?.wanted)return
  const arrived=g.parcelOrders.filter(o=>!o.notified&&o.due<=minute(g))
  if(!arrived.length)return
  for(const o of arrived)o.notified=true
  g.hint('Мои заказы · '+(arrived.length>1?'Готово к выдаче '+arrived.length:arrived[0].name+' · Можно забирать'),3900)
  g.sound.fx('click')
}

export function requestParcel(g,d,t,id){
  if(!belongs(g,d,t)||!g.parcelOrders||g.parcelOrders.length>=limit)return
  const item=deliveryGoods(t).find(a=>a.id===id)
  const at=minute(g)
  if(!item||!Number.isSafeInteger(at)||at<0)return
  const order={door:d.id,tenant:d.tenants.indexOf(t),name:t.name,id,price:item.price,at,due:at+eta(g,d),notified:false}
  if(!Number.isSafeInteger(order.due))return
  g.parcelOrders.push(order)
  g.save()
  return order
}
export function cancelParcel(g,o){
  const index=g.parcelOrders?.indexOf(o)??-1
  if(index<0)return false
  g.parcelOrders.splice(index,1)
  g.save()
  return true
}

// A locker in a supermarket has the shop's street address even when
// the player used a secondary door. Require the exact live terminal.
function atLocker(g,room,station){
  return station?.station==='locker'&&station.seller?.hallStand&&
    room?.objects?.includes(station)&&room.door.tenants.includes(station.seller)&&nearby(g,room,station)
}
function issue(g,o,room,station){
  if(station&&!atLocker(g,room,station))return 'Подойдите к постамату'
  const d=station?room.door:g.door,t=station?.seller??g.tenant
  if(!g.parcelOrders?.includes(o)||!sameDoor(room?.door,d)||!room.door.tenants.includes(t)||!match(g,d,t,o)||!nearby(g,room,station))
    return 'Подойдите к стойке выдачи'
  if(minute(g)<o.due)return describe(g,o.due)
  if(!getGoods(o.id)||!deliveryGoods(t).some(a=>a.id===o.id))return 'Товар больше недоступен'
  if(!Number.isSafeInteger(o.price)||o.price<1||!Number.isFinite(g.money)||g.money<o.price)return 'Не хватает наличных'
}
export function collectParcel(g,o,room=g.room,station){
  if(issue(g,o,room,station)||!receiveGoods(g,o.id))return
  g.parcelOrders.splice(g.parcelOrders.indexOf(o),1)
  g.money-=o.price
  g.sound.fx('cash')
  g.roomLine?.(room.react?.('buy'))
  g.save()
  return getGoods(o.id)
}

function locations(g){
  const sites=[]
  for(const d of g.world.doors)for(const t of d.tenants){
    if(venue(t).label!=='Выдача заказов'||d.alternate!=null&&g.world.doors[d.alternate]?.tenants.includes(t)&&d.alternate<d.id)continue
    const title=t.name+' · '+address(d,t)
    sites.push({d,t,title,section:t.name,range:distance(origin(g),d)})
  }
  return sites.sort((a,b)=>a.range-b.range||a.d.id-b.d.id)
}

const click=(el,fn)=>{el.onclick=()=>{if(el.isConnected&&!el.disabled)fn(el)}}
const bar=(id,key,title,disabled=false)=>'<button data-parcel="'+id+'" '+(disabled?'disabled':'')+'>'+icon(key,19)+escape(title)+'</button>'

export function openParcels(ui,door,ticket,station){
  const g=ui.g,layer=ui.layer,room=door?g.room:null
  const desk=station?atLocker(g,room,station)&&room.door===door&&station.seller===ticket:
    !!(room&&door===g.door&&ticket===g.tenant&&belongs(g,door,ticket)&&nearby(g,room))
  if(door&&!desk)return
  if(!ui.open('parcels'))return
  const close=()=>ui.close()
  const back=()=>station?close():desk?ui.counter():ui.phone()
  const render=(title,body)=>{
    panel(layer,title,'<div class="order-card order-book parcel-shop">'+body+'</div>',close)
    layer.querySelector('.pane-body').scrollTop=0
  }
  const action=(id,fn)=>click(layer.querySelector('[data-parcel="'+id+'"]'),fn)
  const dashboard=(notice='')=>{
    const orders=g.parcelOrders,here=o=>desk&&match(g,door,ticket,o)
    const rows=[...orders].sort((a,b)=>Number(here(b))-Number(here(a))||a.due-b.due)
    const cards=rows.map((o,i)=>{
      const item=getGoods(o.id),d=g.world.doors[o.door],t=d?.tenants[o.tenant]
      const valid=match(g,d,t,o)
      const now=minute(g)>=o.due
      const why=here(o)?issue(g,o,room,station):null
      const pickup=here(o)?bar('get'+i,'bag',why||'Забрать · '+rub(o.price),!!why):
        !g.room&&valid?bar('pin'+i,'nav','Маршрут'):''
      return '<article><div><b>'+escape(item.title)+'</b><strong>'+rub(o.price)+'</strong></div>'+
        '<p>'+escape(o.name+' · '+(valid?address(d,t):'Пункт недоступен'))+'</p>'+
        '<div class="parcel-row"><em class="'+(now?'ready':'')+'">'+escape(describe(g,o.due))+'</em>'+
        pickup+bar('cancel'+i,'close','Отменить')+'</div></article>'
    }).join('')
    const description=desk?ticket.name+' · '+address(door,ticket):'Оплата наличными в выбранном пункте'
    render('Мои заказы · '+orders.length+' / '+limit,
      '<div class="parcel-lead"><span>'+escape(description)+'</span><b>'+rub(g.money)+'</b></div>'+
      (notice?'<p role="status">'+escape(notice)+'</p>':'')+
      '<div class="parcel-scroll">'+(cards||'<p class="parcel-help">Заказов пока нет. Выберите товар и дождитесь доставки. Время в городе идёт, когда телефон закрыт.</p>')+'</div>'+
      '<div class="parcel-actions">'+bar('back','back',station?'В зал':desk?'К стойке':'Приложения')+
      bar('create','in',desk?'Заказать сюда':'Выбрать пункт',orders.length>=limit)+'</div>')
    action('back',back)
    action('create',()=>desk?catalogue(door,ticket):pickShop())
    rows.forEach((o,i)=>{
      const d=g.world.doors[o.door],t=d?.tenants[o.tenant]
      action('cancel'+i,el=>{
        el.textContent='Подтвердить отмену'
        click(el,()=>{cancelParcel(g,o);dashboard('Заказ отменён. Наличные остались у вас.')})
      })
      if(here(o))action('get'+i,()=>{
        const item=collectParcel(g,o,room,station)
        if(item){close();g.hint('Получено · '+item.title+' · −'+rub(o.price))}
        else dashboard(issue(g,o,room,station)||'Нет места или эта вещь уже у вас')
      })
      else if(!g.room&&match(g,d,t,o))action('pin'+i,()=>{
        g.pin={x:d.x+d.nx,z:d.z+d.nz,label:t.name+' · '+address(d,t)}
        g.plan()
        close()
        g.hint('К пункту выдачи · '+t.name)
      })
    })
  }
  function pickShop(){
    const sites=locations(g)
    const next=icon('next',16)
    const html=sites.map(({d,t,range},i)=>'<button data-site="'+i+'"><span>'+escape(t.name)+'<em>'+
      escape(address(d,t))+'</em></span><b>'+nice(range)+'</b>'+next+'</button>').join('')
    render('Куда доставить?',finder(sites)+'<div class="parcel-scroll"><div class="parcel-sites">'+html+
      '<p data-empty hidden>Не нашли такой пункт</p></div></div><div class="parcel-actions">'+bar('back','back','К заказам')+'</div>')
    action('back',()=>dashboard())
    const choices=layer.querySelectorAll('[data-site]')
    choices.forEach((el,i)=>click(el,()=>catalogue(sites[i].d,sites[i].t)))
    if(sites.length)filterGoods(layer,sites,choices,visible=>{
      layer.querySelector('[data-empty]').hidden=!!visible.length
      layer.querySelector('.parcel-scroll').scrollTop=0
    })
  }
  function catalogue(d,t){
    const items=deliveryGoods(t),due=minute(g)+eta(g,d)
    const rows=items.map((o,i)=>'<button data-good="'+i+'">'+goodsIcon(o)+'<span>'+escape(o.title)+
      '<em>'+escape(o.unit)+'</em><small>'+rub(o.price)+'</small></span></button>').join('')
    render(t.name,'<div class="parcel-lead"><span>'+escape(address(d,t))+'</span><b>'+escape(describe(g,due))+'</b></div>'+
      finder(items)+'<div class="order-items">'+rows+'<p data-empty hidden>Ничего не найдено</p></div>'+
      '<div class="parcel-actions">'+bar('back','back',desk?'К заказам':'Пункты')+bar('submit','bag','Заказать')+'</div>')
    action('back',()=>desk?dashboard():pickShop())
    const buttons=layer.querySelectorAll('[data-good]'),confirm=layer.querySelector('[data-parcel="submit"]')
    let selected
    const select=item=>{
      selected=item
      buttons.forEach((b,i)=>b.ariaPressed=String(items[i]===selected))
      confirm.disabled=!item
      confirm.textContent=item?'Заказать · '+rub(item.price)+' при выдаче':'Выберите товар'
      layer.querySelector('[data-empty]').hidden=!!item
    }
    buttons.forEach((el,i)=>click(el,()=>select(items[i])))
    filterGoods(layer,items,buttons,visible=>select(visible.includes(selected)?selected:visible[0]))
    select(items[0])
    action('submit',()=>{
      const o=requestParcel(g,d,t,selected.id)
      dashboard(o?'Заказ принят. Оплата при получении.':'Заказ недоступен')
    })
  }
  dashboard()
}
