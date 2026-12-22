import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {vehicleEntry} from '../src/garage.js'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=+process.env.QUALITY||0
const dir='../red-city-qa/wash/'+(process.argv[2]||'first')+'-'+(web?'wk':'ch')+q
const entries=process.argv.length>3?process.argv.slice(3):['1061:importSuv','1675:cab:reverse']
await mkdir(dir,{recursive:true})
const browser=web?await webkit.launch({executablePath:web}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:q?{width:1152,height:648}:{width:844,height:390},hasTouch:!q,isMobile:!q})
page.setDefaultTimeout(75000)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-1100))})
try{
  await page.addInitScript(quality=>localStorage.setItem('red-city-prefs',JSON.stringify({quality,auto:false,audio:false})),q)
  await page.goto('http://127.0.0.1:5187/')
  await page.waitForSelector('#free')
  if(web)await page.evaluate(()=>window.extraFrames=3)
  for(const entry of entries){
    const [which,key='cab',reverse]=entry.split(':')
    const [id,index]=which.split('.')
    const name=entry.replaceAll(':','-')
    await page.evaluate(({shape,id,reverse,index})=>{
      const g=rc,v=g.graphics
      g.started=true;g.ui.root.hidden=false
      document.getElementById('splash').hidden=true
      const d=g.world.doors[id],b=index?d.carWashes[index]:d.carWash
      g.load(true,{explore:{driving:true,car:{...shape,x:b.x,z:b.z,yaw:b.yaw+(reverse?Math.PI:0),mud:.95},money:2618}})
      g.input.layout()
      g.step(.03,{})
      g.minutes=946
      v.terrain.update(g.player,g.t,g.weather.wet,true,g.cameraYaw)
      g.last=performance.now()
      window.lap=async (target,inside=false)=>{
        g.vehicleView=inside?'inside':'outside'
        const ticks=target?Math.round((target-(g.wash?.time||0))*30):0
        for(let i=0;i<ticks;i++)g.step(1/30,{})
        for(let i=0;i<(window.extraFrames||2);i++){
          v.draw(g,.016);g.ui.update()
          if(window.extraFrames)v.renderer.getContext().finish()
          await new Promise(resolve=>requestAnimationFrame(resolve))
        }
        const gl=v.renderer.getContext()
        return {action:g.interaction?.[1],t:g.wash?.time,price:g.money,mud:g.car.mud,hp:g.car.hp,
          gl:gl.getError(),inside:!!v.cabin,calls:v.film.stats.calls}
      }
    },{shape:vehicleEntry(key).shape,id,reverse,index})
    async function shot(key,target=0,inside=false){
      const data=await page.evaluate(([t,i])=>lap(t,i),[target,inside])
      console.log(name,key,JSON.stringify(data))
      await page.screenshot({path:dir+'/'+name+'-'+key+'.jpg',quality:94})
      assert.deepEqual(errors,[])
      assert.equal(data.gl,0)
      assert.equal(data.inside,inside)
      return data
    }
    const before=await shot('enter')
    assert.equal(before.action,'wash-start')
    if(!q)await page.locator('[data-pad=act]').tap()
    else await page.keyboard.press('e')
    assert.ok(await page.evaluate(()=>!!rc.wash))
    if(!process.env.FAST){
      await shot('hood',1.22)
      await shot('wheel',2.45,true)
    }
    await shot('roof',2.57)
    if(!process.env.FAST)await shot('back',4.34)
    await shot('rinse',5.96)
    if(!process.env.FAST){
      await shot('windshield',6.9,true)
      await shot('dry',7.72)
    }
    const after=await shot('done',8.5)
    assert.equal(after.price,before.price-290)
    assert.equal(after.hp,before.hp)
    assert.equal(after.mud,0)
    assert.equal(after.action,'wash-guide')
  }
}finally{await browser.close()}
