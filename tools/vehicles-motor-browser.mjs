// Run against vite. Freeze only the frame clock. The photographed interactions
// use the physical room counter, actual touch or E and the normal payment code.
import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const [,,out='/tmp/red-city-motor',...args]=process.argv
const widths=args.length?args.map(Number):[568,1152]
const url=process.env.QA_URL||'http://127.0.0.1:5187'
const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):
  await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const issues=[]
await mkdir(out,{recursive:true})

async function prepare(){
  const g=window.rc,dt=1/30
  g.suspend('test',true)
  g.frame=()=>{}
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  document.getElementById('splash').hidden=true
  g.started=true
  g.ui.root.hidden=false
  g.suspend('test',false)
  g.load(true,{explore:{money:25000,day:0,minutes:934}})
  await import('/src/venue-loader.js').then(m=>m.warmRooms())
  g.input.layout()
  g.settings.fuel=true
  window.drawCounter=()=>{
    g.graphics.draw(g,dt)
    g.ui.update()
    document.querySelector('#hint').hidden=true
    return {gl:g.graphics.renderer.getContext().getError(),interaction:g.interaction?.[1],name:g.tenant.name,cash:g.money}
  }
  window.openVenue=(id,atStart=false)=>{
    if(g.menu)g.ui.close()
    if(g.room)g.leave()
    g.life.reset()
    const d=g.world.doors[id]
    Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0,hp:100})
    Object.assign(g.car,{x:d.x+d.nx*12,z:d.z+d.nz*12,hp:61,litres:5,punctures:13,tankDamage:.8,lightsOut:2})
    g.fixtures.refresh(g.player)
    g.enter(d,d.tenants[0])
    if(!atStart)Object.assign(g.player,g.room.counter,{ground:0})
    return drawCounter()
  }
  await document.fonts.ready
}

async function audit(){
  // DOM sizing for each unique catalogue & address length. Room geometry
  // is exercised separately, not allocated here a second time on the phone.
  const g=window.rc
  const {motorTitle,motorStock,motorRange}=await import('/src/motor-stock.js')
  const {openMotor}=await import('/src/motor-shop.js')
  const {identify}=await import('/src/indoors/profiles.js')
  const state={tenant:g.tenant,door:g.door,room:g.room,money:g.money}
  let maxY=0,maxX=0,total=0,counters=0,worst=null
  const names=new Set()
  const check=(id,item)=>{
    const sheet=document.querySelector('.motor-shop')
    const box=sheet.getBoundingClientRect()
    const detail=sheet.querySelector('.mt-detail'),buy=sheet.querySelector('.mt-buy')
    const excess=Math.ceil(buy.getBoundingClientRect().bottom-box.bottom)
    if(excess>maxY){maxY=excess;worst=[id,item]}
    for(const n of [detail,sheet,sheet.querySelector('.mt-list'),sheet.querySelector('.motor-bar')]){
      maxX=Math.max(maxX,n.scrollWidth-n.clientWidth)
    }
    if(!sheet.querySelector('.motor-art')||!buy.innerText)throw Error('Missing product '+item)
    total++
  }
  try{
    g.money=3000000
    for(const d of g.world.doors)for(const t of d.tenants){
      if(!motorTitle(t))continue
      const profile=identify(d,t)
      g.room={profile};g.tenant=t;g.door=d
      const options=motorRange(g)
      const list=motorStock(g,options[0].key).map(a=>a.id)
      counters++
      const key=list.join('.')+' '+Math.floor(t.name.length/15)
      if(names.has(key))continue
      names.add(key)
      openMotor(g.ui)
      const buttons=document.querySelectorAll('.mt-list button')
      if(buttons.length!==list.length)throw Error('Missing rows at '+d.id)
      for(const row of buttons){row.click();check(d.id,row.dataset.sku)}
    }
  }finally{Object.assign(g,state);g.ui.close()}
  return {counters,layouts:names.size,total,maxY,maxX,worst}
}

