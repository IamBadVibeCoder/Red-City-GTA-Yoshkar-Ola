// Run two local production builds together. No game server is required.
// The test hook and the fixed clock are installed only in these pages.
import {chromium,webkit} from 'playwright'
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {resolve,sep} from 'node:path'

const [profile,previous,current,mode]=process.argv.slice(2)
assert.ok(['desktop','webkit','touch'].includes(profile)&&previous&&current&&(!mode||mode==='reverse'),
  'node tools/city81/frames.mjs desktop|webkit|touch previous/dist current/dist [reverse]')
const reverse=mode==='reverse',touch=profile!=='desktop'
const origin='https://red-city.localhost'
const sites=[[484,-165.8,1.22],[4358.9,-718.94,2.1],[-3092,-337,-1.7],[2370.44,-508.62,1.894]]
const pages=[],frames=5,pairs=8
const rows=[],q=touch?0:1
async function run(){
 for(const [x,z,yaw] of sites){
  const init=({x,z,yaw,q})=>{
   const g=window.rc,G=g.graphics,T=G.terrain,gl=G.renderer.getContext()
   let seed=172389
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const location={x,z,yaw}
   g.load(true,{explore:{location,view:yaw}})
   G.quality(q);G.scale=1
   Object.assign(g.player,location)
   g.cameraYaw=yaw;g.minutes=x<0?1223:850;g.day=0;g.t=12
   T.update(g.player,g.t,g.weather.wet,true,g.cameraYaw,g.weather.wind)
   const pixel=new Uint8Array(4)
   const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   let j=0
   window.renderBench=n=>{
    const sim=[]
    let tris=0
    const t0=performance.now()
    for(let i=0;i<n;i++){
     seed=680003+j*37921;g.cameraYaw=yaw+(j++)*.019
     g.step(1/30,{forward:.6})
     G.draw(g,1/30);g.ui.update()
     tris+=G.film.stats.triangles
     sim.push([g.life.seed,G.playerModels.get(g.player)?.userData.seed,g.player.x,g.player.z,g.life.cars.length,g.life.people.length])
    }
    sync()
    return {ms:(performance.now()-t0)/n,tris:tris/n,sim,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,error:gl.getError()}
   }
   return window.renderBench(6)
  }
  for(const p of pages)assert.equal((await p.evaluate(init,{x,z,yaw,q})).error,0)
  for(let k=0;k<pairs;k++){
   let prev
   for(const i of (k+Number(reverse))%2?[1,0]:[0,1]){
    const {sim,...hit}=await pages[i].evaluate(n=>window.renderBench(n),frames)
    assert.equal(hit.error,0)
    if(prev)assert.deepEqual([sim,hit.w,hit.h],prev)
    prev=[sim,hit.w,hit.h]
    rows.push({x,k,old:i===0,...hit})
   }
  }
  const stat=old=>rows.filter(r=>r.x===x&&r.old===old).reduce((a,r)=>a+r.ms,0)/pairs
  console.log(profile,x,stat(true).toFixed(2),stat(false).toFixed(2))
 }
}

async function open(index){
  const root=resolve(index?current:previous)
  const browser=profile==='webkit'?await webkit.launch({executablePath:process.env.WEBKIT}):
    await chromium.launch({executablePath:process.env.CHROMIUM,headless:false,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']})
  const result={errors:[]}
  const p=await browser.newPage({hasTouch:touch,isMobile:touch,serviceWorkers:'block',viewport:touch?{width:844,height:390}:{width:1152,height:648}})
  p.setDefaultTimeout(75000)
  p.on('pageerror',e=>{result.errors.push(e.stack||e.message);console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.warn(m.text().slice(0,850));result.errors.push(m.text().slice(0,1250))}})
  const click=selector=>p.locator(selector).first()[touch?'tap':'click']()
  try{
    await p.route('**/*',r=>{
      const u=new URL(r.request().url())
      const f=resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)))
      if(u.origin!==origin||!f.startsWith(root+sep)||!existsSync(f)){result.errors.push('Non-local asset: '+u.pathname);return r.abort()}
      if(u.pathname.startsWith('/assets/index-')&&f.endsWith('.js')){
        result.entry=u.pathname
        const src=readFileSync(f,'utf8')
        const body=src.replace(/await ([a-zA-Z_$][a-zA-Z0-9_$]*)[.]prepare[(]/, 'window.rc=$1,await $1.prepare(')
        if(body===src)throw Error('Missing local entry hook')
        return r.fulfill({contentType:'text/javascript',body})
      }
      return r.fulfill({path:f})
    })
    await p.routeWebSocket('**/*',()=>{})
    await p.addInitScript(optOut=>{
      let seed=804819
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      localStorage.setItem('red-city-prefs',JSON.stringify({quality:1,auto:false,audio:false}))
      if(optOut)localStorage.setItem(optOut,'1')
    },process.env.LOCAL_OPT_OUT)
    await p.goto(origin+'/',{waitUntil:'domcontentloaded'})
    await p.waitForSelector('#free')
    await p.evaluate(()=>{
      const g=window.rc,real=g.frame
      g.frame=ts=>{
        if(!document.getElementById('splash').hidden){g.last=ts-1000/30;real(ts)}
        else window.ready=true
      }
    })
    await click('#free')
    await p.waitForFunction(()=>window.ready)
    console.log(profile,result.entry)
    await p.evaluate(()=>{rc.load(true,{explore:{}});rc.input.layout()})
    pages[index]=p
    if(index===Number(reverse))await open(1-index)
    else await run()
    assert.deepEqual(result.errors,[])
  }finally{await browser.close()}
}
await open(Number(reverse))
const mean=(old,key)=>rows.filter(r=>r.old===old).reduce((a,r)=>a+r[key],0)/(rows.length/2)
const before=mean(true,'ms'),after=mean(false,'ms')
console.log({profile,reverse,frames:rows.length/2*frames,width:rows[0].w,height:rows[0].h,
  before,after,throughputChangePct:(before/after-1)*100,
  trianglesBefore:mean(true,'tris'),trianglesAfter:mean(false,'tris')})
