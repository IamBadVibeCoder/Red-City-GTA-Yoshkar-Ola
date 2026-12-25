import {profileHTML,reliefCaption} from './relief-map.js'
import {venueHours} from './opening-hours.js'
import {businessPins,drawBusiness} from './business-map.js'
import {stopPins,drawStop} from './stop-map.js'
import {platforms} from './rail-map.js'
import {courseStatus} from './training.js'
import {bridgeAt} from './bridge-map.js'
import {monumentFor} from './monuments.js'
import {lanes} from './service-route.js'
import {mountTrips,tripButton} from '../transit-map.js'
import {paintActiveRide} from '../transit-ink.js'
import {radarCovered,radarView} from './radar.js'
import {addressDoors,clusterView,houseGates,paintPins} from './choose-entry.js'
import {filters,nearby} from './outings.js'
import { icon, escape } from '../icons.js'
import { Search, Mountain, createElement } from 'lucide'
import { contains, dist } from './index.js'
import { paintBase, paintLabels, paintOverlay, scaleText } from './atlas.js'
import { category, directory, doorOccupant, formatDistance, search, targetFor } from './places.js'
import './map.css'

const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const target = (item, type) => ({point:item, type, label:item.label||category(type)})
const symbol = type => ({
  monument:'storylog',memorial:'storylog',artwork:'storylog',
  fuel:'fuel',car_wash:'rain',events_venue:'sky',hairdresser:'user',residential:'home',clothes:'bag',shoes:'bag',pier:'rescue',beach:'sky',wheel:'sun',gallery:'camera',cinema:'film',museum:'storylog',theatre:'star',hotel:'home',
  goal:'flag', pin:'map-pin', car:'car', bank:'bank', pawnbroker:'money', pharmacy:'medic',clinic:'medic',doctors:'medic',hospital:'medic',
  town:'map', city:'map', village:'map', hamlet:'map', building:'home',
  bridge:'map-pin',autodrome:'car',platform:'rail',street:'nav', square:'map', stop:'bus', police:'shield',
})[type] || 'shop'

function resize(canvas,w,h) {
  const scale = clamp(window.devicePixelRatio || 1,1,2)
  const width = Math.round(w*scale),height=Math.round(h*scale)
  if (canvas.width!==width || canvas.height!==height) {
    canvas.width=width
    canvas.height=height
  }
  const ctx=canvas.getContext('2d')
  ctx.setTransform(scale,0,0,scale,0,0)
  return ctx
}

export class CityMap {
  constructor(world) {
    this.w=world
  }

  // Cache a larger unrotated patch. Turning the camera rotates the cached
  // image, while the route, player and patrols continue updating each frame.
  radar(canvas,state) {
    const size = Math.min(canvas.clientWidth,canvas.clientHeight)
    if (!size) return
    const time=performance.now()
    const ctx = resize(canvas,size,size)
    if (time-this.lastRadar<33 && this.output===canvas) return
    this.output=canvas
    this.lastRadar=time
    const v=this.view=radarView(this.view,state,size)
    const {x,z}=v
    if (!radarCovered(this.patch,v)) {
      this.patch={...v,w:Math.ceil(size*1.52),h:Math.ceil(size*1.52),yaw:0}
      this.image??=document.createElement('canvas')
      paintBase(resize(this.image,this.patch.w,this.patch.h),this.w,this.patch,true)
    }
    const p=this.patch, r=size/2
    ctx.clearRect(0,0,size,size)
    ctx.save()
    ctx.beginPath()
    ctx.arc(r,r,r-.5,0,2*Math.PI)
    ctx.clip()
    ctx.save()
    ctx.translate(r,r)
    ctx.rotate(-v.yaw)
    const side=p.w*v.k/p.k
    ctx.drawImage(this.image,(p.x-x)*v.k-side/2,(p.z-z)*v.k-side/2,side,side)
    ctx.restore()
    if(!state.practice&&!state.player.rail&&!v.arrived&&!state.enemies?.length){
      const pins=businessPins(this.w,v,true,null,this.radarCache??={})
      const stops=stopPins(this.w,v,true)
      for(const pin of pins){
        if(!stops.some(o=>(o.x-pin.x)**2+(o.y-pin.y)**2<16**2))drawBusiness(ctx,pin,size<130?7.4:8.2)
      }
      for(const pin of stops)drawStop(ctx,pin,size<130?7.4:8.2)
    }
    const rideTarget=paintActiveRide(ctx,state,v,true)
    paintOverlay(ctx,state,v,true,rideTarget,rideTarget?[]:null)
    ctx.beginPath()
    ctx.arc(r,r,r-1,0,2*Math.PI)
    ctx.lineWidth=2
    ctx.strokeStyle=state.life?.wanted?'#ff5747':'#ffffff65'
    ctx.stroke()
    ctx.restore()
  }

