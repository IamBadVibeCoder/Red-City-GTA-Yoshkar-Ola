import {strict as assert} from 'node:assert'
import {cases,keepsake} from '../../src/story/evidence.js'

// Use the same entry points as a player. Test the drag gesture, the slider
// and the small nudge buttons, then check the ordinary campaign save.
export async function inspectArchive(page,dir){
  const button=id=>page.locator('[data-btn="'+id+'"]').click({timeout:8000})
  const shot=id=>page.screenshot({path:dir+'/archive-'+id+'.jpg',quality:92})
  await page.keyboard.press('t')
  const phone=page.locator('[data-btn="callLog"]')
  assert.equal(await phone.getAttribute('data-pairs'),String(cases.length))
  assert.ok(await phone.evaluate(el=>parseFloat(getComputedStyle(el,'::after').width)>12))
  await shot('phone')
  await button('app3')
  assert.ok((await phone.textContent()).includes('Сверить улики · '+cases.length))
  await button('callLog')
  await button('evidence')
  await page.locator('[data-case]').first().waitFor({timeout:12000})
  const total=await page.locator('[data-case]').count()
  assert.equal(total,cases.length)
  const {touch,choices}=await page.evaluate(()=>({touch:rc.mobile,choices:rc.campaign.choices}))
  const cdp=touch&&page.context().browser().browserType().name()==='chromium'?
    await page.context().newCDPSession(page):null
  await shot('list')
  for(const [i,pair] of cases.entries()){
    await page.locator('[data-case="'+pair.key+'"]').click()
    const svg=page.locator('.ev-scan')
    await svg.waitFor()
    await svg.scrollIntoViewIfNeeded()
    if(i===0)await shot('start')
    const box=await svg.boundingBox()
    assert.ok(box.width>148)
    const slider=page.locator('.ev-controls input')
    if(i%3===0){
      const x=box.x+box.width*.5,y=box.y+box.height*.7
      if(i===3&&cdp){
        const drag=(type,a=0)=>cdp.send('Input.dispatchTouchEvent',{type,
          touchPoints:type==='touchEnd'?[]:[{x:x-pair.origin*box.width/446*a,y}]})
        await drag('touchStart')
        for(let i=1;i<=7;i++)await drag('touchMove',i/7)
        await drag('touchEnd')
      }else{
        await page.mouse.move(x,y)
        await page.mouse.down()
        await page.mouse.move(x-pair.origin*box.width/446,y,{steps:10})
        await page.mouse.up()
      }
      await page.locator('.ev-lead').waitFor({timeout:4000})
    }else if(i%3===1){
      const b=await slider.boundingBox()
      await page.mouse.click(b.x+b.width*.5-pair.origin*(b.width-17)/206,b.y+b.height*.5)
    }
    const nudge=page.locator('.ev-controls button')
    for(let n=0;n<20&&await slider.count();n++){
      const left=pair.origin+Number(await slider.inputValue())
      await nudge.nth(left>0?0:1).click()
    }
    await page.locator('.ev-lead').waitFor({timeout:4000})
    assert.equal(await page.locator('.ev-remark').textContent(),pair.tell(choices))
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('red-city-1')).story.evidence)
    assert.equal(saved.length,i+1)
    if(i===0||i===4)await shot(pair.key)
    await button('evidenceList')
  }
  await button('evidenceBack')
  if(cdp)await cdp.detach()
  await page.keyboard.press('Escape')
  await page.keyboard.press('t')
  assert.equal(await phone.getAttribute('data-pairs'),null)
  await page.keyboard.press('Escape')
  const item=await page.evaluate(name=>JSON.parse(localStorage.getItem('red-city-1')).story.inventory[name],keepsake)
  assert.equal(item,1)
  console.log('archive',JSON.stringify({count:cases.length,keepsake}))
}
