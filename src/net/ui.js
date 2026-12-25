import {icon,escape as esc} from '../icons.js'
import './online.css'
import {nameColour} from './relations.js'

const teams={r:'Ремзавод',s:'Сомбатхей'}
const teamName=t=>teams[t]||'Свободна'
const accent=t=>t==='r'?'on-red':t==='s'?'on-blue':''
const distance=d=>d<1000?Math.round(d)+' м':(d/1000).toFixed(1).replace('.',',')+' км'
const label='red-city-online-profile'
const installations=new WeakMap()
const setText=(el,text)=>{if(el.textContent!==text)el.textContent=text}
function preference(){
  try{return JSON.parse(localStorage.getItem(label))||{}}catch{return {}}
}
function teamMark(t){
  const paths=t==='r'?
    '<path d="M4 35V19l11-6v6l10-6v6l5-3 1-11h5l1 30H4ZM9 26h3m5 0h3m5 0h3M9 31h3m5 0h3m5 0h3"/>':
    '<path d="M3 27h36M7 25V10h3v15m22 0V10h3v15M3 22l4-9m3 0q11 18 22 0m3 0 4 9M15 19v6m6-3v3m6-6v6M4 32q4-3 8 0t8 0 8 0 8 0"/>'
  return '<svg aria-hidden="true" viewBox="0 0 42 40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>'
}
const closeButton='<button type="button" class="on-close" aria-label="Закрыть">'+icon('close')+'</button>'
const banner='<div class="on-label">RED CITY <em>ONLINE</em></div>'
const rules='Респект · Враг <b>+5</b> · Свой <b class="on-red">−10</b> · Захват <b>+10</b> · Горячая точка <b>+20</b>'
const intro=()=>'<form class="on-sheet on-lobby">'+
  '<header>'+banner+'<span class="on-count">'+icon('people',18)+'<span>До 32 игроков</span></span>'+closeButton+'</header>'+
  '<div class="on-body"><h2>Выбери район</h2>'+
  '<div class="on-teams" role="group" aria-label="Фракция">'+Object.entries(teams).map(([k,name])=>
    '<button type="button" class="'+accent(k)+'" data-team="'+k+'" aria-pressed="false">'+
    teamMark(k)+'<span><small>0'+(k==='r'?1:2)+'</small><strong>'+name+'</strong></span><i>'+icon('check',15)+'</i></button>').join('')+
  '</div><div class="on-join"><label>'+icon('user',19)+'<input id="onlineName" required maxlength="18" autocomplete="off" spellcheck="false" aria-label="Ник в игре" placeholder="Твой ник" enterkeyhint="done"></label>'+
  '<button class="on-action" id="onlineJoin">Войти в город'+icon('right',19)+'</button></div>'+
  '<p class="on-err" role="alert" hidden></p>'+
  '<p class="on-rules">'+rules+'</p><p class="on-help">Удерживай численный перевес на точке. На перестрелки приедет полиция.</p>'+
  '</div></form>'

