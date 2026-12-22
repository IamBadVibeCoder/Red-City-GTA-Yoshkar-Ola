import {panel} from '../panel.js'
import {icon,escape} from '../icons.js'
import {careGame} from './procedures.js'
import {atStreetCounter,cuisineTitle,foodCapacity,nearby,order,packed,pocket,prepIssue,shortfall,stationMenu,streetMenu,streetOrder,unpack} from './refreshment.js'
import {illustration} from './meal-art.js'
import {finder,filterGoods} from './food-finder.js'
import {groceriesTotal,inBasket,payForBasket} from './food-basket.js'
import './counter-offers.css'

const cash=n=>n.toLocaleString('ru-RU')+' ₽'
const num=n=>Math.min(100,Math.max(0,Math.round(n)))
export function offersButton(g,action){
  const title=cuisineTitle(g)
  if(!title)return ''
  if(title==='Услуги')return action('offers','health',title,'Тренажёр')
  const count=g.room?.basket?.length
  return action('offers','notes',title,count?'В корзине · '+count:'Здесь или с собой')
}
export function foodBagButton(g,action){
  const count=packed(g)
  return count?action('packed','bag','Еда, напитки и аптечка',count+' из '+foodCapacity(g)):''
}

function status(g,bag=true){
  return '<div class="order-status"><b>'+icon('heart',17)+num(g.player.hp)+'</b>'+
    (bag?'<span>'+icon('bag',17)+packed(g)+' / '+foodCapacity(g)+'</span>':'')+
    '<strong>'+cash(g.money)+'</strong></div>'
}

function choice(item,bag){
  return '<button data-choice="'+item.id+'" aria-pressed="false">'+illustration(item.art,item.id)+
    '<span>'+escape(item.title)+(item.unit?'<em>'+escape(item.unit)+(item.prep?' · Готовить':'')+'</em>':'')+'<small>'+(bag?'× '+item.n:cash(item.price))+
    '<b>'+(item.alcohol?'18+':icon('heart',14)+'+'+item.heal)+'</b></small></span></button>'
}

// Returning to the catalogue leaves both the search and scroll position intact.
// The basket belongs to this visit, while the pack contains only paid items.
function basketView(ui,room,station){
  const g=ui.g,layer=ui.layer,register=!station?.sections
  const list=layer.querySelector('.order-card'),review=layer.querySelector('[data-groceries]')
  const cart=list.querySelector('[data-basket]'),add=list.querySelector('[data-add]')
  const note=review.querySelector('p'),pay=review.querySelector('[data-pay]'),rows=review.querySelector('section')
  let selected=null
  const show=detail=>{
    list.hidden=detail;review.hidden=!detail
    update(selected)
  }
  const change=(id,diff)=>{
    if(!inBasket(g,room,station,id,diff))return
    g.sound.fx('click')
    update(selected)
  }
  const update=item=>{
    selected=item
    const {count,total,limit,lines,error}=groceriesTotal(g,room)
    if(review.hidden){
      cart.textContent='Корзина · '+count+(count?' · '+cash(total):'')
      add.disabled=!item||count>=limit
      add.textContent=limit<1?'Нет места':count>=limit?'Корзина полна':'+ В корзину'
      return
    }
    note.textContent=count?register?'Выбрано '+count+' из '+Math.max(0,limit)+' · '+cash(total):
      'К оплате на кассе · '+cash(total)+' · '+count+' шт.':'Добавляйте товары в отделах. Перед выходом оплатите их на кассе.'
    pay.hidden=!register||!count
    pay.disabled=!!error
    pay.textContent=error||'Оплатить · '+cash(total)
    const previous=rows.scrollTop
    rows.innerHTML=lines.map(({item,n})=>{
      const here=register||station.sections.includes(item.section)
      const title=escape(item.title)
      return '<div>'+illustration(item.art,item.id)+'<span>'+title+
        '<small>'+escape(item.unit||'')+' · '+cash(item.price)+' × '+n+'</small></span>'+
        '<button aria-label="Убрать · '+title+'" data-remove="'+item.id+'">−</button><b>'+n+'</b>'+
        '<button aria-label="Добавить · '+title+'" data-more="'+item.id+'"'+(count>=limit||!here?' disabled':'')+'>+</button></div>'
    }).join('')
    for(const button of rows.querySelectorAll('button'))button.onclick=()=>{
      if(button.isConnected)change(button.dataset.more||button.dataset.remove,button.dataset.more?1:-1)
    }
    rows.scrollTop=previous
  }
  cart.onclick=()=>show(true)
  add.onclick=()=>{if(selected&&add.isConnected)change(selected.id,1)}
  pay.onclick=()=>{
    if(!pay.isConnected||pay.disabled||pay.hidden||review.hidden)return
    const receipt=payForBasket(g,room,station)
    ui.close()
    if(receipt)g.hint('В рюкзаке · '+receipt.count+' шт. · −'+cash(receipt.total))
    else g.hint('Оплата недоступна')
  }
  review.querySelector('[data-continue]').onclick=()=>show(false)
  if(room.basket?.length&&register)show(true)
  return update
}

