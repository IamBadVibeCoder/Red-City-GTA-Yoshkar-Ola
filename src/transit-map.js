import {icon,escape} from './icons.js'
import {connections,searchTrips} from './life/connections.js'
import {beginTrip,cancelTrip,activeTrip,riding}from './life/journey.js'
import {paintJourney,paintActiveRide,paintLines} from './transit-ink.js'
import {passage} from './life/timetable.js'
import {gap} from './life/math.js'
import './transit-map.css'

const metres=m=>m<.75?'рядом':m>=1000?(m/1e3).toFixed(1).replace('.',',')+' км':Math.max(1,Math.round(m))+' м'
const title=line=>line.shuttle?'Маршрутка':line.bus?'Автобус':'Троллейбус'
const number=line=>'<b class="journey-tag '+(line.shuttle?'shuttle':line.bus?'bus':'trolley')+'">'+escape(line.ref)+'</b>'
const busLabel=r=>number(r.line)+'<small>'+escape(r.from.next)+'</small>'
function timing(life,line,stop){
  const info=passage(life,line,stop)
  if(!info)return ''
  return '<small class="journey-hours">'+(info.open?info.timetable:info.next?info.when+' · '+info.next:'Рейсов нет')+'</small>'
}
const planName=plan=>plan.transfer?'С пересадкой':'Без пересадок'
const serviceName=r=>r.from.stop.name+' → '+r.to.stop.name
const rideSummary=plan=>plan.legs.filter(r=>r.kind==='ride').map(r=>number(r.line)).join(icon('next',13))
const closed=g=>!g.life||g.life.wanted||g.player.hidden||g.player.passenger||g.player.car||
  g.player.boat||g.player.wheelPass||g.player.scooter||g.player.swimming||g.player.terrace||g.chase

function choiceButton(plan,i,choice){
  return '<button data-choice="'+i+'" aria-pressed="'+(i===choice)+'" aria-label="'+
    escape(planName(plan)+' · '+plan.legs.filter(l=>l.line).map(serviceName).join(' · '))+'">'+
    '<span>'+rideSummary(plan)+'</span><small>'+icon('feet',12)+metres(plan.walking)+'</small></button>'
}
function segment(plan,leg,i,live){
  const extra=i<live?' done':i===live?' current':''
  if(leg.kind==='walk'){
    const end=plan.legs[i+1]?.from.stop.name||plan.end.label||'Метка на карте'
    const label=leg.distance<8&&plan.legs[i+1]?(i?'Пересадка здесь':'Вы рядом'):
      leg.distance<5?'Цель у остановки':
        (i>0&&i<plan.legs.length-1?'Пересадка · ':'Пешком · ')+metres(leg.distance)
    return '<button data-section="'+i+'" class="journey-leg foot'+extra+'"><span>'+icon('feet',17)+
      '</span><span><b>'+escape(end)+'</b><small>'+label+'</small></span></button>'
  }
  return '<button data-section="'+i+'" class="journey-leg ride'+extra+'"><span>'+number(leg.line)+'</span>'+
    '<span><b>До «'+escape(leg.to.stop.name)+'»</b><small>'+title(leg.line)+' · '+(leg.stops.length-1)+
    ' ост.</small>'+(leg.stops.length>2?'<small>Через «'+escape(leg.from.next)+'»</small>':'')+'</span></button>'
}

function fit(points,v,center,network=false){
  let x=Infinity,z=Infinity,x1=-Infinity,z1=-Infinity
  for(const p of points){
    x=Math.min(x,p.x);z=Math.min(z,p.z)
    x1=Math.max(x1,p.x);z1=Math.max(z1,p.z)
  }
  if(!Number.isFinite(x))return
  const w=Math.max(110,v.w-(network?48:137)),h=Math.max(110,v.h-(network?76:122))
  center({x:(x+x1)/2,z:(z+z1)/2},Math.min(1.28,w/Math.max(1,x1-x),h/Math.max(1,z1-z)))
}

