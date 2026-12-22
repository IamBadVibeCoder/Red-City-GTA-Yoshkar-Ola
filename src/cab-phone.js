import {offers,collect,cabGrade,needsPickup} from './cab-desk.js'
import {icon,escape} from './icons.js'
import {rub,meters} from './hud.js'
import {paintBase} from './geo/atlas.js'
import './cab-phone.css'

export function preview(g,canvas,job){
  const [a,b]=job.goals
  const p=job.pickup?.[0]||g.location
  const going=!job.clientRide&&g.cabJob&&g.side.step
  const approach=going?[]:job.pickup||g.world.path(p,a)
  const route=going?g.world.path(p,b):job.path||g.world.path(a,b)
  const coords=[p,b,...going?[]:[a],...approach,...route]
  const xs=coords.map(o=>o.x),zs=coords.map(o=>o.z)
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),d=Math.max(...zs)
  const w=canvas.clientWidth,h=canvas.clientHeight
  const v={x:(r+l)/2,z:(d+t)/2,w,h,k:Math.min((w-55)/(r-l+1),(h-42)/(d-t+1),1.6),yaw:0}
  if(v.k<=0)return
  const ratio=Math.min(2,window.devicePixelRatio||1)
  canvas.width=Math.ceil(w*ratio)
  canvas.height=Math.ceil(h*ratio)
  const ctx=canvas.getContext('2d')
  ctx.scale(ratio,ratio)
  paintBase(ctx,g.world,v,true)
  const X=o=>(o.x-v.x)*v.k+w/2,Y=o=>(o.z-v.z)*v.k+h/2
  function trail(line,c,dash){
    if(!line.length)return
    ctx.beginPath()
    for(const o of line)ctx.lineTo(X(o),Y(o))
    ctx.lineJoin=ctx.lineCap='round'
    ctx.strokeStyle='#101215'
    ctx.lineWidth=7
    ctx.stroke()
    ctx.setLineDash(dash);ctx.lineWidth=3.6
    ctx.strokeStyle=c;ctx.stroke()
    ctx.setLineDash([])
  }
  trail(approach,'#9bdbf5',[2,6])
  trail(route,'#ffc450',[])
  function spot(q,c,letter){
    ctx.beginPath();ctx.arc(X(q),Y(q),letter?11.8:5.7,0,Math.PI*2)
    ctx.fillStyle=c;ctx.fill()
    ctx.strokeStyle='#101318';ctx.lineWidth=2;ctx.stroke()
    if(letter){
      ctx.font='bold 14px sans-serif'
      ctx.fillStyle='#141920';ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillText(letter,X(q),Y(q)+1)
    }
  }
  spot(p,'#9bdbf5')
  if(!going&&!job.empty)spot(a,'#fffae7','А')
  if(!job.empty)spot(b,'#ffc450','Б')
}