  open(container,state,actions) {
    const world=this.w
    const panel=document.createElement('section')
    panel.className='rc-atlas'
    panel.ariaLabel='Карта города'
    const tool = (id,name,title) => '<button data-action="'+id+'" title="'+title+'" aria-label="'+title+'">'+
      (name.length===1 ? name : icon(name,21))+'</button>'
    panel.innerHTML=
      '<aside>'+
        '<header>'+icon('map-pin',19)+'<b>Йошкар-Ола</b><span>'+String(world.areaKm2).replace('.',',')+' км²</span></header>'+
        '<label>'+createElement(Search,{width:19,height:19,'aria-hidden':'true'}).outerHTML+'<input type="search" enterkeyhint="search" autocomplete="off" placeholder="Поиск на карте" aria-label="Адрес или место"></label>'+
        '<div class="rc-results"></div>'+
        '<div class="rc-picked" hidden></div>'+
      '</aside>'+
      '<div class="rc-view"><canvas aria-label="Карта улиц"></canvas>'+
        '<div class="rc-top">'+tool('close','close','Закрыть карту')+'</div>'+
        '<div class="rc-controls">'+tool('plus','+','Приблизить')+tool('minus','−','Отдалить')+
        tool('all','full','Вся карта')+tool('here','gps','Где я')+'</div>'+
        '<button class="rc-height-switch" data-action="relief" aria-pressed="false" aria-label="Рельеф" title="Рельеф">'+
          createElement(Mountain,{width:20,height:20,'aria-hidden':'true'}).outerHTML+'<span>Рельеф</span></button>'+
        '<div class="rc-height" hidden></div><div class="rc-scale"></div>'+
        '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap · ODbL</a>'+
      '</div>'
    container.append(panel)
    const find=selector=>panel.querySelector(selector)
    const canvas=find('canvas'), input=find('input')
    const results=find('.rc-results'), picked=find('.rc-picked'), scale=find('.rc-scale')
    const v={x:state.player.x,z:state.player.z,w:1,h:1,k:.8,yaw:0}
    const ext=world.extent
    const fingers=new Map()
    let pending=0, ctx, selection=null, route=null, hits=[], tap=null, low=.01
    let disposed=false,choice=null,group=null,pins=[],fromEntries=false,entryScroll=0
    const local=e=>{
      const r=canvas.getBoundingClientRect()
      return {x:e.clientX-r.left,y:e.clientY-r.top}
    }
    const worldPoint=p=>({x:v.x+(p.x-v.w/2)/v.k,z:v.z+(p.y-v.h/2)/v.k})
    const repaint=()=>{
      pending=0
      if (disposed || !ctx) return
      if(v.relief)find('.rc-height').textContent=reliefCaption(v,selection,world)
      paintBase(ctx,world,v)
      const railMap=filters[choice]?.[1]==='rail'&&!selection&&!trips.active()&&!group?.listing
      const stations=railMap||!trips.active()&&!group?.listing&&(selection?.platform||state.player.rail)?platforms(world):null
      hits=group?.listing||trips.active()||railMap||stations&&v.k<.4?[]:paintLabels(ctx,world,v,selection||state.pin,choice&&!selection?filters[choice]:null)
      const rideTarget=trips.paint(ctx,selection)
      if(rideTarget===state.player)paintOverlay(ctx,{player:state.player,life:state.life},v,false,null,[])
      else hits.unshift(...paintOverlay(ctx,state,v,false,rideTarget||selection,rideTarget?[]:route,stations))
      pins=group?.listing?paintPins(ctx,v,group.entries,group.current):[]
      const [text,width]=scaleText(v)
      scale.textContent=text
      scale.style.width=width+'px'
    }
    const draw=()=>{
      if (!pending) pending=requestAnimationFrame(repaint)
    }
    function layout() {
      v.w=canvas.clientWidth
      v.h=canvas.clientHeight
      if (!v.w||!v.h) return
      low=Math.min(v.w/(ext.right-ext.left),v.h/(ext.bottom-ext.top))*.94
      ctx=resize(canvas,v.w,v.h)
      if(group?.listing)Object.assign(v,clusterView(group.entries,v.w,v.h))
      draw()
    }
    const observer=new ResizeObserver(layout)
    observer.observe(canvas)
    function transform(origin,to,zoom) {
      const point=worldPoint(origin)
      v.k=clamp(v.k*zoom,low,7)
      v.x=clamp(point.x-(to.x-v.w/2)/v.k, ext.left, ext.right)
      v.z=clamp(point.z-(to.y-v.h/2)/v.k, ext.top, ext.bottom)
      draw()
    }
    function center(point,scale) {
      v.x=point.x
      v.z=point.z
      v.k=clamp(scale,low,7)
      draw()
    }
    const trips=mountTrips(panel,state,actions,v,center,draw)
    const side=type=>{
      picked.hidden=type!=='selected'
      results.hidden=!picked.hidden
    }
    const reset=()=>{
      trips.reset()
      selection=route=group=null
      fromEntries=false
      side('results')
      draw()
    }
    function entranceList(revisit=false){
      if(!group)return
      input.blur()
      selection=route=null
      group.listing=true
      fromEntries=false
      const {entries,origin,current,gates,doors}=group
      const approx=entries.some(e=>e.door?.porch?.estimated)
      picked.innerHTML='<button data-action="back">'+icon('back',17)+'Назад</button>'+
        '<div class="rc-entries">'+(gates.length?'<div class="rc-building-tabs">'+
          '<button data-access="doors" aria-pressed="'+(entries===doors)+'">Входы · '+doors.length+'</button>'+
          '<button data-access="gates" aria-pressed="'+(entries===gates)+'">Въезды · '+gates.length+'</button></div>':
          '<h3>Входы · '+entries.length+'</h3>')+
        '<h2>'+escape(origin.b.addr||origin.b.name||'Выберите вход')+'</h2>'+
        (entries===gates?'<p>Стрелки показывают проезды во двор. Под арками можно проехать в обе стороны.</p>':
          '<p>Буквы обозначают точки на карте.'+(approx?' Часть входов указана примерно.':'')+'</p>')+
        entries.map((e,i)=>'<button data-entry="'+i+'"'+(e===current?' aria-current="true"':'')+'>'+
          '<i'+(e.type==='residential'?' class="flat"':e.line?' class="gate"':'')+'>'+e.tag+'</i><span>'+escape(e.label)+
          '<small>'+escape(e.detail)+'</small></span>'+icon('next',15)+'</button>').join('')+'</div>'
      side('selected')
      picked.scrollTop=revisit?entryScroll:0
      Object.assign(v,clusterView(entries,v.w,v.h))
      draw()
    }
    function chooseDoor(entry){
      const {door,label,type}=entry
      entryScroll=picked.scrollTop
      group.current=entry
      group.listing=false
      if(entry.type==='archway')return select({...entry,detail:'бульвар Ураева, 4'},true,true)
      select({label,point:door,b:door.b,door,type,detail:door.b.addr,
        info:door.porch?.estimated?'Примерное расположение входа.':'',tag:entry.tag},true,true)
    }
    function select(row,zoom=true,fromList=false) {
      trips.reset()
      input.blur()
      fromEntries=fromList
      if(!fromList){
        const entries=addressDoors(world,row.b)
        const gates=houseGates(row.b)
        const showGates=gates.length&&state.player.car&&row.type==='building'
        group=entries.length?{origin:row,entries:showGates?gates:entries,doors:entries,gates,
          listing:false,current:entries.find(e=>e.door===row.door)}:null
        if(group&&row.type==='building')return entranceList()
      }
      const card=row.card||(['artwork','memorial','monument'].includes(row.type)&&monumentFor(world,row.point))
      selection=targetFor(world,card?{...row,card}:row,state.player)
      const points=lanes(row)
      if(actions.forHire&&row.b?.addr&&!selection.label?.includes(row.b.addr))selection.label=[row.b.addr,selection.label].filter(Boolean).join(' · ')
      const action=selection.lane||0
      const laneName=row.type==='fuel'?'Колонка':'Бокс'
      const entryName=row.type==='fuel'?'Касса':'Приёмная'
      const heading=points?(action?laneName+' '+action:entryName):null
      const selector=points?'<section class="rc-lanes" aria-label="Куда подъехать">'+
        [entryName,...points.map((_,i)=>laneName+' '+(i+1))].map((name,i)=>
          '<button data-bay="'+i+'" aria-pressed="'+(i===action)+'">'+name+'</button>').join('')+
        '</section>':''
      if(fromList&&row.type==='residential'){
        selection.label=[row.b.addr,row.label+(row.door.porch?.ref?'':' · '+row.tag)].filter(Boolean).join(' · ')
      }
      route=world.path(state.player,selection)
      let total=0
      for (let i=1;i<route.length;i++) total+=dist(route[i-1],route[i])
      const detail=row.detail || row.b?.addr || world.location(selection.x,selection.z).street
      const business=row.door?.retailEntry?.tenant||row.door?.tenants?.find(t=>t.name===row.label||row.label?.includes('«'+t.name+'»'))
      const service=business&&venueHours(business,state)
      const stop=row.type==='stop'&&!actions.forHire&&state.life?trips.at(row.point):null
      const extra=(row.door?.tenants||[]).filter(t=>t.name!==row.label&&!row.label?.includes('«'+t.name+'»'))
      const subtitle=row.type==='archway'?'Проезд во двор':row.tag?'Вход · '+row.tag:row.type==='pin'?'Отмечено на карте':category(row.type)
      picked.innerHTML='<button data-action="back">'+icon('back',17)+'Назад</button>'+
        '<article><small>'+escape(heading||subtitle)+'</small><h2>'+escape(row.label)+'</h2>'+
        (detail && detail!==row.label?'<p>'+escape(detail)+'</p>':'')+
        (service?'<p class="rc-business-hours '+(service.open?'serving':'resting')+'">'+escape(service.label)+'</p>':'')+
        (stop?'<p>'+escape(stop.numbers||'Здесь пока нет рейсов в игре')+'</p>':'')+
        (row.type==='autodrome'?'<p>'+escape(courseStatus(state))+'</p>':'')+
        (row.info?'<p>'+escape(row.info)+'</p>':'')+
        '</article>'+
        (stop?.numbers?'<button data-timetable>'+icon('bus',19)+'Рейсы и часы работы</button>':'')+
        (card&&actions.read?'<button data-action="history">'+icon('storylog',18)+'История места</button>':'')+
        selector+
        (group&&!fromList?'<button data-action="other-doors">'+icon('door',17)+'Все входы · '+group.entries.length+'</button>':'')+
        '<strong>'+icon('nav',17)+formatDistance(total || dist(state.player,selection))+
        (total?' по дорогам':' по прямой')+'</strong>'+
        (actions.hire?'<button data-action="taxi">'+icon('car',19)+(actions.forHire?'Ехать сюда':'Вызвать такси')+'</button>':'')+
        (actions.forHire?'':'<button data-action="route">'+icon('nav',19)+'Маршрут</button>'+
        tripButton(state,selection)+
        (state.free?'<button data-action="travel">'+icon('skip',19)+'Переместиться</button>':'')+
        (state.pin?'<button data-action="clear">'+icon('close',17)+'Убрать метку</button>':''))
      if(!actions.forHire)picked.insertAdjacentHTML('beforeend',profileHTML(route,world))
      if(stop?.numbers)picked.querySelector('[data-timetable]').onclick=stop.show
      if(card&&actions.read)picked.querySelector('[data-action=history]').onclick=()=>actions.read(card)
      if(extra.length){
        const links=document.createElement('section')
        links.className='rc-tenants'
        links.innerHTML='<small>Тот же вход</small>'+extra.map((t,i)=>'<button data-tenant="'+i+'">'+
          icon(symbol(t.type),16)+escape(t.name)+'</button>').join('')
        picked.append(links)
        for(const b of links.querySelectorAll('button'))b.onclick=()=>{
          const t=extra[+b.dataset.tenant],door=row.door
          select({point:door,b:door.b,door,type:t.type,label:t.name,detail:t.addr||door.b.addr},true,fromList)
        }
      }
      const prevScroll=picked.scrollTop
      side('selected');picked.scrollTop=row.lane==null?0:prevScroll
      if(points)for(const btn of picked.querySelectorAll('[data-bay]'))btn.onclick=()=>{
        const lane=+btn.dataset.bay
        if(lane===action)return
        const scroll=picked.scrollTop
        select({...row,lane},true,fromList)
        picked.scrollTop=scroll
      }
      if (zoom) center(selection, points?4.26:row.type==='platform'?2.86:row.type==='archway'?3:row.b||row.door?2.45:.9)
      else draw()
    }
    const list=()=>{
      reset()
      const rows=[]
      const query=input.value.trim()
      if(choice!=null){
        if(choice)this.entries??=directory(world)
        rows.push(...nearby(world,this.entries,choice,state.player,filters[choice]?.[2]?.includes('stop')||filters[choice]?.[1]==='storylog'?Infinity:choice>=9?60:28))
      }else if (query) {
        this.entries??=directory(world)
        for(const row of search(this.entries,query,state.player,Infinity))rows.push(row)
      } else {
        if (state.goal) rows.push(target(state.goal,'goal'))
        if (state.pin) rows.push(target(state.pin,'pin'))
        if (state.car && state.car!==state.player.car)
          rows.push(target({...state.car,label:'Моя машина'},'car'))
        const doors=world.near(state.player.x,state.player.z,800,'doors')
          .sort((a,b)=>dist(a,state.player)-dist(b,state.player))
        for (const door of doors.slice(0,10)) {
          const t=doorOccupant(door)
          rows.push({label:t.name,type:t.type,point:door,b:door.b,door,detail:door.b.addr})
        }
      }
      const top=row=>row.type==='car'?!row.door:['goal','pin'].includes(row.type)
      const rowHTML=(row,i)=>{
        const detail=row.type==='platform'?row.detail:[row.detail||category(row.type),row.where&&row.where!=='Йошкар-Ола'?row.where:''].filter(Boolean).join(' · ')
        const service=row.type==='stop'&&state.life?trips.at(row.point):null
        const caption=service?(service.next?service.short+' → '+service.next:'Остановка · Без рейсов'):detail
        const title=service?' aria-label="'+escape('Остановка '+row.label+' · '+caption+' · '+formatDistance(dist(row.point,state.player)))+'"':''
        return '<button data-item="'+i+'"'+title+(top(row)?' class="rc-focus"':row.type==='platform'?' class="rc-rail"':'')+'>'+
          icon(symbol(row.type),18)+'<span><b>'+escape(row.label)+'</b><small>'+escape(caption)+'</small></span>'+
          '<em>'+formatDistance(dist(row.point,state.player))+'</em></button>'
      }
      const options=choice!=null?
        '<button class="rc-reset" data-filter="-1">'+icon('back',15)+'К ориентирам</button>':
        query?'':'<div class="rc-categories">'+filters.map(([label,mark],i)=>
          '<button data-filter="'+i+'"'+(mark==='rail'?' class="rail"':'')+'>'+icon(mark,16)+label+'</button>').join('')+'</div>'
      const heading=choice!=null?filters[choice][0]:query?'Нашли на карте · '+rows.length:'Ориентиры'
      const page=query&&choice==null?32:filters[choice]?.[2]?.includes('stop')?60:rows.length
      results.innerHTML=options+'<h3>'+heading+'</h3>'+
        (rows.length?rows.slice(0,page).map(rowHTML).join(''):'<p>Ничего не найдено</p>')+
        (!query&&state.pin?'<button data-action="clear">'+icon('close',17)+'Убрать метку</button>':'')
      results.scrollTop=0
      results.onclick=e=>{
        const index=e.target.closest('[data-item]')?.dataset.item
        if(index!=null)select(rows[+index])
      }
      if(rows.length>page){
        let n=page
        const more=document.createElement('button')
        more.textContent='Показать ещё'
        more.onclick=()=>{
          const end=Math.min(n+page,rows.length)
          more.insertAdjacentHTML('beforebegin',rows.slice(n,end).map((row,i)=>rowHTML(row,n+i)).join(''))
          n=end
          if(n===rows.length)more.remove()
        }
        results.append(more)
      }
    }
    const handlers={
      close:actions.close,
      relief:()=>{
        v.relief=!v.relief
        find('.rc-height-switch').setAttribute('aria-pressed',String(v.relief))
        find('.rc-height').hidden=!v.relief
        panel.classList.toggle('rc-elevation',v.relief)
        draw()
      },
      back:()=>{
        if(fromEntries)return entranceList(true)
        if(group?.listing&&group.origin.type!=='building')return select(group.origin)
        reset()
      },
      'other-doors':()=>entranceList(),
      plus:()=>center(v,v.k*1.7),
      minus:()=>center(v,v.k/1.7),
      all:()=>center(ext,low),
      here:()=>center(state.player,1.04),
      taxi:()=>{if(selection)actions.hire?.({...selection})},
      transit:()=>trips.select(selection),
      clear:()=>{actions.pin(null); actions.close()},
      route:()=>{if (selection) {actions.pin({...selection}); actions.close()}},
      travel:()=>{if (state.free && selection) {actions.travel({...selection}); actions.close()}},
    }
    panel.onclick=e=>{
      const access=e.target.closest('[data-access]')?.dataset.access
      if(group?.listing&&access){
        group.entries=access==='gates'?group.gates:group.doors
        return entranceList()
      }
      const entry=e.target.closest('[data-entry]')?.dataset.entry
      if(group?.listing&&entry!==undefined)return chooseDoor(group.entries[+entry])
      const filter=e.target.closest('[data-filter]')?.dataset.filter
      if(filter!==undefined){
        choice=+filter<0?null:+filter
        input.value='';input.blur();list()
        if(filters[choice]?.[1]==='rail'){
          const stops=platforms(world).map(r=>r.point)
          const xs=stops.map(p=>p.x),zs=stops.map(p=>p.z)
          const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs)
          if(stops.length)center({x:(a+b)*.5,z:(c+d)*.5},Math.min((v.w-75)/(b-a),(v.h-88)/(d-c)))
        }
        return
      }
      const name=e.target.closest('[data-action]')?.dataset.action
      if (name) handlers[name]?.()
    }
    input.onfocus=()=>{if(selection||group) reset()}
    input.oninput=()=>{choice=null;list()}
    input.onkeydown=e=>{
      e.stopPropagation()
      if (e.key==='Escape') {
        e.preventDefault()
        choice=null;input.value=''
        input.blur()
        list()
      } else if (e.key==='Enter'||e.key==='ArrowDown') {
        e.preventDefault()
        const row=results.querySelector('button[data-item]')
        if (e.key==='Enter') row?.click()
        else row?.focus()
      }
    }
    input.onkeyup=e=>e.stopPropagation()
    function pinpoint(position) {
      if (pending) {
        cancelAnimationFrame(pending)
        repaint()
      }
      if(trips.active()){
        if(trips.tap(position))return
        trips.reset()
      }
      if(group?.listing){
        let near,d=23
        for(const pin of pins){
          const gap=Math.hypot(pin.x-position.x,pin.y-position.y)
          if(gap<d){near=pin.entry;d=gap}
        }
        if(near)return chooseDoor(near)
        return
      }
      let hit, range=17
      for (const candidate of hits) {
        const d=Math.hypot(candidate.x-position.x,candidate.y-position.y)
        if (d<range) { range=d; hit=candidate.entry }
      }
      if (hit) return select(hit,false)
      const q=worldPoint(position)
      if (q.x<=ext.left||q.x>=ext.right||q.z<=ext.top||q.z>=ext.bottom) return
      const span=bridgeAt(world,q,v.k)
      if(span)return select(span,false)
      const b=world.near(q.x,q.z,0,'buildings').find(b=>contains(q.x,q.z,b))
      if (b) {
        const door=b.doors.length===1?b.doors[0]:null,t=door&&doorOccupant(door)
        return select({point:q,b,door,type:t?.type||'building',label:t?.name||b.name||b.addr||'Дом'},false)
      }
      select({point:q,type:'pin',label:world.location(q.x,q.z).street},false)
    }
    canvas.onwheel=e=>{
      e.preventDefault()
      const p=local(e)
      transform(p,p,Math.exp(-clamp(e.deltaY,-150,150)*.003))
    }
    canvas.onpointerdown=e=>{
      if (e.button!==0) return
      input.blur()
      const pos=local(e)
      canvas.setPointerCapture(e.pointerId)
      fingers.set(e.pointerId,pos)
      tap=fingers.size===1?pos:null
    }
    function gesture() {
      const [a,b]=fingers.values()
      if (!b) return {...a,span:1}
      return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(3,Math.hypot(a.x-b.x,a.y-b.y))}
    }
    canvas.onpointermove=e=>{
      if (!fingers.has(e.pointerId)) return
      const from=gesture(), point=local(e)
      fingers.set(e.pointerId,point)
      const to=gesture()
      if (tap && Math.hypot(tap.x-to.x,tap.y-to.y)>6) tap=null
      transform(from,to,to.span/from.span)
    }
    canvas.onpointerup=e=>{
      if (!fingers.delete(e.pointerId)) return
      if (tap) pinpoint(local(e))
      tap=null
    }
    canvas.onpointercancel=canvas.onlostpointercapture=e=>{
      fingers.delete(e.pointerId)
      tap=null
    }
    layout()
    list()
    if(state.spot?.point)select(state.spot)
    // Online passengers, teammates and captures keep moving. Refresh in
    // place without resetting the map centre, search field or selection.
    const live=state.net&&setInterval(()=>{
      if(!document.hidden&&state.net.connected&&!fingers.size)draw()
    },1000)
    return ()=>{
      disposed=true
      if(live)clearInterval(live)
      cancelAnimationFrame(pending)
      observer.disconnect()
      fingers.clear()
      panel.remove()
    }
  }
}
