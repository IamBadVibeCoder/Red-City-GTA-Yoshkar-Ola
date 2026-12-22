import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const w=Number(process.env.WIDTH||844),h=Number(process.env.HEIGHT||390)
const touch=!process.argv.includes('pc'),web=process.env.WEBKIT
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch})
const failures=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-270))})
const out='../red-city-qa/roofs'
await mkdir(out,{recursive:true})
const name=out+'/'+(web?'wk':'ch')+w+'-'
const shot=async label=>{await p.screenshot({path:name+label+'.jpg',quality:90})}
const frame=async (n)=>p.evaluate(n=>rc.advanceQA(n),n)
const press=(pad,key)=>touch?p.locator(pad).tap():p.keyboard.press(key)
try{
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:q,auto:false,audio:false})),touch?0:1)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  await p.evaluate(async()=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const d=g.world.doors[1907]
    g.load(true,{explore:{location:{x:d.x,z:d.z},minutes:934}})
    Object.assign(g.player,{x:d.x,z:d.z,yaw:1.55,ground:0})
    g.graphics.terrain.update(g.player,g.t,g.weather.wet,true,g.cameraYaw)
    g.life.reset()
    g.life.minutes=g.minutes
    g.fixtures.refresh(g.player)
    g.advanceQA=n=>{
      for(let i=0;i<n&&!g.menu;i++)g.step(1/30,g.input.read())
      g.graphics.draw(g,1/30)
      g.graphics.draw(g,1/30)
      g.ui.update()
      return {out:!g.room,side:g.player.terrace?.side,photo:!!g.photo,y:g.player.ground,count:g.photos.length,
        position:[g.player.x,g.player.z],prompt:g.interaction?.[1],label:g.interaction?.[0],err:g.graphics.renderer.getContext().getError()}
    }
    window.goTo=(x,z)=>{
      const p=g.player
      for(let i=0;i<98&&Math.hypot(p.x-x,p.z-z)>.11;i++){
        g.cameraYaw=Math.atan2(x-p.x,p.z-z)
        g.step(1/34,{forward:1})
      }
      if(Math.hypot(p.x-x,p.z-z)>.18)throw Error('obstruction at '+p.x+', '+p.z)
    }
    g.advanceQA(0)
    g.input.layout()
  })
  const act=async()=>press('#prompt [data-pad=act]','e')
  console.log('entrance',await frame(1))
  await act()
  const inside=await frame(2)
  console.log('inside',inside)
  assert.ok(!inside.out)
  await shot('entrance')
  for(const s of [-1,1]){
    const label=s<0?'south':'north'
    await p.evaluate(side=>{
      const door=rc.room.terraces.find(t=>t.side===side)
      goTo(0,.1)
      goTo(door.x,door.z)
    },s)
    const door=await frame(1)
    assert.equal(door.prompt,'roof')
    await shot('door-'+label)
    await act()
    const current=await frame(3)
    console.log('out',current)
    assert.equal(current.side,s)
    await shot('start-'+label)
    if(process.env.SURVEY){
      const yaw=await p.evaluate(()=>rc.cameraYaw)
      for(let j=-5;j<=5;j++){
        const data=await p.evaluate(j=>{
          rc.cameraYaw=Math.PI*(j/5+.14)
          rc.photo=true;rc.zoom=42
          rc.advanceQA(0)
          return rc.graphics.renderer.domElement.toDataURL('image/jpeg',.9)
        },j)
        await mkdir(out+'/probe',{recursive:true})
        await writeFile(out+'/probe/'+label+'-'+(j+15)+'.jpg',Buffer.from(data.split(',')[1],'base64'))
      }
      await p.evaluate(yaw=>{rc.photo=false;rc.cameraYaw=yaw},yaw)
    }
    await p.evaluate(()=>{for(let i=0;i<32;i++)rc.step(1/30,{forward:1})})
    const view=await frame(2)
    assert.equal(view.prompt,'photo')
    await shot('view-'+label)
    await act()
    const camera=await frame(2)
    assert.ok(camera.photo)
    await press('#shutter','e')
    const after=await frame(1)
    assert.ok(!after.photo&&after.count===(s<0?1:2))
    const data=await p.evaluate(()=>rc.photos[0].pic)
    await writeFile(name+'photo-'+label+'.jpg',Buffer.from(data.split(',')[1],'base64'))
    await press('[data-pad=car]','f')
    const back=await frame(3)
    assert.ok(!back.out)
    await shot('return-'+label)
    await p.evaluate(()=>{goTo(0,.1);goTo(0,4.2);rc.cameraYaw=1.006;rc.pitch=.093})
    const result=await frame(3)
    assert.equal(result.err,0)
    await shot('poster-'+label)
  }
  await p.evaluate(()=>goTo(rc.room.exit.x,rc.room.exit.z))
  assert.equal((await frame(1)).prompt,'exit')
  await act()
  const street=await frame(2)
  assert.ok(street.out&&street.y<.2)
  assert.deepEqual(failures,[])
  console.log('OK',w,h)
}catch(e){console.error(e.stack,failures);await shot('failed');process.exitCode=1}
finally{await b.close()}
