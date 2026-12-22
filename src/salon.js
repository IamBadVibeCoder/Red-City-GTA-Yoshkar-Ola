import {warmSalon,look,services,atSalon,haircut,salonQuote,glazes} from './barber.js'
import {panel} from './panel.js'
import {icon,escape} from './icons.js'
import {rub} from './hud.js'
import './salon.css'

export async function salon(ui,button){
  const g=ui.g,player=g.player,room=g.room,layer=ui.layer
  if(!atSalon(g)||g.menu!=='counter')return
  const label=button.querySelector('small')
  label.textContent='Готовим зеркало…'
  button.disabled=true
  try{await warmSalon()}catch{
    label.textContent='Повторить загрузку'
    button.disabled=false
    return
  }
  if(!button.isConnected||room!==g.room||g.menu!=='counter'||!ui.open('salon'))return
  const mirror=room.mirror,draft=look(player.barber)
  const $=s=>layer.querySelector(s)
  panel(layer,g.tenant.name,
    '<nav>'+Object.entries(services).map(([id,s])=>'<button data-part="'+id+'">'+s.title+'<small>'+rub(s.cost)+'</small></button>').join('')+'</nav>'+
    '<div class="cuts"></div><footer><span>'+rub(g.money)+'</span><button data-apply></button></footer>',()=>ui.counter())
  layer.classList.add('styling','salon')
  const pane=$('.pane')
  pane.classList.add('fitting')
  pane.insertAdjacentHTML('beforebegin','<div class="glass"><div class="turn" aria-label="Проведите в сторону, чтобы повернуться"></div>'+
    '<div class="turn-controls"><button data-turn="-1" aria-label="Повернуть влево">'+icon('back')+'</button>'+
    '<button data-compare aria-pressed="false">'+icon('eye',18)+'<span>До стрижки</span></button>'+
    '<button data-turn="1" aria-label="Повернуть вправо">'+icon('next')+'</button></div></div>')
  const before=$('[data-compare]'),apply=$('[data-apply]'),cuts=$('.cuts'),area=$('.turn')
  let angle=.193,original=false,frame=0,swaps=0,drag
  function display(){
    frame=0
    if(!pane.isConnected||g.room!==room)return
    const {x,z,y,yaw,ground,speed,barber}=player
    try{
      Object.assign(player,mirror.pose,{ground:0,y:0,speed:0,yaw:mirror.pose.yaw+angle,barber:original?barber:draft})
      g.fitting={width:innerWidth-pane.getBoundingClientRect().left,salon:true}
      g.graphics.draw(g,0)
    }finally{
      g.graphics.camera.clearViewOffset()
      g.fitting=null
      Object.assign(player,{x,z,y,yaw,ground,speed,barber})
    }
    if(--swaps>0)frame=requestAnimationFrame(display)
  }
  function preview(){
    swaps=2
    if(!frame)frame=requestAnimationFrame(display)
  }
  function compare(value){
    original=value
    before.ariaPressed=String(value)
    before.querySelector('span').textContent=value?'После':'До стрижки'
    preview()
  }
  function turn(dir){angle+=dir*Math.PI/4;preview()}
  function keydown(e){
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
      e.preventDefault()
      turn(e.code==='ArrowLeft'?-1:1)
    }
  }
  area.onpointerdown=e=>{
    if(drag)return
    area.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,angle}
  }
  area.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    angle=drag.angle+(e.clientX-drag.x)/Math.max(1,area.clientWidth)*Math.PI*2
    preview()
  }
  area.onlostpointercapture=area.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null}
  for(const b of layer.querySelectorAll('[data-turn]'))b.onclick=()=>turn(+b.dataset.turn)
  before.onclick=()=>compare(!original)
  window.addEventListener('keydown',keydown)
  window.addEventListener('resize',preview)
  ui.cleanup=()=>{
    window.removeEventListener('keydown',keydown)
    window.removeEventListener('resize',preview)
    if(frame)cancelAnimationFrame(frame)
    layer.classList.remove('styling','salon')
    if(g.room===room)g.graphics.draw(g,0)
  }
  function refresh(key){
    for(const b of cuts.children){
      b.ariaPressed=String(+b.dataset.option===draft[key])
      b.classList.toggle('worn',+b.dataset.option===player.barber[key])
    }
    const cost=salonQuote(g,draft)
    apply.disabled=!cost||cost>g.money
    apply.textContent=!cost?'Без изменений':cost>g.money?'Не хватает '+rub(cost-g.money):'Оплатить · '+rub(cost)
    before.disabled=!cost
    compare(false)
  }
  function select(key){
    for(const b of layer.querySelectorAll('[data-part]'))b.ariaPressed=String(b.dataset.part===key)
    cuts.innerHTML=services[key].names.map((name,i)=>'<button data-option="'+i+'">'+
      (key==='tint'?'<i style="--hue:#'+glazes[i]+'"></i>':
       '<span aria-hidden="true" style="background-position:'+(20*i)+'% '+(key==='cut'?0:100)+'%"></span>')+'<b>'+escape(name)+'</b>'+icon('check',15)+'</button>').join('')
    cuts.scrollTop=0
    for(const b of cuts.children)b.onclick=()=>{draft[key]=+b.dataset.option;refresh(key)}
    refresh(key)
  }
  for(const b of layer.querySelectorAll('[data-part]'))b.onclick=()=>select(b.dataset.part)
  apply.onclick=()=>{
    const charge=salonQuote(g,draft)
    if(!haircut(g,draft))return
    ui.close()
    g.hint(g.tenant.name+' · −'+rub(charge),2100)
  }
  select('cut')
}
