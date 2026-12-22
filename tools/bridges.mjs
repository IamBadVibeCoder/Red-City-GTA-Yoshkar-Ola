import {chromium,webkit} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const dest='../red-city-qa/bridges/'+(process.argv[2]||'tuning')+'-'+(web?'wk':'ch')+q
await mkdir(dest,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1088,height:612}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-520))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&pos=912,-355,1.57,.156,977&mobile=1')
  await p.waitForFunction(()=>window.render)
  await p.evaluate(async()=>{
    const {Run}=await import('/src/run.js')
    const world=rc.world,spans=world.sites.riverBridges.filter(v=>v.walk)
    const game=new Run({world,mobile:true,settings:{quality:rc.q,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    game.graphics=rc
    window.viewBridge=(id,mode)=>{
      const b=spans[id],h=Math.atan2(b.c,-b.s)
      const reverse=id===1||id===0
      const driver=['wheel','outside','exiting','out','entering','hill'].includes(mode)
      const along=mode==='hill'?.052:.5
      const car={...b.at(along*b.length),yaw:h+(reverse?Math.PI:0),cab:true,variant:0,hp:100}
      const minutes=mode==='wheel'||mode==='night'?1177:970
      const shore=[{x:977,z:-308},{x:704,z:477},{x:1227.4,z:-45.77}][id]
      const land=mode==='night'||mode==='side'
      const location=land?{...shore,yaw:Math.atan2(b.x-shore.x,shore.z-b.z)}:
        {...b.at(b.length*(reverse?.868:.103),-.71),yaw:car.yaw}
      if(!['exiting','out','entering'].includes(mode)){
        game.load(true,{explore:{minutes,driving:driver,location,car:driver?car:undefined}})
        game.life.people=[]
        game.life.cars=driver?[game.car]:[]
        game.fixtures.refresh(game.player)
        rc.terrain.update(game.player,game.t,game.weather.wet,true)
        rc.landmarks.update(game.player,game.minutes,game.t)
        game.vehicleView=mode==='wheel'||mode==='hill'?'inside':'follow'
        game.cameraYaw=driver?car.yaw:location.yaw
        game.pitch=mode==='wheel'||mode==='hill'?.046:driver?.21:.045
      }else{
        if(mode!=='out')game.ride()
        for(let i=0;i<(mode==='out'?30:16);i++)game.step(1/30,{})
      }
      const p=game.player
      rc.draw(game,1/30)
      rc.draw(game,1/30)
      const r=rc.renderer
      return {id,mode,name:b.name,ground:p.ground,ride:p.ride?.progress,visible:rc.playerModels.get(p)?.visible,
        at:rc.playerModels.get(p)?.position.y,err:r.getContext().getError(),calls:rc.film.stats.calls,
        jpg:r.domElement.toDataURL('image/jpeg',.962)}
    }
  })
  for(const id of [0,1,2]){
    for(const mode of (process.env.MODES||'walk side night hill wheel outside exiting out entering').split(' ')){
      const {jpg,...result}=await p.evaluate(([i,m])=>viewBridge(i,m),[id,mode])
      await writeFile(dest+'/'+id+'-'+mode+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
      console.log(JSON.stringify(result))
      assert.equal(result.err,0)
      if(mode==='exiting'||mode==='entering'){
        assert.ok(result.ride>0&&result.ride<1)
        assert.ok(result.visible)
      }
      if(mode==='out')assert.ok(result.ground>1.3)
    }
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
