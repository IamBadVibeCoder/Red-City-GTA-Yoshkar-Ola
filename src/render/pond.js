import * as T from 'three'
import {distantStreet} from './horizon-windows.js'
import {mirrorSkyline} from './frustum.js'

// Compact reflection scene for the lowest preset. It borrows geometry,
// including the nearby skyline hidden from the normal street camera. The
// mirrored camera is below the roads so skip the horizontal road strips.
export class Pond {
  constructor(sky){
    const scene=this.scene=new T.Scene()
    this.city=distantStreet()
    const compile=this.city.onBeforeCompile
    this.city.onBeforeCompile=function(shader,r){
      compile.call(this,shader,r)
      shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\n if(position.y < -.005)gl_Position=vec4(0.,2.,2.,1.);')
    }
    this.city.customProgramCacheKey=()=>'skyline-reflection-1'
    this.trim=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    this.pool=[]
    this.dome=new T.Mesh(sky.shell.geometry,sky.shell.material)
    this.dome.frustumCulled=false;this.dome.renderOrder=9
    this.fill=new T.HemisphereLight()
    this.sun=new T.DirectionalLight()
    scene.fog=sky.scene.fog
    scene.add(this.fill,this.sun,this.sun.target,this.dome)
    this.useLandmark=geometry=>this.use(geometry,this.trim)
    this.updates=0
  }
  use(geometry,material){
    let proxy=this.pool[this.count]
    if(!proxy){
      this.pool[this.count]=proxy=new T.Mesh(geometry,material)
      proxy.matrixAutoUpdate=false
      this.scene.add(proxy)
    }
    proxy.geometry=geometry;proxy.material=material;proxy.visible=true
    this.count++
  }
  draw(renderer,probe,sky,cells,landmarks){
    this.count=0
    const eye=probe.position
    for(const group of cells.values()){
      const mesh=group.children[0]
      if(!mesh)continue
      const {x,z}=mesh.geometry.boundingSphere.center
      if((x-eye.x)**2+(z-eye.z)**2<=491**2){
        mirrorSkyline(mesh)
        this.use(mesh.geometry,this.city)
      }
    }
    landmarks?.reflect(eye,this.useLandmark)
    for(let i=this.count;i<this.pool.length;i++){
      const spare=this.pool[i]
      spare.visible=false
      spare.geometry=null
    }
    this.dome.position.copy(eye)
    this.fill.color.copy(sky.fill.color)
    this.fill.groundColor.copy(sky.fill.groundColor)
    this.fill.intensity=sky.fill.intensity
    this.sun.color.copy(sky.sun.color)
    this.sun.position.copy(sky.sun.position)
    this.sun.target.position.copy(sky.sun.target.position)
    this.sun.intensity=sky.sun.intensity
    renderer.render(this.scene,probe)
    this.updates++
    this.calls=renderer.info.render.calls
    this.triangles=renderer.info.render.triangles
  }
}
