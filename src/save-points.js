import {getPoint,keepPoint} from './storage.js'
import {otherSession} from './save-session.js'
import {escape} from './icons.js'
import {panel} from './panel.js'
import {warmRooms} from './venue-loader.js'
import {warmSalon,look} from './barber.js'

const dates=new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
const where=(game,slot)=>slot.interior?.name||game.world.location(slot.location.x,slot.location.z).street||'Йошкар-Ола'
const modes={explore:'Свободная игра',story:'Кокшага Блюз',wedding:'Горько!'}
const titles={manual:'Ручное сохранение',before:'До загрузки',upgrade:'До обновления',upgrade23:'До версии 23'}
function summary(g,record){
  const p=record.slot
  const t=dates.format(record.time)
  return [t,where(g,p),Math.floor(p.money||0).toLocaleString('ru-RU')+' ₽'].map(escape).join(' · ')
}
export async function saveNow(game,button){
  button.disabled=true
  const title=button.querySelector('span')
  title.textContent='Сохраняем…'
  const saved=game.save()
  const manual=saved&&await keepPoint(game.phase,'manual',game.runs[game.phase]).catch(()=>false)
  if(!button.isConnected)return
  title.textContent=manual?'Сохранено':saved?'Только автосохранение':'Сохранить не удалось'
  const status=manual?(game.raid?'У выхода':'Точка возврата создана'):'Проверьте место в браузере'
  const detail=button.querySelector('small')||button.appendChild(document.createElement('small'))
  detail.textContent=status
  button.disabled=false
}

export async function loadPoints(ui,action){
  const g=ui.g,mode=g.phase,root=ui.layer
  const close=()=>ui.pause()
  const find=name=>root.querySelector('[data-btn="'+name+'"]')
  const redraw=body=>panel(root,modes[mode],body,close)
  const back=()=>action('stay','back','Назад')
  redraw('<p class="note" data-point-wait>Загружаем список…</p>'+back())
  find('stay').onclick=close
  const wait=root.querySelector('[data-point-wait]')
  const slots=(await Promise.all(['manual','before','upgrade23','upgrade'].map(k=>getPoint(mode,k)))).filter(Boolean)
  if(!wait.isConnected||mode!==g.phase)return
  const note=slots.length?'Автосохранение работает отдельно. Перед возвратом игра запомнит текущее положение.':'Нажмите «Сохранить сейчас» в паузе, чтобы создать точку возврата для этого режима. Автосохранение работает отдельно.'
  redraw('<p class="note">'+note+'</p>'+slots.map(p=>action('load-'+p.kind,'hard-drive',titles[p.kind],dates.format(p.time))+
    '<p class="note">'+escape(where(g,p.slot))+' · '+Math.floor(p.slot.money||0).toLocaleString('ru-RU')+' ₽</p>').join('')+back())
  find('stay').onclick=close
  for(const record of slots)find('load-'+record.kind).onclick=()=>{
    redraw('<p class="note">'+summary(g,record)+'</p><p class="note" data-point-status>Загрузить эту точку? Текущий прогресс в этом режиме попадёт в «До загрузки». Остальные режимы сохранятся.</p>'+
      action('apply-point','undo','Загрузить')+action('stay','back','Отмена'))
    find('stay').onclick=()=>loadPoints(ui,action)
    const apply=find('apply-point'),status=root.querySelector('[data-point-status]')
    apply.onclick=async()=>{
      apply.disabled=true
      status.textContent='Готовим точку возврата…'
      const slot=record.slot
      try{
        if(slot.interior||slot.suite)await warmRooms()
        if(Object.values(look(slot.barber)).some(Boolean))await warmSalon()
        if(!apply.isConnected||mode!==g.phase||otherSession())return
        if(!g.save()||!await keepPoint(mode,'before',g.runs[mode]))throw Error('save')
      }catch(err){
        apply.disabled=false
        status.textContent=err.message==='save'?'Не хватает места для копии. Загрузка отменена, текущая игра продолжается.':'Не удалось подготовить загрузку. Текущая игра не изменена.'
        return
      }
      if(!apply.isConnected||mode!==g.phase||otherSession())return
      // Only local records produced by this client can be loaded. Change
      // a single mode, preserving all other campaigns and the manual point.
      const current=g.runs,restored={...current,[mode]:slot}
      try{
        g.load(mode==='explore',restored,mode==='wedding',true)
        ui.close()
        g.hint('Загружено · '+where(g,slot))
      }catch{
        g.load(mode==='explore',current,mode==='wedding',true)
        ui.close()
        g.hint('Сохранение не открылось. Возвращаемся в текущую игру.')
      }
    }
  }
}
