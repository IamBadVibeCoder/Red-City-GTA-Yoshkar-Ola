// Measure the actual browser draw workload. Times include driver latency
// on this host and are not an estimate of the frame rate on a device.
import {chromium,webkit} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,quality=Number(process.env.QUALITY)||0
const dir='../red-city-qa/initial'
await mkdir(dir,{recursive:true})
const name=(process.argv[2]||'frame')+'-'+(web?'wk':'ch')+quality
const browser=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:quality?{width:1152,height:648}:{width:844,height:390},hasTouch:!quality,isMobile:!quality})
p.setDefaultTimeout(155000)
const errors=[]
p.on('pageerror',err=>errors.push(err.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-560))})
try{
  await p.addInitScript(q=>{
    localStorage.setItem('red-city-prefs',JSON.stringify({audio:false,music:false,quality:q,auto:false}))
    const proto=WebGL2RenderingContext.prototype
    const list=new Map(),origLink=proto.linkProgram
    let active
    const memory={bytes:0,texture:0,count:0,active:0,peak:0}
    const units=new Map(),storage=new Map()
    let unit=0
    for(const key of ['bindTexture','activeTexture','deleteTexture','texSubImage2D']){
      const method=proto[key]
      proto[key]=function(...args){
        const [target,id]=args
        if(key==='activeTexture')unit=target-this.TEXTURE0
        if(key==='bindTexture'&&target===this.TEXTURE_2D)units.set(unit,id)
        if(key==='deleteTexture'){
          memory.active-=storage.get(target)?.size||0
          storage.delete(target)
        }
        if(key==='texSubImage2D'&&target===this.TEXTURE_2D&&id===0){
          const row=storage.get(units.get(unit)),source=args.at(-1)
          if(row)row.name=source?.currentSrc?.split('/').slice(-2).join('/')||source?.constructor?.name
        }
        return method.apply(this,args)
      }
    }
    proto.linkProgram=function(program){
      const start=performance.now()
      const out=origLink.call(this,program)
      list.set(program,{id:list.size,calls:0,tris:0,link:performance.now()-start})
      return out
    }
    const use=proto.useProgram
    proto.useProgram=function(program){
      active=list.get(program)
      return use.call(this,program)
    }
    const data=proto.bufferData
    proto.bufferData=function(target,array,...args){
      const bytes=array?.byteLength??array
      if(typeof bytes==='number')memory.bytes+=bytes
      return data.call(this,target,array,...args)
    }
    const image=proto.texImage2D
    proto.texImage2D=function(target,mip,internal,w,h,border,format,type,pixels){
      if(target===this.TEXTURE_2D&&!mip&&arguments.length===9&&w>0&&h>0){
        const id=units.get(unit)
        const size=w*h*(type===this.HALF_FLOAT?8:type===this.FLOAT?16:type===this.UNSIGNED_SHORT?2:4)
        memory.active+=size-(storage.get(id)?.size||0)
        memory.peak=Math.max(memory.peak,memory.active)
        memory.texture+=size
        memory.count++
        storage.set(id,{size,w,h,mips:1,format:internal,name:'renderable'})
      }
      return image.apply(this,arguments)
    }
    const texture=proto.texStorage2D
    proto.texStorage2D=function(target,mips,format,w,h){
      const b=format===this.R8?1:format===this.RG8||format===this.DEPTH_COMPONENT16?2:format===this.RGBA16F?8:4
      memory.count++
      const size=w*h*b*(mips>1?4/3:1)
      memory.texture+=size
      memory.active+=size
      memory.peak=Math.max(memory.peak,memory.active)
      storage.set(units.get(unit),{size,w,h,mips,format})
      return texture.apply(this,arguments)
    }
    for(const key of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']){
      const draw=proto[key]
      proto[key]=function(...args){
        if(active){
          active.calls++
          if(args[0]===this.TRIANGLES)
            active.tris+=(args[key.includes('Elements')?1:2]/3)*(key.includes('Instanced')?args.at(-1):1)
        }
        return draw.apply(this,args)
      }
    }
    const timers={}
    window.watchCost=(object,keys,label='')=>{
      for(const key of keys){
        const method=object?.[key]
        if(!method||method.tracking)continue
        const tag=label+key
        object[key]=function(...args){
          const start=performance.now()
          try{return method.apply(this,args)}
          finally{
            const row=timers[tag]??={total:0,peak:0,calls:0}
            const elapsed=performance.now()-start
            row.total+=elapsed;row.peak=Math.max(row.peak,elapsed);row.calls++
          }
        }
        object[key].tracking=true
      }
    }
    window.watchCost(proto,['getProgramInfoLog','getShaderInfoLog','getActiveAttrib','linkProgram','compileShader','getProgramParameter','getShaderParameter','getActiveUniform','texSubImage2D','getUniformLocation','getAttribLocation','bindTexture','bufferData','generateMipmap','texStorage2D','drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced'],'gl.')
    if(globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask')){
      window.blocks=[]
      new PerformanceObserver(e=>window.blocks.push(...e.getEntries().map(row=>[Math.round(row.startTime),Math.round(row.duration)]))).observe({type:'longtask',buffered:true})
    }
    window.inventory=()=>{
      const v=window.rc.graphics,r=v.renderer,gl=r.getContext()
      for(const pr of r.info.programs){
        const row=list.get(pr.program)
        if(row)row.type=pr.name||pr.type||'Unnamed'
      }
      const programs=[...list.values()].sort((a,b)=>b.tris-a.tris)
      const resources=[...storage.values()].sort((a,b)=>b.size-a.size)
      const snapshot=structuredClone({t:performance.now(),programs,memory,parallel:!!gl.getExtension('KHR_parallel_shader_compile'),timers,blocks:window.blocks,resources,stats:v.film.stats,renderer:r.info.memory,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight})
      for(const row of programs)row.calls=row.tris=0
      return snapshot
    }
    addEventListener('city-loaded',()=>window.booted=window.inventory())
  },quality)
  if(process.env.FALLBACK)await p.route('**/dome-v1.webp',route=>route.fulfill({contentType:'image/webp',body:'incomplete'}))
  await p.goto(process.env.QA_URL||'http://127.0.0.1:5187/',{waitUntil:'domcontentloaded'})
  await p.waitForSelector('#free')
  if(process.env.IDLE)await p.waitForTimeout(Number(process.env.IDLE))
  const result=await p.evaluate(async story=>{
    const g=window.rc
    window.watchCost(g,['start','load','step'],'game.')
    const v=g.graphics
    window.watchCost(v,['sync','lens','draw'],'view.')
    for(const k of Object.keys(v))if(v[k]?.update instanceof Function)window.watchCost(v[k],['update'],k+'.')
    window.watchCost(v.renderer,['render','compile','compileAsync'],'render.')
    const before=performance.now()
    const original=g.graphics.draw.bind(g.graphics)
    let first
    return new Promise(resolve=>{
      g.graphics.draw=(...args)=>{
        const start=performance.now()
        original(...args)
        if(!first){first=window.inventory();first.ms=first.t-start}
        else{
          const next=window.inventory()
          next.ms=next.t-start
          g.graphics.draw=original
          resolve({before,first,next,boot:window.booted})
        }
      }
      document.querySelector(story?'#story':'#free').click()
    })
  },Boolean(process.env.STORY))
  assert.deepEqual(errors,[])
  await writeFile(dir+'/'+name+'.json',JSON.stringify(result,null,2))
  for(const [key,r] of Object.entries(result))if(r.programs){
    const summary={}
    for(const row of r.programs)if(row.calls){
      const slot=summary[row.type||'untracked']??=[0,0,0]
      slot[0]++;slot[1]+=row.calls;slot[2]+=row.tris
    }
    console.log(key,Math.round(r.t),Math.round(r.ms??0),r.programs.length,r.stats,r.renderer)
    console.log('MiB buffers',+(r.memory.bytes/1048576).toFixed(1),'2D textures',+(r.memory.texture/1048576).toFixed(1),r.memory.count)
    console.log('MiB active/peak',+(r.memory.active/1048576).toFixed(1),+(r.memory.peak/1048576).toFixed(1))
    if(key==='first'){
      console.log('Parallel',r.parallel,'long tasks',r.blocks?.slice(-5))
      console.log('Duration/peak/calls',Object.entries(r.timers).sort((a,b)=>b[1].total-a[1].total).filter(([,v])=>v.total>4).map(([k,v])=>k+' '+Math.round(v.total)+'/'+Math.round(v.peak)+'/'+v.calls).join(', '))
    }
    if(key==='next')console.log(summary)
  }
}finally{await browser.close()}
