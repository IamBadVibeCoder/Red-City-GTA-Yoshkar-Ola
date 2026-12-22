import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q??(web?0:2))
const dir=(process.env.QA_DIR||'../red-city-qa/weather')+'/'+(process.argv[2]||'trial')+'-'+(web?'wk':'ch')+q
await mkdir(dir,{recursive:true})
const browser=web?await webkit.launch({executablePath:web}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:q?{width:1280,height:720}:{width:844,height:390},hasTouch:!q})
page.setDefaultTimeout(120000)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-460))})
const paneview='pos=-5254.09,-435.72,.056,-.164,1116'
const brickview='pos=1235.1,-54.18,1.52,-.082,1128'
const streets={
  flat:['pos=-5263,-429.2,.056,-.153,1157',1157],
  bay:[paneview,1116],
  toLeft:[paneview,1116],
  toRight:[paneview,1116],
  morning:[paneview,597],
  lit:[brickview,1128],
  litDay:[brickview,978],
  lenta:['pos=-4563,-502,2.25,-.052,907',907],
  lentaEntry:['pos=-4565,-447,1.52,-.092,917',917],
  hyperDoor:['pos=-4509.87,-471.6,3.084,-.014,918',918],
  hyperBill:['pos=-4503,-492,3.076,-.084,985',985],
  relabF:['pos=682.48,87.6,-2.218,-.122,1005',1005],
  lentaN:['pos=-4517,-485,3.088,-.086,915',915],
  polevaya:['pos=-5294,-471,2.35,-.118,921',921],
  polevayaDoor:['pos=-5263.7,-459.32,3.075,-.145,921',921],
  polevayaYard:['pos=-5265,-415,-.16,-.15,921',921],
  relab:['pos=674.94,98.05,-2.328,-.163,1060',1060],
  relabWide:['pos=678.55,92.83,-2.652,-.116,942',942],
  relabSide:['pos=666.57,89.22,-2.328,-.183,942',942],
  shore:['shore',978],water:['shore',978,-.473,.094],rain:['shore',939,-.481,.067],
  calm:['shore',1050,-.418,.096],night:['shore',1162,-.435,.085],
  bridge:['pos=1036,-300,.43,.068,984',984],
  uraeva:['pos=2437,-477,1.88,.056,1026',1026],
  trees:['pos=244,0,1.15,.064,982',982],
  country:['pos=5983,-2254,2.144,.079,990',990],
  gorky:['pos=417.39,-235.41,-2.77,-.155,902',902],
  gorkySide:['pos=427.64,-224.05,-1.785,-.11,993',993],
  lokhanov:['pos=303.38,-63.7,-2.76,-.132,980',980],
  lokhanovDoor:['pos=314.45,-42.1,-1.189,-.147,988',988],
  pushkin:['pos=439.43,194.15,.38,-.144,990',990],
  porch:['pos=440.89,188.4,.379,-.089,988',988],
  wet:['pos=2437,-477,1.88,.056,934',934],
  sunny:['pos=2437,-477,1.88,.056,881',881],
  thaw:['pos=2437,-477,1.88,.056,972',972],
  avenue:['pos=2437,-477,1.88,.056,1113',1113],
}
const requested=process.argv.slice(3)
let last=''
try{
  const log={}
  for(const name of requested.length?requested:Object.keys(streets)){
    if(!streets[name])throw Error('Unknown location '+name)
    const [url,minutes,yaw,pitch]=streets[name]
    if(last!==url){
      if(last){
        await page.waitForFunction(()=>!window.rc.landmarks.prepared.pending)
        assert.deepEqual(await page.evaluate(()=>rc.landmarks.prepared.errors),[])
      }
      await page.goto('http://127.0.0.1:5187/qa.html?q='+q+'&'+url+(q?'':'&mobile=1'),{waitUntil:'domcontentloaded'})
      await page.waitForFunction(()=>window.render!=null)
      await page.evaluate(async()=>document.fonts.ready)
      last=url
    }
    const {pic,...info}=await page.evaluate(async({name,minutes,yaw,pitch,t})=>{
      const {forecast}=await import('/src/render/sky.js')
      const g=window.s,v=window.rc
      g.weather=forecast(minutes);g.minutes=minutes
      if(yaw!=null){g.cameraYaw=yaw;g.pitch=pitch}
      if(['bay','toLeft','toRight','morning','lit','litDay'].includes(name)){
        g.eyeActive=true
        g.player.speed=0
        if(!name.startsWith('lit'))g.player.x=-5254.09+(name==='toLeft'?-.75:name==='toRight'?.75:0)
      }
      if(name==='shore'){g.cameraYaw=.20;g.pitch=-.017}
      const gl=v.renderer.getContext()
      for(let i=0;i<3;i++){
        g.t=t+(i-2)/30
        window.render()
      }
      gl.finish()
      return {pic:v.renderer.domElement.toDataURL('image/png'),frame:v.film.stats,weather:g.weather,
        textures:v.renderer.info.memory.textures,gl:gl.getError(),at:[g.player.x,g.player.z,g.minutes,g.cameraYaw,g.pitch]}
    },{name,minutes,yaw,pitch,t:Number(process.env.T||10)})
    console.log(name,JSON.stringify(info))
    assert.equal(info.gl,0)
    assert.ok(pic.length>16000)
    await writeFile(dir+'/'+name+'.png',Buffer.from(pic.split(',')[1],'base64'))
    log[name]=info
  }
  await page.waitForFunction(()=>!window.rc.landmarks.prepared.pending)
  assert.deepEqual(await page.evaluate(()=>rc.landmarks.prepared.errors),[])
  await writeFile(dir+'/data.json',JSON.stringify(log,null,2))
  assert.deepEqual(errors,[])
}finally{await browser.close()}
