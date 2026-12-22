import {foodCapacity,localMenu,nearby,packed,stationMenu} from './refreshment.js'

// No reservation and no save data until payment. Leaving a shop returns its
// unpaid goods to stock. Store only IDs so a price can't be supplied by a button.
function available(g,room,station){
  return room?.profile?.hyper&&nearby(g,room,station)&&room.door.tenants.includes(g.tenant)&&
    (station===undefined||!!station&&room.objects?.includes(station)&&!station.busy&&
      station.seller===g.tenant&&station.menu==='supermarket'&&station.station==='screen')
}
export function groceriesTotal(g,room){
  const limit=foodCapacity(g)-packed(g)
  const ids=room?.basket||[]
  const all=ids.length?localMenu(g):[]
  const lines=[]
  let total=0
  for(const id of ids){
    const item=all.find(o=>o.id===id)
    if(!item)return {count:0,limit,total:0,lines:[],error:'Товар недоступен'}
    const line=lines.find(o=>o.item===item)
    if(line)line.n++
    else lines.push({item,n:1})
    total+=item.price
  }
  const count=ids.length
  const error=!count?'Корзина пуста':count>limit?'Нет места в рюкзаке':
    !Number.isFinite(g.money)||total>g.money?'Не хватает денег':null
  return {lines,limit,count,total,error}
}
export function inBasket(g,room,station,id,change){
  if(!available(g,room,station))return false
  const ids=room.basket??=[]
  if(change===-1){
    const last=ids.lastIndexOf(id)
    if(last===-1)return false
    ids.splice(last,1)
  }else if(change===1){
    if(ids.length+packed(g)>=foodCapacity(g)||!stationMenu(g,station).some(o=>o.id===id))return false
    ids.push(id)
  }else return false
  return true
}
export function payForBasket(g,room,station){
  if(!available(g,room,station)||station?.sections)return
  const receipt=groceriesTotal(g,room)
  if(receipt.error)return
  // A single commit. For example buying directly while a basket is open
  // can leave insufficient money or room without cancelling the basket.
  const next={}
  for(const {item,n} of receipt.lines){
    const prev=g.inventory[item.title]
    next[item.title]=(Number.isInteger(prev)&&prev>0?prev:0)+n
  }
  Object.assign(g.inventory,next)
  g.money-=receipt.total
  room.basket.length=0
  g.roomLine?.(room.react?.('buy',station?.seller))
  g.sound.fx('cash')
  g.save()
  return receipt
}
