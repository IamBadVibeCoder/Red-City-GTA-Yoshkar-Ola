import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

// Fixed-distance, fixed-step drive toward Uspenskaya along Pervomayskaya.
// The rendered control poses and CPU streaming timings are independent.
// This does not claim to measure end-user FPS in software Chromium.
const dest=process.argv[2]||'../red-city-qa/lenin-centre/lod'
await mkdir(dest,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']})
try{
  for(const q of [0,2]){
    const p=await browser.newPage({viewport:q?{width:1152,height:648}:{width:844,height:390},hasTouch:q===0})
    p.setDefaultTimeout(75000)
    const errors=[]
    p.on('pageerror',err=>errors.push(err.message))
    await p.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
    await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&mobile='+(q?0:1)+'&pos=-212.3,-374.1,-2.79,0,877')
    await p.waitForFunction(()=>window.rc!==undefined)
    const report=await p.evaluate(({q})=>{
      const w=rc.world,t=rc.terrain,focus=w.buildings[101]
      const v=31.9444,rate=q?60:30,dv=v/rate,run=822
      const tile=b=>Math.floor(b.x/128)*10000+Math.floor(b.z/128)
      const id=tile(focus),key=Math.floor(focus.x/384)+':'+Math.floor(focus.z/384)
      const route=[]
      for(let d=-run;d<=38;d+=dv){
        const x=-486.9-.3449*d,z=375.1+.9386*d
        const hit=w.nearest(x,z,49,o=>o.r.name==='Первомайская улица')
        if(!hit)continue
        const {s,t:u}=hit,k=s.dz>=0?1:-1
        route.push({x:s.a.x+s.dx*u+s.dz*2.08*k,z:s.a.z+s.dz*u-s.dx*2.08*k,
          yaw:Math.atan2(s.dx*k,-s.dz*k),speed:v,s:s.id})
      }
      const elapsed=[],events=[],gaps=[],ready={}
      let last='',requested=null,desiredWork=null,delay=0
      const initial=route[0]
      t.update(initial,0,.2,true,initial.yaw)
      const dist=(x,z)=>Math.hypot(focus.x-x,focus.z-z)
      let close=Infinity,longestStep=0
      for(const [i,p] of route.entries()){
        const begin=performance.now()
        t.update(p,i/rate,.2,false,p.yaw)
        elapsed.push(performance.now()-begin)
        const d=dist(p.x,p.z)
        close=Math.min(close,d)
        if(i)longestStep=Math.max(longestStep,Math.hypot(p.x-route[i-1].x,p.z-route[i-1].z))
        const f=t.backdrop.cells.has(key),c=t.active.get(id),pending=t.queue.find(item=>item.id===id)
        const level=c?.detail?'near':c?'block':f?'horizon':'empty'
        const status=level+(pending?(pending.detail?'+near':'+block'):'')
        if(status!==last){
          events.push({i,at:+d.toFixed(1),level:status,s:p.s})
          last=status
        }
        if(pending&&!requested){requested=i;desiredWork=pending.detail?'near':'block'}
        if(!pending&&requested!==null){
          delay=Math.max(delay,i-requested)
          if(level===desiredWork)ready[level]={frames:i-requested,metres:+(dv*(i-requested)).toFixed(2),radius:+d.toFixed(1)}
          requested=null
        }
        const alpha=t.edge.value
        if(!c&&d<alpha.y-14||!f&&!c&&d<840)gaps.push([i,d])
      }
      elapsed.sort((a,b)=>a-b)
      const pct=r=>+elapsed[Math.floor((elapsed.length-1)*r)].toFixed(3)
      return {q,rate,frames:route.length,speedKmh:+(v*3.6).toFixed(1),closest:+close.toFixed(2),
        maxStep:+longestStep.toFixed(2),waitFrames:delay,waitMs:+(1000*delay/rate).toFixed(1),ready,events,
        gaps:gaps.length,streamMs:{median:pct(.5),p95:pct(.95),p99:pct(.99),peak:pct(1)}}
    },{q})
    for(const [name,x,y,z] of [['crest',-471,3.8,335],['mid',-381,17.65,98],['far',-314,28.299,-129]]){
      const shot=await p.evaluate(({x,y,z})=>{
        const {camera,renderer,scene,terrain}=rc
        Object.assign(s.player,{x,z})
        s.cameraYaw=Math.atan2(-449-x,z-404)
        terrain.update(s.player,0,.24,true,s.cameraYaw)
        render(-1)
        rc.playerModels.get(s.player).visible=false
        camera.position.set(x,y,z)
        camera.lookAt(-449,15.87,404)
        const dist=Math.hypot(-449-x,404-z)
        camera.fov=Math.atan(24/dist)*360/Math.PI
        camera.updateProjectionMatrix()
        renderer.render(scene,camera)
        return renderer.domElement.toDataURL('image/jpeg',.92)
      },{x,y,z})
      await writeFile(dest+'/q'+q+'-'+name+'.jpg',Buffer.from(shot.split(',')[1],'base64'))
    }
    console.log(JSON.stringify({...report,errors}))
    await writeFile(dest+'/q'+q+'.json',JSON.stringify({...report,errors},null,2))
    assert.deepEqual(errors,[])
    assert.ok(report.frames>735&&report.closest<59)
    assert.equal(report.gaps,0)
    assert.ok(report.events.some(e=>e.level==='near'))
    await p.close()
  }
}finally{await browser.close()}
