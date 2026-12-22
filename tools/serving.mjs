import {chromium,webkit} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const width=+(process.env.WIDTH||840),height=+(process.env.HEIGHT||390)
const wk=process.env.WEBKIT
const out=process.env.QA_DIR||'../red-city-qa/inns/serving'
mkdirSync(out,{recursive:true})
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:!!wk,isMobile:!!wk})
const failures=[]
p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
try{
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:q,auto:false,audio:false})),+(process.env.QUALITY??0))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free',{timeout:60000})
  await p.locator('#free').click()
  await p.waitForFunction(()=>window.rc?.started&&rc.player,{},{timeout:65000})
  const all=process.argv.slice(2).map(Number)
  await p.evaluate(async()=>{
    const g=window.rc
    g.suspend('test',true)
    g.started=true
    g.minutes=882
    g.photo=true
    g.zoom=47
    g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    window.sales=await import('/src/kerb-sales.js')
  })
  for(const id of all.length?all:[7560,2473,2476,2480,2488,2490]){
    for(const mode of ['listen','offer','alarm']){
      const result=await p.evaluate(({id,mode})=>{
        const g=window.rc,p=g.player,d=g.world.doors[id]
        const a=d.streetCounter||d
        Object.assign(p,{x:a.x+a.nx*1.72,z:a.z+a.nz*1.72,yaw:Math.atan2(-a.nx,a.nz),ground:0,y:0,speed:0})
        g.cameraYaw=p.yaw;g.pitch=.065
        g.t+=10
        const clerk=sales.attendants(g).find(n=>n.window===d)
        if(mode==='offer')clerk.gave=g.t-.921
        g.life.shots=mode==='alarm'?{x:p.x,z:p.z,until:g.life.time+1}:null
        if(mode==='listen')g.graphics.terrain.update(p,g.t,g.weather.wet,true)
        for(let i=0;i<20;i++)sales.behindGlass(g,1/30,()=>{})
        g.graphics.draw(g,1/30)
        const actor=g.graphics.playerModels.get(clerk)
        return {ok:actor?.visible,src:g.graphics.renderer.domElement.toDataURL('image/jpeg',.915).split(',')[1]}
      },{id,mode})
      assert.ok(result.ok)
      writeFileSync(out+'/'+(wk?'wk':'ch')+'-'+mode+'-'+id+'.jpg',Buffer.from(result.src,'base64'))
    }
    console.log(id)
  }
  assert.deepEqual(failures,[])
}finally{await b.close()}