async function scene(width){
  const mobile=width<=900
  const page=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},isMobile:mobile,hasTouch:mobile})
  page.on('pageerror',e=>{issues.push(e.message);console.error(e.message)})
  await page.addInitScript(settings=>localStorage.setItem('red-city-prefs',JSON.stringify(settings)),
    {quality:mobile?0:2,auto:false,fuel:true,audio:false,full:false})
  if(!process.env.WEBKIT)await page.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
  page.setDefaultTimeout(45000)
  await page.goto(url+'/',{timeout:100000})
  await page.waitForSelector('#free',{timeout:140000})
  await page.evaluate(prepare)
  const snap=name=>page.screenshot({path:join(out,width+'-'+name+'.jpg'),quality:95})
  const hit=async selector=>{
    const button=page.locator(selector)
    if(mobile)await button.tap()
    else await button.click()
  }
  const action=()=>mobile?hit('[data-pad=act]'):page.keyboard.press('e')
  const bag=async (name,shot)=>{
    if(mobile)await hit('#openBag')
    else await page.keyboard.press('i')
    await page.waitForSelector('.gear-part')
    const entry=page.locator('.gear-part button').filter({hasText:name})
    assert.equal(await entry.count(),1,name)
    assert.ok(await entry.isEnabled(),name)
    await entry.scrollIntoViewIfNeeded()
    if(shot)await snap(shot)
    if(mobile)await entry.tap()
    else await entry.click()
    assert.equal(await page.evaluate(()=>rc.menu),null)
  }
  const inspect=async (id,to,room=false)=>{
    let row=await page.evaluate(([id,start])=>openVenue(id,start),[id,room])
    if(room){
      await snap(id+'-hall')
      row=await page.evaluate(()=>{
        Object.assign(rc.player,rc.room.counter,{ground:0})
        return drawCounter()
      })
    }
    console.log(width,id,row.name,row.cash,row.interaction)
    assert.equal(row.gl,0)
    assert.equal(row.interaction,'counter')
    await action()
    await page.waitForSelector('[data-btn=buy]')
    if(id===652){
      await snap('fuel')
      assert.ok(await page.locator('[data-btn=offers]').count())
    }
    await hit('[data-btn=buy]')
    await page.waitForSelector('.mt-list')
    if(to)await hit('[data-sku="'+to+'"]')
    return row.cash
  }
  const pay=async (cash,amount,name)=>{
    await hit('.mt-buy')
    assert.equal(await page.evaluate(()=>rc.money),cash-amount)
    assert.ok((await page.locator('.mt-alert').getAttribute('class')).includes('success'))
    if(name)await snap(name)
  }
  const layout=await page.evaluate(audit)
  console.log(width,'layout',JSON.stringify(layout))
  if(process.env.AUDIT_ONLY){
    await page.close()
    return
  }
  const cash=await inspect(523,'filter')
  await page.locator('.mt-vehicle').selectOption('hatch')
  await snap('fitted')
  await pay(cash,105,'receipt')
  assert.equal(await page.evaluate(()=>rc.inventory['Масляный фильтр · Заря 13']),1)
  await hit('.mt-prev')
  assert.equal(await page.locator('[data-btn=raid]').count(),0)
  await hit('[data-close]')
  await pay(await inspect(1875,'rain'),540,'tyres')
  await pay(await inspect(652,'gas'),350,'cans')
  await pay(await inspect(1070,'locator',true),720,'remote')
  assert.ok(await page.locator('.mt-buy').isDisabled())
  await pay(await inspect(85,'bass'),750,'bass')
  await pay(await inspect(2434,'vulc'),390,'service')
  assert.deepEqual(await page.evaluate(()=>[rc.car.hp,rc.car.punctures,rc.car.tankDamage]),[61,0,.8])
  await pay(await inspect(113,'helmet2'),550,'helmet')
  await hit('[data-close]')
  await bag('Мотошлем','gear')
  assert.equal(await page.evaluate(()=>rc.player.helmetPaint),2)
  await inspect(2025,'head',true)
  assert.deepEqual(await page.locator('.mt-vehicle option').evaluateAll(nodes=>nodes.map(el=>el.value)),['importSuv','touring','cross','pickup'])
  await snap('terminal')
  await hit('[data-close]')
  assert.ok(!await page.evaluate(()=>rc.menu))
  await inspect(493,'windshield')
  await page.locator('.mt-kind').selectOption('Кузов')
  await hit('[data-sku=door]')
  await snap('panels')
  await hit('[data-close]')
  await page.evaluate(()=>{
    rc.leave()
    rc.life.reset()
    Object.assign(rc.player,{x:1086,z:-340,yaw:0,ground:0})
    Object.assign(rc.car,{x:1087.8,z:-340,yaw:0,speed:0})
    rc.fixtures.refresh(rc.player)
    rc.ui.update()
  })
  await bag('Дождевые шины','backpack')
  await bag('Коаксиальная акустика')
  await bag('Брелок поиска')
  assert.deepEqual(await page.evaluate(()=>[rc.car.tyres,rc.car.audioKit,rc.car.flashUntil>rc.t,rc.pin?.vehicle]),['rain',2,true,true])
  console.log(width,'gear, locator, radio, helmet and tyres OK')
  await page.close()
}

try{
  for(const w of widths)await scene(w)
  assert.deepEqual(issues,[])
}finally{await browser.close()}
