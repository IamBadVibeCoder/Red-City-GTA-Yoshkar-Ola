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
const shot=name=>p.screenshot({path:out+'/map-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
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
    g.updateHUD=()=>{g.ui.update();return g.interaction?.[1]}
    g.updateHUD()
  })
  const L=a=>p.locator(a)
  const click=a=>press(L(a))
  const map=()=>p.evaluate(()=>rc.ui.map())
  await map()
  await L('.rc-categories').waitFor({timeout:4000})
  const nFilters=await p.evaluate(async()=>(await import('/src/geo/outings.js')).filters.length)
  assert.equal(await L('[data-filter]').count(),nFilters)
  await shot('categories')
  for(let i=1;i<nFilters;i++){
    await click('[data-filter="'+i+'"]')
    const n=await L('button[data-item]').count()
    console.log('Категория',i,n)
    assert.ok(n>0&&n<=(i>=9?60:28))
    await click('[data-filter="-1"]')
  }
  await click('[data-filter="0"]')
  await shot('outings')
  const rows=L('[data-item]'),names=await rows.locator('b').allTextContents()
  const expected=await p.evaluate(async()=>{
    const {outings}=await import('/src/geo/outings.js')
    return outings(rc.world).map(row=>[row.label,row.type,row.door?.id])
  })
  assert.deepEqual(names,expected.map(row=>row[0]))
  for(const [id,type] of [[2027,'bar'],[1839,'bar'],[0,'nightclub'],[196,'station'],[306,'bus_station'],[2054,'bus_station']])
    assert.ok(expected.some(row=>row[1]===type&&row[2]===id),'Нет входа '+id)
  const labels=[]
  for(let i=0;i<names.length;i++){
    if(i>0){await map();await click('[data-filter="0"]')}
    await press(rows.nth(i))
    const panel=L('.rc-picked')
    await panel.waitFor({timeout:4200})
    const t=await panel.locator('h2').innerText()
    assert.equal(names[i],t)
    const travel=L('[data-action=travel]')
    await travel.scrollIntoViewIfNeeded()
    if(i===0||i===3)await shot('selected'+i)
    await press(travel)
    const status=await p.evaluate(()=>{
      rc.step(1/30,{})
      const type=rc.updateHUD(),p=rc.player
      return {type,id:rc.interaction?.[2]?.id,ground:p.ground,err:p.ground-rc.world.floor(p.x,p.z,p.ground),yaw:p.yaw,dry:!rc.world.wet(p.x,p.z)}
    })
    labels.push(status.type)
    if(expected[i][2]!=null)assert.equal(status.id,expected[i][2])
    console.log(t,status)
    assert.ok(status.dry&&Math.abs(status.err)<.083)
    if(i===0&&process.env.VISUAL){
      await p.evaluate(()=>{rc.graphics.terrain.update(rc.player,rc.t,rc.weather.wet,true);rc.refresh()})
      await shot('arrive')
    }
  }
  for(const [i,[name,type,id]] of expected.entries()){
    if(type==='beach')continue
    assert.equal(labels[i],id!=null?'door':type==='pier'?'pedal':type,name)
  }
  await map()
  const input=L('.rc-atlas input')
  for(const name of ['Катамаран','Семь буев','Пляж на Кокшаге','Ураева 4','Сернурский сырзавод']){
    await input.fill(name)
    await rows.first().waitFor({timeout:3000})
    console.log(name,await rows.count(),await rows.first().innerText())
  }
  assert.deepEqual(failures,[])
}finally{await b.close()}
