import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const touch=!process.argv.includes('pc')
const width=+(process.env.WIDTH||(touch?667:1152)),height=+(process.env.HEIGHT||(touch?375:648))
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
const failures=[],out=process.env.QA_DIR||'../red-city-qa/venues'
mkdirSync(out,{recursive:true})
p.setDefaultTimeout(48000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(-110))})
const shot=name=>p.screenshot({path:out+'/stores-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
const press=loc=>touch?loc.tap():loc.click()
const act=()=>touch?press(p.locator('#prompt button')):p.keyboard.press('e')
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    g.input.layout()
    g.refresh=()=>{g.graphics.draw(g,1/30);g.ui.update()}
    g.nearEntrance=k=>{
      const d=g.world.doors[k]
      g.load(true,{explore:{location:{x:d.x+d.nx*1.1,z:d.z+d.nz*1.1,yaw:Math.atan2(-d.nx,d.nz)}}})
      g.cameraYaw=g.player.yaw;g.pitch=.121
      g.advance=()=>{g.ui.update();return g.interaction?.[1]}
      g.advance()
      return [g.interaction?.[2]?.id,d.tenants.map(t=>t.name)]
    }
  })
  const cd=touch&&!wk?await p.context().newCDPSession(p):null
  const pause=n=>p.waitForTimeout(n)
  async function scroll(){
    const a=await p.locator('.pane-body').boundingBox()
    assert.ok(a)
    for(let i=0;i<8;i++){
      const left=await p.locator('.pane-body').evaluate(b=>b.scrollHeight-b.scrollTop-b.clientHeight)
      if(left<1)break
      const x=Math.floor(a.x+a.width/2),y=Math.floor(a.y+a.height*.88)
      if(cd){
        const touch=(type,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{id:1,x,y}]:[]})
        await touch('touchStart',y)
        for(let i=1;i<=7;i++){await touch('touchMove',y-i*a.height*.104);await pause(9)}
        await touch('touchEnd')
      }else if(!wk){await p.mouse.move(x,y);await p.mouse.wheel(0,796)}
      else await p.locator('.pane-body').evaluate(el=>el.scrollBy({top:368,behavior:'instant'}))
      await pause(290)
    }
    const box=await p.locator('.pane-body').evaluate(b=>({top:b.scrollTop,rest:b.scrollHeight-b.scrollTop-b.clientHeight,w:b.scrollWidth-b.clientWidth}))
    console.log('scroll',box)
    assert.ok(box.rest<=1&&box.w<=2)
  }
  async function pick(locator){
    const box=await locator.boundingBox()
    assert.ok(box)
    const x=box.x+box.width*.5,y=box.y+box.height*.52
    assert.ok(y>0&&y<height)
    assert.ok(await locator.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),{x,y}))
    if(touch)await p.touchscreen.tap(x,y)
    else await p.mouse.click(x,y)
    await pause(120)
  }
  for(const [k,count,idx] of [[1451,17,0],[2359,7,2]]){
    const [id,names]=await p.evaluate(k=>rc.nearEntrance(k),k)
    assert.equal(id,k)
    assert.ok(names.length>=count)
    await act()
    const rows=p.locator('button[data-btn^=room]')
    await rows.first().waitFor({timeout:2600})
    assert.equal(await rows.count(),names.length)
    await scroll()
    await shot(k+'-entrance')
    await pick(rows.last())
    const name=await p.evaluate(()=>{rc.advance();return rc.tenant?.name})
    console.log({k,name,expected:names.at(-1),count:names.length})
    assert.equal(name,names.at(-1))
    await p.evaluate(k=>rc.nearEntrance(k),k)
    await act()
    await rows.first().waitFor({timeout:2600})
    await press(rows.nth(idx))
    const result=await p.evaluate(()=>{
      const a=rc.room.portals?.find(d=>!d.tenant&&!d.food)
      if(a)Object.assign(rc.player,{x:a.x,z:a.z-1.144})
      else Object.assign(rc.player,{x:rc.room.counter.x,z:rc.room.counter.z})
      return [rc.tenant.name,rc.advance(),rc.room.directory?.length]
    })
    console.log(result)
    if(!result[2])continue
    await act()
    if(result[1]==='counter')await press(p.locator('button[data-btn=directory]'))
    const all=p.locator('button[data-btn^=unit]')
    await all.first().waitFor({timeout:2600})
    assert.equal(await all.count(),result[2])
    await scroll()
    await shot(k+'-directory')
    const last=await all.last().innerText()
    await pick(all.last())
    const state=await p.evaluate(()=>[rc.tenant.name,rc.lobby?.tenant.name])
    console.log({last,state})
    assert.ok(last.includes(state[0])&&state[1]===names[idx])
    await p.evaluate(()=>{Object.assign(rc.player,{x:rc.room.exit.x,z:rc.room.exit.z});rc.advance()})
    await act()
    assert.equal(await p.evaluate(()=>rc.tenant?.name),names[idx])
  }
  assert.deepEqual(failures,[])
}finally{await b.close()}
