// Run with the dev server on another terminal: node tools/geo/check-map.mjs
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const base = process.env.BASE_URL || 'http://127.0.0.1:5187/'
const engine = process.env.BROWSER==='webkit' ? webkit : chromium
const browser = await engine.launch({executablePath:process.env.BROWSER_PATH})
try {
  for (const [width,height] of [[1366,768],[812,375],[568,320]]) {
    const touch=height<500
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    const html = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0"><div id="overlay" style="position:absolute;inset:0"></div><canvas id="radar" style="position:fixed;right:80px;bottom:40px;width:170px;height:170px;pointer-events:none"></canvas></body>'
    const url = new URL('mapview',base).href
    await page.route(url, route=>route.fulfill({ contentType:'text/html', body:html }))
    await page.goto(url)
    await page.evaluate(async () => {
      await import('/src/base.css')
      await import('/node_modules/@fontsource-variable/manrope/index.css')
      await import('/node_modules/@fontsource-variable/roboto-condensed/index.css')
      const {loadWorld}=await import('/src/geo/index.js')
      const {CityMap}=await import('/src/geo/map.js')
      const world=await loadWorld('/data/')
      const map=new CityMap(world)
      const player={x:1064,z:-302,yaw:-.61}
      const goal={x:751,z:-460,label:'Остановитесь на Вознесенской у музея истории'}
      const car={x:1096,z:-328}
      const life={wanted:2,people:[{x:1004,z:-306,yaw:1.55,police:true}],cars:[{x:1100,z:-391,yaw:3.1,police:true}]}
      const state={player,goal,life,car,cameraYaw:-.61,route:world.path(player,goal),free:true}
      window.events=[]
      window.show=free=>{
        const dispose=map.open(document.querySelector('#overlay'),{...state,free},{
          close(){window.events.push('close');dispose()},
          pin(p){window.events.push(['pin',p])},
          travel(p){window.events.push(['travel',p])},
        })
      }
      window.show(true)
      map.radar(document.querySelector('#radar'),state)
      await document.fonts.ready
    })
    await page.waitForTimeout(100)
    assert.equal(await page.evaluate(()=>document.querySelector('#radar').getContext('2d').getImageData(85,85,1,1).data[3]),255)
    await page.evaluate(()=>document.querySelector('#radar').hidden=true)
    const press=async id=>page.locator('[data-action="'+id+'"]')[touch?'tap':'click']()
    const scale=()=>page.locator('.rc-scale').innerText()
    const old=await scale()
    await press('all')
    await page.waitForTimeout(120)
    assert.notEqual(await scale(),old)
    await press('here')
    const box=await page.locator('.rc-view canvas').boundingBox()
    assert.ok(box.width>300&&box.height>250)
    const x=box.x+box.width*.5,y=box.height*.52
    if (touch && engine===chromium) {
      const session=await page.context().newCDPSession(page)
      const gesture=(type,d)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:d?[{x:x-d,y,id:0},{x:x+d,y,id:1}]:[]})
      await gesture('touchStart',22)
      await gesture('touchMove',76)
      await gesture('touchEnd',0)
      await page.waitForTimeout(100)
      assert.notEqual(await scale(),old)
    }
    await page.locator('input').fill('Царьградский 35')
    await page.locator('input').press('Enter')
    assert.ok((await page.locator('.rc-picked').innerText()).includes('Царьградский'))
    await press('travel')
    await page.evaluate(()=>window.show(false))
    if (touch) await page.touchscreen.tap(x,y)
    else await page.mouse.click(x,y)
    assert.equal(await page.locator('[data-action="travel"]').count(),0)
    await press('route')
    const events=await page.evaluate(()=>window.events)
    assert.deepEqual([events[0][0],events[1],events[2][0],events[3]],['travel','close','pin','close'])
    assert.equal(events[0][1].label,'Царьградский проспект, 35')
    assert.equal(await page.locator('.rc-atlas').count(),0)
    assert.deepEqual(errors,[])
    console.log(engine.name(),width,height,'ok')
    await page.close()
  }
} finally {
  await browser.close()
}
