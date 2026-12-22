import {webkit,chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const wk=process.env.WEBKIT,folder=process.env.QA_DIR||'../red-city-qa/live-lines'
const url=process.env.BASE_URL||'http://127.0.0.1:4187/'
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const width=+(process.env.WIDTH||812),height=+(process.env.HEIGHT||375)
const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
const issues=[]
p.on('pageerror',err=>issues.push(err.message))
p.on('response',resp=>{if(resp.status()>=400)issues.push(resp.status()+' '+new URL(resp.url()).pathname)})
p.setDefaultTimeout(58000)
const tap=sel=>p.locator(sel).first().tap()
const shot=s=>p.screenshot({path:folder+'/'+s+'.jpg',quality:94})
try{
  await mkdir(folder,{recursive:true})
  await p.goto(url)
  await tap('#free')
  await tap('#radar')
  await tap('.journey-toggle')
  await p.waitForSelector('[data-line-index]')
  const lines=await p.locator('[data-line-index]').evaluateAll(nodes=>nodes.map(el=>({
    id:el.dataset.lineIndex,tag:el.textContent.replace(/[↻↺]/g,'').trim(),label:el.ariaLabel||el.title
  })))
  console.log(lines.map(x=>x.tag).join(' '))
  await shot('network')
  for(const entry of lines){
    await tap('[data-line-index="'+entry.id+'"]')
    await p.waitForSelector('[data-place]')
    entry.stops=await p.locator('.journey-stations [data-place]').allTextContents()
    assert.ok(entry.stops.length>=3,entry.label)
    if(['1К','17К','21К','22К','40К','24-П'].includes(entry.tag))await shot('line-'+entry.id)
    await tap('.journey-all')
  }
  await writeFile(folder+'/routes.json',JSON.stringify(lines,null,2))
  const ids=new Set(lines.map(e=>e.tag))
  console.log('Directions',lines.length,'labels',ids.size,'stops',lines.reduce((s,e)=>s+e.stops.length,0))
  assert.equal(ids.size,20)
  for(const label of ['1К','17К','21К','22К','40К'])assert.ok(ids.has(label),label)
  const routes=new Set(lines.map(e=>e.stops.join('|')))
  assert.equal(routes.size,lines.length)
  const branch=lines.find(e=>e.tag==='17К')
  await tap('[data-line-index="'+branch.id+'"]')
  const index=Math.min(21,branch.stops.length-1)
  await tap('[data-place="'+index+'"]')
  await p.waitForSelector('[data-ride=station]')
  await shot('platform')
  assert.match(await p.locator('.journey-main').innerText(),/Тельмана/)
  await tap('[data-ride=station]')
  await p.waitForSelector('[data-ride=start],[data-ride=plain]')
  await shot('plan')
  console.log('Journey',await p.locator('.journey').innerText())
  await tap('[data-ride=start]')
  await p.waitForSelector('#radar')
  await shot('guide')
  assert.deepEqual(issues,[])
}catch(e){
  console.warn(issues)
  await shot('error').catch(()=>{})
  throw e
}finally{await browser.close()}
