import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

const touch=!process.argv.includes('pc')
const width=+(process.env.WIDTH||(touch?568:1152)),height=+(process.env.HEIGHT||(touch?320:648))
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
const failures=[],out=process.env.QA_DIR||'../red-city-qa/chats'
mkdirSync(out,{recursive:true})
p.setDefaultTimeout(28000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(-110))})
const shot=name=>p.screenshot({path:out+'/chat-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
const press=loc=>touch?loc.tap():loc.click()
const loc=s=>p.locator(s)
const click=s=>press(loc(s))
const phone=()=>touch?click('#openPhone'):p.keyboard.press('t')
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    g.input.layout();g.ui.update()
  })
  const check=async()=>{
    const overflow=await p.evaluate(()=>[...document.querySelectorAll('.city-post,.city-feed,.city-filter,.post-talk,.pane-body,footer')].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>3).map(e=>[e.className,e.scrollWidth-e.clientWidth]))
    assert.deepEqual(overflow,[])
  }
  await phone()
  if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
  await click('[data-btn=app4]')
  await check()
  await shot('feed')
  await click('[data-btn=like0]')
  assert.equal(await loc('[data-btn=like0]').getAttribute('aria-pressed'),'true')
  await click('[data-story="0"] [data-talk]')
  await shot('pick')
  await click('[data-story="0"] [data-send="1"]')
  await check()
  await click('[data-filter=mine]')
  assert.equal(await loc('.city-post:visible').count(),1)
  await click('[data-close]')
  const post=await p.evaluate(()=>{
    const g=rc
    g.load(true,JSON.parse(JSON.stringify(g.runs)))
    for(let i=0;i<269;i++)g.step(1/30,{})
    g.input.layout();g.ui.update()
    return g.posts[0]
  })
  console.log(post.by,post.place,post.liked,post.reply,post.replied,post.fresh)
  assert.ok(post.liked&&post.reply===1&&post.replied&&post.fresh)
  await phone()
  await shot('badge')
  assert.equal(await loc('.local-app em, .ks-more sup').innerText(),'1')
  if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
  await click('[data-btn=app4]')
  assert.equal(await loc('.post-talk .opinion').count(),2)
  await loc('.post-talk .opinion').last().scrollIntoViewIfNeeded()
  await shot('replied')
  await click('[data-filter=place]')
  await click('[data-story="0"] [data-spot]')
  await loc('.rc-picked h2').waitFor()
  console.log(await loc('.rc-picked h2').innerText())
  await shot('map')
  await click('.rc-picked [data-action=route]')
  const gap=await p.evaluate(async id=>{
    const {postSpots}=await import('/src/neighbourhood.js')
    const q=postSpots(rc.world).get(id).point
    return Math.hypot(rc.pin.x-q.x,rc.pin.z-q.z)
  },post.place)
  assert.ok(gap<=3,String(gap))
  assert.deepEqual(failures,[])
  console.log('passed',width,height)
}finally{await b.close()}
