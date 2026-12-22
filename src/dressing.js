import {fit,slotsFor,wardrobe} from './wardrobe.js'

export const garments=Object.keys(wardrobe)
export function restoreStyle(game,save){
  const wanted=fit(save.outfit),wear=game.player.outfit=fit()
  game.closet={}
  for(const key of garments){
    const choices=save.closet?.[key]
    game.closet[key]=wardrobe[key].map((_,i)=>!i||choices?.[i]===true)
    if(game.closet[key][wanted[key]])wear[key]=wanted[key]
  }
}

export function priceOf(game,selection,buy=false){
  const slots=buy&&game.room?.mirror?slotsFor(game.tenant):[]
  const next=fit(selection)
  let price=0,changed=false
  for(const key of garments){
    const id=next[key]
    if(id!==selection?.[key])return null
    if(id===game.player.outfit[key])continue
    changed=true
    if(buy&&!slots.includes(key))return null
    if(game.closet[key][id])continue
    if(!buy)return null
    price+=wardrobe[key][id].price
  }
  return {price,changed}
}

export function changeStyle(game,selection,buy=false){
  const order=priceOf(game,selection,buy)
  if(!order?.changed||game.money<order.price)return false
  game.money-=order.price
  for(const key of garments)game.closet[key][selection[key]]=true
  game.player.outfit=fit(selection)
  game.sound.fx(order.price?'cash':'click')
  if(order.price)game.roomLine(game.room.react?.('buy'))
  game.save()
  return true
}
