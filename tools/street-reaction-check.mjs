// Dev client. Set up two otherwise identical street encounters with
// different dispositions and inspect both outcomes in the live renderer.
import {webkit,chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder=process.env.QA_DIR||'../red-city-qa/encounters23'
await mkdir(folder,{recursive:true})
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']})
try{
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false})))
  await p.goto(process.env.QA_URL||'http://127.0.0.1:5187/')
  await p.locator('#free').tap({timeout:75000})
  await p.waitForSelector('#radar',{timeout:60000})
  await p.evaluate(async()=>{
    window.rc.suspend('check',true)
    window.streetPerson=(await import('/src/life/people.js')).besideRoad
  })
  for(const [name,temper,guard] of [['defend',.89,false],['flee',.095,false],['block',.95,true]]){
    const row=await p.evaluate(async({temper,guard})=>{
      const g=window.rc
      g.load(true,null)
      const l=g.life,p=g.player
      l.refreshAt=l.nextFoot=l.lotNext=Infinity
      l.people.length=0
      p.yaw=g.cameraYaw=.351;g.pitch=.09
      const n=window.streetPerson(l,p,4)
      Object.assign(n,{x:p.x+.96*Math.sin(p.yaw),z:p.z-.96*Math.cos(p.yaw),yaw:p.yaw+Math.PI,ground:p.ground,rest:16,temper})
      l.people.push(n)
      g.graphics.draw(g,0)
      let struck=false,at=0
      for(let f=0;f<112;f++){
        g.step(1/30,{fire:f===0,guard:guard&&f>9})
        if(n.punch>0)struck=true
        at=Math.hypot(n.x-p.x,n.z-p.z)
        if((p.hp<100||g.counterUntil>g.t||n.gesture==='flee'&&at>3.7)&&f>18)break
      }
      for(let f=0;f<3;f++){
        g.graphics.draw(g,.033);g.ui.update()
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      if(g.interaction?.[1]==='talk')throw Error('Hostile or fleeing person offers a conversation')
      return {struck,at,hero:p.hp,npc:n.hp,state:n.gesture,guarded:g.counterUntil>g.t,alarm:l.wanted}
    },{temper,guard})
    console.log(name,row)
    await p.screenshot({path:folder+'/'+name+'.jpg',quality:94})
    assert.equal(row.npc,78)
    if(name==='defend')assert.ok(row.struck&&row.hero<100)
    if(name==='flee')assert.ok(!row.struck&&row.state==='flee'&&row.at>3)
    if(guard)assert.ok(row.struck&&row.guarded&&row.hero===100)
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
