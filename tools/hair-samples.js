import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {warmSalon} from '../src/barber.js'

export async function samples(){
  const [actors]=await Promise.all([fetch('/actors-v6.json').then(r=>r.json()),warmSalon()])
  const cast=new Cast(actors)
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-.161,.161,.161,-.161,.1,2.4)
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
  const side=168
  renderer.setSize(6*side,side*2)
  renderer.setClearColor(0,0)
  renderer.autoClear=false
  renderer.setScissorTest(true)
  const key=new T.DirectionalLight(0xffead5,2.26),rim=new T.DirectionalLight(0xffdfae,3.8)
  key.position.set(-1.43,2.22,-2.1)
  rim.position.set(1.71,1.76,1.628)
  scene.add(key,rim,new T.HemisphereLight(0xfff8ee,0xe6e1d9,1.52))
  const n={appearance:'Даня',seatLOD:0,hp:100}
  for(let i=0;i<12;i++){
    n.barber=i<6?{cut:i,beard:1,tint:2}:{cut:1,beard:i-6,tint:0}
    const actor=cast.create(n)
    const {rig}=actor.userData
    const man=new T.Mesh(rig.geometry,rig.material)
    scene.add(man)
    const spin=i<6?.864:.491,h=i<6?1.708:1.666
    camera.position.set(Math.sin(spin),h+(i<6?.202:.017),-Math.cos(spin))
    camera.lookAt(0,h,0)
    const x=(i%6)*side,y=i<6?side:0
    renderer.setViewport(x,y,side,side)
    renderer.setScissor(x,y,side,side)
    renderer.clear()
    renderer.render(scene,camera)
    scene.remove(man)
    cast.dispose(actor)
  }
  const image=renderer.domElement.toDataURL('image/webp',.925)
  renderer.dispose()
  return image
}
