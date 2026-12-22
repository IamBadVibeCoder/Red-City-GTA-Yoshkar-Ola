// Cost of joining addresses, streets and facilities after decoding world.json.
// In a fresh process, run with node --expose-gc tools/world-ready.mjs [count].
import {readFileSync} from 'node:fs'
import {PerformanceObserver} from 'node:perf_hooks'
import {World} from '../src/geo/index.js'
const json=readFileSync('public/data/world.json','utf8')
const rounds=Number(process.argv[2])||1
const round=n=>+n.toFixed(1),mb=n=>round(n/1048576)
const events=[]
const observer=new PerformanceObserver(entries=>events.push(...entries.getEntries()))
observer.observe({entryTypes:['gc']})
for(let run=0;run<rounds;run++){
  global.gc?.()
  const t0=performance.now()
  const w=Object.create(World.prototype),it=w.indexWorld(JSON.parse(json),{consume:true})
  const t1=performance.now(),steps=[]
  let stage=29
  for(;;){
    const t=performance.now()
    const {value,done}=it.next()
    steps.push({stage,start:t,length:performance.now()-t})
    if(done)break
    stage=value
  }
  const t2=performance.now(),usage=process.memoryUsage()
  await new Promise(resolve=>setImmediate(()=>setImmediate(resolve)))
  function gc(step){
    return events.reduce((n,e)=>n+Math.max(0,Math.min(e.startTime+e.duration,step.start+step.length)-Math.max(e.startTime,step.start)),0)
  }
  const parts=steps.filter(s=>s.stage>=50&&s.stage<53)
  const peak=Math.max(...parts.map(s=>s.length))
  const worst=steps.slice().sort((a,b)=>b.length-a.length).slice(0,7)
  const toObj=s=>[s.stage,round(s.length),round(gc(s))]
  console.log(JSON.stringify({run,parse:round(t1-t0),index:round(t2-t1),heap:mb(usage.heapUsed),roads:w.segments.length,
    gps:round(parts.reduce((n,s)=>n+s.length,0)),gpsPeak:round(peak),gpsGc:round(parts.reduce((n,s)=>n+gc(s),0)),
    gc:round(gc({start:t1,length:t2-t1})),worst:worst.map(toObj)}))
}
observer.disconnect()
