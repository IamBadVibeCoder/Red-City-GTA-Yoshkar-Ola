import {closedAt} from '../geo/opening-hours.js'
import {panel} from '../panel.js'
import {escape,icon} from '../icons.js'
import {goodsIcon,localGoods,receiveGoods} from './goods.js'
import {filterGoods,finder} from './food-finder.js'
import {nearby} from './refreshment.js'

const rub=n=>n.toLocaleString('ru-RU')+' ₽'

function issue(g,item){
  if(!item)return 'Выберите товар'
  if((g.inventory?.[item.title]||0)>=(item.effect?1:24))return 'Уже в рюкзаке'
  if(g.money<item.price)return 'Не хватает '+rub(item.price-g.money)
  return ''
}

// A stale catalogue must never deduct cash at a different counter. Price,
// availability and the inventory key always come from the current vendor.
function atDesk(g,room,tenant,stand){
  if(!stand)return nearby(g,room)&&g.tenant===tenant
  return nearby(g,room,stand)&&room.objects?.includes(stand)&&stand.seller===tenant&&
    tenant.hallStand&&room.door.tenants.includes(tenant)&&!closedAt(g,room.door,tenant)
}
export function payForGoods(g,room,tenant,id,stand){
  if(!atDesk(g,room,tenant,stand)||!Number.isSafeInteger(g.money))return
  const item=localGoods(tenant).find(o=>o.id===id)
  if(issue(g,item)||!receiveGoods(g,id))return
  g.money-=item.price
  g.roomLine(room.react?.('buy'))
  g.sound.fx('cash')
  g.save()
  return item
}

export function browseRetail(ui,stand){
  const g=ui.g,room=g.room,tenant=stand?.seller??g.tenant,layer=ui.layer,items=localGoods(tenant)
  if(!items.length||!atDesk(g,room,tenant,stand)||!ui.open('retail'))return
  const rows=items.map(o=>'<button data-good="'+o.id+'">'+goodsIcon(o)+'<span>'+escape(o.title)+
    '<em>'+escape(o.unit)+'</em><small>'+rub(o.price)+'</small></span></button>').join('')
  panel(layer,tenant.name,'<div class="order-card order-book parcel-shop">'+
    '<div class="parcel-lead"><span>Наличными</span><b>'+rub(g.money)+'</b></div>'+
    finder(items)+'<div class="order-items">'+rows+'<p data-empty hidden>Ничего не найдено</p></div>'+
    '<div class="parcel-actions"><button data-parcel="back">'+icon('back',19)+(stand?'В зал':'К кассе')+'</button>'+
    '<button data-parcel="buy"></button></div></div>',()=>ui.close())
  const buttons=layer.querySelectorAll('[data-good]'),confirm=layer.querySelector('[data-parcel="buy"]')
  let selected
  const select=item=>{
    selected=item
    buttons.forEach((b,i)=>b.ariaPressed=String(items[i]===item))
    const error=issue(g,item)
    confirm.disabled=!!error
    confirm.textContent=error||'Купить · '+rub(item.price)
    layer.querySelector('[data-empty]').hidden=!!item
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(items[i]))
  filterGoods(layer,items,buttons,visible=>select(visible.includes(selected)?selected:visible[0]))
  select(items[0])
  layer.querySelector('[data-parcel="back"]').onclick=()=>stand?ui.close():ui.counter()
  confirm.onclick=()=>{
    if(!confirm.isConnected||confirm.disabled||!selected)return
    const receipt=payForGoods(g,room,tenant,selected.id,stand)
    ui.close()
    g.hint(receipt?receipt.title+' · −'+rub(receipt.price)+' · В рюкзаке':'Касса недоступна')
  }
}
