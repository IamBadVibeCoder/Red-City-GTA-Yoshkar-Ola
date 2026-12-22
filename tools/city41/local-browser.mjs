import {chromium,webkit} from 'playwright'
import {homedir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {readFileSync,existsSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {resolve,sep} from 'node:path'
const here=fileURLToPath(new URL('.',import.meta.url))
const root=resolve(process.env.DIST||resolve(here,'../../dist'))
export async function inspect(folder,visit){
const out=resolve(process.env.QA_DIR||'../red-city-qa/city41/'+folder)
mkdirSync(out,{recursive:true})
const origin='https://red-city.localhost'
const pc=process.env.CHROMIUM||homedir()+'/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'
const args=process.argv.slice(2)
for (const name of args.length?args:['desktop','webkit']){
  const touch=name==='webkit'
  const browser=touch?await webkit.launch({executablePath:process.env.WEBKIT||'/tmp/rc-gst/browser'}):
    await chromium.launch({executablePath:pc,headless:false,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
  const result={name,touch,errors:[]}
  const p=await browser.newPage({hasTouch:touch,isMobile:touch,serviceWorkers:'block',viewport:touch?{width:844,height:390}:{width:1152,height:648}})
  p.setDefaultTimeout(75000)
  p.on('pageerror',e=>{result.errors.push(e.stack||e.message);console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.warn(m.text().slice(0,850));result.errors.push(m.text().slice(0,1250))}})
  const shot=async label=>p.screenshot({path:resolve(out,name+'-'+label+'.jpg'),quality:92,timeout:60000})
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
    await p.addInitScript(()=>{localStorage.setItem('red-city-prefs',JSON.stringify({quality:1,auto:false,audio:false}))})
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
    console.log(name,result.entry)
    await p.evaluate(()=>{rc.load(true,{explore:{}});rc.input.layout()})
    await visit({name,touch,p,shot,click,result})
    assert.deepEqual(result.errors,[])
  }finally{await browser.close()}
}
}
