// Isolated collision and HUD fixtures. These are deliberately separate
// from the uninterrupted run in browser.mjs, which never seeds positions.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {play,QA_DIR} from '../venues/session.mjs'
import {inspectArchive} from './scan.mjs'

await play('journey-prompts',async({page,shot})=>{
  await page.setViewportSize({width:640,height:320})
  await page.evaluate(async()=>{
    const {Campaign}=await import('/src/story/driver.js')
    const {doorPoint}=await import('/src/life/door-room.js')
    const {blankScooter}=await import('/src/life/scooter-motion.js')
    const g=window.rc
    function checkpoint(wedding,id){
      const c=new Campaign(undefined,{wedding})
      while(!c.done&&c.goal?.id!==id){
        if(c.goal)c.complete()
        else c.next(c.dialogue.choice?0:undefined)
      }
      if(c.done)throw Error('Missing checkpoint '+id)
      return c.snapshot()
    }
    const ride=checkpoint(false,'d17-g1')
    const lot=checkpoint(false,'d24-g4')
    const escape=checkpoint(true,'raid')
    window.fixture=async function(mode){
      const court=mode==='court',mission=mode==='taxi'||court,pursuit=mode==='seen'||mode==='search'||mode==='corner'
      g.load(!mission&&!pursuit,{story:{campaign:court?lot:ride},wedding:{campaign:escape}},pursuit)
      const {car:c,life,player:p}=g
      life.cars.length=life.people.length=life.scooters.length=0
      life.cars.push(c)
      life.refreshAt=life.lotNext=Infinity
      life.player=p
      g.pin=null
      Object.assign(c,{x:2450.92,z:-480.78,yaw:1.894,speed:0})
      g.cameraYaw=c.yaw
      g.pitch=.215
      Object.assign(p,doorPoint(c,0,1.52),{ground:0,yaw:c.yaw})
      if(court){
        Object.assign(c,{x:-506.7,z:3356.4,yaw:.9})
        Object.assign(p,{x:-523.9,z:3334.6,yaw:3.87})
        Object.assign(life,{wanted:1,arrest:0,seen:true,search:0})
        g.cameraYaw=p.yaw
      }else if(!pursuit)life.scooters.push(blankScooter(doorPoint(c,0,1.04),11))
      else{
        Object.assign(life,{wanted:2,arrest:0,seen:mode!=='search',search:mode==='search'?8:0})
        if(mode==='seen')Object.assign(p,{car:c,x:c.x,z:c.z})
      }
      g.fixtures.refresh(p)
      g.graphics.terrain.update(p,g.t,g.weather.wet,true,g.cameraYaw)
      g.input.layout()
      for(let i=0;i<2;i++){
        await new Promise(requestAnimationFrame)
        g.graphics.draw(g,1/30)
        g.ui.update()
        g.graphics.renderer.getContext().finish()
      }
      const task=document.querySelector('#task'),box=task.getBoundingClientRect()
      const pad=document.querySelector('[data-pad=car]')
      const prompt=document.querySelector('#prompt')
      return {text:task.textContent,label:pad.ariaLabel,shown:!pad.hidden,
        prompt:prompt.hidden?'':prompt.querySelector('span').textContent,
        clipped:box.left<0||box.right>innerWidth||box.bottom>innerHeight||
          task.clientWidth+1<task.scrollWidth||task.clientHeight+1<task.scrollHeight,
        money:g.money,kind:g.rideTarget?.kind}
    }
  })
  for(const mode of ['taxi','scooter','seen','corner','search','court']){
    const value=await page.evaluate(mode=>fixture(mode),mode)
    console.log(mode,JSON.stringify(value))
    await shot(mode)
    if(mode==='taxi'||mode==='scooter'){
      const taxi=mode==='taxi'
      assert.equal(value.kind,taxi?'car':'bike')
      assert.match(value.label,taxi?/Сесть/:/30 ₽/)
      assert.ok(value.shown)
      await page.locator('[data-pad=car]').tap()
      const after=await page.evaluate(()=>({cab:rc.player.car===rc.car,ride:rc.player.scooter?.id,money:rc.money}))
      assert.equal(after.cab,taxi)
      if(!taxi)assert.equal(after.ride,11)
      assert.equal(after.money,value.money-(taxi?0:30))
    }else{
      assert.ok(!value.clipped,'Objective must fit on a 640 × 320 screen')
      assert.equal(value.text,{seen:'Сверните с прямой улицы',corner:'Скройтесь за углом',
        search:'Можно укрыться в здании',court:'Попробуйте уйти во дворы'}[mode])
    }
  }
  const path=process.argv.find(p=>p.startsWith('--archive='))?.slice(10)
  if(path){
    const saved=JSON.parse(readFileSync(path,'utf8'))
    assert.ok(!saved.story.evidence,'Use a save from before evidence was introduced')
    const before=await page.evaluate(saved=>{
      rc.load(false,saved)
      rc.interiorStep(0)
      return rc.evidence?.found?.size
    },saved)
    assert.equal(before,10)
    await inspectArchive(page,QA_DIR||'../red-city-qa/inns/journey-prompts')
  }
})