const stop=(q,mark)=>'<div class="cab-stop"><i>'+mark+'</i><div>'+escape(q.name)+(q.street?'<small>'+escape(q.street)+'</small>':'')+'</div></div>'
export function cabPhone(ui){
  if(!ui.open('cab'))return
  const g=ui.g,stats=g.cabStats,active=g.cabJob
  const list=active?[active]:offers(g)
  const rating=stats.rides?(stats.points/stats.rides).toFixed(2).replace('.',','):'—'
  const root=ui.layer,el=s=>root.querySelector(s)
  root.innerHTML='<section id="cab-work"><header><button aria-label="Вернуться в телефон" data-desk="back">'+icon('back')+'</button>'+
    '<h2>Такси <em>12</em></h2><strong>'+icon('star',16)+rating+'</strong>'+
    '<button data-desk="stats">'+rub(stats.income)+' '+icon('more',18)+'</button>'+
    '<button data-desk="exit" aria-label="Закрыть">'+icon('close',21)+'</button></header>'+
    '<div class="cab-deck"><aside></aside><div class="cab-rhs">'+
    '<canvas aria-label="Предварительный маршрут поездки"></canvas><div class="cab-trip"></div></div></div></section>'
  const aside=el('aside'),trip=el('.cab-trip'),deck=el('.cab-deck'),canvas=el('canvas')
  const bind=(s,fn)=>{const a=el('[data-desk="'+s+'"]');if(a)a.onclick=fn}
  bind('exit',()=>ui.close())
  bind('back',()=>ui.phone())
  const ordered=list.map((j,i)=>{
    const [a,b]=j.goals
    return '<button class="cab-bid" data-bid="'+i+'"><span>'+escape(j.client.name)+'<b>'+rub(j.pay)+'</b></span>'+
      '<span>'+escape(a.name)+'</span><span>'+icon('next',14)+escape(b.name)+'</span>'+
      '<small>'+(active?(g.side.step?'В пути':'На подаче'):'Подача '+meters(j.approach))+' · '+meters(j.meters)+'</small></button>'
  }).join('')
  let selected=0
  function select(index){
    selected=index
    const j=list[index]
    for(const b of aside.querySelectorAll('[data-bid]'))b.ariaPressed=String(+b.dataset.bid===index)
    if(!j){trip.innerHTML='<p>Выберите точку ближе к дороге.</p>';return}
    const [a,b]=j.goals
    trip.innerHTML='<div class="cab-via">'+stop(a,'А')+stop(b,'Б')+'</div><div class="cab-terms">'+
      '<small>'+meters(j.meters)+(j.peak?' · повышенный тариф':'')+' · '+rub(j.pay)+'</small>'+
      '<button class="cab-accept" data-desk="take">'+(active?'Продолжить':needsPickup(g)?'Взять с подачей':'Взять заказ')+icon('next',18)+'</button></div>'
    preview(g,canvas,j)
    bind('take',()=>{
      if(active){ui.close();return}
      if(g.side){g.hint('Сначала завершите или отложите текущий заказ');return}
      if(!collect(g,j)){g.hint('Выйдите на улицу и снимите розыск');return}
      ui.close();g.hint(g.pin?.vehicle?'Автомобиль отмечен на карте':g.goal.label,3200)
    })
  }
  function showOrders(){
    aside.innerHTML='<h3>'+(active?'Ваш заказ':'Рядом с вами')+'</h3>'+ordered+
      (active?'<p>'+(g.side.step?'Оценка в пути · '+cabGrade(g)+' из 5':'Остановитесь рядом с пассажиром.')+'</p>'+
        '<button class="cab-drop" data-desk="drop">Отменить заказ</button>':
        '<button class="cab-more" data-desk="next">'+icon('refresh',17)+' Другие заказы</button>')+
      '<p>Своя легковая машина. Если вы пешком, подадим её к дороге. За аккуратную езду дают чаевые.</p>'
    for(const b of aside.querySelectorAll('[data-bid]'))b.onclick=()=>select(+b.dataset.bid)
    bind('next',()=>{stats.turn++;cabPhone(ui)})
    bind('drop',()=>{
      if(g.player.car&&Math.abs(g.player.car.speed)>.61)return g.hint('Сначала остановитесь для высадки')
      g.setSide(null)
      ui.close()
      g.hint('Заказ отменён')
    })
    select(selected)
  }
  showOrders()
  const observer=new ResizeObserver(()=>{if(list[selected])preview(g,canvas,list[selected])})
  observer.observe(canvas)
  ui.cleanup=()=>observer.disconnect()
  bind('stats',()=>{
    const opened=deck.classList.toggle('cab-history')
    if(!opened){showOrders();return}
    aside.innerHTML='<h3>Мои поездки · '+stats.rides+'</h3><div class="cab-summary">Получено '+rub(stats.income)+
      '<small>Из них чаевых '+rub(stats.tips)+'</small></div>'+
      stats.log.map(row=>'<p><b>'+escape(row.who)+' · '+rub(row.paid)+' · '+row.grade+' из 5</b><br>'+escape(row.to)+'</p>').join('')+
      '<button class="cab-more" data-desk="history">'+icon('back',16)+' К заказам</button>'
    bind('history',()=>el('[data-desk="stats"]').click())
  })
}
