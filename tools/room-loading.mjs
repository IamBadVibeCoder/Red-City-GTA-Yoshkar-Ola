import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const base=process.env.BASE_URL||'http://127.0.0.1:4291/'
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
function arrival(hotel){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  const d=world.doors[hotel?2166:47]
  g.load(true,{explore:{location:{x:d.x+d.nx,z:d.z+d.nz,yaw:Math.atan2(-d.nx,d.nz)}}})
  if(hotel){
    g.enter(d,d.tenants[0])
    Object.assign(g.player,g.room.counter)
    g.transaction()
    assert.ok(g.room?.suite)
    g.save()
    assert.equal(g.runs.explore.suite.door,d.id)
  }else assert.equal(g.interaction[2],d)
  return JSON.stringify(g.runs)
}
try{
  for(const mode of process.argv.length>2?process.argv.slice(2):['retry','hotel','wait']){
    const p=await b.newPage({viewport:{width:812,height:375},hasTouch:true,isMobile:true})
    p.setDefaultTimeout(75000)
    const files=[],errors=[]
    const hotel=mode==='hotel'
    let resume
    const release=new Promise(resolve=>{resume=resolve})
    await p.addInitScript(save=>{
      localStorage.setItem('red-city-1',save)
      localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false}))
    },arrival(hotel))
    await p.route('**/assets/indoors-*.js*',async req=>{
      files.push(new URL(req.request().url()).search)
      if(mode==='retry'&&files.length===1)return req.abort('failed')
      if(mode==='wait')await release
      return req.continue()
    })
    p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
    await p.goto(base,{waitUntil:'commit'})
    await p.locator('#free').waitFor()
    console.log('menu',mode,files)
    assert.equal(files.length,hotel?1:0)
    await p.locator('#free').tap()
    if(hotel){
      await p.waitForFunction(()=>document.querySelector('#splash').hidden)
      const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-1')).explore)
      assert.ok(saved.suite)
      assert.equal(saved.suite.door,2166)
      assert.equal(saved.suite.name,'Azimut')
    }else{
      const button=p.locator('#prompt [data-pad=act]')
      await button.waitFor()
      console.log(await button.innerText())
      await button.tap()
      if(mode==='wait'){
        try{
          await p.locator('#hint').filter({hasText:'Загружаем помещение'}).waitFor({timeout:7500})
          await p.waitForTimeout(360)
        }finally{resume()}
      }
      await p.waitForFunction(()=>document.querySelector('#hint').textContent.includes('Пятёрочка'))
      assert.equal(files.length,mode==='wait'?1:2)
      if(mode==='retry')assert.equal(files[1],'?rooms=2')
    }
    await p.waitForTimeout(360)
    await p.screenshot({path:'../red-city-qa/lighting/'+(wk?'wk':'ch')+'-door-'+mode+'.jpg',quality:90})
    console.log('inside',mode,files)
    assert.deepEqual(errors,[])
    await p.close()
  }
}finally{await b.close()}
