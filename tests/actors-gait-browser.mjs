// Run with Vite on port 5187. Observe playStep via a deterministic audio
// clock so the frame rate can vary independently of the test machine.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
  for(const mobile of [true,false]){
    const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1216,height:728},hasTouch:mobile})
    const errors=[]
    page.on('pageerror',err=>{errors.push(err.message);console.log(err.stack)})
    await page.goto('http://127.0.0.1:5187/qa.html?q='+(mobile?'0&mobile=1':'2')+'&pos=2435.96,-483.84,1.894,.084,956')
    await page.waitForFunction(()=>window.render,null,{timeout:90000})
    const data=await page.evaluate(mobile=>{
      const {s,rc}=window
      s.life.cars.length=0;s.life.reset();s.life.people.length=0
      s.weather.wet=0
      const played=[]
      let pan=0
      const ctx={state:'running',currentTime:0,createGain:()=>({gain:{},connect(n){return n}}),createBuffer:()=>({getChannelData(){return new Float32Array(6615)}}),
        createStereoPanner:()=>({pan:{set value(x){pan=x}},connect(){}}),
        createBufferSource:()=>({playbackRate:{},connect(){},start(t){played.push({t,pan})}})}
      s.sound={ctx,settings:{audio:true}}
      const records=[]
      for(const mode of ['follow','wall','first','car','passenger']){
        const fps=mobile?8:30
        const n=s.player={role:'Макс',x:2435,z:-483,yaw:0,speed:5.65,poseSeed:.6,hp:100}
        const c={x:n.x,z:n.z,yaw:0,speed:8.1,hp:100,variant:0}
        if(mode==='car'||mode==='passenger')n[mode]=c
        s.eyeActive=mode==='first'
        played.length=0
        for(let i=0;i<5*fps;i++){
          s.t+=1/fps;ctx.currentTime=s.t
          n.x+=n.speed/fps
          rc.lens(s)
          if(mode==='wall')rc.camDist=.08
          rc.steps.update(s)
          rc.sync(s,1/fps)
        }
        records.push({mode,plays:played.length,dups:played.filter(({pan},i)=>i&&pan===played[i-1].pan).length,visible:rc.playerModels.get(n)?.visible})
      }
      return records
    },mobile)
    console.log({mobile,data,errors})
    assert.equal(errors.length,0)
    for(const [i,r] of data.entries()){
      assert.equal(r.visible,i===0||i===2,r.mode)
      assert.equal(r.dups,0)
      if(i<3)assert.ok(r.plays>=17&&r.plays<=18,r.mode)
      else assert.equal(r.plays,0)
    }
    await page.close()
  }
}finally{await browser.close()}
