import {icon,escape} from './icons.js'
import {calendar,invitePhotographer,platformSpot,railTitle,stationCall} from './station-frame.js'
import {drawCard,stops,notes} from './story/platform-postcards.js'
import {stationPlan} from './indoors/station-plan.js'
import {showTicket} from './ticket-book.js'
import {totalInk} from './ticket-record.js'
import './station-notebook.css'

const book='Акварель «Палыч»',tape='Кассета «Последний рейс»'
const keys=[book,tape,calendar]
export function notebookStatus(g){
  const n=keys.filter(k=>g.inventory[k]).length
  const m=Object.keys(stops).filter(a=>g.inventory['Открытка · '+a]).length
  return 'Два вокзала · '+n+'/3 · Открытки · '+m+'/4'
}

function progress(g){
  const story=g.stationStories
  const list=[
    [196,'Катя','Яналова, 3',book,[
      'Художница у мольберта на вокзале. Сверните влево к первому ряду кресел.',
      'Катя оставила альбом с красной лентой справа у камеры хранения.',
      'Нашли альбом. Верните его художнице у мольберта.',
      'Катя подарила вам акварель. Папа с термосом. Ради такого портрета он пропустил три автобуса.'
    ],story.rail],
    [2054,'Палыч','Ленинский проспект, 4А',tape,[
      'В левом ряду автовокзала сидит бывший водитель. Он ищет одну старую запись.',
      'Справа от касс жёлтая доска бюро находок. Спросите там о кассете.',
      'Кассета в руках. Палыч ждёт с термосом в левом ряду.',
      'Палыч попросил отнести на выставку копию записи голоса жены на работе.'
    ],story.bus],
    [306,'Выставка «Два вокзала»','Кокшайский проезд, 19',calendar,[
      'В старом автовокзале ждут акварель и кассету.',
      'У портрета слева стоит магнитофон. Включите запись.',
      'У портрета слева стоит магнитофон. Включите запись.',
      'Мама Кати объявляет последний рейс. Междугородный автобус отходит по графику, за дочкой надо успеть в садик.'
    ],g.inventory[book]&&g.inventory[tape]?1:0],
  ]
  return list.map(([id,label,where,key,phrases,stage])=>{
    const done=!!g.inventory[key]
    return {id,label,where,done,note:phrases[done?3:stage||0]}
  })
}
function journalSpot(g,row){
  const d=g.world.doors[row.id]
  if(!d)return
  return {label:row.label,point:d,door:d,b:d.b,type:d.tenants[0].type,
    detail:row.where||d.b.addr,info:row.note,yaw:Math.atan2(-d.nx,d.nz)}
}
function article(q){
  const {id,done,label,note,where}=q
  const route='<button data-station="'+id+'">'+icon('map-pin',16)+'На карте</button>'
  return '<article class="brief"><header><div><small>'+escape(where)+'</small><b>'+escape(label)+'</b></div>'+
    (done?'<i>'+icon('check',18)+'</i>':'')+'</header>'+
    (done&&q.card?'<canvas width="410" height="238" data-card="'+id+'" role="img" aria-label="Открытка · '+escape(label)+'"></canvas>':'')+
    '<p>'+escape(note)+'</p><footer>'+route+'</footer></article>'
}
function exhibition(g){
  const {printShot:pic,forKate:on}=g.stationStories
  if(!g.inventory[calendar])return ''
  const go=on?'На перрон':'Снять для Кати'
  const content=pic?'<img src="'+escape(pic.pic)+'" alt="Поезд с перрона"><p>Ваш снимок висит на выставке справа от касс. Даже если вытеснить его из телефона, в зале он останется.</p>':
    '<p>Кате для выставки нужен поезд. Встаньте на перроне со стороны вокзала. Дождитесь состава и сфотографируйте его сбоку.</p>'+
    '<span>'+stationCall(g.life.trains?.[0])+'</span>'
  return '<article data-train class="brief'+(on?' pick':'')+'"><header><div><small>Фото для Кати</small><b>'+railTitle+'</b></div></header>'+
    content+'<footer>'+(pic?'<button data-station="306">'+icon('map-pin',16)+'На выставку</button>':
    '<button data-start>'+icon('map-pin',16)+go+'</button>'+
    (on?'<button data-cancel>Отложить</button>':''))+'</footer></article>'
}
export function notebook(ui){
  const g=ui.g
  const village=Object.entries(stops).map(([label,id])=>{
    const done=!!g.inventory['Открытка · '+label]
    return {id,label,done,where:'Открытка станции',card:true,note:done?'«'+notes[label]+'»':'Прочитайте открытку на стенде слева от входа.'}
  })
  const all=[...progress(g),...village]
  const header='<div class="press-header"><div><b>'+notebookStatus(g)+'</b></div>'+
    '<p>Катя и Палыч ждут на разных вокзалах. Загляните к ним в любом порядке.</p>'+
    (g.room?'<small>Карту можно открыть с улицы.</small>':'')+'</div>'
  ui.app('Путевые заметки','<div class="press station-book">'+header+
    '<div class="press-tabs"><button data-return>'+icon('back',16)+'Снимки</button><button data-collection>Открытки</button>'+
    '<button data-stamps>'+icon('rail',16)+'Билет · '+totalInk(g.stationStories?.ticket)+'/2</button></div>'+
    exhibition(g)+all.map(article).join('')+'</div>')
  const section=ui.layer.querySelector('.station-book')
  if(!section)return
  section.querySelector('[data-return]').onclick=()=>ui.album()
  section.querySelector('[data-stamps]').onclick=()=>showTicket(ui,()=>notebook(ui))
  section.querySelector('[data-collection]').onclick=()=>section.querySelector('[data-station="1695"]').closest('article').scrollIntoView()
  const shoot=section.querySelector('[data-start]'),cancel=section.querySelector('[data-cancel]')
  if(cancel)cancel.onclick=()=>{
    g.stationStories.forKate=false
    g.save()
    notebook(ui)
  }
  if(shoot)shoot.onclick=()=>{
    const point=platformSpot(g)
    if(!point||!invitePhotographer(g))return
    if(g.room){
      ui.close()
      return g.hint('Сначала выйдите на улицу. Метка перрона в «Путевых заметках».',4400)
    }
    ui.map({label:railTitle,type:'pin',point,yaw:point.yaw,detail:'Яналова, 3 · перрон',
      info:'Дождитесь состава с этой стороны. Наведите камеру на окна вагона.'})
  }
  for(const el of section.querySelectorAll('[data-station]')){
    const row=all.find(q=>q.id===Number(el.dataset.station))
    if(g.room)el.disabled=true
    else el.onclick=()=>ui.map(journalSpot(g,row))
  }
  for(const el of section.querySelectorAll('[data-card]')){
    const d=g.world.doors[Number(el.dataset.card)]
    const t=d.tenants.find(x=>x.type==='station')
    drawCard(el.getContext('2d'),el.width,el.height,stationPlan(d,t),t.name)
  }
}