export function tripButton(state,to){
  if(closed(state)||!to||to.vehicle||to.service||gap(to,state.player)<156)return ''
  return '<button data-action="transit">'+icon('bus',19)+'Общественный транспорт</button>'
}

export function mountTrips(panel,state,actions,v,center,draw){
  const life=state.life
  const sheet=document.createElement('section')
  sheet.className='journey'
  sheet.hidden=true
  sheet.setAttribute('aria-label','Общественный транспорт')
  panel.querySelector('aside').append(sheet)
  const openButton=document.createElement('button')
  openButton.className='journey-toggle'
  openButton.title='Общественный транспорт'
  openButton.ariaLabel=openButton.title
  openButton.innerHTML=icon('bus',21)+'<span>Транспорт</span>'
  panel.querySelector('.rc-view').append(openButton)
  let mode=null,plans=[],choice=0,live=null,marker=null,line=null,dots=[],graph=null
  let pending=0
  const origin={x:state.player.x,z:state.player.z}
  const pin=state.pin||state.goal
  const find=name=>sheet.querySelector(name)
  function show(title,body,foot=''){
    panel.classList.add('journey-mode')
    sheet.hidden=false
    openButton.setAttribute('aria-pressed','true')
    sheet.innerHTML='<header><button data-ride="back" aria-label="Назад">'+icon('back',20)+'</button>'+
      '<strong>'+escape(title)+'</strong><button data-ride="network" title="Схема маршрутов" aria-label="Схема маршрутов">'+
      icon('map',20)+'</button></header><section class="journey-main">'+body+'</section>'+
      (foot?'<footer>'+foot+'</footer>':'')
  }
  function hide(){
    if(!mode)return
    cancelAnimationFrame(pending)
    panel.classList.remove('journey-mode')
    sheet.hidden=true
    openButton.setAttribute('aria-pressed','false')
    mode=live=line=null
    dots=[]
    draw()
  }
  function showPlan(index=0){
    choice=index
    mode='plan'
    const plan=plans[index]
    const current=live?.index??-1
    const bill=live?plan.legs.filter((r,i)=>i>current&&r.kind==='ride').length*40:plan.fare
    const short=Number.isFinite(state.money)&&state.money<bill
    const note=short?'Баланс '+Math.floor(state.money)+' ₽ · Не хватает на весь путь':
      bill>0?(bill>40?'Две посадки по 40 ₽. Оплата вручную.':'Посадка вручную за 40 ₽.'):'Проезд оплачен'
    show(live?'Ваша поездка':'Транспорт',
      (plans.length>1?'<div class="journey-options">'+plans.map((p,i)=>choiceButton(p,i,index)).join('')+'</div>':'')+
      '<button data-ride="fit" class="journey-fit">'+
        '<b>'+planName(plan)+'</b><span>'+metres(plan.metres)+' · '+plan.stops+' ост.</span>'+icon('full',15)+'</button>'+
      '<div class="journey-legs">'+plan.legs.map((l,i)=>segment(plan,l,i,current)).join('')+'</div>',
      '<p class="'+(short?'low':'')+'">'+note+'</p>'+
      (live?'<button data-ride="resume" class="journey-primary">Продолжить</button>'+
        '<button data-ride="cancel" class="journey-stop">Отменить путь · Оставить метку</button>':
        '<button data-ride="start" class="journey-primary">'+icon('nav',16)+'Начать путь · '+bill+' ₽</button>'))
    if(live)find('.current')?.scrollIntoView?.({block:'center'})
    fit(plan.legs.slice(Math.max(0,current)).flatMap(l=>l.path),v,center)
  }
  function pickDestination(p){
    if(!p||closed(state))return network()
    marker={x:p.x,z:p.z,label:p.label||p.name||'Метка на карте'}
    mode='finding'
    show('Транспорт','<p>Ищем остановки и пересадки…</p>')
    const search=searchTrips(life,origin,marker)
    function process(){
      if(mode!=='finding'||!sheet.isConnected)return
      const begin=performance.now()
      let result
      do result=search.next()
      while(!result.done&&performance.now()-begin<9)
      if(!result.done){pending=requestAnimationFrame(process);return}
      plans=result.value
      live=null
      if(plans.length)return showPlan(0)
      mode='none'
      show('Транспорт','<p>До «'+escape(marker.label)+'» сейчас нет подходящих рейсов с одной пересадкой или без неё.</p>'+
        '<p>Здесь можно проверить схему или вернуться к обычному маршруту.</p>',
        '<button data-ride="network" class="journey-primary">'+icon('map',17)+'Схема маршрутов</button>'+
        '<button data-ride="plain" class="journey-stop">Обычный маршрут</button>')
      draw()
    }
    cancelAnimationFrame(pending)
    pending=requestAnimationFrame(process)
  }
  function now(){
    live=activeTrip(state)
    if(!live)return network()
    plans=[live.plan]
    marker=live.pin
    showPlan(0)
  }
  function routeButton(l,i){
    const duplicate=graph.lines.some(o=>o!==l&&o.ref===l.ref)
    let around=''
    if(l.ref==='30К'){
      around='<span aria-hidden="true">'+(l.direction.includes('Маковая')?'М':'Ч')+'</span>'
    }else if(duplicate){
      const winding=l.sections.reduce((area,p,j,list)=>{
        const next=list[(j+1)%list.length]
        return area+p.x*next.z-p.z*next.x
      },0)
      around='<span aria-hidden="true">'+(winding>0?'↻':'↺')+'</span>'
    }
    const label=escape(title(l)+' '+l.ref+(l.direction?' '+l.direction:''))
    return '<button data-line-index="'+i+'" aria-pressed="'+(line===l)+'" aria-label="'+label+
      '" title="'+label+'">'+number(l)+around+'</button>'
  }
  function network(index=-1){
    mode='lines'
    graph??=connections(life)
    line=graph.lines[index]
    const plan=activeTrip(state)
    const stop=line&&line.stops
    const items=graph.lines.map(routeButton)
    const buttons=match=>graph.lines.filter(match).sort((a,b)=>
      parseInt(a.ref.replace(/^М/,''))-parseInt(b.ref.replace(/^М/,'')))
      .map(row=>items[graph.lines.indexOf(row)]).join('')
    const list=stop?stop.map((s,i)=>'<button data-place="'+i+'" class="journey-station"><small>'+
      (i+1)+'</small>'+escape(s.name)+timing(life,line,s)+'</button>').join(''):''
    const content=line?
      '<button data-ride="network" class="journey-all">'+icon('back',15)+'Все маршруты</button>'+
      '<p class="journey-branch">'+escape(line.direction||stop[0].name+' · '+stop[Math.floor(stop.length/2)].name)+'</p>'+
      '<section class="journey-stations">'+list+'</section>':
      '<div class="journey-key"><span>Троллейбус</span><span>Автобус</span><span>Маршрутка</span></div>'+
      '<div class="journey-grid">'+
      '<h3>Троллейбусы</h3>'+buttons(l=>!l.bus)+
      '<h3>Автобусы</h3>'+buttons(l=>l.bus&&!l.shuttle)+
      '<h3>Маршрутки</h3>'+buttons(l=>l.shuttle)+'</div>'+
      '<p>Выберите номер или остановку. Стрелки показывают направление кольцевых маршрутов. У 30К буквы М и Ч обозначают Маковую и Черепанова. Серые точки — остановки без рейсов в игре.</p>'
    show(line?title(line)+' № '+line.ref:'Схема маршрутов',content+
      (!plan&&closed(state)?'<p>Начать новый путь можно пешком вне погони.</p>':''),
      plan?'<button data-ride="now" class="journey-primary">Ваша поездка</button>':
      pin&&!closed(state)?'<button data-ride="to" class="journey-primary">До '+(state.pin?'метки':'цели задания')+'</button>':
      '<button data-ride="back" class="journey-primary">К выбору места</button>')
    fit(line?line.sections:life.world.stops,v,center,true)
  }
  function platformService(e,rows){
    const same=rows.some(o=>o.line!==e.line&&o.line.ref===e.line.ref&&o.next===e.next)
    const details=same&&e.line.direction?e.next+' · '+e.line.direction:e.next
    return '<button data-line-index="'+graph.lines.indexOf(e.line)+'" class="journey-service">'+
      number(e.line)+'<small>'+escape(details)+'</small>'+timing(life,e.line,e.stop)+icon('next',15)+'</button>'
  }
  function stopInfo(entry){
    if(!entry)return
    mode='stop'
    marker={...entry.wait,label:entry.stop.name}
    const rows=graph.byPlatform.get(entry.platform)||[]
    show('Остановка','<h2>'+escape(entry.stop.name)+'</h2>'+
      (!rows.length?'<p>Здесь пока нет рейсов в игре.</p>':'')+
      rows.map(e=>platformService(e,rows)).join(''),
      !closed(state)&&gap(origin,marker)>155?'<button data-ride="station" class="journey-primary">До этой остановки</button>':
      '<button data-ride="network" class="journey-primary">Схема маршрутов</button>')
    center(entry.wait,.79)
  }
  function back(){
    if(mode==='stop')return network(graph.lines.indexOf(line))
    if(mode==='lines'&&line)return network()
    hide()
  }
  const commands={
    back,network:()=>network(),now,to:()=>pickDestination(pin),station:()=>pickDestination(marker),
    fit:()=>fit(plans[choice].legs.flatMap(l=>l.path),v,center),
    resume:()=>actions.close(),
    cancel:()=>{
      const pin={...state.pin}
      delete pin.transit
      cancelTrip(life)
      actions.pin(pin)
      actions.close()
    },
    plain:()=>{cancelTrip(life);actions.pin(marker);actions.close()},
    start:()=>{
      const pin={...marker}
      if(!beginTrip(life,plans[choice],pin,state.player))return
      actions.pin(pin)
      actions.close()
    }
  }
  sheet.onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    e.stopPropagation()
    const {ride,choice:i,section:j,lineIndex,place}=button.dataset
    if(ride)commands[ride]?.()
    else if(i!=null)showPlan(+i)
    else if(j!=null)fit(plans[choice].legs[+j].path,v,center)
    else if(lineIndex!=null)network(+lineIndex===graph.lines.indexOf(line)?-1:+lineIndex)
    else if(place!=null)stopInfo(graph.byLine.get(line)?.[+place])
  }
  openButton.onclick=()=>mode?hide():activeTrip(state)?now():network()
  if(activeTrip(state))openButton.classList.add('ongoing')
  return {
    select:pickDestination,
    at(platform){
      graph??=connections(life)
      const entries=graph.byPlatform.get(platform)||[]
      const numbers=[...new Set(entries.map(e=>e.line.ref))].join(' · ')
      const destinations=new Map()
      for(const row of entries)destinations.set(row.next,(destinations.get(row.next)||0)+1)
      const [next]=[...destinations.keys()].sort((a,b)=>destinations.get(b)-destinations.get(a))
      const via=[...new Set(entries.filter(row=>row.next===next).map(row=>row.line.ref))]
      const short=via.slice(0,2).join(', ')+(via.length>2?'…':'')
      return {numbers,next,short,show:()=>stopInfo(entries[0])}
    },
    reset:hide,
    active:()=>!!mode,
    tap(p){
      if(mode!=='lines')return false
      let nearest=null,best=21
      for(const q of dots){
        const d=Math.hypot(p.x-q.x,p.y-q.y)
        if(d<best){nearest=q;best=d}
      }
      if(!nearest)return false
      stopInfo(nearest.entry)
      return true
    },
    paint(ctx,selection){
      if(mode==='lines'||mode==='stop'){
        dots=paintLines(ctx,v,graph,line,state.player)
        return mode==='stop'?marker:state.player
      }
      if(mode==='plan')return paintJourney(ctx,v,plans[choice],live,false,state.player)
      if(!selection)return paintActiveRide(ctx,state,v,false)
    }
  }
}