function browse(ui,bag,items,windowSale,station){
  const g=ui.g,room=g.room,layer=ui.layer,med=items[0].medical
  const table=station?.station==='dining'
  const basket=!bag&&!windowSale&&room?.profile?.hyper&&!table
  const retail=!windowSale&&cuisineTitle(g)==='Продукты и напитки'
  if(!ui.open(bag?'supplies':'menu'))return
  const tabs='<div class="order-tabs"><button data-mode="0">'+(med?'Сразу':table?'За столом':'Здесь')+
    '</button><button data-mode="1">С собой</button></div>'
  const book=basket||items.length>4
  const name=windowSale?.tenant.name||station?.seller?.name||(book&&g.tenant?.name)||cuisineTitle(g)
  panel(layer,bag?'Еда, напитки и аптечка':table?'Столик № 12':name,
    '<div class="order-card'+(book?' order-book':'')+'"><div class="order-summary">'+status(g)+(bag?'':tabs)+
    (basket?'<button data-basket aria-live="polite"></button>':'')+'</div>'+
    (items.length>4?finder(items):'')+
    '<div class="order-items">'+items.map(o=>choice(o,bag)).join('')+'<p data-empty hidden>Ничего не найдено</p></div>'+
    '<div class="order-buttons"><button data-return aria-label="Назад">'+icon('back')+'</button>'+
    (basket?'<button data-add></button>':'')+
    '<button data-confirm></button></div></div>'+
    (basket?'<div class="order-card order-book" data-groceries hidden>'+status(g)+
      '<p aria-live="polite"></p><section></section><div class="order-buttons">'+
      '<button data-continue>К товарам</button><button data-pay></button></div></div>':''),()=>ui.close())
  const updateBasket=basket?basketView(ui,room,station):null
  let take=!bag&&!table&&g.player.hp>=100,chosen=items.find(i=>bag||!shortfall(g,i,take,table))||items[0]
  const confirm=layer.querySelector('[data-confirm]'),options=layer.querySelectorAll('[data-choice]'),
    modes=layer.querySelectorAll('[data-mode]')
  const redraw=()=>{
    updateBasket?.(chosen)
    if(chosen?.prep&&!bag)take=true
    for(const button of options)button.ariaPressed=String(button.dataset.choice===chosen?.id)
    for(const button of modes){
      button.ariaPressed=String(!!Number(button.dataset.mode)===take)
      button.disabled=!!chosen?.prep&&button.dataset.mode==='0'
    }
    layer.querySelector('[data-empty]').hidden=!!chosen
    if(!chosen){
      confirm.disabled=true
      confirm.textContent='Выберите товар'
      return
    }
    const issue=bag?(chosen.prep?prepIssue(g):!chosen.alcohol&&g.player.hp>=100?'Здоровье полное':null):shortfall(g,chosen,take,table)
    confirm.disabled=!!issue
    confirm.textContent=issue||(bag?chosen.prep?g.room?.suite?'Передать на кухню отеля':'Приготовить на плитке':
      chosen.alcohol?'Выпить · 18+':(chosen.medical?'Использовать':'Перекусить')+' · +'+num(Math.min(100-g.player.hp,chosen.heal)):
      (take?'В рюкзак':chosen.alcohol?'Выпить · 18+':med?'Использовать':table?'Подать к столу':retail?'Купить':'Заказать')+' · '+cash(chosen.price))
  }
  for(const button of modes)button.onclick=()=>{take=!!Number(button.dataset.mode);redraw()}
  for(const button of options)button.onclick=()=>{chosen=items.find(i=>i.id===button.dataset.choice);redraw()}
  filterGoods(layer,items,options,visible=>{
    if(!visible.includes(chosen))chosen=visible.find(i=>bag||!shortfall(g,i,take,table))||visible[0]
    redraw()
  })
  layer.querySelector('[data-return]').onclick=()=>windowSale||station?ui.close():bag?ui.bag():ui.counter()
  confirm.onclick=()=>{
    if(!chosen||!confirm.isConnected||confirm.disabled)return
    const receipt=bag?unpack(g,chosen.id):windowSale?
      streetOrder(g,windowSale.door,windowSale.tenant,chosen.id,take):order(g,room,chosen.id,take,station)
    ui.close()
    if(!receipt)return g.hint('Сейчас недоступно')
    if(receipt.prepared)return g.hint('Готово · '+receipt.item.title+' в рюкзаке')
    if(receipt.item.prep)return g.hint('В рюкзаке · '+receipt.item.title+' · Готовьте в отеле или на плитке из «Моих заказов»',4400)
    g.hint((receipt.take?'В рюкзаке · ':'')+receipt.item.title+
      (bag?'':' · −'+cash(receipt.item.price))+(receipt.gained?' · +'+receipt.gained+' здоровья':''))
  }
  redraw()
}
export function openPocket(ui){
  const items=pocket(ui.g)
  if(items.length)browse(ui,true,items)
}

