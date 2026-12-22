import {escape} from '../icons.js'

const normal=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/gu,' ').trim()
export function finder(items){
  const sections=new Set(items.map(o=>o.section||'Другое'))
  return '<div class="order-finder"><select aria-label="Отдел" data-section><option value="">Все · '+items.length+'</option>'+
    [...sections].map(s=>'<option>'+escape(s)+'</option>').join('')+'</select>'+
    '<input type="search" autocomplete="off" maxlength="64" inputmode="search" aria-label="Найти товар" placeholder="Поиск по названию" data-find></div>'
}

// Apply to one open menu only. Receipts validate against the current seller,
// independently of these display filters.
export function filterGoods(layer,items,buttons,choose){
  const field=layer.querySelector('[data-find]')
  if(!field)return
  const select=layer.querySelector('[data-section]'),list=buttons[0].parentElement
  const phrases=items.map(o=>normal([o.title,o.unit,o.section].filter(Boolean).join(' ')))
  const filter=()=>{
    const words=normal(field.value).split(' ')
    const visible=[]
    for(let i=0;i<items.length;i++){
      const section=items[i].section||'Другое'
      const ok=(!select.value||select.value===section)&&words.every(part=>phrases[i].includes(part))
      buttons[i].hidden=!ok
      if(ok)visible.push(items[i])
    }
    list.scrollTop=0
    choose(visible)
  }
  select.onchange=field.oninput=filter
  // Avoid submitting the selected item when closing a phone keyboard.
  field.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();field.blur()}
    if(e.key!=='Escape')e.stopPropagation()
  }
}
