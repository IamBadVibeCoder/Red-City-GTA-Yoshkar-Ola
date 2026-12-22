// Start local Vite on port 5187. This probe changes real WebGL outfits and
// compares pixels under the reflected silhouette with a hidden reflection.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:844,height:390}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
  await page.goto('http://127.0.0.1:5187/manifest.webmanifest')
  const result=await page.evaluate(async()=>{
    const {Cast}=await import('/src/render/people.js')
    const {makeRoom}=await import('/src/indoors/index.js')
    const {fit,wardrobe}=await import('/src/wardrobe.js')
    const {WebGLRenderer,PerspectiveCamera,Scene}=await import('/node_modules/three/build/three.module.js')
    const cast=new Cast(await (await fetch('/actors-v6.json')).json())
    const renderer=new WebGLRenderer()
    const width=844,height=390
    renderer.setSize(width,height)
    const gl=renderer.getContext()
    // Prime the cast's shared pattern and weave. Subsequent visits must not
    // leave behind any new skeleton textures or outfit geometry.
    const empty=new Scene()
    const hero={role:'Даня',x:0,z:0,yaw:0,hp:100,speed:0}
    const dummy=cast.create(hero)
    empty.add(dummy)
    cast.pose(dummy,hero,0,.016)
    renderer.render(empty,new PerspectiveCamera(45,2,.03,100))
    cast.dispose(dummy)
    const initial={...renderer.info.memory}
    const room=makeRoom({id:9,b:{p:[0,0,20,0,20,20,0,20],addr:'улица Кирова, 6'}},{type:'clothes',name:'Gloria Jeans'})
    const m=room.mirror
    const n={...m.pose,hp:100,role:'Даня',speed:0,outfit:fit()}
    const player=cast.create(n)
    room.scene.add(player)
    const camera=new PerspectiveCamera(m.fov,width/height,.03,100)
    camera.position.copy(m.camera)
    camera.lookAt(m.target.x,m.target.y,m.target.z)
    camera.updateMatrixWorld()
    const pixels=reflection=>{
      cast.pose(player,n,0,0)
      m.reflect(reflection?player:null,camera)
      renderer.render(room.scene,camera)
      const rgba=new Uint8Array(width*height*4)
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
      return {rgba,calls:renderer.info.render.calls}
    }
    const base=pixels(false)
    const first=pixels(true)
    const mask=[]
    for(let i=0;i<base.rgba.length;i+=4){
      if(Math.abs(base.rgba[i]-first.rgba[i])>4)mask.push(i)
    }
    const hits={}
    for(const key of Object.keys(wardrobe)){
      n.outfit=fit({[key]:key==='boots'?4:1})
      const {rgba}=pixels(true)
      hits[key]=mask.filter(i=>Math.abs(first.rgba[i]-rgba[i])>4).length
    }
    const used={...renderer.info.memory}
    for(let i=0;i<20;i++){
      n.outfit.coat=1+i%6
      n.outfit.boots=i%6
      pixels(true)
    }
    const end={...renderer.info.memory}
    const expected=player.userData.garments.size
    const ok=gl.getError()===gl.NO_ERROR&&!gl.isContextLost()
    cast.dispose(player)
    room.dispose()
    renderer.render(new Scene(),camera)
    const left={...renderer.info.memory}
    renderer.dispose()
    return {hits,coverage:mask.length,extra:first.calls-base.calls,used,end,expected,initial,left,ok}
  })
  console.log(result)
  assert.deepEqual(errors,[])
  assert.equal(result.ok,true)
  assert.ok(result.coverage>3000)
  for(const [key,pixels] of Object.entries(result.hits))assert.ok(pixels>50,key)
  assert.equal(result.extra,1)
  assert.equal(result.expected,1)
  assert.deepEqual(result.end,result.used)
  // Interiors collectively retain one shared lighting texture.
  assert.equal(result.left.geometries,result.initial.geometries)
  assert.ok(result.left.textures<=result.initial.textures+1)
}finally{await browser.close()}
