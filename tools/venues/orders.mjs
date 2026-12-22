import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {WEBKIT,CHROMIUM,QA_DIR,WIDE,QA_URL}=process.env
const out=QA_DIR||'../red-city-qa/inns/orders'
await mkdir(out,{recursive:true})
const browser=WEBKIT?await webkit.launch({executablePath:WEBKIT}):await chromium.launch({
  executablePath:CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({viewport:WIDE?{width:1280,height:720}:{width:844,height:390},hasTouch:!WIDE,isMobile:!WIDE})
  page.setDefaultTimeout(75000)
  const issues=[]
  const issue=msg=>{issues.push(msg);console.error(msg)}
  page.on('pageerror',err=>issue(err.stack||err.message))
  page.on('console',m=>{if(m.type()==='error')issue(m.text())})
  page.on('response',r=>{if(r.status()>=400)issue(r.url()+' '+r.status())})
  await page.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,full:false,audio:false})))
  await page.goto(QA_URL||'http://127.0.0.1:5187/',{waitUntil:'domcontentloaded'})
  const prefix=(WEBKIT?'wk':'ch')+(WIDE?'pc':'touch')
  const shot=async label=>{
    await page.waitForTimeout(100)
    await page.screenshot({path:out+'/'+prefix+'-'+label+'.jpg',quality:90})
    const data=await page.locator('#dialogs .pane-body').evaluate(p=>[p.scrollWidth-p.clientWidth,p.scrollHeight-p.clientHeight])
    console.log(prefix,label,...data)
    assert.equal(data[0],0)
  }
  const press=s=>page.locator(s)[WIDE?'click':'tap']()
  await press('#free')
  await page.waitForFunction(()=>window.rc?.started&&rc.player)
  const enter=async (id,station=false)=>{
    await page.evaluate(({id,station})=>{
      const g=window.rc,p=g.player,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      if(g.room)g.leave()
      if(p.car){p.car.driven=false;p.car=null}
      Object.assign(p,{x:d.x+d.nx,z:d.z+d.nz,speed:0,y:0,ground:0,hp:41})
      g.money=1800
      if(id===978)g.inventory={}
      g.enter(d,d.tenants[0])
      const o=station?g.room.objects?.find(o=>o.station):g.room.counter
      Object.assign(p,{x:o.x,z:o.z})
      const type=g.interaction?.[1]
      if(type!==(station?'look':'counter'))throw Error('interaction '+type+' at '+id)
      g.action()
    },{id,station})
  }
  await enter(978)
  await shot('desk')
  await press('[data-btn=offers]')
  await press('[data-choice=beef]')
  await press('[data-mode="1"]')
  await shot('menu')
  await press('[data-confirm]')
  const state=()=>page.evaluate(()=>[rc.money,rc.player.hp,Object.keys(rc.inventory).length,rc.menu])
  assert.deepEqual(await state(),[1515,41,1,null])
  await page.evaluate(()=>rc.ui.bag())
  await press('[data-gear=food]')
  await press('[data-btn=packed]')
  await shot('packed')
  await press('[data-confirm]')
  assert.deepEqual(await state(),[1515,85,0,null])
  await page.evaluate(()=>rc.ui.counter())
  await press('[data-btn=offers]')
  await press('[data-choice=salad]')
  await press('[data-confirm]')
  assert.deepEqual(await state(),[1360,100,0,null])
  for(const [id,mode] of [[692,'pulse'],[407,'focus'],[312,'smile'],[1979,'sight']]){
    const station=process.argv.includes('station')
    await enter(id,station)
    if(!station)await press('[data-btn=offers]')
    await shot(mode)
    for(let i=0;i<3;i++){
      await page.waitForSelector('[data-task='+mode+']')
      if(mode==='pulse'){
        await page.waitForFunction(()=>{
          const marker=document.querySelector('.order-track i').getBoundingClientRect()
          const target=document.querySelector('.order-track span').getBoundingClientRect()
          return marker.x>target.left+6&&marker.x<target.right-6
        })
        await press('[data-tap=pulse]')
      }else{
        const answer=await page.evaluate(mode=>{
          const $=s=>document.querySelector(s),buttons=[...document.querySelectorAll('[data-tap]')]
          if(mode==='sight')return parseInt($('.order-ring').style.getPropertyValue('--gap'))/90
          if(mode==='smile')return buttons.findIndex(b=>b.innerHTML===$('.order-sample').innerHTML)
          return buttons.findIndex(b=>buttons.filter(q=>q.innerText===b.innerText).length===1)
        },mode)
        assert.ok(answer>=0)
        await press('[data-tap="'+answer+'"]')
      }
    }
    const [money,hp,count,menu]=await state()
    assert.equal(menu,null)
    assert.ok(hp>41&&money<1800&&!count)
  }
  assert.deepEqual(issues,[])
}finally{await browser.close()}
