import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {tiles} from '../src/atlas-preload.js'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const folder='../red-city-qa/trees/race-'+(web?'wk':'ch')
await mkdir(folder,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true})
const errors=[],count={}
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error'||/invalid_(value|operation)/i.test(e.text()))errors.push(e.text().slice(-520))})
let resume
const block=new Promise(go=>resume=go)
await p.route('**/*.webp',async route=>{
  const name=new URL(route.request().url()).pathname.split('/').pop().split('.')[0]
  if(tiles.includes(name)){
    count[name]=(count[name]||0)+1
    await block
  }
  await route.continue()
})
async function frame(id){
  const {shot,widths,code}=await p.evaluate(()=>{
    render()
    const widths={}
    rc.scene.traverse(o=>{
      const t=o.material?.map
      if(t?.name)widths[t.name]=t.image.width
    })
    return {shot:rc.renderer.domElement.toDataURL('image/jpeg',.965),widths,code:rc.renderer.getContext().getError()}
  })
  console.log(id,widths)
  assert.equal(code,0)
  await writeFile(folder+'/'+id+'.jpg',Buffer.from(shot.split(',')[1],'base64'))
  return widths
}
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q=0&mobile&pos=2436,-484,1.894,.067,985',{waitUntil:'commit'})
  await p.waitForFunction(()=>window.render!=null,undefined,{timeout:75000})
  const small=await frame('slow')
  assert.ok(small['town-stone']===180&&small['town-district']===180&&small.trees===180)
  resume()
  await p.evaluate(async()=>{
    const {tiles,streetImage}=await import('/src/atlas-preload.js')
    const images=await Promise.all(tiles.map(key=>streetImage(key).decoded))
    if(!images.every(Boolean))throw Error('Missing http image')
  })
  const large=await frame('ready')
  // The meadow is requested separately and does not have a placeholder
  // on the packed sheet. It must remain full-size during the network stall.
  assert.equal(large.meadow,1024)
  for(const key of Object.keys(small)){
    if(tiles.includes(key))assert.ok(large[key]>small[key],key)
    else assert.equal(large[key],small[key],key)
  }
  for(const tile of tiles)assert.equal(count[tile],1,tile)
  async function change(steps){
    return p.evaluate(async steps=>{
      const {tiles,streetImage,streetQuality}=await import('/src/atlas-preload.js')
      const {mobileTiles}=await import('/src/mobile-atlas.js')
      const names=Object.keys(mobileTiles)
      const pending=[]
      for(const q of steps){
        streetQuality(q)
        pending.push(...names.map(name=>streetImage(name).decoded))
      }
      await Promise.all(pending)
      const compact=steps.at(-1)===0
      for(const name of names){
        const row=streetImage(name)
        if(!row.image||row.image.src.includes('/mobile/')!==compact)throw Error('Stale '+name)
        if(compact&&(mobileTiles[name][0]!==row.image.width||mobileTiles[name][1]!==row.image.height))
          throw Error('Wrong dimensions '+name)
      }
      return tiles.filter(key=>!mobileTiles[key])
    },steps)
  }
  assert.equal(large['town-district'],1200)
  await change([1])
  const normal=await frame('normal')
  assert.equal(normal['town-district'],1600)
  assert.equal(large['town-retail'],normal['town-retail'])
  const unchanged=await change([0,2,0])
  const again=await frame('again')
  for(const key of Object.keys(large))assert.equal(large[key],again[key],key)
  for(const tile of unchanged)assert.equal(count[tile],1,tile)
  assert.deepEqual(errors,[])
}finally{
  resume()
  await b.close()
  if(errors.length)console.error(errors)
}
