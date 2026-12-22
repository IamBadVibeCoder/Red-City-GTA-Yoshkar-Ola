// Run against the local Vite server. Uses only loaded map data and the
// production canvas paths. No external map tiles or screenshots.
import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const out=process.env.QA_DIR||'../red-city-qa/return-map'
const kit=process.env.WEBKIT
const b=kit?await webkit.launch({executablePath:kit}):
  await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  await mkdir(out,{recursive:true})
  const page=await b.newPage({viewport:{width:960,height:540}})
  await page.goto((process.env.HOST||'http://127.0.0.1:5187')+'/credits.txt')
  await page.evaluate(async()=>{
    const {loadWorld}=await import('/src/geo/index.js')
    window.mapWorld=await loadWorld()
  })
  for(const [id,x,z,k,i,t,j,d] of [
    ['south',7037,11949,1.56,93282,286,93283,84],
    ['north',17487,-11549,2.1,93274,135,93276,110],
    ['gates',1410,865,4.2,21993,14,17272,8],
    ['arch',2073,432,3,51797,4,51799,12]
  ]){
    const shot=await page.evaluate(async([x,z,k,i,t,j,d])=>{
      const w=window.mapWorld
      const {CityMap}=await import('/src/geo/map.js')
      const {paintBase,paintOverlay,paintLabels}=await import('/src/geo/atlas.js')
      const {along}=await import('/src/geo/index.js')
      const s=w.segments[i],a=along(s,t),goal=along(w.segments[j],d)
      const yaw=Math.atan2(s.dx,-s.dz)
      const route=w.path(a,goal),state={player:{...a,yaw,car:{...a,speed:5}},goal,cameraYaw:yaw,route}
      const canvas=document.createElement('canvas'),v={x,z,w:960,h:540,k,yaw:0}
      canvas.width=v.w;canvas.height=v.h
      const ctx=canvas.getContext('2d')
      paintBase(ctx,w,v);paintLabels(ctx,w,v);paintOverlay(ctx,state,v)
      const radar=document.createElement('canvas')
      radar.style.cssText='width:204px;height:204px'
      document.body.appendChild(radar)
      new CityMap(w).radar(radar,state)
      ctx.drawImage(radar,16,320,204,204)
      const rgba=ctx.getImageData(0,0,v.w,v.h).data
      let warm=0,dark=0
      for(let j=0;j<rgba.length;j+=4){
        if(rgba[j]>227&&rgba[j+1]>147&&rgba[j+2]<120)warm++
        if(rgba[j]===11&&rgba[j+1]===16&&rgba[j+2]===20)dark++
      }
      return {url:canvas.toDataURL(),warm,dark,points:route.length}
    },[x,z,k,i,t,j,d])
    const {url,...stats}=shot
    console.log(id,stats)
    assert.ok(shot.points>1&&shot.warm>128,'route not drawn at '+id)
    assert.ok((id==='north'||id==='south')?shot.dark>14000:shot.dark<280,'boundary at '+id)
    await writeFile(out+'/'+id+'.png',Buffer.from(url.split(',')[1],'base64'))
  }
}finally{await b.close()}
