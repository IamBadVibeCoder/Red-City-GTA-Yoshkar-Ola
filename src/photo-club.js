import {icon,escape} from './icons.js'
import {cardPlace,filled,startCard,stopCards} from './postcards.js'
import {briefs,cardLabels} from './story/cards.js'
import './photo-club.css'

export function competition(ui){
  const g=ui.g,c=g.cards,count=filled(g),done=count===cardLabels.length
  const head='<div class="press-header"><div><b>Городской фотоконкурс</b><strong>'+count+' / 12</strong></div>'+
    '<progress aria-label="Готовые снимки" value="'+count+'" max="12"></progress>'+
    '<p>'+(done?'Номер вышел. Все двенадцать снимков на месте. Гонорар за серию переведён.':
      'Выберите задание. Камера будет засчитывать все темы в любом порядке. За место платят 250 ₽, за транспорт 450 ₽. Дождь или ночь добавят 100 ₽. За всю серию ещё 2 400 ₽.')+'</p>'+
    (done?'':'<small>Снимки увидят только персонажи в вашей игре.</small>')+'</div>'
  const one=id=>{
    const [label,where,hint,answer]=briefs[id]
    const entry=c.book[id],place=cardPlace(id),chosen=c.focus===id
    const location='<small>'+escape(where)+'</small>'
    const receipt=entry?'<img alt="'+escape(label)+'" src="'+escape(entry.pic)+'">'+
      '<span>Света, редакция</span><p>'+escape(answer)+'</p>':''
    return '<article data-brief="'+id+'" class="brief'+(chosen?' pick':'')+'">'+
      '<header><div>'+location+'<b>'+escape(label)+'</b></div>'+
      (entry?'<i>'+icon('check',16)+' '+entry.paid+' ₽</i>':chosen?'<i>Выбрано</i>':'')+'</header>'+
      (entry?receipt:'<p>'+escape(hint)+'</p><footer>'+
      (place?'<button data-spot>'+icon('map-pin',17)+'На карте</button>':'')+
      '<button data-start>'+icon(chosen?'camera':'flag',18)+(chosen?'Камера':'Выбрать')+'</button></footer>')+'</article>'
  }
  const rank=id=>c.book[id]?2:c.focus===id?0:1
  const ordered=[...cardLabels].sort((a,b)=>rank(a)-rank(b))
  ui.app(g.blues?'В объективе 12':'Между рейсами','<div class="press">'+head+
    '<div class="press-tabs"><button data-album>'+icon('back',16)+'Снимки</button>'+
    (c.active?'<button data-clear>Приостановить</button>':'')+'</div>'+
    ordered.map(one).join('')+'</div>')
  const section=ui.layer.querySelector('.press')
  section.querySelector('[data-album]').onclick=()=>ui.album()
  const clear=section.querySelector('[data-clear]')
  if(clear)clear.onclick=()=>{stopCards(g);competition(ui)}
  for(const a of section.querySelectorAll('[data-brief]')){
    const id=a.dataset.brief,spot=a.querySelector('[data-spot]'),start=a.querySelector('[data-start]')
    if(!start)continue
    if(spot)spot.onclick=()=>{
      if(g.room)return g.hint('Сначала выйдите на улицу')
      if(startCard(g,id))ui.map(cardPlace(id))
    }
    start.onclick=()=>{
      if(c.focus===id){
        ui.close()
        g.openCamera()
      }else if(startCard(g,id)){
        ui.close()
        g.hint(briefs[id][0]+' · '+briefs[id][1],3200)
      }
    }
  }
}
