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
const open=async()=>{
  if(desk)await p.keyboard.press('m')
  else await tap('#radar')
  await p.locator('.rc-atlas').waitFor({timeout:8000})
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
  const view=async()=>{
    if(desk)await p.keyboard.press('v')
    else await tap('#carView')
  }
  const screen=async(label,check=true)=>{
    const state=await p.evaluate(async()=>{
      await advance(.14);await advance(.14);await advance(.26)
      const g=rc,graph=g.graphics,p=g.player,data=graph.playerModels.get(p)?.userData
      const lens=graph.camera
      return {first:!!g.eyeActive,eye:!!graph.eyes,near:lens.position.distanceTo({x:p.x,y:1.55+p.ground,z:p.z}),
        full:data?.rig.geometry.drawRange.count,gun:data?.weapon,item:data?.item?.geometry.attributes.position.count}
    })
    await save(label)
    console.log(label,state)
    assert.equal(state.first,check)
    assert.equal(state.eye,check)
    if(check)assert.ok(state.near<.34&&state.full>500)
  }
  await screen('before',false)
  await view()
  await screen('shore')
  await p.evaluate(()=>{rc.pitch=1.19})
  await screen('down')
  for(const id of [1,2,3]){
    await p.evaluate(id=>{rc.equip(id);rc.pitch=.083;rc.lockAim=false},id)
    await screen('low'+id)
    if(desk)await p.mouse.down({button:'right'})
    else await tap('[data-pad=aim]')
    await screen('aim'+id)
    if(desk)await p.mouse.up({button:'right'})
    else await tap('[data-pad=aim]')
  }
  await p.evaluate(()=>{rc.clip[3]=9;rc.reload()})
  await screen('reload')
  await view()
  await screen('back',false)
  await p.evaluate(async()=>{rc.switchTo(0);const d=rc.world.doors[213];Object.assign(rc.player,{x:d.x+d.nx,z:d.z+d.nz});rc.enter(d,d.tenants[0]);await advance(.2)})
  await view()
  await screen('pickup')
  await p.evaluate(async()=>{rc.save();rc.load(true,JSON.parse(JSON.stringify(rc.runs)))})
  await screen('resume')
  await view()
  await screen('exit',false)
  assert.deepEqual(issues,[])
}finally{
  if(issues.length)console.error(issues)
  await browser.close()
}
