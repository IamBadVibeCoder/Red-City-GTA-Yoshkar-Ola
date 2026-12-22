import {localMenu} from '../indoors/refreshment.js'
import {localGoods} from '../indoors/goods.js'

// Cargo belongs to the current errand, not the player's own consumables.
// The active goal is already saved and remains valid in older slots.
const items=[
  ['d06-g1','patch','Набор пластырей',['d06-g2']],
  ['d19-g1','chicken','Блин с курицей',['d19-g2','d19-g3','d19-g4']],
  ['d32-g1','marsh','Зефир ванильный',['d32-g2','d32-g3']],
  ['d36-g2','gerbera','Герберы',['d36-g3']],
  ['d44-g1','potato','Подкоголи с картошкой',['d44-g2']],
]
export const cargo=id=>items.find(row=>row[3].includes(id))?.[2]
export function errandSale(g,q){
  const row=items.find(r=>r[0]===q?.id)
  if(!row||g.tenant?.name!==q.venue)return
  const list=row[1]==='gerbera'?localGoods(g.tenant):localMenu(g)
  const item=list?.find(o=>o.id===row[1])
  if(!item)return
  const paid=Math.min(250,item.price,g.money)
  g.money-=paid
  return {item,paid,covered:item.price-paid}
}
