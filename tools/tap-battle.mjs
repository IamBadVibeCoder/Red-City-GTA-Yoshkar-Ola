// A mobile player at the crate in part 30. The page receives ordinary
// touchscreen taps, including tap-to-aim and magazine changes. No change
// to position, yaw or opponents after loading the checkpoint.
import {chromium,webkit} from 'playwright'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const width=+process.env.WIDTH||844,height=+process.env.HEIGHT||390
const base=process.env.QA_DIR||'../red-city-qa/fight/mobile18'
const dir=base+'/'+(web?'wk':'ch')+width
const saved=process.argv[2]?JSON.parse(await readFile(process.argv[2],'utf8')):{
  story:{campaign:{version:2,id:'d30-g4',choices:{witness:1,bargain:1,pass:1,family:1}},
    minutes:1047.4351333333402,location:{x:-3596.3,z:-240,yaw:1.894,ground:0},view:-2.3134500998108916,
    car:{x:-3596.3,z:-257,yaw:1.894,variant:0,color:7480108,hp:100,cab:true,metres:0},driving:false,
    weapon:2,clip:[0,9,6,0],owned:[true,true,true,false],rounds:[0,24,18,0]}}
await mkdir(dir,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
const shot=async label=>p.screenshot({path:dir+'/'+label+'.jpg',quality:92})
try{
  await p.addInitScript(data=>{
    localStorage.setItem('red-city-1',JSON.stringify(data))
    localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false,aim:true}))
  },saved)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  await p.evaluate(()=>{
    const g=window.rc
    // Drive the first two frames through the ordinary start menu. Hold
    // the clock after the menu disappears so the test is repeatable.
    const real=g.frame
    g.frame=ts=>{
      if(!document.getElementById('splash').hidden){
        g.last=ts-1000/30
        real(ts)
      }else window.ready=true
    }
    g.state=(steps,picture)=>{
      for(let i=0;i<steps;i++){
        g.step(1/30,g.input.read())
        g.graphics.lens(g)
      }
      if(picture)g.graphics.draw(g,1/30)
      g.ui.update()
      return {id:g.goal?.id,t:+g.t.toFixed(3),hp:g.player.hp,armed:g.weapon,lock:g.lockAim,aim:g.aiming,
        reticle:g.ui.shotView?.result?.type,shots:g.clip[g.weapon],more:g.rounds[g.weapon],phase:g.combat?.index,
        next:Math.max(g.nextShot,g.reloadUntil),enemies:g.enemies.filter(n=>n.hp>0).length,
        stars:g.life.wanted,cuffed:g.life.arrest}
    }
  })
  await p.locator('#story').tap()
  await p.waitForFunction(()=>window.ready)
  const initial=await p.evaluate(()=>rc.state(0,false))
  assert.equal(initial.id,'d30-g4')
  assert.equal(initial.armed,2)
  await shot('begin')
  const taps={aim:0,fire:0}
  const keys={}
  for(const name of Object.keys(taps)){
    const box=await p.locator('[data-pad='+name+']').boundingBox()
    assert.ok(box?.width>26&&box?.height>26,name)
    const x=box.x+box.width*.5,y=box.y+box.height*.5
    assert.ok(x>0&&x<width&&y>0&&y<height)
    keys[name]=[x,y]
  }
  let state=initial,tapAt=0,seen=0
  console.log('start',keys,state)
  for(let i=0;i<245&&state.id===initial.id&&state.t<32;i++){
    const ready=state.reticle==='enemy'
    seen=ready?seen+1:0
    let key
    if(state.enemies&&state.t>=tapAt&&(!state.lock||!ready)){
      key='aim'
      tapAt=state.t+(state.lock?.17:.78)
    }else if(state.lock&&seen>1&&state.next<=state.t+.012)key='fire'
    if(key){
      await p.touchscreen.tap(...keys[key])
      taps[key]++
    }
    const pic=key==='fire'&&[1,4,8].includes(taps.fire)
    state=await p.evaluate(pic=>rc.state(4,pic),pic)
    if(key||!(i%25))console.log(state.t,key,state.reticle,state.shots,state.more,state.hp,state.enemies,state.stars)
    if(pic)await shot('round-'+taps.fire)
  }
  await p.evaluate(()=>rc.state(0,true))
  await shot('end')
  console.log('last',state,taps)
  assert.deepEqual(errors,[])
  assert.notEqual(state.id,initial.id)
  assert.ok(taps.aim&&taps.fire>=6&&state.hp>0)
}finally{await b.close()}
