// Count actual WebGL submissions on a fixed set of walking views. Separate
// the main camera from off-screen work and directional-light depth passes.
import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {WEBKIT,CHROMIUM,QUALITY,QA_DIR}=process.env
const q=+QUALITY||0
const dir=QA_DIR||'../red-city-qa/submissions'
await mkdir(dir,{recursive:true})
const browser=WEBKIT?await webkit.launch({executablePath:WEBKIT}):await chromium.launch({
  executablePath:CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:q?{width:1280,height:720}:{width:844,height:390},hasTouch:!q})
page.setDefaultTimeout(90000)
const views={uraeva:'pos=2437,-477,1.88,.056,1026',shore:'shore',chavayn:'pos=244,0,1.15,.064,982',
  centre:'pos=1065,-310,1.41,.054,988',suburb:'pos=5983,-2254,2.144,.079,990'}
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-270))})
const results={}
try{
  for(const [name,site] of Object.entries(views)){
    if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
    await page.goto('http://127.0.0.1:5187/qa.html?q='+q+'&'+site+(q?'':'&mobile=1'),{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.render!=null)
    const result=await page.evaluate(async()=>{
      await document.fonts.ready
      await new Promise(resolve=>setTimeout(resolve,870))
      render()
      const v=rc,r=v.renderer,terrain=v.terrain
      const common=new Map(),owners=new Map()
      for(const [k,m] of Object.entries(terrain.material))common.set(m,k)
      const mark=(group,name)=>group?.traverse?.(m=>owners.set(m,name))
      for(const a of terrain.active.values())mark(a.mesh,a.detail?'near':'far')
      for(const a of terrain.backdrop.cells.values())mark(a,'horizon')
      mark(terrain.surface,'surface')
      for(const a of v.playerModels.values())mark(a,'actor')
      for(const a of v.cars.values())mark(a,'car')
      for(const [k,a] of Object.entries(v))if(a?.isObject3D&&a!==v.scene)mark(a,k)
      for(const k of ['fixtures','parked','beams','landmarks','scooters','trains','boat']){
        for(const a of Object.values(v[k]))if(a?.isObject3D&&a!==v.scene)mark(a,k)
      }
      const main=r.renderBufferDirect
      const rows={}
      const totals={}
      r.renderBufferDirect=function(camera,scene,geometry,mat,o,group){
        const pass=mat.isMeshDepthMaterial?'depth':camera===v.camera?'direct':'other'
        const who=owners.get(o)||o.name||o.parent?.name||'rest'
        const kind=common.get(o.material)||o.material.name||o.material.type
        const n=Math.min(group?.count??Infinity,geometry.drawRange.count,geometry.index?.count??geometry.attributes.position.count)/3*
          (o.isInstancedMesh?o.count:geometry.isInstancedBufferGeometry?geometry.instanceCount:1)
        if(n){
          for(const row of [rows[[pass,who,kind].join('/')]??={calls:0,tris:0,max:0},totals[pass]??={calls:0,tris:0,max:0}]){
            row.calls++
            row.tris+=n
            row.max=Math.max(row.max,n)
          }
        }
        return main.apply(this,arguments)
      }
      render()
      r.getContext().finish()
      r.renderBufferDirect=main
      const stats=v.film.stats
      // Re-render this very pose without the extra clipping. Do not advance
      // the actor rig, alter the reflection probe or roll the traffic clock.
      const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      const read=()=>{
        const out=new Uint8Array(w*h*4)
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,out)
        assertGl()
        return out
      }
      function assertGl(){
        const error=gl.getError()
        if(error)throw Error('GL '+error)
      }
      const clipped=read()
      v.scene.traverse(o=>{
        if(!o.isMesh||!Object.hasOwn(o,'intersectsFrustum'))return
        if(o.isInstancedMesh){o.frustumCulled=false;return}
        delete o.intersectsFrustum
        delete o.onBeforeRender
        o.onBeforeShadow=()=>{
          const g=o.geometry,d=g.userData.depthRange
          if(d)g.setDrawRange(d.from,d.count)
        }
      })
      v.film.render(r,v.scene,v.camera,v.q)
      const reference=read(),diff={pixels:0,over2:0,peak:0}
      for(let i=0;i<clipped.length;i+=4){
        let peak=0
        for(let j=0;j<3;j++)peak=Math.max(peak,Math.abs(clipped[i+j]-reference[i+j]))
        if(peak)diff.pixels++
        if(peak>2)diff.over2++
        diff.peak=Math.max(peak,diff.peak)
      }
      return {totals,stats,reference:v.film.stats,diff,rows:Object.fromEntries(Object.entries(rows).sort((a,b)=>b[1].tris-a[1].tris))}
    })
    results[name]=result
    console.log(name,JSON.stringify(result.diff),result.stats.calls,result.reference.calls,result.stats.triangles,result.reference.triangles)
    assert.deepEqual(errors,[])
    await page.screenshot({path:dir+'/'+name+'.png'})
    await writeFile(dir+'/data.json',JSON.stringify(results,null,2))
    assert.equal(result.diff.over2,0,name+' removed visible surfaces')
  }
}finally{await browser.close()}
