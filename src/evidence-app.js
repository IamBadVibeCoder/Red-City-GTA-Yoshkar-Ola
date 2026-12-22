import {cacheHints} from './activities.js'
import {cases,keepsake,alignEvidence} from './story/evidence.js'
import {driverBeats} from './story/driver.js'
import {panel} from './panel.js'
import {icon,escape} from './icons.js'
import './evidence-app.css'

const sq=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const button=(key,title,id)=>'<button class="item" data-btn="'+key+'">'+icon(id)+'<span>'+title+'</span></button>'

// In-universe notes give an area to search, never a pin or an exact address.
// Resolve the nearest remaining cache afresh, so an old note cannot send
// the player to a place that was already visited between reads.
function cacheNote(g,pair){
  const origin=driverBeats.find(b=>b.id===pair.items[1])
  const cache=g.stashes.filter(mark=>!mark.taken).sort((a,b)=>sq(a,origin)-sq(b,origin))[0]
  if(!cache)return 'Все тайники уже найдены.'
  const {city,street}=g.world.location(cache.x,cache.z)
  const hint=cacheHints[cache.type]
  return 'На полях карандашом · '+(street||city||'окраина')+' · '+hint
}

// Print the same seal across two deliberately torn edges. The contact
// sheet is drawn locally at the display resolution, with no imported art.
function fragments(pair){
  const i=cases.indexOf(pair)
  const path='M 34 99 '+Array.from({length:42},(_,n)=>'L '+(43+n*9)+' '+(99+Math.round(6*Math.sin((i+2.46)*n*.684)))).join(' ')
  const seal='<g stroke="'+pair.ink+'" stroke-width="2" fill="none" transform="rotate(-9 229 99)">'+
    '<circle cx="229" cy="99" r="44"/><circle cx="229" cy="99" r="39" stroke-width="1"/>'+
    '<text x="229" y="114" text-anchor="middle" fill="'+pair.ink+'" font-size="46" font-weight="800" stroke="none">'+pair.mark+'</text></g>'
  const holes=Array.from({length:10},(_,n)=>'<circle cx="'+(55+n*37.25)+'" cy="99" r="4.65"/>').join('')
  const marks='<g fill="'+pair.ink+'">'+holes+
    '<path d="M66 70h58v3H66zm-2 53h28v3H64zm236-27h70v6h-70zm2-12h6v30h-6zm46 43h38v5h-38z"/>'+
    '<text x="54" y="53" font-size="19">'+pair.series[0]+'</text><text x="54" y="162" font-size="19">'+pair.series[1]+'</text></g>'
  const body=(id,second)=>'<g data-part="'+id+'"><g clip-path="url(#e-'+id+')"><rect x="34" y="17" width="378" height="164" rx="8" fill="'+(second?'#f1dfba':'#f9ebce')+'"/>'+
    '<path d="M39 23h368v152H39z" stroke="#483011" stroke-width="1" opacity=".34" fill="none"/>'+marks+seal+'</g></g>'
  return '<svg class="ev-scan" viewBox="0 0 446 198" role="img" aria-label="Две части печати">'+
    '<defs><clipPath id="e-top"><path d="'+path+'V0H34Z"/></clipPath><clipPath id="e-bottom"><path d="'+path+'V199H34Z"/></clipPath></defs>'+
    body('top',false)+body('bottom',true)+'</svg>'
}

