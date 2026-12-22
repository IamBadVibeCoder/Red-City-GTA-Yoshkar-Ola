import {firefox} from 'playwright'
import assert from 'node:assert/strict'
const base=process.env.BASE_URL||'http://127.0.0.1:4291/'
const b=await firefox.launch({headless:!process.env.DISPLAY,firefoxUserPrefs:{
  'webgl.force-enabled':true,'gfx.webrender.all':true,'webgl.disabled':false
}})
const p=await b.newPage({viewport:{width:812,height:375},hasTouch:true,deviceScaleFactor:1})
const errors=[]
p.setDefaultTimeout(105000)
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.on('console',e=>{if(['log','error'].includes(e.type()))console.log(e.type(),e.text().slice(0,200))})
try{
  await p.addInitScript(()=>{
    localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false}))
    let value
    setInterval(()=>{
      const now=document.getElementById('load')?.value
      if(value!==now)console.log(Date.now(),value=now,document.getElementById('waitText')?.textContent)
    },120)
  })
  await p.goto(base,{waitUntil:'domcontentloaded'})
  console.log('webgl',await p.evaluate(()=>!!document.createElement('canvas').getContext('webgl2')))
  await p.locator('#story').waitFor()
  await p.locator('#free').tap()
  await p.locator('#stick').waitFor()
  await p.waitForTimeout(1400)
  await p.screenshot({path:'../red-city-qa/plots/firefox.jpg',quality:94})
  await p.locator('#radar').tap()
  const map=p.locator('.rc-atlas')
  await map.waitFor()
  await map.locator('[data-action="plus"]').tap()
  await map.locator('input').fill('Ураева 4')
  await map.locator('.rc-results button').first().waitFor()
  const sample=await map.locator('.rc-results').innerText()
  console.log(sample.slice(0,164))
  assert.ok(sample.includes('Ураева'))
  await p.screenshot({path:'../red-city-qa/plots/firefox-map.jpg',quality:94})
  await map.locator('[data-action="close"]').tap()
  await map.waitFor({state:'detached'})
  await p.locator('#radar').waitFor()
  assert.deepEqual(errors,[])
  console.log('Ready')
}finally{await b.close()}
