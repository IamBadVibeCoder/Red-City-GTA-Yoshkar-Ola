import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const browser=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const page=await browser.newPage({viewport:{width:614,height:340}})
const errors=[]
page.on('pageerror',err=>errors.push(err.stack))
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-800))})
try{
  await page.addInitScript(()=>{
    const log=console.error
    console.error=(...args)=>{log(...args);log(new Error().stack)}
    localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false}))
  })
  await page.goto('http://127.0.0.1:5187/')
  await page.waitForSelector('#free',{timeout:60000})
  const result=await page.evaluate(()=>{
    let state=428121
    Math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
    const g=window.rc,G=g.graphics
    g.started=true
    const frames=[]
    const renderer=G.renderer,draw=renderer.renderBufferDirect.bind(renderer)
    let costs
    const identify=o=>{
      let p=o
      while(p?.parent&&p.parent!==G.scene)p=p.parent
      for(const [k,v] of Object.entries(G.fixtures.meshes))if(o===v)return 'fix-'+k
      if(o===G.shadows)return 'shadows'
      if(o===G.stashMesh)return 'treasure'
      if(o.isInstancedMesh)return 'batch'+o.geometry.attributes.position.count+'x'+o.count
      return p?.name||o.name||'other'
    }
    const group=o=>{
      if(!o)return 'other'
      if(o.userData?.vehicle)return o.userData.vehicle.variant===4?'bus':'car'
      if(o.isSkinnedMesh)return 'actor'
      if(o.name==='Деревья рядом')return 'grove'
      if(o===G.terrain.surface)return 'land'
      if(o.parent&&o.parent!==G.scene)return group(o.parent)
      return 'other'
    }
    renderer.renderBufferDirect=(cam,scene,geo,mat,o,...extra)=>{
      if(costs){
        const tags=Object.keys(G.terrain.material)
        let name=tags.find(t=>G.terrain.material[t]===mat)||group(o)
        if(name==='other')name=identify(o)
        if(name==='actor'&&o.geometry.attributes.position.count>5400)name='face'
        if(mat.isMeshDepthMaterial||mat.isMeshDistanceMaterial)name+='/depth'
        const amount=(o.count??1)*Math.min(geo.drawRange.count,geo.index?.count||geo.attributes.position.count)/3
        const pair=costs[name]??=[0,0]
        pair[0]++
        pair[1]+=Math.ceil(amount)
      }
      return draw(cam,scene,geo,mat,o,...extra)
    }
    for(const mode of [true,false]){
      g.load(mode,null)
      const zones=[null,[-5338,84],[2617,-630],[6089,-2257],[-608,1372],[-2232,-991],[2434,-482,1.894],[35,-222,-.21],[1007,-298,-.63]]
      for(const point of mode?zones:[null]){
        if(point)g.travel({x:point[0],z:point[1]})
        if(point?.[2])g.cameraYaw=g.player.yaw=point[2]
        g.step(.032,{})
        costs={}
        G.draw(g,.032)
        const meshes=new Set(),bad=[],stats={}
        G.scene.traverse(m=>{
          const geo=m.geometry
          if(!geo||meshes.has(geo))return
          meshes.add(geo)
          const b=geo.boundingSphere
          if(!Number.isFinite(b?.radius)&&b)bad.push([m.name,m.parent?.name,m.type,m.material?.type,geo.attributes.position.count])
          if(!m.matrixWorld.elements.every(Number.isFinite))bad.push(m.name+' matrix')
        })
        const fr=G.camera.projectionMatrix.clone().multiply(G.camera.matrixWorldInverse)
        G.box.setFromProjectionMatrix(fr)
        G.scene.traverseVisible(o=>{
          if(!o.isMesh||o.frustumCulled&&!G.box.intersectsObject(o))return
          const geo=o.geometry,key=Object.keys(G.terrain.material).find(k=>G.terrain.material[k]===o.material)||
          (o.isSkinnedMesh?'actor':o.isInstancedMesh?'instances':o.material.type)
          stats[key]=(stats[key]||0)+(o.count??1)*Math.min(geo.drawRange.count,geo.index?.count||geo.attributes.position.count)/3
        })
        frames.push({point,mode,objects:meshes.size,bad,stats,costs,info:G.film.stats})
      }
    }
    return frames
  })
  console.log(JSON.stringify(result))
  for(const sample of result)assert.deepEqual(sample.bad,[])
}finally{
  await browser.close()
  assert.deepEqual(errors,[])
}
