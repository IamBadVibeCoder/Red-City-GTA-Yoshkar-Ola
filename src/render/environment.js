import * as T from 'three'
import {streetImage} from '../atlas-preload.js'
import {cityLight} from './glass-sky.js'
import {random,canvasTexture} from './mesh.js'

// Fall-back radiance for things without a planar reflection, such as a
// car's curved hood. Kept small so the prefiltered map fits on a phone.
export function cityDome(scene){
  // Matches the layout of Three r186. The original generator is also the
  // fallback on a slow or interrupted connection. Never hold up the menu.
  const image=streetImage('dome-v1')?.image
  cityLight.rcDistrictDome.value=null
  if(image?.width!==768||image.height!==1024)return bakeDome(scene)
  const env=new T.Texture(image,T.CubeUVReflectionMapping)
  env.colorSpace=T.SRGBColorSpace
  env.flipY=false
  env.generateMipmaps=false
  env.minFilter=env.magFilter=T.LinearFilter
  env.needsUpdate=true
  scene.environment=env
  cityLight.rcDistrictDome.value=env
  return env
}

export function bakeDome(scene){
  const sky=canvasTexture(1024,512,(c,w,h)=>{
    const rand=random(228)
    const band=c.createLinearGradient(0,0,0,h)
    for(const [t,col] of [[0,'#6b7683'],[.38,'#afa89f'],[.49,'#fff6db'],[.5,'#a19387'],[.525,'#312c29'],[.7,'#6c6862'],[1,'#4e4b46']])band.addColorStop(t,col)
    c.fillStyle=band;c.fillRect(0,0,w,h)
    for(let i=0;i<2200;i++){
      const x=rand()*w,y=rand()*242
      c.fillStyle=rand()<.5?'#5c59671a':'#ffe6c914'
      c.beginPath();c.ellipse(x,y,rand()*47,rand()*11,0,0,2*Math.PI);c.fill()
    }
    const glow=c.createRadialGradient(239,217,1,239,217,98)
    glow.addColorStop(0,'#fffae4');glow.addColorStop(1,'#fff4c100')
    c.fillStyle=glow;c.fillRect(0,0,w,256)
    for(let x=0;x<w;){
      const size=12+Math.floor(rand()*18),h=10+Math.floor(rand()*66)
      c.fillStyle=['#7b5541','#342f29','#b8a794','#665752','#363b40'][Math.floor(rand()*5)]
      c.fillRect(x,263-h,size,h+2)
      for(let y=263-h+3;y<257;y+=7)for(let k=x+2;k<x+size-3;k+=5){
        c.fillStyle=rand()<.14?'#ffcd87':rand()<.78?'#332f2e':'#8c9193';c.fillRect(k,y,3,4)
      }
      x+=size+rand()*12
    }
    for(let i=0;i<135;i++){
      const x=rand()*w
      c.fillStyle='#484431'
      for(let j=0;j<20;j++){
        c.beginPath();c.arc(x+rand()*21,255-rand()*12,rand()*9,0,Math.PI*2);c.fill()
      }
    }
  })
  sky.mapping=T.EquirectangularReflectionMapping
  scene.environment=sky
  return sky
}
