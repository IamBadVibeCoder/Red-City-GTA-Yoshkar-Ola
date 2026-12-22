import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

const touch=!process.argv.includes('pc')
const width=+(process.env.WIDTH||(touch?568:1152)),height=+(process.env.HEIGHT||(touch?320:648))
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
const failures=[],out=process.env.QA_DIR||'../red-city-qa/photographs'
mkdirSync(out,{recursive:true})
p.setDefaultTimeout(65000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(-110))})
const shot=name=>p.screenshot({path:out+'/club-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
const press=loc=>touch?loc.tap():loc.click()
const loc=s=>p.locator(s)
const click=s=>press(loc(s))
const phone=()=>touch?click('#openPhone'):p.keyboard.press('t')
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await click("#free")
  await p.waitForSelector("#radar")
  async function club(){
    await phone()
    if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
    await click('[data-btn=app2]')
    await click('[data-btn=press]')
    const overflow=await p.evaluate(()=>[...document.querySelectorAll('.press,.brief,.press-tabs,.pane-body,footer')].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>3).map(e=>[e.className,e.scrollWidth-e.clientWidth]))
    assert.deepEqual(overflow,[])
  }
  await club()
  await shot('menu')
  for(const id of ['arch','cranes']){
    const row='[data-brief="'+id+'"]'
    await loc(row).scrollIntoViewIfNeeded()
    await shot('task-'+id)
    await click(row+' [data-spot]')
    await loc('.rc-picked h2').waitFor()
    console.log(await loc('.rc-picked h2').innerText())
    await shot('route-'+id)
    await click('.rc-picked [data-action=travel]')
    console.log("arrival",await p.evaluate(()=>[rc.interaction?.[1],rc.player.x,rc.player.z,rc.menu]))
    await p.waitForFunction(()=>rc.interaction?.[1]==='photo')
    if(touch)await click('[data-pad=act]')
    else await p.keyboard.press('e')
    await p.waitForFunction(()=>document.querySelector('#viewfinder').classList.contains('locked'))
    if(wk)await p.evaluate(()=>rc.graphics.renderer.getContext().finish())
    await p.waitForTimeout(410)
    console.log(await loc('#shootLabel').innerText())
    await shot('aim-'+id)
    await click('#shutter')
    await p.waitForFunction(id=>rc.cards.book[id],id)
    await club()
    await loc(row+' img').scrollIntoViewIfNeeded()
    assert.ok(await loc(row+' img').evaluate(el=>el.naturalWidth===248))
    await shot('captured-'+id)
  }
  await click('[data-close]')
  const checks=await p.evaluate(()=>{
    rc.load(true,JSON.parse(localStorage.getItem('red-city-1')))
    rc.input.layout();rc.ui.update()
    return [rc.photos.length,Object.keys(rc.cards.book).length,rc.posts[0].card]
  })
  assert.deepEqual(checks,[2,2,'cranes'])
  await phone()
  if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
  await click('[data-btn=app4]')
  await click('[data-filter=mine]')
  assert.equal(await loc('.city-post:visible img').count(),2)
  await shot('results')
  assert.deepEqual(failures,[])
  console.log('passed',width,height)
}finally{await b.close()}
