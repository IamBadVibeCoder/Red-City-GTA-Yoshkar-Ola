import assert from 'node:assert/strict'
export async function pointDemand(page,touch,shot=async()=>{}){
  const tap=sel=>touch?page.locator(sel).tap():page.locator(sel).click()
  const check=async()=>page.evaluate(()=>{
    rc.step(1/30,rc.input.read())
    if(rc.refresh)rc.refresh()
    else rc.interiorStep(1)
    return {aim:rc.aiming,k:rc.interaction?.[1],wanted:rc.life.wanted,gun:rc.weapon}
  })
  assert.equal(await page.locator('[data-btn=raid]').count(),0)
  await tap('[data-close]')
  if(!await page.evaluate(()=>rc.weapon)){
    if(touch)await tap('[data-pad=cycle]')
    else await page.keyboard.press('2')
  }
  await check()
  if(touch)await tap('[data-pad=aim]')
  else{
    await page.mouse.move(252,196)
    await page.mouse.down({button:'right'})
  }
  let s=await check()
  if(!s.aim)console.log('unavailable',s)
  assert.ok(s.aim)
  if(s.k!=='demand'){
    await page.evaluate(()=>{
      const {room,player:p}=rc
      rc.cameraYaw=Math.atan2(room.clerk.x-p.x,p.z-room.clerk.z);rc.pitch=.09
    })
    s=await check()
  }
  await check()
  await page.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))))
  await check()
  const framing=await page.evaluate(()=>{
    const n=rc.interaction?.[2]
    if(!n)return
    const {x,y}=rc.graphics.project({x:n.x,z:n.z,ground:n.ground},n.seated||n.sitting?.97:1.324)
    const r=document.querySelector('#reticle').getBoundingClientRect()
    return [x,y,r.left+r.width*.5,r.top+r.height*.5]
  })
  console.log('framing',framing)
  assert.ok(framing&&Math.hypot(framing[0]-framing[2],framing[1]-framing[3])<1.6)
  await shot('threat')
  assert.equal(s.k,'demand')
  assert.equal(s.wanted,0)
  if(touch)await tap('#prompt button')
  else{
    await page.keyboard.press('e')
    await page.mouse.up({button:'right'})
  }
  assert.ok(await page.evaluate(()=>!!rc.raid))
}