export function openStreetOffers(ui,d,t=d?.tenants?.[0]){
  if(!atStreetCounter(ui.g,d,t))return
  const items=streetMenu(d,t)
  if(items.length)browse(ui,false,items,{door:d,tenant:t})
}

const arrows=['right','down','left','up']
const directions=['Вправо','Вниз','Влево','Вверх']
const shades=['#dbecff','#ffdb95','#f29e73','#af8d83']
function tile(i){
  return '<svg viewBox="0 0 42 46" width="38" height="42" aria-hidden="true"><path fill="'+shades[i]+'" d="M2 12Q2 3 12 3L21 5L30 3Q40 3 40 14L34 37Q30 46 27 38L23 24Q21 20 19 24L15 38Q12 46 8 37Z"/>'+
    '<path fill="none" stroke="#fff9" stroke-width="3" stroke-linecap="round" d="M7 16Q6 8 13 8"/></svg>'
}
function controls({mode,round:r,score}){
  if(mode==='pulse')return '<div class="order-track"><span style="left:'+100*(r.center-r.radius)+
    '%;width:'+200*r.radius+'%"></span><i></i></div><button data-tap="pulse">Попасть в ритм</button>'
  let sample='',buttons=''
  if(mode==='sight')sample='<div class="order-ring" style="--gap:'+(r.target*90)+'deg;--size:'+(63-11*score)+'px"></div>'
  else if(mode==='smile')sample=tile(r.target)
  for(let i=0;i<4;i++){
    const label=mode==='sight'?directions[i]:mode==='smile'?'Пластинка '+(i+1):null
    buttons+='<button data-tap="'+i+'"'+(label?' aria-label="'+label+'"':'')+'>'+
      (mode==='sight'?icon(arrows[i],28):mode==='smile'?tile(i):'<i></i>'+(r.target===i?r.odd:r.symbols))+'</button>'
  }
  return (sample?'<div class="order-sample">'+sample+'</div>':'')+
    '<div class="order-array">'+buttons+'</div>'
}

function trainer(ui,station){
  const g=ui.g,game=careGame(g,station),layer=ui.layer
  if(!game||!ui.open('trainer'))return
  const {price,heal}=game
  const cost=price?(price>g.money?'Не хватает денег':cash(price)+' за три попадания'):'Бесплатная тренировка'
  panel(layer,game.title,'<div class="order-card">'+status(g,false)+
    '<div class="order-info"><strong>'+cost+'</strong>'+(price?'<b>+'+heal+' здоровья</b>':'')+
    '</div><p>'+game.how+'</p><div class="order-progress" aria-live="polite"></div>'+
    '<div class="order-task" data-task="'+game.mode+'"></div></div>',()=>ui.close())
  const task=layer.querySelector('.order-task'),message=layer.querySelector('.order-progress')
  let frame=0,position=0
  ui.cleanup=()=>{cancelAnimationFrame(frame);game.cancel()}
  const update=miss=>{message.textContent=(miss?'Ещё раз · ':'Готово · ')+game.score+' из 3'}
  function show(){
    cancelAnimationFrame(frame)
    update(false)
    if(price>g.money){message.textContent='Возвращайтесь позже';return}
    task.innerHTML=controls(game)
    const marker=task.querySelector('.order-track i')
    if(marker){
      const start=performance.now()
      position=0
      function slide(now){
        position=1-Math.abs(1-Math.max(0,now-start)/1830%2)
        marker.style.left=100*position+'%'
        frame=requestAnimationFrame(slide)
      }
      frame=requestAnimationFrame(slide)
    }
    for(const button of task.querySelectorAll('[data-tap]'))button.onclick=()=>{
      if(!button.isConnected||document.hidden)return
      const result=game.input(marker?position:Number(button.dataset.tap))
      if(!result)return ui.close()
      if(result.miss){update(true);return}
      if(result.score<3){g.sound.fx('click');show();return}
      ui.close()
      g.hint(price?'Восстановление · +'+heal+' здоровья · −'+cash(price):'Тренировка завершена · 3 из 3')
    }
  }
  show()
}
export function openOffers(ui,station){
  const g=ui.g
  if(!nearby(g,g.room,station))return
  if(cuisineTitle(g)==='Услуги')return trainer(ui,station)
  const items=stationMenu(g,station)
  if(items.length)browse(ui,false,items,null,station)
}
