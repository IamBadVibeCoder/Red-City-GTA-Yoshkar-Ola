import {escape,icon} from '../icons.js'
import {catBonus,challengeDifficulty} from './network-play.js'

const modes={
  match:['scan','Сверка кодов','Выберите точную копию верхнего номера.'],
  pulse:['aperture','Точный момент','Зафиксируйте бегунок на светлой полосе.','Зафиксировать'],
  range:['target','Тир','Жмите на горящую мишень. Отсчёт с первого попадания.'],
  rhythm:['music','Караоке','Жмите в такт, когда нота попадает в кольцо.','Начать'],
  stealth:['eye','Без шума','Держите, чтобы идти. Замрите, когда луч на вас.','Идти тихо'],
}
const misses=3,period=.82
const between=(a,x,b)=>Math.max(a,Math.min(x,b))
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const percent=x=>100*x+'%'

// The rules run on elapsed game time. Losing focus or hiding the tab never
// counts as an attempt. A retry restarts only this step, not the mission.
export function createChallenge(task,difficulty=3,rng=Math.random,assist=1){
  if(!Object.hasOwn(modes,task))return null
  const n=between(2,Math.round(difficulty)||3,8)
  const total=task==='stealth'?100:task==='range'||task==='rhythm'?6:n
  const int=limit=>Math.floor(rng()*limit)
  const c={task,total,hits:0,errors:0,status:'play',elapsed:0,ready:false,held:false,
    wave:-2,next:0,timer:1,alarm:0,position:0,code:'',keys:[],correct:-1}
  function ready(){
    if(task==='match'){
      // Two near matches each have a different single misprint.
      c.code=String(100000+int(900000))
      c.correct=int(3)
      const first=int(6),second=(first+1+int(5))%6
      const typo=i=>c.code.slice(0,i)+((+c.code[i]+1+int(9))%10)+c.code.slice(i+1)
      c.keys=[typo(first),typo(second)]
      c.keys.splice(c.correct,0,c.code)
    }else if(task==='pulse'){
      c.center=(c.hits%2 ? .28 : .72)+(rng()-.5)*.11
      c.radius=(.181-.011*n)*assist
    }else if(task==='range'){
      c.correct=c.correct===-1?int(6):(c.correct+1+int(5))%6
      c.timer=1
    }
  }
  function report(hit){
    if(hit){
      if(++c.hits===total)c.status='won'
      else ready()
    }else if(++c.errors===misses)c.status='lost'
  }
  c.press=index=>{
    if(c.status!=='play')return
    if(task==='match'||task==='range')report(index===c.correct)
    if(task==='pulse'){
      report(c.ready)
      c.ready=false
    }
    if(task==='stealth')c.held=true
    if(task==='rhythm'){
      if(!c.started){c.started=true;return}
      if(c.wave<c.next-.58)return
      report(c.ready)
      c.next++
      c.ready=false
    }
  }
  c.tick=dt=>{
    if(c.status!=='play')return
    c.elapsed+=dt
    if(task==='pulse'){
      c.position=1-Math.abs(1-(c.elapsed/(1.99-.087*n)%2))
      c.ready=Math.abs(c.center-c.position)<=c.radius
    }else if(task==='range'&&c.hits){
      c.timer-=dt/((2.91-n*.11)*assist)
      if(c.timer<=0){report(false);c.timer=1}
    }else if(task==='rhythm'&&c.started){
      c.wave+=dt/period
      if(c.wave>c.next+.33*assist){c.next++;report(false)}
      c.ready=Math.abs(c.wave-c.next)<=.33*assist
    }else if(task==='stealth'){
      c.beam=.5-.5*Math.cos(c.elapsed*2.15)
      c.ready=c.beam<.51
      c.alarm=between(0,c.alarm+dt*(c.held&&!c.ready?1.52/assist:-1.04),1)
      if(c.alarm>=1)c.status='lost'
      if(c.held&&c.ready){
        c.hits=Math.min(total,c.hits+dt*total/(1.72+n*.34))
        if(c.hits===total)c.status='won'
      }
    }
  }
  ready()
  c.tick(0)
  return c
}

