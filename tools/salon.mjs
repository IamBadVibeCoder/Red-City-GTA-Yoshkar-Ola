import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const touch=!process.argv.includes('pc')
const width=+(process.env.WIDTH||(touch?667:1152)),height=+(process.env.HEIGHT||(touch?375:648))
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
const failures=[],out=process.env.QA_DIR||'../red-city-qa/salon'
mkdirSync(out,{recursive:true})
p.setDefaultTimeout(48000)
p.on('requestfailed',r=>console.warn(r.url(),r.failure()))
p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(-110))})
const shot=name=>p.screenshot({path:out+'/head-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
const press=loc=>touch?loc.tap():loc.click()
const act=()=>touch?press(p.locator('#prompt button')):p.keyboard.press('e')
try{
  await p.addInitScript(q=>{window.rcQuality=q},+(process.env.Q||0))
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:+window.rcQuality||0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    g.input.layout()
    g.refresh=()=>{g.graphics.draw(g,1/30);g.ui.update()}
    const d=g.world.doors[2008]
    g.enter(d,d.tenants[0])
    Object.assign(g.player,g.room.counter)
    g.refresh()
  })
  const hit=s=>press(p.locator(s))
  const state=()=>p.evaluate(()=>({x:rc.player.x,z:rc.player.z,menu:rc.menu,money:rc.money,barber:rc.player.barber}))
  const next=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const base=await state()
  console.log('before',base,await p.evaluate(()=>[rc.tenant.name,rc.room.profile.mode,rc.room.mirror?.fov,rc.interaction?.slice(0,2)]))
  await act()
  console.log('counter',await p.evaluate(()=>[rc.menu,document.querySelector('#dialogs').innerText.slice(0,155)]))
  await hit('[data-btn=barber]')
  await p.waitForTimeout(1400)
  console.log('menu',await p.evaluate(()=>[rc.menu,document.querySelector('#dialogs').innerText.slice(0,185)]))
  await p.waitForSelector('[data-apply]',{timeout:8000})
  await next()
  await p.waitForTimeout(wk?1140:350)
  await shot('original')
  const view=async name=>{
    await next()
    await p.waitForTimeout(wk?820:170)
    await shot(name)
    console.log(name,await p.evaluate(()=>[rc.graphics.renderer?.info.render.triangles,rc.graphics.cast.cache.size,rc.graphics.playerModels.get(rc.player).userData.style]))
  }
  if(process.env.GALLERY){
    for(let i=1;i<=5;i++){
      await hit('[data-part=cut]');await hit('[data-option="'+i+'"]')
      await hit('[data-part=beard]');await hit('[data-option="'+i+'"]')
      await hit('[data-part=tint]');await hit('[data-option="'+i+'"]')
      await view('front'+i)
      await hit('[data-turn="1"]');await hit('[data-turn="1"]')
      await view('side'+i)
      await hit('[data-turn="-1"]');await hit('[data-turn="-1"]')
    }
  }
  await hit('[data-part=cut]')
  await hit('[data-option="3"]')
  await hit('[data-part=beard]')
  await hit('[data-option="4"]')
  await hit('[data-part=tint]')
  await hit('[data-option="2"]')
  await view('medium')
  await hit('[data-compare]')
  await view('compare')
  await hit('[data-compare]')
  assert.deepEqual(await state(),{...base,menu:'salon'})
  await hit('[data-close]')
  assert.deepEqual(await state(),{...base,menu:'counter'})
  await hit('[data-btn=barber]')
  await hit('[data-option="2"]')
  await hit('[data-part=beard]')
  await hit('[data-option="3"]')
  await hit('[data-turn="-1"]')
  await view('buy')
  await hit('[data-apply]')
  const paid=await state()
  console.log('post',paid)
  assert.deepEqual(paid,{...base,menu:null,money:base.money-550,barber:{cut:2,beard:3,tint:0}})
  assert.equal(await p.evaluate(()=>rc.graphics.camera.view?.enabled),false)
  assert.equal(await p.evaluate(()=>rc.graphics.playerModels.get(rc.player).visible),true)
  await p.reload()
  await p.waitForSelector('#free')
  const restored=await p.evaluate(()=>{
    rc.load(true)
    const group=rc.graphics.cast.create(rc.player)
    return [rc.player.barber,rc.money,group.userData.style]
  })
  assert.deepEqual(restored,[paid.barber,paid.money,20])
  console.log('save restored',restored)
  assert.deepEqual(failures,[])
}finally{
  await b.close()
  if(failures.length)console.log(failures.slice(0,4))
}
