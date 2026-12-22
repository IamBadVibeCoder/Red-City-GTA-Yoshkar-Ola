import {test} from 'node:test'
import assert from 'node:assert/strict'
import {getPoint,keepPoint,writeSave,getSave} from '../src/storage.js'
import {claimSession} from '../src/save-session.js'

test('Automatic saves, manual points and undo do not replace one another or a different campaign',async()=>{
  const keys=new Map()
  globalThis.localStorage={
    setItem:(key,v)=>keys.set(key,v),getItem:key=>keys.get(key)
  }
  claimSession()
  const slot={money:819,location:{x:1.56,z:75.5},photos:[{caption:'Осень'}]}
  for(const mode of ['story','wedding','explore']){
    assert.ok(await keepPoint(mode,'manual',slot))
    slot.money+=2
  }
  assert.ok(await keepPoint('explore','before',slot))
  slot.photos[0].caption='Зима'
  slot.money++
  assert.ok(writeSave({explore:slot}))
  assert.equal(getSave().explore.money,826)
  assert.equal((await getPoint('story','manual')).slot.money,819)
  assert.equal((await getPoint('wedding','manual')).slot.money,821)
  assert.equal((await getPoint('explore','manual')).slot.money,823)
  assert.equal((await getPoint('explore','before')).slot.money,825)
  assert.equal((await getPoint('explore','before')).slot.photos[0].caption,'Осень')
  assert.equal(await getPoint('wedding','before'),undefined)
  assert.equal(await keepPoint('bogus','manual',slot),false)
  keys.set('red-city-active-tab','newer')
  assert.equal(writeSave({}),false)
  assert.equal(await keepPoint('explore','before',slot),false)
  assert.equal(getSave().explore.money,826)
  assert.equal((await getPoint('explore','before')).slot.money,825)
  claimSession()
  localStorage.setItem=()=>{throw Error('quota')}
  assert.equal(await keepPoint('story','manual',slot),false)
  assert.equal((await getPoint('story','manual')).slot.money,819)
  delete globalThis.localStorage
})

test('Updating an active campaign archives its old location once, without touching other modes or manual points',async()=>{
  const keys=new Map()
  globalThis.localStorage={setItem:(k,v)=>keys.set(k,v),getItem:k=>keys.get(k)}
  claimSession()
  const {keepPreviousRelease,pointRevision}=await import('../src/storage.js')
  const slot={money:18400,location:{x:50,z:-13},campaign:{id:'d22-g3',version:2}}
  assert.ok(await keepPoint('story','manual',{...slot,money:22}))
  const pending=keepPreviousRelease({story:slot},'story')
  slot.money=80
  slot.location.x=259
  assert.ok(await pending)
  assert.equal(await keepPreviousRelease({story:{...slot,revision:pointRevision}},'story'),false)
  const prior=await getPoint('story','upgrade')
  assert.equal(prior.slot.money,18400)
  assert.equal(prior.slot.location.x,50)
  assert.equal((await getPoint('story','manual')).slot.money,22)
  assert.equal(await getPoint('wedding','upgrade'),undefined)
  const wedding={story:{...slot,campaign:{version:1}}}
  assert.equal(await keepPreviousRelease(wedding,'story'),false)
  assert.ok(await keepPreviousRelease(wedding,'wedding'))
  assert.equal((await getPoint('wedding','upgrade')).slot.campaign.version,1)
  assert.equal((await getPoint('story','upgrade')).slot.money,18400)
  assert.equal(await keepPreviousRelease({},'explore'),false)
  delete globalThis.localStorage
})

test('First-generation saves continue the wedding campaign even before starting the game',async()=>{
  const {latestMode,recoverSave}=await import('../src/storage.js')
  const old={last:'story',campaign:true,story:{campaign:{version:1},location:{x:4,z:122}}}
  globalThis.localStorage={getItem:()=>JSON.stringify(old)}
  const prepared=await recoverSave(),menu=getSave()
  assert.deepEqual(menu,prepared)
  assert.equal(latestMode(menu),'wedding')
  assert.deepEqual(menu.wedding,old.story)
  assert.equal(menu.campaign,undefined)
  old.explore={location:{x:10,z:52}}
  old.last='explore'
  assert.equal(latestMode(getSave()),'explore')
  assert.deepEqual(getSave().wedding,old.story)
  delete globalThis.localStorage
})

test('Moving to 23 retains the earlier upgrade, undo and manual records independently',async()=>{
  const keys=new Map()
  globalThis.localStorage={setItem:(k,v)=>keys.set(k,v),getItem:k=>keys.get(k)}
  try{
    claimSession()
    const {keepPreviousRelease}=await import('../src/storage.js')
    for(const mode of ['story','explore','wedding']){
      const slot={location:{x:140,z:337},revision:22,money:1250}
      for(const [i,kind] of ['upgrade','before','manual'].entries())
        assert.ok(await keepPoint(mode,kind,{...slot,money:300+i}))
      assert.ok(await keepPreviousRelease({[mode]:slot},mode))
      slot.revision=23
      slot.money=80
      assert.equal(await keepPreviousRelease({[mode]:slot},mode),false)
      for(const [i,kind] of ['upgrade','before','manual'].entries())
        assert.equal((await getPoint(mode,kind)).slot.money,300+i)
      assert.equal((await getPoint(mode,'upgrade23')).slot.money,1250)
    }
  }finally{delete globalThis.localStorage}
})
