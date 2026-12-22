import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const folder=process.env.QA_DIR||'../red-city-qa/voices16'
const dir=folder+'/'+(web?'wk':'ch')
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const names=process.argv.length>2?process.argv.slice(2):['Даня','Соня','Лида','Тоня','Витя Плюс','Грач']
const errors=[]
try{
  await mkdir(dir,{recursive:true})
  const p=await b.newPage()
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto('http://127.0.0.1:5187/credits.txt')
  await p.evaluate(async()=>{
    const [T,{Cast},library]=await Promise.all([import('/node_modules/three/build/three.module.js'),import('/src/render/people.js'),
      fetch('/actors-v6.json').then(r=>r.json())])
    const renderer=new T.WebGLRenderer({antialias:true,alpha:false})
    const cast=new Cast(library)
    const scene=new T.Scene()
    scene.background=new T.Color(0x293039)
    const light=new T.DirectionalLight(0xffefd8,2.25)
    light.position.set(-2,3,-2)
    const back=new T.DirectionalLight(0xfae1ca,2.8)
    back.position.set(1,1,.29)
    scene.add(light,new T.HemisphereLight(0xe4f0ff,0xa18a80,1.35),back)
    const camera=new T.PerspectiveCamera(26,1,.03,8)
    const size=376
    renderer.setSize(size,size)
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
    canvas.width=size*3;canvas.height=size*2
    window.renderGrid=(name,talking)=>{
      const actor={x:0,z:0,yaw:0,appearance:name,hp:100,seatLOD:0,speed:0,gender:'m',
        speaking:talking,speechClip:'probe'}
      if(/^\d+$/.test(name)){actor.appearance=null;actor.variant=+name}
      const model=cast.create(actor)
      model.userData.seed=.868
      scene.add(model)
      const emotions=['rest','concern','doubt','warm','resolve','shock']
      const result=[]
      let calls=0
      for(const [index,emotion] of emotions.entries()){
        actor.expression=emotion
        cast.voiceMotion={clip:'probe',open:.86,round:.42,stress:.19}
        cast.pose(model,actor,1.14,0)
        model.updateMatrixWorld(true)
        const {bones}=model.userData
        const eye=bones.lid.getWorldPosition(new T.Vector3())
        camera.position.set(.128,eye.y+.024,eye.z-.72)
        camera.lookAt(0,eye.y-.019,eye.z)
        renderer.render(scene,camera)
        calls=Math.max(calls,renderer.info.render.calls)
        ctx.drawImage(renderer.domElement,index%3*size,Math.floor(index/3)*size,size,size)
        result.push(bones.lipL.position.y)
      }
      cast.dispose(model)
      return {data:canvas.toDataURL('image/jpeg',.962),calls,result}
    }
  })
  for(const name of names)for(const mode of ['idle','talk']){
    const {calls,result,data}=await p.evaluate(([a,b])=>renderGrid(a,b),[name,mode==='talk'])
    console.log(name,mode,calls,result.map(x=>Math.round(x*1e4)/10))
    assert.equal(new Set(result).size,6)
    assert.equal(calls,1)
    await writeFile(dir+'/'+name+'-'+mode+'.jpg',Buffer.from(data.split(',')[1],'base64'))
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
