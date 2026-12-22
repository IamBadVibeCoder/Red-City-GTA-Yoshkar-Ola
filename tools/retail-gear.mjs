import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const w=+(process.env.WIDTH||844),h=+(process.env.HEIGHT||390),wk=process.env.WEBKIT,desk=!!process.env.DESK
const folder=(process.env.QA_DIR||'../red-city-qa/shops20/first')+'/'+(wk?'wk':'ch')+w
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width:w,height:h},isMobile:!desk,hasTouch:!desk})
const issues=[]
p.setDefaultTimeout(58000)
p.on('pageerror',e=>{issues.push(e.stack?.slice(0,480)||String(e));console.log(issues.at(-1))})
p.on('console',e=>{if(e.type()==='error')issues.push(e.text().slice(-270))})
const press=loc=>desk?loc.click():loc.tap()
const tap=sel=>press(p.locator(sel))
const save=async name=>{
  await p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))))
  await p.screenshot({path:folder+'/'+name+'.jpg',quality:94})
}
try{
  await mkdir(folder,{recursive:true})
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false,auto:false})))
  await p.goto(process.env.QA_URL||'http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc,real=g.frame
    g.frame=ts=>{
      if(!document.getElementById('splash').hidden){g.last=ts-1000/30;real(ts)}
      else window.ready=true
    }
    window.advance=async seconds=>{
      for(let j=0;j<Math.round(seconds*30);j++)g.step(1/30,g.input.read())
      g.graphics.draw(g,1/30);g.ui.update()
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    }
  })
  await tap('#free')
  await p.waitForFunction(()=>window.ready)
  await p.evaluate(async()=>{rc.load(true,{explore:{}});rc.input.layout();await advance(.1)})
  const interact=()=>desk?p.keyboard.press('e'):tap('#prompt button')
  await p.evaluate(async()=>{
    await import('/src/venue-loader.js').then(m=>m.warmRooms())
    rc.minutes=861;rc.money=5200
  })
  let expected=5200
  for(const [id,title,query,sku,price] of [[346,'МТС','науш','phones',1490],[2023,'Мегастрой','фонар','lamp',890],
      [1132,'Марийские сувениры','магнит','cat',120],[28,'Fix Price','салф','mop',149],[2023,'Мегастрой','фонар','lamp',0]]){
    const status=await p.evaluate(async({id,title})=>{
      const g=rc,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      if(g.room)g.leave()
      Object.assign(g.player,{car:null,x:d.x+d.nx,z:d.z+d.nz,ground:0})
      g.life.reset()
      g.enter(d,d.tenants.find(t=>t.name===title))
      Object.assign(g.player,g.room.counter,{ground:0})
      await advance(.08)
      return [g.tenant.name,g.interaction?.[1],g.money]
    },{id,title})
    console.log(status)
    assert.equal(status[1],'counter')
    assert.equal(status[2],expected)
    await interact()
    await tap('[data-btn="retail"]')
    await p.locator('[data-find]').waitFor()
    if(sku==='lamp'&&price)await save('catalogue')
    const bounds=await p.evaluate(()=>Array.from(document.querySelectorAll('.order-finder,.parcel-actions button,.order-items'),b=>{
      const r=b.getBoundingClientRect()
      return [r.x,r.y,r.right,r.bottom,r.height]
    }))
    console.log(bounds.map(row=>row.map(Math.round).join('/')).join(' '))
    assert.ok(bounds.every(([x,y,a,b,h0])=>x>=0&&y>=0&&a<=w+1&&b<=h+1&&h0>22))
    const field=p.locator('[data-find]')
    await field.fill('укулеле')
    assert.equal(await p.locator('[data-parcel=buy]').isDisabled(),true)
    await field.fill(query)
    await tap('[data-good="'+sku+'"]')
    if(price){
      await save(sku)
      await tap('[data-parcel=buy]')
      expected-=price
      assert.equal(await p.evaluate(()=>rc.money),expected)
    }else{
      assert.ok(await p.locator('[data-parcel=buy]').isDisabled())
      await tap('[data-close]')
    }
  }
  await p.evaluate(async()=>{
    rc.leave()
    rc.travel({x:440.89,z:188.4,yaw:.379})
    rc.firstPerson=false;rc.cameraYaw=.379;rc.pitch=.014;rc.minutes=1380
    const {receiveGoods}=await import('/src/indoors/goods.js')
    receiveGoods(rc,'umbrella')
    for(let i=0;i<5;i++)await advance(.08)
  })
  const bag=async text=>{
    if(desk)await p.keyboard.press('i')
    else await tap('#openBag')
    const el=p.locator('.gear-menu button[data-btn^=part]').filter({hasText:text})
    await el.scrollIntoViewIfNeeded()
    await save('bag')
    await press(el)
    await p.evaluate(async()=>{await advance(.69);for(let i=0;i<5;i++)await advance(.09)})
  }
  await bag('Беспроводные наушники')
  await bag('Налобный фонарь')
  await save('lit')
  await bag('Складной зонт')
  await save('raised')
  const result=await p.evaluate(async()=>{
    const g=rc,actor=g.graphics.playerModels.get(g.player)?.userData
    g.save()
    return [g.equipment,g.player.umbrella,!!actor?.parasol?.visible,g.graphics.beams.light.intensity,
      g.graphics.renderer.getContext().getError(),g.runs.explore?.equipment]
  })
  console.log('gear',result)
  assert.deepEqual(result[0],{stereo:true,light:true,umbrella:true})
  assert.deepEqual(result[0],result[5])
  assert.ok(result[1]===1&&result[2]&&result[3]>0&&result[4]===0)
  await p.evaluate(async()=>{rc.firstPerson=true;for(let i=0;i<5;i++)await advance(.12)})
  await save('eyes')
  await bag('Складной зонт')
  assert.equal(await p.evaluate(()=>rc.player.umbrella),0)
  assert.deepEqual(issues,[])
}finally{
  if(issues.length)console.error(issues)
  await browser.close()
}
