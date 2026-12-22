import {catalogue,vehicleEntry,quote} from './garage.js'
import {atDealer,orderAtDealer} from './dealer-order.js'
import {Showroom} from './render/showroom.js'
import metrics from './vehicles/road-test.json' with {type:'json'}
import {icon,escape} from './icons.js'
import {panel} from './panel.js'
import {rub} from './hud.js'
import './motor-pool.css'

const label=v=>v.name.replace('Такси · ','')
const decimal=n=>n.toFixed(2).replace('.',',')
const datum=(name,value)=>'<div><dt>'+name+'</dt><dd>'+value+'</dd></div>'
export function motorPool(ui,point){
  if(point&&!atDealer(ui.g,point))return
  const options=point?point.models.map(vehicleEntry).filter(Boolean):catalogue
  if(!options.length)return
  if(!ui.open('app'))return
  const g=ui.g
  const option=v=>'<option value="'+v.key+'">'+escape(label(v))+'</option>'
  panel(ui.layer,point?'Заказ автомобиля':'Гараж',
    '<div class="motor-view"><div class="motor-cover"><canvas aria-label="Модель автомобиля. Проведите в сторону, чтобы повернуть"></canvas>'+
    '<button data-spin="-1" aria-label="Повернуть влево">'+icon('refresh',20)+'</button><button data-spin="1" aria-label="Повернуть вправо">'+icon('refresh',20)+'</button>'+
    '<div class="motor-paint"></div></div><div class="motor-card">'+
    '<div class="motor-scroll"><button data-btn="prevCar" aria-label="Предыдущая модель">'+icon('back')+'</button>'+
    '<select aria-label="Марка и модель">'+options.map(option).join('')+'</select>'+
    '<button data-btn="nextCar" aria-label="Следующая модель">'+icon('next')+'</button></div>'+
    '<div class="motor-info"></div><div class="motor-actions"></div></div></div>'+
    '<button class="motor-return">'+icon('back',19)+(point?'В салон':'К приложениям')+'</button>',()=>ui.close())
  const find=s=>ui.layer.querySelector(s)
  find('.pane').classList.add('motor')
  const select=find('select'),info=find('.motor-info'),actions=find('.motor-actions')
  const card=new Showroom(g,find('canvas'))
  ui.cleanup=()=>card.dispose()
  let entry=options.find(v=>v.key===(point?point.feature:g.currentCar))||options[0],paint
  const order=()=>{
    ui.close()
    if(point)return orderAtDealer(g,point,entry.key,paint)
    g.callCar(entry.key,paint)
  }
  function show(v){
    entry=v
    const {saved,owned,active,price}=quote(g,v)
    const m=metrics[v.key]
    paint=saved?.color??(point?.feature===v.key&&v.palette.includes(point.paint)?point.paint:v.shape.color)
    select.value=v.key
    const palette=find('.motor-paint')
    const preview=()=>card.choose({...v.shape,...saved,color:paint})
    palette.replaceChildren()
    if(!saved&&v.palette.length>1){
      v.palette.forEach((value,i)=>{
        const swatch=document.createElement('button')
        swatch.setAttribute('aria-label','Цвет '+(i+1))
        swatch.setAttribute('aria-pressed',paint===value)
        swatch.style.setProperty('--swatch','#'+value.toString(16).padStart(6,'0'))
        swatch.onclick=()=>{
          paint=value
          for(const node of palette.children)node.setAttribute('aria-pressed',node===swatch)
          preview()
        }
        palette.append(swatch)
      })
    }
    info.innerHTML='<small>'+v.type+' · '+v.spec.mass.toLocaleString('ru')+' кг · '+(saved?'Кузов '+Math.ceil(saved.hp)+'%':g.free?'Свободная игра':'Наличные '+rub(g.money))+'</small>'+
      '<dl>'+datum('0–50 км/ч',decimal(m.accel)+' с')+datum('Торможение¹',decimal(m.wet)+' м')+datum('Разворот²',decimal(m.turn)+' м')+'</dl>'
    const title=point&&!price?'Выйти и забрать машину':active?'Подать к дороге':owned?'Сменить машину':g.free?'Взять бесплатно':'Купить за '+rub(price)
    const absent=point?!atDealer(g,point):g.player.car||g.player.scooter||g.player.passenger||g.room||g.life.wanted||g.enemies.length||g.chase?.active
    const disabled=absent||g.money<price
    actions.innerHTML='<button data-btn="call" '+(disabled?'disabled':'')+'>'+icon('car',21)+(disabled?(absent?'Подача недоступна':'Нужно '+rub(price)):title)+'</button>'+
      (active&&!point?'<div><button data-btn="find">'+icon('map',17)+'На карте</button><button data-btn="service" '+(g.money<850||g.car.hp>=100||g.life.wanted?'disabled':'')+'>'+icon('settings',17)+'Ремонт · 850 ₽</button></div>':'')+
      '<p>¹ В дождь с 50 км/ч. ² Радиус при малой скорости.</p>'
    const call=find('[data-btn=call]')
    call.onclick=()=>{
      if(!price)return order()
      actions.innerHTML='<p class="motor-question">Купить '+escape(label(v))+' за '+rub(price)+'?</p><div><button data-btn="cancel">Отмена</button><button data-btn="accept">'+icon('check',18)+(point?'Купить и выйти':'Купить')+'</button></div>'
      find('[data-btn=cancel]').onclick=()=>show(entry)
      find('[data-btn=accept]').onclick=order
    }
    if(active&&!point){
      find('[data-btn=find]').onclick=()=>{
        ui.close();g.pin={x:g.car.x,z:g.car.z,label:v.name,vehicle:true};g.plan();g.hint('Метка автомобиля добавлена')
      }
      find('[data-btn=service]').onclick=()=>{g.repair();show(v)}
    }
    preview()
  }
  find('.motor-return').onclick=()=>point?ui.close():ui.phone()
  for(const node of ui.layer.querySelectorAll('[data-spin]'))node.onclick=()=>{card.yaw+=Number(node.dataset.spin)*Math.PI*.36;card.schedule()}
  select.onchange=()=>show(vehicleEntry(select.value))
  const next=dir=>show(options[(options.indexOf(entry)+dir+options.length)%options.length])
  find('[data-btn=prevCar]').onclick=()=>next(-1)
  find('[data-btn=nextCar]').onclick=()=>next(1)
  show(entry)
}
