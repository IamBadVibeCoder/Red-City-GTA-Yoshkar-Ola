import * as T from 'three'
import { vehicleLength } from '../life/math.js'

const ash=new T.PlaneGeometry(2,2)
function smokeMap(){
  const n=96,rgba=new Uint8Array(n*n*4)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,o=(i+n*j)*4
    const p=Math.sin(x*11+y*14)*.084+Math.sin(y*18-x*7)*.043+Math.sin(y*39+x*21)*.025
    const r=Math.max(0,1-(x*x+y*y)*(1.23+p*2))
    rgba[o]=rgba[o+1]=rgba[o+2]=255
    rgba[o+3]=255*Math.min(1,r**1.42*(.84+p))
  }
  const map=new T.DataTexture(rgba,n,n)
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.needsUpdate=true
  return map
}
const cloud=new T.MeshBasicMaterial({map:smokeMap(),transparent:true,opacity:.876,depthWrite:false})
cloud.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
    vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    float sx=length(instanceMatrix[0].xyz);
    float sy=length(instanceMatrix[1].xyz);
    float phi=instanceMatrix[0].y/max(.0001,sx)*.36;
    vec2 p=position.xy*vec2(sx,sy);
    mvPosition.xy+=mat2(cos(phi),sin(phi),-sin(phi),cos(phi))*p;
    gl_Position=projectionMatrix*mvPosition;
  `)
}
const particle = new T.Object3D()
const tint = new T.Color(), fade = new T.Color(0x838388)

// Individual puffs share one draw call. A slow breeze moves the soot
// toward the rear while smaller, short-lived flame tongues rise.
export function exhaust(data, car, time) {
  if (!car.smoke) {
    if (data.cloud) data.cloud.visible = false
    return
  }
  if (!data.cloud) {
    data.cloud = new T.InstancedMesh(ash, cloud, 24)
    data.cloud.userData.shared = true
    data.cloud.frustumCulled = false
    data.body.add(data.cloud)
  }
  const fumes = data.cloud
  fumes.visible = true
  const side = car.transit ? 1 : -1
  const van=car.variant===2
  const hood=(vehicleLength(car)*.5-(van?.158:.47))*side
  const height = car.transit ? 2.95 : van?1.078:.8
  fumes.count = car.fire ? 24 : 14
  for (let i = 0; i < fumes.count; i++) {
    const flame = i >= 14
    const age = (time * (flame ? 1.77 : 0.43) + i * 0.457) % 1
    const seed = i * 9.776
    const radius = flame ? (1 - age) * 0.28 : (0.1 + age * 0.46) * Math.sin(age * Math.PI)
    const y=height+age*(flame?1.12:2.7)
    const wind=hood+Math.cos(seed)*.23+age*Math.min(3,(car.speed||0)*.13)
    // Let smoke rise outside the windscreen, over the roof and only
    // then trail behind the vehicle. This also keeps the camera clear.
    const cap=(van?-2.137:-1.109)+Math.max(0,y-(van?1.966:1.55))*2.45
    particle.position.set(
      Math.sin(seed) * (0.34 + 0.13 * age) + (flame ? 0 : age * 0.42),
      y,
      car.transit?wind:Math.min(wind,cap),
    )
    particle.scale.set(radius, radius * (flame ? 1.95 : 0.84), radius)
    particle.rotation.set(age * 5, seed, seed * 2)
    particle.updateMatrix()
    fumes.setMatrixAt(i, particle.matrix)
    if (flame) tint.setHSL(0.13 * (1 - age), 0.98, 0.6)
    else tint.setHex(car.fire ? 0x141619 : 0x383c40).lerp(fade, age)
    fumes.setColorAt(i, tint)
  }
  fumes.instanceMatrix.needsUpdate = true
  fumes.instanceColor.needsUpdate = true
}
