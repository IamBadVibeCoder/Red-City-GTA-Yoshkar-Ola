import {PerspectiveCamera,WebGLRenderTarget} from 'three'

// The side wall always reads the left tile, the end wall the right tile.
// In a tower, the street-level door can be far from either facade upstairs.
export function outsideLens({door,profile,depth},index){
  const y=1.56+(profile?.windowRise||0)
  const high=profile?.corner?.[index]
  if(high)return {...high,y}
  const {nx,nz}=door
  const terrace=!index&&profile?.sideView
  const turned=terrace||index&&profile?.sideEntry
  const dx=terrace?nz:turned?-nz:nx,dz=terrace?-nx:turned?nx:nz
  const reach=turned?depth*.5+.42:1.04
  const shift=terrace?1.15:0
  const x=door.x+dx*reach+nx*shift,z=door.z+dz*reach+nz*shift
  return {x,z,y:y+(door.stairs?.height||0),dx:dx+nx*(terrace?.52:0),dz:dz+nz*(terrace?.52:0)}
}

// One wide-angle view shared by all panes, with a second view only for a
// glazed end wall. The outside simulation is suspended during a shop visit.
export class WindowView {
  camera=new PerspectiveCamera(98,16/9,.16,1280)
  reset(){
    this.glass=null
    this.view?.dispose()
    this.view=null
  }
  update(g,s){
    const room=s.room,glass=room?.glass
    if(!glass){
      this.glass=null
      return
    }
    const {door,profile}=room
    const focus=g.terrain.focus
    const time=glass.uGlass.value
    time.x=s.t;time.y=s.weather.rain
    if(!door||!focus||Math.hypot(focus.x-door.x,focus.z-door.z)>49)return
    if(glass===this.glass&&this.q===g.q&&Math.abs(this.minutes-s.minutes)<14)return
    const {nx,nz}=door
    if(!Number.isFinite(nx+nz)||nx*nx+nz*nz<.81)return
    const high=!!profile?.corner
    const w=(high?[672,880,1024]:[512,768,1024])[g.q]
    const h=w*9/16,n=profile?.sideEntry||profile?.sideView||high?2:1
    const r=g.renderer,cam=this.camera
    const old=r.getRenderTarget(),auto=r.shadowMap.autoUpdate
    this.view??=new WebGLRenderTarget(w*n,h)
    const target=this.view
    target.setSize(w*n,h)
    cam.far=g.camera.far
    cam.fov=high?87:98
    glass.uPerspective.value=high?.5/Math.tan(cam.fov*Math.PI/360):.43464
    cam.updateProjectionMatrix()
    const hidden=[]
    for(const obj of [g.sky.rain,g.sky.leaves,g.beacon,g.stashMesh,g.clue])if(obj?.visible){
      hidden.push(obj)
      obj.visible=false
    }
    try{
      r.shadowMap.autoUpdate=!g.sky.sun.shadow.map
      target.scissorTest=true
      for(let i=0;i<n;i++){
        const {x,y,z,dx,dz}=outsideLens(room,i)
        cam.position.set(x,y,z)
        cam.lookAt(x+dx,y,z+dz)
        cam.updateMatrixWorld()
        const range=g.terrain.range*(high?[1.49,1.29,1.118][g.q]:1)
        g.sky.update(cam,door,s.minutes,s.t,s.weather,range,g.world)
        g.sky.rain.visible=false
        target.viewport.set(w*i,0,w,h)
        target.scissor.set(w*i,0,w,h)
        r.setRenderTarget(target)
        r.render(g.scene,cam)
      }
    }finally{
      r.shadowMap.autoUpdate=auto
      r.setRenderTarget(old)
      for(const obj of hidden)obj.visible=true
    }
    glass.uOutside.value=target.texture
    time.z=n;time.w=1-g.sky.night
    this.q=g.q;this.glass=glass;this.minutes=s.minutes
  }
}
