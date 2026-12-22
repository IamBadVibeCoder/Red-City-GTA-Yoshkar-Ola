import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import sceneList from "../src/postcard-spots.json" with {type:"json"}
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const dest='../red-city-qa/photographs/'+(process.env.TOUR||"postcards")+'-'+(web?'wk':'ch')+q
await mkdir(dest,{recursive:true})
const goals=Object.values(sceneList),failed=[]
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1152,height:648}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(75000)
p.on('requestfailed',r=>console.log('fetch failed',r.failure()?.errorText,r.url().slice(0,128)))
p.on('response',r=>{if(r.status()>=400)console.log('unexpected',r.url(),r.status())})
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-520))})
try{
  await p.addInitScript(quality=>localStorage.setItem('red-city-prefs',JSON.stringify({quality,auto:false,audio:false})),q)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  const outdoor=process.env.MOTION
  await p.evaluate(async()=>{
    const g=window.rc
    const {frameStatus,startCard}=await import('/src/postcards.js')
    const {seek,route}=await import('/tools/photo-wild.mjs')
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    g.input.layout()
    window.arrive=q=>{
      if(q.wild!=null){
        const r=seek(g,...route[q.wild]);if(r.status!=='ready')throw Error('Missing '+q.id)
      }else{
        g.photo=false;g.t+=3
        startCard(g,q.id)
        const pos=q.spot
        g.travel(pos)
        g.stage()
        g.openCamera()
      }
      if(!g.photo)throw Error(q.id)
      const v=g.graphics
      v.terrain.update(g.player,g.t,g.weather.wet,true,g.cameraYaw)
      v.draw(g,1/30)
      g.ui.update()
      return {id:q.id,p:[g.player.x,g.player.z],status:frameStatus(g)?.status,jpg:v.renderer.domElement.toDataURL('image/jpeg',.952)}
    }
  })
  for(const entry of outdoor?Array.from({length:6},(_,i)=>({id:"live"+i,wild:i})):goals){
    if(process.argv.length>2&&!process.argv.includes(entry.id))continue
    const {jpg,...result}=await p.evaluate(v=>window.arrive(v),entry)
    console.log(JSON.stringify(result))
    if(result.status!=='ready')failed.push(result)
    await writeFile(dest+'/'+entry.id+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(failed,[])
}finally{await b.close()}
