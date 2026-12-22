// Eye-level observation of the same exchange as tests/life-platform-bikes.
// The camera never steers or teleports any of the road users.
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const [,,out='/tmp/red-city-platform',...names]=process.argv
const cases=names.length?names:['0','1']
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const q=Number(process.env.Q||1)
const frames=(process.env.FRAMES||'45,81,129,201').split(',').map(Number)
const width=Number(process.env.WIDTH||1152),mobile=width<=900
const direction=Number(process.env.DIR||1),distance=Number(process.env.DISTANCE||6.6)
const camera=process.env.CAMERA?.split(',').map(Number)
const errors=[]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const view=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},isMobile:mobile,hasTouch:mobile})
if(mobile)await view.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{
  const meta=document.createElement('meta')
  meta.name='viewport'
  meta.content='width=device-width, initial-scale=1'
  document.head.append(meta)
}))
view.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
view.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
await view.routeWebSocket(/127\.0\.0\.1/,()=>{})
try{
  await view.goto(base+'/qa.html?q='+q+(mobile?'&mobile=1':'')+'&pos=704.24,-591.06,1.6,.04,978')
  await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
  for(const name of cases){
    await view.evaluate(async({q,name,direction,distance,camera})=>{
      const {s,rc}=window
      const {exchangeStreet}=await import('/tools/vehicles-platform-scene.mjs')
      const {yawTo}=await import('/src/life/math.js')
      const {Parking}=await import('/src/life/bays.js')
      const site=Number(name)
      const scene=window.exchange=exchangeStreet(rc.world,s.fixtures,
        {site,distance,model:site?'go':'city',dir:direction,quality:q})
      const {life,p,curb}=scene
      const [along,side,aim,offset,pitch=.122,zoom=41]=camera||[-6.2,7.3,-1.47,2.38]
      s.parking=new Parking()
      s.photo=true;s.zoom=zoom;s.partner=null;s.pitch=pitch
      s.vehicleView='outside'
      s.life=life
      s.player={...p,...curb(along,side)}
      s.cameraYaw=s.player.yaw=yawTo(s.player,curb(aim,offset))
      life.player=p
      scene.frame=0
      rc.terrain.update(s.player,0,s.weather.wet,true)
      window.render()
      window.render()
    },{q,name,direction,distance,camera})
    for(const frame of frames){
      const data=await view.evaluate(frame=>{
        const {s,rc,exchange:o}=window
        while(o.frame<frame){
          o.tick()
          o.frame++
          s.t=s.life.time
          if(frame-o.frame<14)rc.sync(s,1/30)
        }
        window.render()
        return {...o.metrics,progress:+o.metrics.progress.toFixed(2),rider:o.rider.gesture,
          yaw:o.bike.lookDoor,err:rc.renderer.getContext().getError(),
          calls:rc.film.stats.calls,triangles:rc.film.stats.triangles}
      },frame)
      console.log(name,frame,JSON.stringify(data))
      if(data.err||data.clips){errors.push(name+' '+(data.err||data.clips));continue}
      await view.screenshot({path:join(out,'site'+name+'-'+frame+'.jpg'),quality:93})
    }
  }
}finally{await browser.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
