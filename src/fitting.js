import {priceOf,changeStyle,garments} from './dressing.js'
import {fit,slotsFor,wardrobe} from './wardrobe.js'
import {Showroom} from './render/showroom.js'
import {panel} from './panel.js'
import {icon,escape} from './icons.js'
import {rub} from './hud.js'
import './fitting.css'

const names={coat:'Куртки',shirt:'Толстовки',jeans:'Джинсы',boots:'Обувь'}
export function fittingRoom(ui,shop){
  const g=ui.g,player=g.player,draft=fit(player.outfit)
  const keys=shop?slotsFor(g.tenant):garments
  if(!keys.length||!ui.open('style'))return
  const mirror=shop&&g.room?.mirror
  const layer=ui.layer,back=()=>shop?ui.counter():ui.bag()
  const $=s=>layer.querySelector(s)
  panel(layer,shop?g.tenant.name:'Гардероб',
    '<nav>'+keys.map(k=>'<button data-part="'+k+'">'+names[k]+'</button>').join('')+'</nav>'+
    '<div class="style-choices"></div><footer><span></span><button data-wear></button></footer>',back)
  layer.classList.add('styling')
  const pane=$('.pane')
  pane.classList.add('fitting')
  let turntable,frame,changed
  if(!mirror){
    const c=document.createElement('canvas')
    c.setAttribute('aria-label','Проведите в сторону, чтобы повернуть персонажа')
    layer.prepend(c)
    turntable=new Showroom(g,c,true)
  }
  const display=()=>{
      frame=null
      if(!pane.isConnected||!g.room?.mirror)return
      const old={x:player.x,z:player.z,yaw:player.yaw,speed:player.speed,outfit:player.outfit,ground:player.ground,y:player.y}
      try{
        Object.assign(player,mirror.pose,{ground:0,y:0,speed:0,outfit:draft})
        g.fitting={width:innerWidth-pane.getBoundingClientRect().left}
        g.graphics.draw(g,0)
      }finally{
        g.graphics.camera.clearViewOffset()
        g.fitting=null
        Object.assign(player,old)
      }
      // A paused WebGL canvas can be one swap behind in WebKit. Present
      // the selected outfit again next frame and then stop requesting work.
      if(changed){
        changed=false
        frame=requestAnimationFrame(display)
      }
  }
  const preview=()=>{
    if(turntable)return turntable.preview(draft,player.barber)
    changed=true
    if(!frame)frame=requestAnimationFrame(display)
  }
  window.addEventListener('resize',preview)
  ui.cleanup=()=>{
    window.removeEventListener('resize',preview)
    if(frame)cancelAnimationFrame(frame)
    turntable?.dispose()
    layer.classList.remove('styling')
    if(mirror&&g.room?.mirror)g.graphics.draw(g,0)
  }
  const wear=$('[data-wear]'),choices=$('.style-choices')
  function refresh(key){
    for(const b of layer.querySelectorAll('[data-part]'))b.ariaPressed=String(b.dataset.part===key)
    for(const b of choices.children)b.ariaPressed=String(+b.dataset.variant===draft[key])
    const order=priceOf(g,draft,shop),price=order?.price||0
    $('footer span').textContent=shop?'Наличные · '+rub(g.money):order?.changed?'В рюкзаке':'Сейчас на вас'
    wear.disabled=!order?.changed||price>g.money
    wear.textContent=price>g.money?'Не хватает '+rub(price-g.money):price?'Купить · '+rub(price):order?.changed?'Надеть':'Надето'
    preview()
  }
  function select(key){
    const options=wardrobe[key]
    choices.innerHTML=options.map(({title,color,trim,price},i)=>{
      const have=g.closet[key][i]
      if(!shop&&!have)return ''
      return '<button data-variant="'+i+'"><i style="--cloth:'+color+';--trim:'+trim+'"></i>'+
        '<b>'+escape(title)+'</b><small>'+(have?(player.outfit[key]===i?'На вас':'Куплено'):rub(price))+'</small>'+icon('check',16)+'</button>'
    }).join('')
    choices.scrollTop=0
    for(const b of choices.children)b.onclick=()=>{draft[key]=+b.dataset.variant;refresh(key)}
    refresh(key)
  }
  for(const b of layer.querySelectorAll('[data-part]'))b.onclick=()=>select(b.dataset.part)
  wear.onclick=()=>{
    if(!changeStyle(g,draft,shop))return
    ui.close()
    g.hint(shop?'Покупки в рюкзаке · Гардероб':'Одежда изменена',1600)
  }
  select(keys[0])
}