export function installOnline(game,join){
  installations.get(game)?.dispose()
  const main=document.createElement('button')
  main.id='online'
  main.innerHTML=icon('people')+'<span>Играть онлайн</span><strong>до 32</strong>'
  document.getElementById('settings').before(main)
  const layer=document.createElement('div')
  layer.id='net-room'
  layer.hidden=true
  layer.setAttribute('role','dialog')
  layer.setAttribute('aria-modal','true')
  document.body.append(layer)
  const $=selector=>layer.querySelector(selector)
  const prefs=preference()
  let team=Object.hasOwn(teams,prefs.team)?prefs.team:''
  let nickname=typeof prefs.name==='string'?prefs.name:''
  let lastSent=-Infinity,waiting
  let net,hud,page='',joining=false,dead=false,tab='zones',channel='team',noticeTimer,refreshTimer,prevFocus
  const texts={team:'',all:''},unread={team:0,all:0},chats={team:[],all:[]}
  const muted=new Set()
  const splash=document.getElementById('splash')
  const root=document.getElementById('hud')
  const dialogs=document.getElementById('dialogs')
  const abort=new AbortController()
  const listen=(target,type,fn,capture=false)=>target?.addEventListener(type,fn,{capture,signal:abort.signal})
  function fit(){
    if(!page)return
    const v=window.visualViewport
    layer.style.height=(v?.height||innerHeight)+'px'
    layer.style.top=(v?.offsetTop||0)+'px'
    layer.classList.toggle('on-short',(v?.height||innerHeight)<265)
  }
  listen(window.visualViewport,'resize',fit)
  listen(window.visualViewport,'scroll',fit)
  listen(window,'resize',fit)
  function show(view,title,html){
    if(!page){
      prevFocus=document.activeElement
      if(view==='intro')splash.inert=true
      else{game.suspend('net-ui',true);root.inert=true;dialogs.inert=true}
    }
    page=view
    layer.setAttribute('aria-label',title)
    layer.innerHTML=html
    layer.hidden=false
    fit()
    if($('.on-close'))$('.on-close').onclick=()=>hide()
  }
  function hide(capture=true){
    if(!page)return
    waiting?.abort()
    waiting=null
    const intro=page==='intro'
    clearTimeout(refreshTimer)
    if(page==='chat')texts[channel]=$('#onlineText').value
    page=''
    layer.hidden=true
    layer.replaceChildren()
    if(intro){
      splash.inert=false
      if(capture)prevFocus?.focus?.({preventScroll:true})
    }else{
      root.inert=false
      dialogs.inert=false
      game.suspend('net-ui',false)
      game.input.clear()
      if(capture&&!game.menu)game.input.capture()
    }
  }
  // The game also reads document-level controls. A focused chat or an
  // overlay must never dispatch commands, including key-up weapon picks.
  listen(window,'keydown',e=>{
    if(joining&&!page){e.stopImmediatePropagation();return}
    if(page){
      e.stopImmediatePropagation()
      if(e.isComposing)return
      if(e.key==='Escape'){
        e.preventDefault()
        if(page!=='offline')hide()
      }else if(e.key==='Tab'){
        const items=[...layer.querySelectorAll('button:not(:disabled),input')]
        const next=items.indexOf(document.activeElement)+(e.shiftKey?-1:1)
        if(items.length){
          e.preventDefault()
          items[(next+items.length)%items.length].focus({preventScroll:false})
        }
      }
      return
    }
    if(!net||!game.started||(game.menu!=='pause'&&(game.paused||game.menu))||game.dialogue||game.photo||game.cinema||
      game.ui.editing||game.input.arms?.tracking||e.altKey||e.ctrlKey||e.metaKey||e.repeat||
      e.target.matches?.('input,textarea,select'))return
    if(e.code==='KeyY'||e.code==='KeyB'){
      e.preventDefault()
      e.stopImmediatePropagation()
      if(e.code==='KeyY')chat()
      else board('rank')
    }
  },true)
  listen(window,'keyup',e=>{if(page)e.stopImmediatePropagation()},true)
  listen(layer,'wheel',e=>e.stopPropagation())
  listen(layer,'pointerdown',e=>e.stopPropagation())
  listen(layer,'click',e=>{if(e.target===layer&&page!=='offline')hide()})
  function error(text){
    const p=$('.on-err')
    if(!p)return
    p.textContent=text
    p.hidden=!text
  }
  function picker(reason='',full=false){
    if(joining||net||dead)return
    show('intro','Red City Online',intro())
    const name=$('#onlineName'),count=$('.on-count span'),button=$('#onlineJoin')
    function offerQueue(){
      full=true
      button.innerHTML='Встать в очередь'+icon('right',19)
      $('.on-help').textContent='Все 32 места заняты. Когда освободится место, ты войдёшь в город автоматически.'
    }
    if(full)offerQueue()
    name.value=nickname
    name.oninput=()=>{nickname=name.value;error('')}
    const choose=t=>{
      team=t
      for(const b of layer.querySelectorAll('[data-team]'))b.setAttribute('aria-pressed',String(b.dataset.team===team))
      error('')
    }
    for(const b of layer.querySelectorAll('[data-team]'))b.onclick=()=>choose(b.dataset.team)
    choose(team)
    if(!game.mobile)$('[data-team="'+(team||'r')+'"]').focus({preventScroll:true})
    if(reason)error(reason)
    Promise.resolve().then(()=>game.onlineCount?.()).then(n=>{
      if(!count.isConnected||typeof n!=='number')return
      count.textContent=n<0?'Связь не проверена':n+' / 32 в игре'
      if(n>=32)offerQueue()
    }).catch(()=>{})
    $('form').onsubmit=async e=>{
      e.preventDefault()
      if(joining)return
      const nick=name.value.trim()
      if(!team){name.blur();return error('Выбери район своей команды')}
      if(!/^[а-яёa-z0-9 ._-]+$/i.test(nick)||!/[а-яёa-z0-9]/i.test(nick))return error('Введи ник буквами или цифрами')
      const args={name:nick,team}
      const controller=new AbortController()
      const onQueue=({position,total})=>{
        if(controller.signal.aborted||dead)return
        if(!waiting){
          waiting=controller
          show('intro','Очередь на вход','<section class="on-sheet on-queue"><header>'+banner+
            '<span class="on-count">32 / 32</span>'+closeButton+'</header><div class="on-body">'+
            '<p class="on-caption">'+esc(nick)+' · '+teamName(team)+'</p>'+
            '<h2 role="status" aria-live="polite"></h2>'+
            '<p class="on-help">Оставь вкладку открытой. Когда подойдёт очередь, ты войдёшь в город автоматически.</p>'+
            '<button type="button" class="on-action" id="cancelQueue">Выйти из очереди</button></div></section>')
          $('#cancelQueue').onclick=()=>hide()
          $('#cancelQueue').focus({preventScroll:true})
        }
        setText($('.on-queue h2'),'Место в очереди · '+position+' из '+total)
      }
      joining=true
      hide(false)
      splash.inert=true
      main.querySelector('span').textContent='Подключаемся…'
      main.disabled=true
      let failure,again=false
      try{
        await join({...args,queue:full,onQueue,signal:controller.signal})
        try{localStorage.setItem(label,JSON.stringify(args))}catch{}
      }catch(e){
        if(e?.code!=='cancel')failure=e?.message||'Не удалось войти. Попробуй ещё раз.'
        again=e?.code==='full'
      }
      finally{
        if(waiting===controller){
          waiting=null
          hide(false)
        }
        joining=false
        if(!dead){
          splash.inert=false
          main.disabled=false
          main.querySelector('span').textContent='Играть онлайн'
          if(failure)picker(failure,again)
        }
      }
    }
  }
  main.onclick=()=>picker()

  function mountHud(){
    hud=document.createElement('div')
    hud.id='onlineHud'
    hud.className=accent(net.team)
    hud.innerHTML='<button id="onlineBoard" aria-label="Точки и рейтинг · B"><span class="on-line">'+
      icon('flag',15)+'<strong></strong><kbd>B</kbd></span><span class="on-status">'+icon('flame',14)+'<span></span></span><i></i></button>'+
      '<button id="onlineChat" aria-label="Чат · Y">'+icon('message')+'<kbd>Y</kbd><b hidden></b></button>'+
      '<div class="on-notice" role="status" hidden></div>'
    hud.querySelector('#onlineChat').onclick=()=>chat()
    hud.querySelector('#onlineBoard').onclick=()=>board('zones')
    for(const button of root.querySelectorAll('#openPause,#pauseFilm,#pauseLine')){
      button.innerHTML=icon('menu',20)
      button.title='Меню · Игра продолжается'+(game.mobile?'':' · Esc')
      button.setAttribute('aria-label',button.title)
    }
    root.classList.add('isOnline')
    document.getElementById('play').append(hud)
  }
  function summary(){
    const me=net.players.find(p=>p.id===net.id)
    const points=net.zones
    const local=game.player
    let near=null
    if(local&&!game.room){
      for(const z of points){
        if(Math.hypot(z.x-local.x,z.z-local.z)<=z.radius){near=z;break}
      }
    }
    const progress=near?.progress||0
    const hot=points.find(p=>p.hot)
    const bar=hud.querySelector('#onlineBoard i')
    bar.style.transform='scaleX('+Math.min(1,Math.max(0,progress*.01))+')'
    if(bar.className!==accent(near?.capture))bar.className=accent(near?.capture)
    const pin=game.pin
    const target=points.find(p=>p.x===pin?.x&&p.z===pin?.z)
    const status=!net.connected?'Нет связи':me?.dead?'Возрождение…':me?.shield?'Защита при входе':
      near?((progress?near.capture===net.team?'Захват ':'Атака ':near.owner===net.team?'Наша · ':'')+
        (progress?Math.round(progress)+'% · ':'')+near.name):
      target&&local&&!game.room?distance(Math.hypot(target.x-local.x,target.z-local.z))+' · '+target.name:
      hot?hot.name:net.players.length+' / 32 в городе'
    const flame=hud.querySelector('.on-status svg')
    flame.style.display=hot&&status===hot.name?'':'none'
    const compact=game.mobile&&innerWidth<=630
    setText(hud.querySelector('.on-status span'),status)
    setText(hud.querySelector('.on-line strong'),(compact?'Респект':teamName(net.team))+' · '+(me?.rep??0)+(compact?'':' РП'))
  }
  function notify(s,packet){
    if(!hud)return
    const tag=hud.querySelector('.on-notice')
    tag.textContent=s
    if(packet){
      const name=document.createElement('b')
      name.style.color=nameColour(net.team,packet.team)
      name.textContent=packet.name
      tag.append(name,' — '+packet.text)
    }
    tag.hidden=false
    clearTimeout(noticeTimer)
    noticeTimer=setTimeout(()=>{tag.hidden=true},3800)
  }
  function badge(){
    const n=unread.all+unread.team
    if(!hud)return
    const count=hud.querySelector('#onlineChat b')
    count.hidden=!n
    setText(count,n>9?'9+':String(n))
    if(page==='chat')for(const el of layer.querySelectorAll('[data-channel]')){
      const k=el.dataset.channel
      el.querySelector('small').textContent=unread[k]||''
    }
  }
  function restoreChat(history,faction){
    // Replace both channels on welcome. Never replay a backlog as live
    // messages, including when a reconnect overlaps the existing log.
    for(const c of ['all','team']){
      const entries=Array.isArray(history[c])?history[c]:[]
      chats[c]=entries.filter(m=>m?.t==='chat'&&m.scope===c&&
        (c==='all'||m.team===faction)&&typeof m.name==='string'&&typeof m.text==='string').slice(-60)
      unread[c]=0
    }
    if(page==='chat')drawLog(true)
    badge()
  }
  function message(packet){
    if(packet.t!=='chat'){
      if(packet.text){
        if(page==='offline'&&packet.t==='error')$('.on-offline p').textContent=packet.text+' Пробуем снова…'
        else if((page==='chat'&&(packet.t==='error'||packet.text.startsWith('Подождите'))) || page==='intro')error(packet.text)
        else notify(packet.text)
      }
      return
    }
    const c=packet.scope==='team'?'team':'all'
    const log=chats[c]
    log.push(packet)
    if(log.length>60)log.shift()
    if(muted.has(packet.name))return
    if(page==='chat'&&channel===c)drawLog(false)
    else{
      unread[c]++
      notify(c==='team'?'Свои · ':'Все · ',packet)
    }
    badge()
  }
  function drawLog(forceScroll){
    const list=$('.on-log')
    const scroll=forceScroll||list.scrollHeight-list.clientHeight-list.scrollTop<35
    const entries=chats[channel].filter(m=>!muted.has(m.name))
    list.innerHTML=entries.map(m=>'<p><b style="color:'+nameColour(net.team,m.team)+'">'+esc(m.name)+'</b> '+esc(m.text)+'</p>').join('')||
      '<div class="on-empty">'+icon('message',28)+(channel==='team'?'Здесь только твоя фракция':'Сообщения видят обе фракции')+'</div>'
    if(scroll)list.scrollTop=list.scrollHeight
  }
  function chat(){
    if(page)return
    if(!unread[channel]&&unread.all+unread.team)channel=unread.team?'team':'all'
    show('chat','Чат','<section class="on-sheet on-chat"><header><div class="on-tabs">'+
      '<button data-channel="team">'+icon('shield',17)+'Свои<small></small></button>'+
      '<button data-channel="all">'+icon('people',17)+'Все<small></small></button></div>'+closeButton+
      '</header><div class="on-log" role="log"></div><p class="on-err" role="alert" hidden></p>'+
      '<form><input id="onlineText" autocomplete="off" maxlength="140" enterkeyhint="send" aria-label="Сообщение"><button class="on-action" aria-label="Отправить">'+icon('send')+'</button></form></section>')
    const input=$('#onlineText')
    const select=c=>{
      channel=c
      unread[c]=0
      badge()
      input.value=texts[c]
      input.placeholder=c==='team'?'Своим · хранятся 60 сообщений':'Всем · хранятся 60 сообщений'
      for(const b of layer.querySelectorAll('[data-channel]'))b.setAttribute('aria-pressed',String(b.dataset.channel===c))
      drawLog(true)
      input.focus({preventScroll:true})
    }
    for(const b of layer.querySelectorAll('[data-channel]'))b.onclick=()=>{
      texts[channel]=input.value
      error('')
      select(b.dataset.channel)
    }
    input.oninput=()=>error('')
    $('form').onsubmit=e=>{
      e.preventDefault()
      const text=input.value.trim()
      if(!text)return
      if(!net.connected)return error('Нет соединения')
      if(performance.now()-lastSent<900)return error('Подожди секунду перед отправкой')
      error('')
      if(net.chat(channel,text)===false)return error('Сообщение не отправлено. Попробуй ещё раз.')
      lastSent=performance.now()
      texts[channel]=input.value=''
      input.focus({preventScroll:true})
    }
    select(channel)
  }
  function renderBoard(){
    for(const k of ['r','s']){
      const el=$('[data-score="'+k+'"]')
      setText(el.querySelector('b'),String(net.scores[k]))
      setText(el.querySelector('small'),String(net.players.filter(p=>p.team===k).length))
    }
    const ping=Number.isFinite(net.ping)?' · '+Math.round(net.ping)+' мс':''
    setText($('.on-count'),net.players.length+' / 32'+ping)
    const points=tab==='zones'
    const list=$('.on-list')
    const pos=game.room?game.outside:game.player
    const entries=points?net.zones:[...net.players].sort((a,b)=>b.rep-a.rep||b.kills-a.kills||a.id-b.id)
    const rows=new Map(Array.from(list.children,b=>[b.dataset.id,b]))
    for(const [index,item] of entries.entries()){
      const id=String(item.id)
      let row=rows.get(id)
      if(!row){
        row=document.createElement('button')
        row.className='on-row'
        row.dataset.id=id
        row.innerHTML=points?'<span></span><strong></strong><small></small><b></b>'+icon('nav',18):
          '<span></span><strong></strong><small></small><b></b><i></i>'
        row.onclick=()=>{
          if(points){
            const zone=net.zones.find(z=>String(z.id)===id)
            if(!zone)return
            if(game.menu==='pause')game.ui.close()
            hide()
            net.route(zone)
          }else{
            const p=net.players.find(p=>String(p.id)===id)
            if(p&&p.id!==net.id){
              if(muted.has(p.name))muted.delete(p.name)
              else muted.add(p.name)
              renderBoard()
            }
          }
        }
        list.append(row)
      }
      const [tag,title,sub,stat,right]=row.children
      if(points){
        const d=pos?Math.hypot(pos.x-item.x,pos.z-item.z):null
        const progress=item.capture&&item.progress>0
        const side=progress?item.capture:item.owner
        tag.className=item.hot?'on-hot':''
        if(!tag.firstChild||tag.dataset.hot!==String(item.hot)){
          tag.dataset.hot=String(item.hot)
          tag.innerHTML=icon(item.hot?'flame':'flag',19)
        }
        setText(title,item.name)
        setText(sub,teamName(side)+(progress?' · '+Math.round(item.progress)+'%':''))
        sub.className=accent(side)
        setText(stat,d!==null?distance(d):'')
        row.title='Маршрут к точке «'+item.name+'»'
      }else{
        setText(tag,String(index+1))
        title.style.color=nameColour(net.team,item.team)
        setText(title,item.name+(item.id===net.id?' · ты':''))
        setText(sub,item.kills+' / '+item.deaths)
        setText(stat,item.rep+' РП')
        row.disabled=item.id===net.id
        const isMuted=muted.has(item.name)
        if(right.dataset.off!==String(isMuted)||row.disabled!==!!right.hidden){
          right.dataset.off=String(isMuted)
          right.innerHTML=icon(isMuted?'mute':'sound',17)
          right.hidden=row.disabled
          row.title=row.disabled?'':(isMuted?'Включить чат':'Скрыть сообщения')+' · '+item.name
          row.setAttribute('aria-pressed',String(isMuted))
        }
      }
      if(list.children[index]!==row)list.insertBefore(row,list.children[index])
    }
    while(list.childElementCount>entries.length)list.lastChild.remove()
  }
  function board(section=tab){
    if(page)return
    show('board','Фракции и точки','<section class="on-sheet on-board"><header>'+banner+
      '<span class="on-count"></span>'+closeButton+'</header><div class="on-score">'+
      ['r','s'].map(t=>'<div class="'+accent(t)+'" data-score="'+t+'">'+teamMark(t)+'<strong>'+teams[t]+'</strong>'+icon('people',15)+'<small></small><b></b></div>').join('')+
      '</div><div class="on-tabs"><button data-tab="zones">'+icon('flag',17)+'Точки</button><button data-tab="rank">'+icon('win',18)+'Рейтинг</button>'+
      '<button class="on-tochat">'+icon('message',18)+'Чат</button></div><p class="on-caption"></p><div class="on-list"></div>'+
      '<footer><span>Игра идёт, пока открыто меню</span><button class="on-leave">'+icon('exit',16)+'Выйти из онлайна</button></footer></section>')
    const select=t=>{
      tab=t
      for(const b of layer.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===t))
      $('.on-list').replaceChildren()
      $('.on-caption').innerHTML=t==='zones'?'Нажми для маршрута. За удержание +1 каждые 15 с, за '+icon('flame',16)+' вдвое больше.':'Ник · Убийства / смерти · Респект. Нажми на игрока, чтобы скрыть его сообщения.'
      renderBoard()
    }
    for(const b of layer.querySelectorAll('[data-tab]'))b.onclick=()=>select(b.dataset.tab)
    $('.on-leave').onclick=()=>net.leave()
    $('.on-tochat').onclick=()=>{hide(false);chat()}
    select(section)
    $('[data-tab="'+tab+'"]').focus({preventScroll:true})
  }
  function offline(){
    show('offline','Нет связи','<section class="on-sheet on-offline"><header>'+banner+'</header><div class="on-body">'+
      '<h2>Связь прервалась</h2><p>Возвращаемся на сервер…</p>'+
      '<button class="on-action">'+icon('refresh',18)+'Подключиться снова</button>'+
      '<button class="on-leave">'+icon('exit',18)+'В главное меню</button></div></section>')
    const retry=$('.on-action')
    retry.onclick=()=>{
      retry.disabled=true
      refreshTimer=setTimeout(()=>{retry.disabled=false},2500)
      net.retry()
    }
    $('.on-leave').onclick=()=>net.leave()
    retry.focus({preventScroll:true})
  }
  let nextBoard=0
  function update(data){
    if(dead)return
    net=data
    if(!hud)mountHud()
    summary()
    if(!net.connected&&page!=='offline'){
      hide(false)
      offline()
    }else if(net.connected&&page==='offline'){
      hide(false)
      notify('Связь восстановлена')
    }
    if(page==='board'&&performance.now()>nextBoard){
      renderBoard()
      nextBoard=performance.now()+500
    }
  }
  function dispose(){
    dead=true
    abort.abort()
    clearTimeout(noticeTimer)
    hide(false)
    splash.inert=false
    root.classList.remove('isOnline')
    layer.remove()
    main.remove()
    hud?.remove()
  }
  const api={update,message,restoreChat,dispose,board,chat}
  installations.set(game,api)
  return api
}
