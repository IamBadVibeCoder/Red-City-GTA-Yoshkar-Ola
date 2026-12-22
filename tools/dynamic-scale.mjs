import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,quality=Number(process.env.QUALITY)||0
const dir='../red-city-qa/scale/'+(process.argv[2]||'trial')+'-'+(web?'wk':'ch')+quality
await mkdir(dir,{recursive:true})
const browser=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:quality?{width:962,height:540}:{width:806,height:375},hasTouch:!quality,isMobile:!quality,deviceScaleFactor:+process.env.DPR||1})
p.setDefaultTimeout(155000)
const errors=[]
p.on('pageerror',err=>errors.push(err.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-560))})
try{
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({audio:false,music:false,quality:q,auto:false})),quality)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(async()=>{
    const g=rc,v=g.graphics
    g.started=true
    g.load(true)
    document.querySelector('#splash').hidden=true
    g.input.layout()
    g.step(.033,{})
    window.measure=async data=>{
      const img=new Image()
      img.src=data
      await img.decode()
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
      canvas.width=160;canvas.height=80
      ctx.drawImage(img,0,0,160,80)
      const raw=ctx.getImageData(0,0,160,80).data
      const mean=(x,y,w,h)=>{
        let sum=0
        for(let i=y;i<y+h;i++)for(let j=x;j<x+w;j++){
          const k=(i*160+j)*4
          sum+=raw[k]+raw[k+1]+raw[k+2]
        }
        return Math.round(sum/(w*h*3))
      }
      return [mean(0,0,160,80),mean(0,0,160,2),mean(158,0,2,80),mean(0,78,160,2),mean(0,0,2,80)]
    }
    let changes=0
    const watch=new MutationObserver(records=>changes+=records.length)
    watch.observe(g.canvas,{attributes:true,attributeFilter:['width','height']})
    window.frame=async target=>{
      v.scale=target
      v.resize()
      const at=performance.now()
      const from=g.snapshot(false),elapsed=Math.round(performance.now()-at)
      const gl=v.renderer.getContext(),vp=Array.from(gl.getParameter(gl.VIEWPORT))
      const code=gl.getError()
      v.draw(g,.016)
      return {changes,from,vp,code,elapsed,programs:v.renderer.info.programs.length,area:v.film.small?[v.film.small.image.width,v.film.small.image.height]:null,buffer:[g.canvas.width,g.canvas.height]}
    }
    await frame(1)
    await frame(1)
  })
  let programs
  for(const [i,target] of [1,.895,.79,.685,.62,.68,.735,.79,.895,1,1].entries()){
    const data=await p.evaluate(target=>window.frame(target),target)
    const shot=await p.screenshot({path:dir+'/'+i+'.jpg',type:'jpeg',quality:90,scale:'css'})
    const path='data:image/jpeg;base64,'+shot.toString('base64')
    const [screen,snap]=await p.evaluate(([a,b])=>Promise.all([measure(a),measure(b)]),[path,data.from])
    await writeFile(dir+'/'+i+'-photo.jpg',Buffer.from(data.from.split(',')[1],'base64'))
    console.log(i,target,data.changes,data.programs,data.elapsed,data.vp,screen,snap)
    if(!i)programs=data.programs
    assert.ok(data.programs<=programs+2,'recompiled materials on resize')
    if(data.changes||data.code||screen.some((v,j)=>v<snap[j]*.55||v>snap[j]*1.65||v<7))errors.push([i,screen,snap])
    assert.deepEqual(data.vp,[0,0,...data.buffer])
    assert.deepEqual(data.area,target===1?null:data.buffer.map(n=>Math.round(n*target)))
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