const label=number=>number.slice(0,3)+' '+number.slice(3)
const key=k=>'<kbd>'+k+'</kbd>'
function controls(task){
  if(task==='match')return '<div class="bc-code"></div><div class="bc-cards">'+repeat(3,i=>
    '<button data-choice="'+i+'"><i></i><strong></strong>'+key(i+1)+'</button>').join('')+'</div>'
  if(task==='range')return '<div class="bc-plates">'+repeat(6,i=>'<button data-choice="'+i+'"><b>'+(i+1)+'</b></button>').join('')+
    '</div><div class="bc-meter"><i></i></div>'
  if(task==='pulse')return '<div class="bc-scale"><i></i><b></b></div>'
  if(task==='rhythm')return '<div class="bc-song"><b></b><div>'+repeat(6+misses,i=>'<i>'+icon('music',19)+'</i>').join('')+'</div></div>'
  return '<div class="bc-watch">'+icon('eye',32)+'<i></i><b></b><span></span></div><div class="bc-meter"><i></i></div>'
}

export function startChallenge(g){
  const goal=g.goal,task=goal?.task
  if(g.menu||!Object.hasOwn(modes,task)||!g.ui.open('challenge'))return false
  const ui=g.ui,[symbol,title,instruction,action]=modes[task],numbered=!action
  const root=document.createElement('section')
  root.className='bc-task bc-'+task+(g.mobile?' bc-mobile':'')
  root.setAttribute('role','dialog')
  root.setAttribute('aria-modal','true')
  root.setAttribute('aria-labelledby','bc-title')
  root.innerHTML='<header><div>'+icon(symbol,18)+title+'</div><h2 id="bc-title">'+escape(goal.label)+'</h2>'+
    '<button class="circle" aria-label="Закрыть" data-close>'+icon('close')+'</button></header>'+
    '<div class="bc-score"><b></b><span></span><i></i></div>'+
    '<p class="bc-help">'+instruction+'</p><div class="bc-board">'+controls(task)+'</div>'+
    '<footer>'+(action?'<button data-go><span>'+action+'</span>'+key('Пробел')+'</button>':'')+
    '<output aria-live="polite"></output></footer>'+
    '<div class="bc-retry" hidden><h3>'+(task==='stealth'?'Вас заметили':'Не получилось')+'</h3>'+
    '<button data-again>'+icon('refresh')+'Ещё раз'+key('Enter')+'</button></div>'
  ui.layer.append(root)
  const el=sel=>root.querySelector(sel),all=sel=>[...root.querySelectorAll(sel)]
  const progress=el('.bc-score span'),counter=el('.bc-score b'),lives=el('.bc-score i')
  const plates=all('[data-choice]'),next=el('[data-go]'),retry=el('[data-again]'),notice=el('output')
  const scale=el('.bc-scale'),song=el('.bc-song div'),watch=el('.bc-watch'),meter=el('.bc-meter i')
  const abort=new AbortController(),on=(target,event,fn)=>target.addEventListener(event,fn,{capture:true,signal:abort.signal})
  let c,last,frame,closed=false,beat=-3,messageUntil=0
  ui.cleanup=()=>{
    closed=true
    cancelAnimationFrame(frame)
    abort.abort()
  }
  function performanceFeedback(ok){
    g.sound.fx(ok?'click':'alert')
    messageUntil=c.elapsed+.56
    notice.textContent=ok?'Есть!':task==='match'?'Цифры не совпали':task==='range'?'Промах':'Мимо'
    notice.classList.toggle('bc-error',!ok)
  }
  function update(){
    progress.style.setProperty('--done',percent(c.hits/c.total))
    counter.textContent=task==='stealth'?Math.floor(c.hits)+' %':c.hits+' / '+c.total
    lives.textContent=task==='stealth'?'':('● '.repeat(misses-c.errors)+'○ '.repeat(c.errors)).trim()
    if(task==='match'){
      el('.bc-code').textContent=label(c.code)
      plates.forEach((b,i)=>b.querySelector('strong').textContent=label(c.keys[i]))
    }else if(task==='range'){
      plates.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===c.correct)))
    }else if(task==='pulse'){
      const band=scale.firstElementChild
      band.style.left=percent(c.center-c.radius)
      band.style.width=percent(c.radius*2)
    }else if(task==='rhythm'){
      el('[data-go] span').textContent=c.started?'В такт':action
      for(const [i,note] of Array.from(song.children).entries())note.hidden=i<c.next||i>=c.next+c.total-c.hits
    }
    if(c.status==='won'){
      ui.close()
      g.sound.fx('play')
      if(g.goal===goal)g.advance()
    }else if(c.status==='lost'){
      el('.bc-retry').hidden=false
      el('.bc-board').inert=true
      el('footer').inert=true
      retry.focus({preventScroll:true})
    }
  }
  function perform(index,dt){
    if(closed||c.status!=='play')return
    const hits=c.hits,errors=c.errors,started=c.started
    if(dt==null)c.press(index)
    else c.tick(dt)
    if(task==='rhythm'&&c.started&&Math.floor(c.wave)>beat){
      beat=Math.floor(c.wave)
      g.sound.note?.(beat%2?175:262,80,.11,.08)
    }
    const change=c.hits!==hits,failed=c.errors!==errors
    if(failed||(change&&task!=='stealth')){
      if(change&&task==='rhythm')g.sound.piano?.([0,3,5,7,10,12][hits])
      performanceFeedback(change)
    }
    if(change||failed||c.started!==started||c.status!=='play')update()
    if(closed||c.status!=='play')return
    if(c.elapsed>messageUntil&&notice.textContent)notice.textContent=''
    if(meter)meter.style.transform='scaleX('+(watch?c.alarm:c.timer)+')'
    if(watch){
      watch.style.setProperty('--beam',percent(c.beam))
      const state=watch.querySelector('span'),text=c.ready?(c.held?'Идём':'Путь свободен'):'Замрите'
      if(state.textContent!==text)state.textContent=text
    }
    if(scale)scale.lastElementChild.style.left=percent(c.position)
    if(song)song.style.transform='translateX('+percent(-.18*c.wave)+')'
    if(next)root.classList.toggle('bc-ready',c.ready)
  }
  function loop(now){
    if(closed)return
    if(c.status==='play'&&!document.hidden)perform(null,between(0,(now-last)/1000,.1))
    last=now
    if(!closed&&c.status==='play')frame=requestAnimationFrame(loop)
  }
  function reset(){
    if(closed)return
    c=createChallenge(task,challengeDifficulty(g,goal),Math.random,g.blues&&catBonus(g.blues)?1.1:1)
    messageUntil=0;beat=-3
    notice.textContent=''
    el('.bc-retry').hidden=true
    el('.bc-board').inert=false
    el('footer').inert=false
    last=performance.now()
    update()
    loop(last)
  }
  el('[data-close]').onclick=()=>ui.close()
  retry.onclick=reset
  plates.forEach((b,i)=>b.onclick=()=>perform(i))
  if(next){
    next.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      e.preventDefault()
      next.setPointerCapture(e.pointerId)
      perform()
    }
    next.onclick=e=>{if(!e.detail&&task!=='stealth')perform()}
    next.onlostpointercapture=()=>c.held=false
  }
  on(window,'blur',()=>c.held=false)
  on(window,'keyup',e=>{if(['Space','Enter','KeyE'].includes(e.code))c.held=false})
  on(window,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['Escape','Enter','Space','KeyE'].includes(e.code)&&!/^(Digit|Numpad)[1-6]$/.test(e.code))return
    e.preventDefault()
    e.stopImmediatePropagation()
    if(e.repeat)return
    if(e.code==='Escape'||e.code==='Enter'&&e.target===el('[data-close]'))return ui.close()
    if(c.status==='lost'){if(e.code==='Enter'||e.code==='Space')reset();return}
    const digit=Number(e.code.at(-1))
    if(numbered){
      if(digit<=plates.length)perform(digit-1)
      else if(e.code==='Enter'&&plates.includes(e.target))e.target.click()
    }else if(!digit)perform()
  })
  reset()
  return true
}