function show(ui,pair,back){
  const g=ui.g,state=g.evidence
  const solved=state.solved.includes(pair.key),complete=state.solved.length===cases.length
  const instructions='<p>Двигайте нижнюю полоску, пока не сойдутся края печати.</p>'
  const note='<p>'+escape(pair.reveal)+'</p><p class="ev-remark">'+escape(pair.tell(g.campaign.choices))+'</p>'
  const lead=solved?'<p class="ev-lead">'+escape(cacheNote(g,pair))+'</p>'+
    (complete?'<p class="ev-keepsake">'+icon('bag',18)+' '+keepsake+'</p>':''):''
  const tools=solved?'':'<div class="ev-controls"><button aria-label="Сдвинуть влево">'+icon('left')+'</button>'+
    '<input aria-label="Сдвиг нижнего фрагмента" type="range" min="-103" max="103" value="0" step="1">'+
    '<button aria-label="Сдвинуть вправо">'+icon('right')+'</button></div>'
  panel(ui.layer,pair.title,
    '<div class="ev-desk'+(solved?' ev-done':'')+'" style="--ink:'+pair.tint+'"><div class="ev-table">'+fragments(pair)+tools+lead+'</div>'+
    '<div class="ev-notes"><b>'+pair.sources.join(' + ')+'</b>'+(solved?note:instructions)+
    button('evidenceList','К уликам','back')+'</div></div>',()=>ui.close())
  const select=selector=>ui.layer.querySelector(selector)
  select('.pane').classList.add('ev-wide')
  select('[data-btn=evidenceList]').onclick=back
  if(solved)return
  const strip=select('[data-part=bottom]'),slider=select('.ev-controls input'),glass=select('.ev-scan')
  let drag=null
  function move(value,commit=false){
    slider.value=String(value)
    const v=Number(slider.value),dx=pair.origin+v
    strip.setAttribute('transform','translate('+dx+' 5)')
    slider.setAttribute('aria-valuetext',Math.abs(dx)<5?'Края совпали':dx>0?'Метка правее центра':'Метка левее центра')
    if(commit&&alignEvidence(g,pair,v))show(ui,pair,back)
  }
  move(0)
  slider.oninput=()=>move(slider.value)
  slider.onchange=()=>move(slider.value,true)
  const [left,right]=ui.layer.querySelectorAll('.ev-controls button')
  left.onclick=()=>move(Number(slider.value)-6,true)
  right.onclick=()=>move(Number(slider.value)+6,true)
  glass.onpointerdown=e=>{
    drag={id:e.pointerId,x:e.clientX,from:Number(slider.value)}
    glass.setPointerCapture(e.pointerId)
  }
  glass.onpointermove=e=>{
    if(drag?.id===e.pointerId)move(drag.from+(e.clientX-drag.x)*446/glass.getBoundingClientRect().width)
  }
  glass.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    drag=null
    move(slider.value,true)
  }
  glass.onpointercancel=()=>{drag=null}
}

export function evidenceList(ui,phone){
  const g=ui.g,state=g.evidence
  if(!state||!ui.open('app'))return
  const rows=cases.filter(pair=>state.found.has(pair.items[0]))
  const ready=c=>state.found.has(c.items[1])
  const solved=c=>state.solved.includes(c.key)
  const rank=c=>solved(c)?2:ready(c)?0:1
  rows.sort((a,b)=>rank(a)-rank(b)||cases.indexOf(b)-cases.indexOf(a))
  panel(ui.layer,'Улики · '+state.solved.length+' / '+cases.length,
    (rows.length?'':'<p class="note">Здесь останутся снимки с осмотров. Ищите цветные метки.</p>')+
    rows.map(c=>'<button class="item ev-item" style="--ink:'+c.tint+'" data-case="'+c.key+'" '+(!ready(c)?'disabled':'')+'>'+
      icon(solved(c)?'check':ready(c)?'scan':'camera')+'<span>'+c.title+'<small>'+
      (ready(c)?c.sources.join(' + '):c.sources[0]+' · ещё нет пары')+'</small></span>'+
      '<strong>'+(solved(c)?'Открыто':ready(c)?'Сверить':'1 / 2')+'</strong></button>').join('')+
    button('evidenceBack','К звонкам','back'),()=>ui.close())
  ui.layer.querySelector('[data-btn=evidenceBack]').onclick=()=>ui.calls(phone)
  for(const el of ui.layer.querySelectorAll('[data-case]')){
    const pair=rows.find(c=>c.key===el.dataset.case)
    if(pair&&ready(pair))el.onclick=()=>show(ui,pair,()=>evidenceList(ui,phone))
  }
}
