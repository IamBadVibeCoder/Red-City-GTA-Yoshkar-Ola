import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const entry='./assets/index.js',chunk='./assets/game.js'
const guard=html.match(/<script>([\s\S]*?RC_ENTRY[\s\S]*?)<\/script>/)[1]
  .replace('/* RC_ENTRY */null',JSON.stringify(entry))
  .replace('/* RC_CHUNKS */[]',JSON.stringify([chunk]))
  .replace('/* RC_PRELOAD */[]',JSON.stringify([entry,chunk]))
const base='https://city.test/play/?mode=free&smoke=1'

// Expose the parsed launch controls without ever firing DOMContentLoaded.
function boot(t,attempt=0,failPreload=false){
  t.mock.timers.enable({apis:['setTimeout']})
  const tick=ms=>t.mock.timers.tick(ms)
  const events=new EventTarget(),document=new EventTarget(),navigator={onLine:true}
  const emit=type=>events.dispatchEvent(new Event(type,{cancelable:true}))
  const head=[],moves=[],edits=[]
  const location=new URL(base+(attempt?'&rc_retry='+attempt:'')+'#saved')
  location.replace=url=>moves.push(url)
  const history={replaceState:(_,title,url)=>edits.push(url)}
  const nodes={waitText:{},load:{value:8},launch:{append:node=>{nodes[node.id]=node}}}
  class HTMLLinkElement {}
  class HTMLScriptElement {static supports(type){return type==='importmap'}}
  document.readyState='loading'
  document.head={append:node=>head.push(node)}
  document.getElementById=id=>document.readyState==='loading'?null:nodes[id]
  document.createElement=tagName=>tagName==='link'?new HTMLLinkElement():tagName==='script'?new HTMLScriptElement():{tagName}
  let resource
  class PerformanceObserver {
    static supportedEntryTypes=['resource']
    constructor(callback){resource=()=>callback({getEntries:()=>[{name:new URL(chunk,location).href}]})}
    observe(){}
    disconnect(){resource=null}
  }
  const win={URL,document,location,history,navigator,PerformanceObserver,setTimeout,clearTimeout,
    HTMLScriptElement,HTMLLinkElement,
    addEventListener:events.addEventListener.bind(events),
    removeEventListener:events.removeEventListener.bind(events)}
  runInNewContext(guard,{...win,window:win})
  if(failPreload){
    const target=head.find(node=>node.rel==='modulepreload')
    assert.ok(target)
    events.dispatchEvent(Object.defineProperty(new Event('error'),'target',{value:target}))
  }
  document.readyState='interactive'
  document.dispatchEvent(new Event('readystatechange'))
  return {emit,tick,nodes,head,navigator,moves,edits,resource:()=>resource()}
}

test('A failed preload before the document is parsed prevents starting a broken entry',t=>{
  const {head,tick,moves}=boot(t,0,true)
  assert.ok(!head.some(node=>node.type==='module'))
  tick(1500)
  assert.deepEqual(moves,[base+'&rc_retry=1#saved'])
})

test('Offline errors wait for the connection and restart exactly once',t=>{
  const {navigator,emit,tick,nodes,moves}=boot(t)
  navigator.onLine=false
  assert.equal(emit('city-download-error'),false)
  assert.equal(emit('city-progress'),false)
  emit('vite:preloadError')
  tick(120000)
  assert.ok(nodes.retry)
  assert.deepEqual(moves,[])
  navigator.onLine=true
  emit('online')
  emit('online')
  nodes.retry.onclick()
  tick(120000)
  assert.deepEqual(moves,[base+'&rc_retry=1#saved'])
})

test('Completing before a scheduled retry keeps the current game running',t=>{
  const {emit,tick,moves}=boot(t)
  emit('vite:preloadError')
  tick(1499)
  emit('city-loaded')
  tick(120000)
  assert.deepEqual(moves,[])
})

test('Late success cancels offline recovery and removes only the retry parameter',t=>{
  const {head,navigator,emit,tick,nodes,moves,edits}=boot(t,1)
  const imports=JSON.parse(head.find(node=>node.type==='importmap').textContent).imports
  assert.equal(imports[entry],entry+'?rc_retry=1')
  assert.equal(imports[chunk],chunk+'?rc_retry=1')
  assert.deepEqual(head.filter(n=>n.type==='module').map(n=>n.src),[imports[entry]])
  navigator.onLine=false
  emit('city-download-error')
  emit('city-loaded')
  navigator.onLine=true
  emit('online')
  emit('vite:preloadError')
  nodes.retry.onclick()
  tick(120000)
  assert.deepEqual(edits,[base+'#saved'])
  assert.deepEqual(moves,[])
})

test('A silent stall at 8% offers a button before automatic recovery',t=>{
  const {nodes,tick,moves}=boot(t)
  tick(12000)
  assert.equal(nodes.retry.tagName,'button')
  assert.equal(nodes.load.value,8)
  assert.deepEqual(moves,[])
  tick(33000)
  tick(1500)
  assert.deepEqual(moves,[base+'&rc_retry=1#saved'])
})

test('Same-origin resources and game progress each reset inactivity until GPU setup',t=>{
  const {nodes,tick,emit,resource,moves}=boot(t)
  for(let i=0;i<6;i++){tick(10000);resource()}
  for(const value of [12,24,42,53,65,74]){
    tick(10000)
    nodes.load.value=value
    emit('city-progress')
  }
  assert.equal(nodes.retry,undefined)
  tick(120000)
  assert.deepEqual(moves,[])
})

test('Silent stalls stop auto-retrying at attempt two',t=>{
  const {tick,nodes,moves}=boot(t,2)
  tick(120000)
  tick(30000)
  assert.deepEqual(moves,[])
  nodes.retry.onclick()
  assert.deepEqual(moves,[base+'&rc_retry=3#saved'])
})

test('Repeated explicit failures eventually require a manual retry',t=>{
  const {tick,emit,nodes,moves}=boot(t,6)
  emit('city-download-error')
  tick(120000)
  assert.deepEqual(moves,[])
  nodes.retry.onclick()
  assert.deepEqual(moves,[base+'&rc_retry=7#saved'])
})
