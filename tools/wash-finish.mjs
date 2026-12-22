import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {vehicleEntry} from '../src/garage.js'
import {driverBeats} from '../src/story/driver.js'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=+process.env.QUALITY||0
const dir='../red-city-qa/wash/'+(process.argv[2]||'panels')+'-'+(web?'wk':'ch')+q
const {x,z}=driverBeats.find(beat=>beat.id==='d03-g1')
const entries=process.argv.length>3?process.argv.slice(3):['cab','importSuv']
await mkdir(dir,{recursive:true})
const browser=web?await webkit.launch({executablePath:web}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:q?{width:1280,height:720}:{width:844,height:390},hasTouch:!q})
page.setDefaultTimeout(75000)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-1100))})
try{
  await page.addInitScript(quality=>localStorage.setItem('red-city-prefs',JSON.stringify({quality,auto:false,audio:false})),q)
  await page.goto('http://127.0.0.1:5187/')
  await page.waitForSelector('#free')
  for(const key of entries){
    await page.evaluate(car=>{
      const g=rc,v=g.graphics
      g.started=true;g.ui.root.hidden=false
      document.getElementById('splash').hidden=true
      g.load(true,{explore:{driving:true,car}})
      g.input.layout()
      g.step(.03,{})
      g.minutes=946
      g.weather.rain=.15;g.weather.wet=.45
      const {x,z,yaw}=g.car
      v.terrain.update(g.player,g.t,g.weather.wet,true,g.cameraYaw)
      v.lens=()=>{
        const cam=v.camera,d=5.28,u=yaw+.94
        cam.position.set(x+Math.sin(u)*d,1.58,z-Math.cos(u)*d)
        cam.lookAt(x,.87,z);cam.fov=innerWidth/innerHeight>2?28:34
        cam.updateProjectionMatrix();cam.updateMatrixWorld()
      }
      v.draw(g,.016)
    },{...vehicleEntry(key).shape,x,z,yaw:1.894})
    for(const [name,mud,time] of [['used',.29,0],['dirty',1,0],['foam',1,2.25],['wash',1,3.98],['rinse',1,6],['clean',0,0]]){
      const data=await page.evaluate(([mud,time])=>{
        const g=rc,v=g.graphics
        g.car.mud=mud
        g.wash=time?{car:g.car,time}:null
        v.draw(g,1/30)
        const d=v.cars.get(g.car).userData.vehicle
        return {jpg:g.canvas.toDataURL('image/jpeg',.965),effect:d.finish?.film.value.toArray(),gl:v.renderer.getContext().getError(),programs:v.renderer.info.programs.length}
      },[mud,time])
      console.log(key,name,data.effect,data.programs)
      await writeFile(dir+'/'+key+'-'+name+'.jpg',Buffer.from(data.jpg.split(',')[1],'base64'))
      assert.deepEqual(errors,[])
      assert.equal(data.effect[0],mud)
      assert.equal(data.gl,0)
    }
  }
}finally{await browser.close()}
