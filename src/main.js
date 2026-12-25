import {inFullscreen as over,screenLabel,screenShortcut} from './fullscreen.js'
import './blues/challenges.css'
import {fetchCast} from './cast-codec.js'
import {claimSession,watchSession,otherSession} from './save-session.js'
import {updateEdges} from './screen-edges.js'
import {warmRooms} from './venue-loader.js'
import {warmSalon,look} from './barber.js'
import {preloadStreets} from './atlas-preload.js'
import {preloadWorkshop} from './workshop-map.js'
import '@fontsource-variable/manrope'
import '@fontsource-variable/roboto-condensed'
import '@fontsource/anton/latin-400.css'
import './base.css'
import './panel.css'
import {icon,$,escape} from './icons.js'
import {loadWorld} from './geo/index.js'
import {Soundscape} from './sound.js'
import {settings,writeSettings,getSave,latestMode,recoverSave,activateBluesSaves} from './storage.js'
import {displaySettings,about} from './panel.js'

const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
const portrait=matchMedia('(orientation:portrait)')
const sound=new Soundscape(settings)
let game,started=false,timer
const nav=$('#launch')
const layer=$('#dialogs')
function hint(message,duration=3200){
  clearTimeout(timer)
  $('#hint').textContent=message
  $('#hint').hidden=false
  timer=setTimeout(()=>$('#hint').hidden=true,duration)
}
function applyEdges(){
  if(!mobile||!updateEdges(settings.bars))return
  game?.input?.layout()
  game?.ui?.measureCorners?.()
}
function orientation(){
  applyEdges()
  const blocked=mobile&&portrait.matches
  $('#rotate').hidden=!blocked
  if(game)game.suspend('portrait',blocked)
}
function indicators(){
  applyEdges()
  $('#audio').innerHTML=icon(settings.audio?'sound':'mute')
  const glyph=over()?'collapse':'expand',label=screenLabel()
  const main=$('#screen'),pause=$('[data-btn="screenmode"]')
  main.classList.toggle('desktop-shortcut',!mobile)
  for(const button of [main,$('#openFull'),pause]){
    if(!button)continue
    button.ariaLabel=label
    button.title=label+(mobile?'':' · Alt + Enter')
    if(!mobile)button.setAttribute('aria-keyshortcuts','Alt+Enter')
    button.innerHTML=icon(glyph,button.id==='openFull'?20:22)+
      (mobile||button.id==='openFull'?'':'<span>'+label+'</span>'+(button===pause?'<small>Alt + Enter</small>':'<kbd>Alt + Enter</kbd>'))
  }
  $('#rotate-full').textContent=over()?'Выйти из полноэкранного режима':'На весь экран'
  if(over()&&mobile&&portrait.matches)$('#rotate p').textContent='Поверните телефон на бок. Если экран остался вертикальным, включите автоповорот.'
}
async function full(){
  try{
    if(over()){
      await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
      $('#rotate p').textContent='Для игры нужен горизонтальный экран'
    }else{
      const el=document.documentElement
      await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)
      if(mobile)try{await screen.orientation.lock('landscape')}catch{}
    }
  }catch{
    const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
    const note=apple?'Для полного экрана откройте «Поделиться» и добавьте игру на экран «Домой».':
      mobile?'Браузер не открыл полный экран. Включите автоповорот и поверните телефон на бок.':
      'Браузер не открыл полный экран. Попробуйте F11.'
    if(mobile&&portrait.matches)$('#rotate p').textContent=note
    else hint(note,6000)
  }
  indicators()
}
function adjust(){
  writeSettings()
  indicators()
  sound.apply()
  game?.quality(settings.quality)
}
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
$('#rotate span').innerHTML='<svg viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-45 28 28)"><rect x="17" y="7" width="22" height="42" rx="4"/><path d="M26 44h4"/></g><path d="M8 33q-1 14 15 16l-5-6m5 6-7 4M48 23Q49 9 33 7l5 6m-5-6 7-4"/></svg>'
$('#audio').onclick=()=>{settings.audio=!settings.audio;adjust();sound.unlock();sound.fx('click')}
$('#rotate-full').onclick=$('#screen').onclick=full
$('#credits').onclick=()=>about(layer,()=>{layer.hidden=true})
for(const evt of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(evt,indicators)
portrait.addEventListener('change',orientation)
screen.orientation?.addEventListener?.('change',orientation)
addEventListener('resize',orientation)
orientation();indicators()
function ready(){
  const saved=getSave()
  const last=latestMode(saved)
  const modes=[['story',saved?.campaign?'Продолжить сюжет':'Начать сюжет'],['free','Свободная игра']]
  if(last==='explore')modes.reverse()
  if(last==='wedding')modes[0]=['wedding','Горько!']
  modes.push(['settings','Настройки'])
  const q=saved?.[last],spot=q?.location
  const street=Number.isFinite(spot?.x+spot?.z)?game.world.location(spot.x,spot.z).street:''
  const detail=q?.interior?.name||street
  nav.innerHTML=modes.map(([key,title],i)=>{
    const more=!i&&detail?'<small>'+escape(detail)+'</small>':''
    const text=!i&&more?(last==='explore'?'Продолжить игру':last==='wedding'?'Продолжить «Горько!»':'Продолжить сюжет'):title
    return '<button id="'+key+'">'+icon(key==='wedding'?'story':key)+'<span>'+text+more+'</span>'+
      (!i?'<kbd>'+icon('enter',15)+'</kbd>':'')+'</button>'
  }).join('')
  game.lobbyMenu(async(session,m)=>{
    if(started)throw Error('Игра уже запущена')
    started=true
    try{
      sound.fx('play')
      session.start(m,true)
      indicators()
      void warmRooms().catch(()=>{})
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      $('#splash').hidden=true
      orientation()
      game.input.capture()
    }catch(error){started=false;throw error}
  })
  $('#settings').onclick=()=>{
    sound.unlock()
    sound.fx('click')
    displaySettings(layer,adjust,()=>{layer.hidden=true},full)
  }
  if($('#story'))$('#story').onclick=()=>play(false)
  if($('#wedding'))$('#wedding').onclick=()=>play(false,true)
  $('#free').onclick=()=>play(true)
  if(detail)$('#foot').innerHTML=icon('storylog',18)+escape(
    last==='explore'?'Свободная игра':last==='wedding'?'Горько!':'Глава '+(saved.campaignNumber||1)+' · '+(saved.campaignTitle||'Кокшага Блюз'))
  else if(saved?.campaign)$('#foot').innerHTML=icon('storylog',18)+'Глава '+escape(saved.campaignNumber)+' · '+escape(saved.campaignTitle)
}
async function play(free,wedding=false){
  if(started || !game || !$('#rotate').hidden)return
  started=true
  // Ask during the Start/Continue gesture, before asynchronous asset loads.
  game.input.capture(true)
  sound.unlock()
  sound.fx('play')
  if(mobile&&settings.full&&!over()&&document.documentElement.requestFullscreen)void full()
  try{
    nav.innerHTML='<div class="enterCity" role="status">'+(free?'Готовим свободную игру…':'Загружаем главу…')+'</div>'
    // Commit the tap feedback before the first WebGL shader compilation.
    // Audio and fullscreen still start during the user's activation.
    await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
    claimSession()
    // Another tab can have entered a shop after this menu was drawn.
    // Warm resources for the precise snapshot that will be restored.
    const local=getSave(),state=local?.slim?await recoverSave():local
    const slot=state?.[free?'explore':wedding?'wedding':'story']
    if(slot?.suite||slot?.interior)await warmRooms()
    if(Object.values(look(slot?.barber)).some(Boolean))await warmSalon().catch(()=>hint('Стрижка временно не загрузилась'))
    if(otherSession()){game.input.release();started=false;ready();hint('Игра открыта в другой вкладке');return}
    game.onlineMenu?.dispose()
    game.start(free,wedding,state)
    indicators()
    watchSession(game)
    if(!free&&!wedding&&game.dialogue?.shot==='arrival')new Image().src='./call-12.jpg'
    void warmRooms().catch(()=>{})
    // Let the first submitted 3D frame reach the compositor before the
    // menu gives way to the HUD (WebKit can otherwise show a black frame).
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    $('#splash').hidden=true
    orientation()
  }catch(err){
    console.error(err);game.input.release();started=false;ready();hint('Не удалось открыть сохранение. '+err.message)
  }
}
addEventListener('keydown',e=>screenShortcut(e,full),true)
addEventListener('keydown',e=>{
  if(started||e.repeat)return
  if(e.code==='Escape')layer.hidden=true
  if(e.code==='Enter'&&layer.hidden&&e.target===document.body)nav.querySelector('button')?.click()
})
document.addEventListener('visibilitychange',()=>{
  sound.visibility(document.hidden)
  if(started&&document.hidden){game.save();game.pause()}
  if(started)game.suspend('background',document.hidden)
})
document.addEventListener('freeze',()=>{if(started)game.save()})
addEventListener('pagehide',()=>{if(started)game.save()})
async function boot(){
  const progress=(value,text)=>{
    if(!$('#load'))return false
    $('#load').value=value
    if(!dispatchEvent(new Event('city-progress',{cancelable:true})))return false
    $('#waitText').textContent=text
    return true
  }
  if(!progress(12,'Проверяем сохранения'))return
  const code=import('./game.js')
  // The download can fail while save recovery is still pending.
  code.catch(()=>dispatchEvent(new Event('city-download-error')))
  const previous=await activateBluesSaves()
  if(previous)hint('Кокшага Блюз · новая история с начала. Настройки сохранены.',7600)
  const saved=await recoverSave()
  const styled=['story','explore','wedding'].some(key=>Object.values(look(saved?.[key]?.barber)).some(Boolean))
  const groom=styled?warmSalon().catch(()=>hint('Стрижка временно не загрузилась')):null
  const retry=Number(new URL(location.href).searchParams.get('rc_retry'))
  const suffix=retry>0&&Number.isSafeInteger(retry)?'?rc_retry='+retry:''
  // WebKit can reject Response.json() with a DOMException named
  // SyntaxError. Tag download errors before the game starts initialising.
  const failed=reason=>{throw Object.assign(new Error('Ресурс недоступен',{cause:reason}),{download:true})}
  const suite=['story','explore','wedding'].some(key=>saved?.[key]?.suite||saved?.[key]?.interior)?warmRooms().catch(failed):null
  const map=loadWorld('./data/',suffix,value=>progress(value,
    value<42?'Загружаем здания':value<53?'Соединяем улицы':value<65?'Открываем дворы':
    value<72?'Отмечаем входы':'Загружаем текстуры')).catch(failed)
  const actors=fetchCast(suffix).catch(failed)
  const image=new Image()
  image.src='./ground.webp'+suffix
  progress(24,'Загружаем Йошкар-Олу')
  const [{Game},world,cast]=await Promise.all([code.catch(failed),map,actors,image.decode().catch(failed),preloadWorkshop(),preloadStreets(settings.quality),document.fonts.ready,groom,suite])
  progress(74,'Загружаем улицы города')
  await new Promise(resolve=>requestAnimationFrame(resolve))
  game=new Game({world,cast,image,mobile,sound,full,adjust,hint,settings})
  if(import.meta.env.DEV)window.rc=game
  progress(94,'Настраиваем освещение')
  await game.prepare(saved?.[latestMode(saved)])
  ready()
  dispatchEvent(new Event('city-loaded'))
  game.prime(()=>started)
}
boot().catch(error=>{
  console.error(error)
  if(!$('#waitText'))return
  if(error.download||/network|fetch|load failed/i.test(error?.message||'')){
    if(!dispatchEvent(new Event('city-download-error',{cancelable:true})))return
  }
  dispatchEvent(new Event('city-boot-failed'))
  nav.innerHTML='<p>Город не загрузился. Убедитесь, что есть соединение и включён WebGL 2.</p><button id="retry">'+icon('refresh')+'Повторить</button>'
  $('#retry').onclick=()=>location.reload()
})
