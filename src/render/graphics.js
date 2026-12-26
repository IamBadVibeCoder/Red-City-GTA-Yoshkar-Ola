import {vehicleWeather} from '../vehicles/materials.js'
import {OnlineVisuals} from '../net/visuals.js'
import {collect,screen as wallMask} from './occlusion82.js'
import {Relief} from './relief.js'
import {uploadActive} from './instance-changes.js'
import {tunnelCamera} from '../geo/quay-underpasses.js'
import {portraitLight} from './people.js'
import {updateSets} from '../blues/sets.js'
import {filmLens} from '../blues/cinema.js'
import {flight} from '../blues/flight-view.js'
import {FieldItems} from './drops.js'
import {BootTrails} from './boot-trails.js'
import {eyeLens,localBody} from './eyes.js'
import {bridgeView,bridgeOffset} from '../geo/local-spans.js'
import {nearTower,tower} from '../geo/beach.js'
import {cameraCrowd} from '../indoors/occlusion.js'
import {sightPerson} from '../hold-up.js'
import {practiceView,trainingLens} from './practice-view.js'
import {liveLens} from '../direct-feed.js'
import {crossingLook} from '../vehicles/attention.js'
import {impactEffects} from '../vehicles/impact.js'
import {deliveryMood} from '../story/mood.js'
import {linkHose,pumpLens} from './fuel-hose.js'
import {WashPlant,washLens} from './wash-plant.js'
import {streetQuality} from '../atlas-preload.js'
import {cabinDusk} from './window-light.js'
import {transferLens} from '../vehicles/transfer-lens.js'
import {behindGlass} from '../kerb-sales.js'
import {TyreTrails} from './tyre-trails.js'
import {walkToBerth} from './embark.js'
import {Pedalo} from './pedalo.js'
import {swimmingLens} from './swimmer.js'
import {plantOnBridge} from '../vehicles/bridge-stance.js'
import {deckPoint} from '../vehicles/deck.js'
import {LowBeams} from './low-beams.js'
import {showLens} from '../show.js'
import {roofLens} from '../terrace.js'
import {boardingCamera} from './boarding-camera.js'
import {platformView} from './platform-camera.js'
import {taxiDialogue,taxiLens} from './taxi-film.js'
import {inspectionPose} from '../vehicles/inspection-pose.js'
import {streetOccupants,boardSeat,patrolTransfer} from '../vehicles/passengers.js'
import {busPeople} from '../vehicles/bus-people.js'
import {heavyFor} from '../vehicles/heavy-spec.js'
import {Scooters} from '../vehicles/scooters.js'
import {WindowView} from './window.js'
import {Parked} from './parked.js'
import {Gunfire} from './gunfire.js'
import {movieLens} from '../matinee.js'
import {GroundCover} from './groundcover.js'
import avenue from './uraeva.json' with {type:'json'}
import {fadeModel,band,pedestrianRange,vehicleRange,farRange} from './visibility.js'
import {Film} from './film.js'
import {RainLight} from './rainlight.js'
import {cityDome} from './environment.js'
import {landmarks} from './landmarks.js'
import * as T from 'three'
import {makeCar,poseCar,disposeCar,cabinEye,cabinMirror,cabinOccupants} from '../vehicles/index.js'
import {Trains} from '../vehicles/trains.js'
import {railLens} from './rail-camera.js'
import {touchesTrain} from '../life/trains.js'
import {makeClue} from '../indoors/clues.js'
import {evidenceLens} from '../indoors/evidence-props.js'
import {Terrain} from './land.js'
import {Cast,wetCostume,phoneProp} from './people.js'
import {Sky} from './sky.js'
import {FixtureView} from './fixtures.js'
import {Batch,canvasTexture,clamp,bearing} from './mesh.js'
import {dist} from '../geo/index.js'
import takes from './takes.json' with {type:'json'}

const vec=new T.Vector3(),v2=new T.Vector3()
const sq=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const shade=()=>canvasTexture(64,64,c=>{
  const g=c.createRadialGradient(32,32,1,32,32,32)
  g.addColorStop(0,'rgba(24,18,24,.75)');g.addColorStop(.6,'rgba(20,15,20,.43)');g.addColorStop(1,'rgba(0,0,0,0)')
  c.fillStyle=g;c.fillRect(0,0,64,64)
},false)
function treasure(){
  const b=new Batch()
  b.box(0x314b48,0,.19,0,.674,.32,.412)
  b.box(0x172b26,0,.345,0,.704,.058,.461)
  for(const x of [-.23,.23])b.box(0xb98c3f,x,.2,0,.039,.368,.46)
  b.box(0xbc9a4c,0,.395,0,.205,.048,.045)
  return b.geometry()
}
// In an alley the full .91 m lateral offset can put the player outside
// the image as the wall pushes the camera forward. Retrace the short arm
// from the player, with a tighter sphere at the shoulder. Keep the wide
// camera and the aimed, interior and parkour lenses unchanged.
const streetPost=o=>o.kind==='sign'||o.kind==='standard'||o.kind==='light'||o.kind==='stop'||o.kind==='lamp'
function closeShoulder(view,game,p,sx,cz,focus,pitch,length,side){
  const reach=2.4
  const gap=1-length/reach
  const target=Math.min(reach,length+.82*gap)
  const rise=Math.tan(pitch)
  const radius=.17+.14*(length/reach)**2
  let safe=0
  // Follow the line joining the eyes to the offset camera. Partial
  // lengths keep the player in frame at the same horizontal position.
  const blocked=d=>{
    const x=p.x+(cz*side-sx)*d,z=p.z+(sx*side+cz)*d
    const obj=game.fixtures.at(x,z,.13)
    return (obj&&(streetPost(obj)||obj.kind==='picket'))||view.blocked(game,x,z,radius,0,focus+d*rise)
  }
  const steps=Math.ceil(target/.14)
  for(let i=1;i<=steps;i++){
    let d=target*i/steps
    if(blocked(d)){
      // Locate the contact to within 2 cm, so a slow turn is smooth.
      for(let j=0;j<3;j++){
        const mid=(safe+d)*.5
        if(blocked(mid))d=mid
        else safe=mid
      }
      return Math.max(.03,safe)
    }
    safe=d
  }
  return target
}

export class Graphics {
  playerModels=new Map()
  cars=new Map()
  props=[]
  scale=1
  constructor(canvas,world,actors,atlas,q,mobile){
    this.mobile=mobile;this.world=world
    const r=this.renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false})
    // Cache the capability before shader compilation fills the driver queue.
    // A first query inside setRenderTarget can block the menu while it drains.
    r.extensions.has('EXT_texture_filter_anisotropic')
    r.shadowMap.type=T.PCFShadowMap
    const s=this.scene=new T.Scene()
    // The outdoor root stays at the world origin. Dynamic children
    // still update themselves, static district meshes reuse their matrices.
    s.matrixAutoUpdate=false
    cityDome(s)
    this.camera=new T.PerspectiveCamera(58,1,.079,1010)
    this.sky=new Sky(s)
    this.beams=new LowBeams(s)
    this.landmarks=landmarks(s,world)
    this.terrain=new Terrain(s,world,atlas)
    this.boat=new Pedalo(s,world)
    this.film=new Film()
    this.windows=new WindowView()
    canvas.addEventListener('webglcontextrestored',()=>this.windows.reset())
    this.rainlight=new RainLight(s,world,this.terrain.material)
    this.ground=new GroundCover(this.terrain)
    this.relief=new Relief(s,this.terrain)
    this.steps=new BootTrails(s)
    this.trails=new TyreTrails(s)
    this.washPlant=new WashPlant(s,world.sites?.carWashes||[])
    this.cast=new Cast(actors,true)
    this.parked=new Parked(s)
    this.trains=new Trains(s)
    this.scooters=new Scooters(s)
    this.fixtures=new FixtureView(s)
    this.gunfire=new Gunfire(s)
    this.quality(q)
    const shadows=this.shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,opacity:.81,map:shade(),depthWrite:false}),240)
    // One instance stream for people, cars and fixtures. Only the long
    // wheelbase pads use a rounded footprint extending to both axles.
    shadows.material.onBeforeCompile=shader=>{
      const pad='varying float rcAxle;\n'
      shader.vertexShader=pad+shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec3 axis=instanceMatrix[1].xyz;
        rcAxle=step(25.,dot(axis,axis));`)
      shader.fragmentShader=pad+shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 p=vMapUv-.5;
        vec2 wheelUv=.5+p*(1.-rcAxle*.54*(1.-4.*p*p));
        diffuseColor*=texture2D(map,wheelUv);`)
    }
    shadows.frustumCulled=false;shadows.count=0;s.add(shadows)
    this.tmp=new T.Object3D()
    this.stashMesh=new T.InstancedMesh(treasure(),new T.MeshLambertMaterial({vertexColors:true}),90)
    this.stashMesh.frustumCulled=false;this.stashMesh.count=0;s.add(this.stashMesh)
    const beacon=this.beacon=new T.Group()
    const ring=new T.Mesh(new T.RingGeometry(1.05,1.14,40),new T.MeshBasicMaterial({color:0xffb335,transparent:true,opacity:.92,side:T.DoubleSide,depthWrite:false}))
    ring.rotation.x=-Math.PI*.5;beacon.add(ring)
    const lift=new T.Mesh(new T.CylinderGeometry(1.13,1.13,.37,40,1,true),new T.MeshBasicMaterial({color:0xffae35,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false}))
    lift.position.y=.185;beacon.add(lift)
    s.add(beacon)
    this.resize=()=>{
      const w=innerWidth,h=innerHeight
      this.camera.aspect=w/h
      const ratio=Math.min(devicePixelRatio,[1,1.4,1.85][this.q],Math.sqrt([775000,1660000,3120000][this.q]/(w*h)))
      const r=this.renderer
      if(this.bufferRatio!==ratio||this.width!==w||this.height!==h){
        this.width=w;this.height=h;this.bufferRatio=ratio
        r.setDrawingBufferSize(w,h,ratio)
      }
      this.camera.updateProjectionMatrix()
    }
    this.resize();addEventListener('resize',this.resize)
  }
  // Only process a very small batch while the player is still in the menu.
  // Never wait on compilation in the click handler or simulation.
  primeShaders(stop){
    const {scene,renderer:r,camera,film}=this
    const stats=this.warmStats={programs:0,mainMs:0,peak:0,complete:false,batches:0}
    const unique=new Set(),pending=[]
    const start=performance.now()
    const schedule=()=>requestAnimationFrame(()=>setTimeout(batch,0))
    let setup=false
    const batch=()=>{
      if(stop()||document.hidden||r.getContext().isContextLost())return
      const t=performance.now(),saved=r.getRenderTarget()
      try{
        const jobs=[]
        if(!setup){
          this.relief.prepare()
          scene.traverseVisible(o=>{
            if(!(o.isMesh||o.isLine||o.isPoints||o.isSprite)||!o.material)return
            const a=o.geometry?.attributes
            const key=[o.material.id??o.uuid,o.isInstancedMesh,o.isSkinnedMesh,!!o.instanceColor,
              !!a?.color,!!a?.tangent,!!o.geometry?.morphAttributes?.position].join('/')
            if(unique.has(key))return
            unique.add(key)
            pending.push(o)
          })
          if(this.q){
            const {x,y}=r.getDrawingBufferSize(film.dims)
            film.buffer??=new T.WebGLRenderTarget(x,y,{
              colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(x,y,T.UnsignedIntType)})
            jobs.push(r.compileAsync(film.quad,film.cam))
          }
          setup=true
        }
        if(this.q)r.setRenderTarget(film.buffer)
        // Traverse references without adding them to a temporary group.
        do{
          const part=pending.splice(0,2)
          const refs={traverse(fn){for(const o of part)fn(o)},traverseVisible(){}}
          jobs.push(r.compileAsync(refs,camera,scene))
        }while(pending.length&&performance.now()-t<3)
        stats.programs=r.info.programs.length
        stats.batches++
        Promise.all(jobs).then(()=>{
          if(pending.length)schedule()
          else {stats.complete=true;stats.elapsedMs=performance.now()-start}
        }).catch(e=>{stats.failure=e.message})
      }catch(e){stats.failure=e.message}
      finally{
        r.setRenderTarget(saved)
        const took=performance.now()-t
        stats.mainMs+=took;stats.peak=Math.max(stats.peak,took)
      }
    }
    schedule()
  }
  quality(q){
    if(q===this.q)return
    streetQuality(q)
    this.q=q;this.scale=1;this.sum=this.frames=0
    this.camera.far=farRange[q]+212
    this.personBand??=band(0,0)
    this.carBand??=band(0,0)
    this.personBand.value.set(pedestrianRange[q]*.72,pedestrianRange[q]*.92)
    this.carBand.value.set(vehicleRange[q]*.76,vehicleRange[q]*.94)
    this.terrain.setQuality(q);this.sky.quality(q)
    this.renderer.shadowMap.enabled=true
    this.resize?.()
  }
  adapt(seconds) {
    if(seconds<=0||seconds>1.5||document.hidden)return
    this.sum+=seconds;this.frames++
    if(this.sum<2||this.frames<14)return
    const fps=this.fps=this.frames/this.sum
    this.frames=this.sum=0
    const k=clamp(this.scale+(fps<28?-.105:fps>51?.05:0),this.mobile?.62:.68,1)
    if(Math.abs(k-this.scale)>.015)this.scale=k
  }
  shadow(obj,height,width,length,yaw=0) {
    if(this.shadows.count>=this.shadows.instanceMatrix.count)return
    const t=this.tmp
    t.position.set(obj.x,height,obj.z)
    t.rotation.set(-Math.PI*.5+(obj.grade||0),-yaw,0,'YXZ')
    if(obj.crossfall)t.rotateY(-obj.crossfall)
    t.scale.set(width,length,1);t.updateMatrix()
    this.shadows.setMatrixAt(this.shadows.count++,t.matrix)
  }
  sync(game,dt) {
    this.cast.voiceMotion=game.sound?.voiceMotion?.()
    this.cast.delivery=deliveryMood(game.dialogue||game.subtitle)
    cabinDusk(Math.max(this.sky.night,this.sky.lamps*.64))
    const {player:p,life,t,room}=game
    const scene=room?.scene||this.scene
    const closeMirror=!!game.fitting?.salon
    const lens=game.aiming&&game.weapon===8&&!room?2:game.photo&&this.q?Math.min(2,50/this.camera.fov):1
    const seen=new Set(),care=new Set()
    this.shadows.count=0
    if(this.shadows.parent!==scene)scene.add(this.shadows)
    const add=(n,weapon=0)=>{
      const range=sq(n,p)
      if(!n.role&&range>(life.peopleRange||[92,128,155][this.q])**2)return
      seen.add(n)
      let rig=this.playerModels.get(n)
      if(!rig){rig=this.cast.create(n);this.playerModels.set(n,rig)}
      const switchedScene=rig.parent&&rig.parent!==scene
      if(rig.parent!==scene)scene.add(rig)
      const stepOn=p.rail?.mode==='boarding'||p.rail?.mode==='exit'
      const visible=closeMirror?n===p:n!==p||this.eyes||!!n.ride?.hero||stepOn||!(p.wheelPass?.aboard||p.car||p.passenger||game.photo||(!game.dialogue&&this.camDist<(room?.home?1.09:.55)))
      rig.visible=visible
      // A wall between the shoulder camera and the player hides the mesh,
      // but the player is still walking and making contact with the floor.
      if(!visible&&(n!==p||p.car||p.passenger||p.wheelPass?.aboard||game.photo))return
      if(game.show||!room&&range>36&&!n.ride&&!n.ragdoll){
        const ball=this.actorBounds
        ball.center.set(n.x,(n.ground||0)+(n.y||0)+.94,n.z)
        // Keep nearby off-screen casters, moving limbs and wet reflections.
        ball.radius=game.show?(n.seated?.94:1.26):n.scooter?3.5:this.q?3.05:1.88
        if(!this.box.intersectsSphere(ball)){rig.visible=false;return}
      }
      const ride=n.ride||(n.police&&n.patrol?patrolTransfer(n,life.time):null)
      const actor=n.boat?.transfer?walkToBerth(n):ride?.pose||n.rail?.pose||n
      if(closeMirror){
        const {yaw,turn,speed}=rig.userData
        const portrait={x:n.x,z:n.z,yaw:n.yaw,hp:100,speed:0,appearance:'Даня',seatLOD:0,
          portrait:true,barber:n.barber,outfit:n.outfit}
        rig.userData.turn=rig.userData.speed=0
        this.cast.pose(rig,portrait,t,0,0)
        Object.assign(rig.userData,{yaw,turn,speed})
      }else{
        let zoom=1
        if(lens>1&&range<38**2&&actor.seatLOD==null){
          // Only favour people framed by the lens. Close off-screen
          // shadows and reflections keep their usual level of detail.
          const ball=this.actorBounds
          ball.center.set(n.x,(n.ground||0)+(n.y||0)+(n.seated?1.02:1.28),n.z)
          ball.radius=.63
          if(this.box.intersectsSphere(ball))zoom=lens
        }
        // The weapon wheel slows the world clock independently of the
        // display frame. The player's stride must slow by the same amount.
        const poseDelta=n===p&&!game.net?.dead&&rig.userData.poseTime!=null?clamp(t-rig.userData.poseTime,0,dt):dt
        this.cast.pose(rig,actor,t,poseDelta,n.police&&ride?0:weapon,zoom)
      }
      if(!ride&&n===actor&&dt>0&&rig.userData.strike)this.steps.strike(game,n,rig,range)
      if(!visible)return
      if(n===p)localBody(rig.userData,this.eyes,game.aiming&&game.weapon===8)
      wetCostume(rig.userData,n,t,game.weather.rain,game.weather.wet,room,this.world)
      if(!ride?.progress&&rig.scale.y!==1)rig.scale.setScalar(1)
      if(actor.boat||rig.userData.atHelm)this.boat.fit(rig,actor,t)
      if(ride?.progress||ride?.hero)boardSeat(rig,n,this.cars.get(ride.car),ride)
      else if(!room&&!actor.boat&&!actor.swimming&&!actor.rail&&range<38**2&&actor.ground)plantOnBridge(this.world,rig,actor,dt)
      // The street's last shadow pass can cache the old skinning palette
      // through the next render. On the first indoor frame the skeleton
      // and the unskinned prop in the hand must share local coordinates.
      if(switchedScene&&n===p){
        rig.updateMatrixWorld(true)
        rig.userData.rig.skeleton.update()
      }
      if(rig.userData.lastLook!==rig.userData.rig.material){
        fadeModel(rig,this.personBand)
        rig.userData.lastLook=rig.userData.rig.material
      }
      if(n.boat||n.swimming||range>1600||ride?.progress>.36)return
      n=actor
      const ground=n.ground||0
      this.shadow(n,ground+(room?.04:.06),1.08,1.33,n.yaw)
      if(range<180&&!n.ragdoll&&(n.y||0)<.24){
        // Use the animated ankle pose. A raised leg should cast a broader,
        // weaker shadow. The second projection is shared by the whole body.
        const {footL,footR}=rig.userData.bones
        for(const foot of [footL,footR]){
          if(!foot)continue
          foot.getWorldPosition(vec)
          if(vec.y-ground>.39)continue
          const a=Math.max(0,vec.y-ground-.1)
          vec.x+=Math.sin(n.yaw)*.067;vec.z-=Math.cos(n.yaw)*.067
          this.shadow(vec,ground+(room?.035:.052),.316+a,.571+a*.82,n.yaw)
        }
      }
      if(!room&&range<230&&(n.y||0)<.24){
        const s=this.sky.shell.material.uniforms.sun.value
        this.shadow({x:n.x-s.x*.46,z:n.z-s.z*.46},ground+.054,.94,2.1,Math.atan2(-s.x,s.z))
      }
    }
    this.vp??=new T.Matrix4()
    this.vp.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse)
    this.actorBounds??=new T.Sphere()
    this.box??=new T.Frustum()
    this.box.setFromProjectionMatrix(this.vp)
    this.boat.tourists(game,this,dt)
    if(!p.ride?.hero)add(p,game.dialogue?(game.dialogue.remote?phoneProp:0):game.weapon)
    // The local avatar can be hidden or newly recreated in a vehicle.
    // A cut can place the speaker a metre from the lens while the
    // player's car is across the street. Measure detail from the shot.
    this.cast.player=game.photo||game.dialogue||game.show||this.examining?this.camera.position:p
    room?.mirror?.reflect(this.playerModels.get(p),this.camera)
    if(closeMirror)this.playerModels.get(p).visible=false
    if(room?.clerk)add(room.clerk)
    for(const n of room?.guards||[])add(n,n.weapon)
    for(const n of room?.responders||[])add(n,n.weapon)
    for(const n of room?.visitors||[])if(!n.offstage)add(n)
    if(room?.waiting)for(let i=0;i<Math.min(room.waiting.length,this.q===0?2:4);i++){
      const n=room.waiting[i]
      if(n.offstage)continue
      add(n,n.phone?phoneProp:0)
    }
    if(!room){
      behindGlass(game,dt,add)
      if(game.victim)add(game.victim)
      for(const n of game.enemies)add(n,n.weapon)
      const vehicle=(c,d,detail)=>{
        if(d<6400){
          const heavy=heavyFor(c)
          this.shadow(c,(c.ground||0)+.059,c.transit||c.production?3.9:heavy?heavy.width+1.25:3.13,c.production?10.3:c.transit?14:heavy?heavy.length+1.61:6.11,c.yaw)
        }
        if(!detail)return
        let model=this.cars.get(c)
        if(!model){model=makeCar(c);fadeModel(model,this.carBand);this.scene.add(model);this.cars.set(c,model)}
        care.add(c)
        poseCar(model,c,t,Math.max(this.sky.night,this.sky.lamps*.64),c===this.cabin,game.minutes,game.wash?.car===c?game.wash:null)
        model.position.y+=c.ground||0
        model.rotation.set(c.grade||0,model.rotation.y,c.crossfall||0,'YXZ')
        if(c===p.car||c.speaker){
          const line=c===p.car?(game.dialogue||game.subtitle?.ride&&game.subtitle):null
          c.speaker=line?.speaker
          c.speakingSeat=line?.seat
          c.speechClip=line?.voice
        }
        if(d<34**2)crossingLook(c,life,p,t)
        if(c.transit)busPeople(model,c,this.cast,t,dt,this.camera,this.q,p)
        else streetOccupants(model,c,this.cast,t,dt,this.camera,this.q,p)
      }
      for(const c of life.cars) {
        if(c.slot!=null)continue
        const d=sq(c,p)
        if(d<=(life.carRange||[165,220,285][this.q])**2)vehicle(c,d,true)
      }
      this.parked.prepare(game.parking,p,this.q,vehicle)
      linkHose(this,game)
      if(p.ride?.hero)add(p)
      for(const actor of game.creditors||[])add(actor)
      for(const actor of game.film?.actors||[])add(actor)
      const partner=game.partner||life.meeting?.person
      if(partner&&!life.people.includes(partner))add(partner)
      for(const n of life.people){
        if(n.appearance&&n.ride){
          n.speaking=n.appearance===game.dialogue?.speaker
          if(n.speaking)n.speechClip=game.dialogue.voice
        }
        if(n.attendant)n.handle=n.attendant.job&&n.attendant.job===game.filling?this.hose?.grip:null
        if(!n.embarked)add(n,n.weapon||0)
      }
    }
    if(life.inspection||this.papers)inspectionPose(this,game)
    for(const [obj,model] of this.playerModels)if(!seen.has(obj)){this.cast.dispose(model);this.playerModels.delete(obj)}
    for(const [car,model] of this.cars)if(!care.has(car)){disposeCar(model);this.cars.delete(car)}
    impactEffects(this,game,dt)
    // These can be knocked over. Keep them out of the baked ground mask
    // and share the existing vehicle/foot contact draw call.
    if(!room&&game.fixtures)for(const o of game.fixtures.objects.values()){
      if(o.hp<=0||o.kind==='glass'||o.kind==='picket')continue
      const d=sq(o,p)
      if(d>45*45)continue
      const span=o.kind==='equipment'?2.58:o.kind==='bench'?2.9:o.kind==='fence'?2.41:1.55
      const fade=d<35*35?1:(45-Math.sqrt(d))*.1
      this.shadow(o,(o.ground||0)+.044,span*fade,(span>2?1.69:1.41)*fade,o.angle)
    }
    if(game.net){
      this.online??=new OnlineVisuals(this)
      this.online.draw(game,dt)
    }else if(this.online){this.online.dispose();this.online=null}
    uploadActive(this.shadows)
    const goal=game.goal
    this.beacon.visible=!!(!p.terrace&&!this.examining&&!game.combat&&!game.chase&&goal&&!game.photo&&!game.dialogue&&!room&&dist(goal,p)<140&&!['escape','photo'].includes(goal.kind))
    if(this.beacon.visible){
      this.beacon.position.set(goal.x,(goal.ground||0)+.088,goal.z)
      this.beacon.scale.setScalar((p.car?2.16:1)+Math.sin(t*4)*.06)
    }
    const prop=game.victim&&game.dialogue?.shot==='phones'?{id:'phones',kind:'inspect',...avenue.positions.phones}:goal
    if(this.event!==prop?.id){
      this.clue?.userData.dispose()
      this.clue=prop?.kind==='inspect'&&!prop.gate?makeClue(prop):null
      if(this.clue){
        this.clue.position.y=Math.max(0,this.world.floor(prop.x,prop.z,prop.ground||0)||0)
        this.scene.add(this.clue)
      }
      this.event=prop?.id
    }
    if(this.clue?.userData.update)this.clue.userData.update(t,this.camera,this.examining?Infinity:dist(this.clue.position,p),game)
    const ch=this.stashMesh;ch.count=0
    for(const st of game.stashes){
      if(st.taken||sq(st,p)>80*80)continue
      this.tmp.position.set(st.x,(st.ground||0)+.02,st.z)
      this.tmp.rotation.set(0,st.x,0)
      this.tmp.scale.setScalar(1)
      this.tmp.updateMatrix()
      ch.setMatrixAt(ch.count++,this.tmp.matrix)
    }
    uploadActive(ch)
  }
  blocked(s,x,z,r,ground=s.player.ground||0,rayHeight=0){
    if(s.room)return s.room.blocked(x,z,r,ground)||cameraCrowd(s.room,x,z,rayHeight)
    const w=this.world
    if(touchesTrain(s.life,x,z,r,rayHeight||ground))return true
    if(rayHeight&&(s.player.climb&&!s.player.climb.target?.embankment||s.player.support||s.player.descent)){
      // Above a roof the footprint still blocks pedestrians at street
      // level. The camera must instead follow the actual upper surface.
      return w.solid(x,rayHeight-.14,z)||w.solid(x,rayHeight+.12,z)
    }
    return w.blocked(x,z,r,ground,false,rayHeight)&&!w.wet(x,z,r)
  }
  lens(game) {
    const {player:p,dialogue:d,partner:n}=game,cam=this.camera
    let {cameraYaw:y,pitch}=game
    const car=p.car||p.passenger
    const asp=cam.aspect,foreshorten=Math.max(1,asp/2)
    const wide=d?.shot==='wide',leg=game.t-game.lineStart
    const fov=h=>2*Math.atan(Math.tan(h*Math.PI/360)/Math.min(1.7,asp))*180/Math.PI
    cam.up.set(0,1,0)
    this.cabin=car&&!car.netRide&&!p.rail&&!d&&!p.ride?.hero&&!car.busEvac&&game.vehicleView==='inside'?car:null
    this.eyes=false
    this.examining=!!game.searching&&evidenceLens(game,cam)
    if(d)this.lastCamPlayer=null
    if(!game.drone&&this.gates)this.gates.visible=false
    if(game.drone){
      this.camDist=0
      this.lastCamPlayer=null
      flight(this,game,cam)
    }else if(game.searching&&game.goal?.site==='van'){
      this.camDist=0
      this.lastCamPlayer=null
      this.examining=true
      const k=1-game.searching/game.goal.duration
      cam.position.set(-7966.95+k*.34,1.52-k*.23,213.14)
      cam.lookAt(-7964.3,1.12,210.47)
      cam.fov=38
    }else if(this.examining){
      this.camDist=0
      this.lastCamPlayer=null
    }else if(game.cinema){
      this.camDist=0
      this.lastCamPlayer=null
      movieLens(game,cam)
    }else if(!d&&!game.photo&&!game.raid&&game.room?.drill?.(cam,p)){
      this.lastCamPlayer=null
      this.camDist=game.room.track?.performing?3:0
    }else if(game.fitting){
      const {camera,target,fov}=game.room.mirror
      this.camDist=2
      this.lastCamPlayer=null
      cam.position.copy(camera)
      cam.lookAt(target.x,target.y,target.z)
      cam.fov=game.fitting.salon?5.12:fov
      cam.setViewOffset(innerWidth,innerHeight,game.fitting.width*.5,0,innerWidth,innerHeight)
    }else if(p.rail&&!d){
      this.lastCamPlayer=null
      this.camDist=railLens(game,cam,foreshorten)
    }else if(p.boat){
      this.lastCamPlayer=null
      this.camDist=this.boat.lens(game,cam,foreshorten)
    }else if(game.eyeActive){
      eyeLens(this,game,cam,foreshorten)
    }else if(p.swimming){
      swimmingLens(this,game,cam,foreshorten)
    }else if(p.terrace){
      this.lastCamPlayer=null
      this.camDist=roofLens(game,cam,foreshorten)
    }else if(p.wheelPass?.aboard){
      this.lastCamPlayer=null
      const reach=game.photo?1.94:0
      cam.position.set(p.x+.057+reach*Math.sin(y),p.ground+1.25,p.z-.274-reach*Math.cos(y))
      cam.lookAt(vec.set(Math.sin(y),-Math.tan(pitch),-Math.cos(y)).add(cam.position))
      cam.fov=game.photo?game.zoom:66/Math.pow(foreshorten,.36)
    }else if(!d&&car?.busEvac&&transferLens(this,game,car,cam)){
      this.lastCamPlayer=null
    }else if(this.cabin){
      this.lastCamPlayer=null
      deckPoint(cabinEye(car,cam.position),car)
      const vertical=clamp(pitch,-.34,.64)
      const yaw=car.yaw+clamp(Math.atan2(Math.sin(y-car.yaw),Math.cos(y-car.yaw)),-1.62,1.62)
      const along=Math.cos(yaw-car.yaw),across=Math.sin(yaw-car.yaw)
      const grade=car.grade||0,tilt=car.crossfall||0
      cam.lookAt(vec.set(Math.sin(yaw),-Math.tan(vertical-grade*along-tilt*across),-Math.cos(yaw)).add(cam.position))
      if(grade||tilt)cam.rotateZ(tilt*along-grade*across)
      cam.fov=67/Math.pow(foreshorten,.36)
    }else if(game.practice&&game.practice.car===car&&!d&&!game.photo){
      this.lastCamPlayer=null
      this.camDist=trainingLens(game,cam,foreshorten)
    }else if(game.filling&&game.filling.car===car&&!d&&!game.photo){
      this.lastCamPlayer=null
      this.camDist=pumpLens(game.filling,cam)
    }else if(game.wash&&game.wash.car===car&&!d&&!game.photo){
      this.lastCamPlayer=null
      this.camDist=washLens(game.wash,cam)
    }else if(game.show){
      this.camDist=0
      showLens(game,cam,leg,fov,vec)
    }else if(d&&game.film){
      this.camDist=0
      filmLens(game,cam)
    }else if(d&&liveLens(game,cam,leg,fov,vec)){
      this.camDist=0
    }else if(d&&taxiDialogue(game)&&taxiLens(game,cam,leg,fov)){
      this.camDist=0
    }else if(d&&avenue.cameras[d.shot]){
      const shot=avenue.cameras[d.shot],tracking=d.shot==='answer'
      cam.position.fromArray(shot.eye)
      vec.fromArray(shot.dir)
      if(tracking){
        const origin=avenue.positions.start
        cam.position.x+=p.x-origin.x
        cam.position.z+=p.z-origin.z
      }
      cam.fov=fov(shot.fov)
      if(d.shot==='phones'){
        const close=avenue.cameras.screens
        const u=clamp((leg-.51)/2.43,0,1),blend=u*u*(3-2*u)
        cam.position.lerp(this.tmp.position.fromArray(close.eye),blend)
        vec.lerp(this.tmp.position.fromArray(close.dir),blend).normalize()
        cam.fov+=blend*(fov(close.fov)-cam.fov)
      }else cam.position.addScaledVector(vec,Math.min(leg,6)*(d.shot==='arrival'?.38:.032))
      cam.lookAt(vec.add(cam.position))
    }else if(d&&d.id.startsWith('opening-')&&n){
      const take=takes[d.shot]
      cam.fov=fov(take.fov)
      cam.position.fromArray(take.eye)
      vec.fromArray(take.dir)
      cam.position.addScaledVector(vec,Math.min(leg,6)*(wide?.28:.024))
      cam.lookAt(vec.add(cam.position))
    }else if(d&&!car){
      const subject=d.shot==='speaker'&&n?n:p
      const a=subject.yaw+(subject===p?-.55:.52)
      const r=(wide?3.84:1.75)-Math.min(4,leg)*.046
      const h=(subject.y||.02)+(subject.ground||0)
      vec.set(subject.x,h+1.48,subject.z)
      if(wide&&n)vec.lerp(v2.set(n.x,1.32,n.z),.49)
      cam.position.set(vec.x+Math.sin(a)*r,h+1.69,vec.z-Math.cos(a)*r)
      if(this.blocked(game,cam.position.x,cam.position.z,.24))cam.position.set(vec.x-Math.cos(a)*1.67,h+1.8,vec.z-Math.sin(a)*1.67)
      cam.fov=fov(wide?70:44)
      cam.lookAt(vec)
    }else{
      if(p.pullUp&&p.pullUp.phase!=='walk'){
        const facing=p.pullUp.bar.yaw
        y=facing+clamp(Math.atan2(Math.sin(y-facing),Math.cos(y-facing)),-.965,.965)
        pitch=clamp(pitch,-.116,.259)
      }
      const transfer=p.pullUp?{yaw:y,pitch,x:p.x,z:p.z,distance:4.71,
        focus:(p.ground||0)+1.311,offset:0,fov:43.9}:
        p.ride?.hero?boardingCamera(p.ride,y,pitch,foreshorten):null
      if(transfer){y=transfer.yaw;pitch=transfer.pitch}
      const look=game.photo,aim=game.aiming&&!car,heavy=car&&heavyFor(car)
      const tunnel=!game.room&&!car?tunnelCamera(this.world,p):0
      const floating=!tunnel&&!game.room&&p.ground<0&&this.world.walkSpan?.(p.x,p.z)<0
      const local=!game.room&&!car&&bridgeView(this.world,p)
      const spiral=!game.room&&!car&&!p.scooter&&this.world.sites?.beach&&nearTower(p.x,p.z)
      // Keep the landing edge, hands and feet in frame. A narrow stair
      // camera crops the lower half of a standing actor on an open roof.
      const elevated=!!(p.climb||p.support||p.descent)
      const delta=clamp(game.t-(this.parkourTime??game.t),0,.155)
      // Start raising the focus past the hand plant. Waiting for the
      // final frame lets the parapet occlude the shoulder on touchdown.
      const vault=p.climb?.kind==='vault'
      const goal=elevated&&!aim&&!look&&!transfer?(vault?clamp((.82-p.climb.phase)/.36,0,1):1):0
      if(this.lastCamPlayer!==p||car||game.room)this.parkourView=0
      const old=this.parkourView||0
      const high=this.parkourView=old+(goal-old)*(1-Math.exp(-delta*9))
      this.parkourTime=game.t
      if(!aim&&!look&&!transfer&&!car)pitch+=high*.185*clamp(1-Math.abs(pitch)*1.48,0,1)
      const shoulder=elevated?0:floating||p.ground>0&&!this.world.roadDeck?.(p.x,p.z)?1:spiral?
        clamp((4.92-Math.hypot(p.x-tower.x,p.z-tower.z))/1.53,0,1):local||0
      const bank=!game.room&&!car&&p.ground<0&&!floating
      // Negative shop stairs need the floor at each camera sample. The
      // street-level river mask puts the camera above a basement landing.
      const basement=bank&&this.world.steps?.(p.x,p.z)?.height<0
      const lowFloor=(x,z)=>basement?this.world.floor(x,z,p.ground):
        this.world.wet(x,z)?-3.2:this.world.riverBank(x,z,null,p.ground)
      const wade=bank&&!basement&&!p.scooter?clamp(-p.ground/3.2,0,1):0
      const dist=transfer?transfer.distance:look?0:car?(car.transit?12.4:heavy?heavy.length*.67+4.05:5.88)+Math.min(Math.abs(p.speed)*.044,1.55):p.scooter?p.scooter.kind==='motorcycle'?4.56+Math.min(p.speed*.104,2.31):4.12+Math.min(p.speed*.065,.56):aim?1.52:game.room?2.45:4.71-1.6*shoulder-.45*wade
      const sx=Math.sin(y),cz=Math.cos(y)
      const focus=transfer?transfer.focus:(p.y||0)+(p.ground||0)-(p.crouch||0)*.449-(p.ragdoll?.weight||0)*.82+(car?(car.transit?1.79:heavy?heavy.height*.82:1.15):p.scooter?1.39:look?1.67:aim?1.54:game.room?1.34:1.686-.144*wade-.52*high)
      // Keep the shoulder on the side facing into the public hall.
      // Moving it behind the desk would force the camera into the player.
      let offset=transfer?transfer.offset:look||car?0:p.scooter?-.697:game.raid?.target?.hp?(sx>0?.742:-.742):aim?.47:game.room?.home?.28:game.room?.653:-.91+.5*shoulder+.39*wade
      if(basement&&!aim&&!transfer&&offset)offset*=1-.63*clamp(-p.ground,0,1)
      if(local&&!aim&&!transfer&&offset)offset=bridgeOffset(this.world,p,sx,cz,offset,local)
      // On the spiral the rear camera traces a tangent to the central
      // cabin. Keep the shoulder on the outside going both up and down.
      if(spiral&&offset&&!aim&&!transfer){
        const x=p.x-tower.x,z=p.z-tower.z,r=Math.hypot(x,z)
        const f=clamp((4.92-r)/1.53,0,1)*clamp((r-1.6)/.49,0,1)
        offset+=(.47*(cz*x+sx*z)/(r||1)-offset)*f
      }
      // Draw the camera in before the lintel reaches the shoulder. The
      // normal sight ray still limits pitch and clips the side walls.
      let length=dist
      if(tunnel){
        length-=Math.max(0,dist-2.12)*tunnel.depth
        length-=Math.max(0,length-.6)*tunnel.portal
        offset*=1-.65*Math.min(1,tunnel.depth*6)
      }
      if(!car&&!transfer&&!look&&!game.room){
        const view=platformView(game.life.cars,p,sx,cz,focus,pitch,dist,offset)
        if(view!=null){length=view;offset=0}
      }
      const streetFollow=!car&&!game.room&&!aim&&!look&&!transfer&&!p.scooter&&!elevated&&!local&&!spiral&&!tunnel&&!bank&&!p.ground
      const follow=transfer||p
      let ax=follow.x+cz*offset,az=follow.z+sx*offset
      if(offset&&this.blocked(game,ax,az,.23,p.ground||0,focus)){ax=follow.x;az=follow.z}
      // Trace the camera along the same stair flight as the avatar.
      // A single starting elevation would reject longer rays on a slope.
      let localGround=p.ground||0
      const roof=!game.room&&this.world.bluesTower&&p.ground===this.world.bluesTower.height
      let headroom=game.room?(game.room.headroom?.(p.x,p.z,p.ground||0)??game.room.height-.24):roof?p.ground+18:18
      for(let d=.21;d<length;d+=.215) {
        const x=ax-sx*d,z=az+cz*d
        // A bank can hide the character halfway along the ray even
        // when the camera itself is clear. Approach the shoulder in the
        // final metres of the descent, with the same margin as in water.
        if(bank){
          const terrain=lowFloor(x,z)
          if(terrain>Math.max(-3.03,focus+d*Math.tan(pitch))-.12){
            length=Math.max(.16,d-.23)
            break
          }
        }
        const post=!game.room&&!car&&game.fixtures.at(x,z,.13)
        const obstructs=post&&!(post.bridgeLamp&&localGround< -1.5)&&(streetPost(post)||
          streetFollow&&post.kind==='picket'&&focus+d*Math.tan(pitch)<2.06)
        if(obstructs||this.blocked(game,x,z,game.room?.18:.31,localGround,focus+d*Math.tan(pitch))){length=Math.max(.08,d-.24);break}
        if(game.room?.headroom){
          localGround=game.room.floor(x,z,localGround)
          headroom=Math.min(headroom,game.room.headroom(x,z,localGround))
        }
        // The entire ray to the player has to stay below a covered driveway.
        if(!game.room&&focus+dist*Math.tan(pitch)>3.2)
          headroom=Math.min(headroom,this.world.clearance(x,z,.6,p.ground||0)-.42)
      }
      this.camDist=length
      if(this.lastCamPlayer===p&&this.camRoom===game.room&&this.prevLength!=null&&length>this.prevLength&&game.t-this.raisedAt<.25&&game.t>this.raisedAt){
        length=Math.min(length,this.prevLength+(game.t-this.raisedAt)*12)
      }
      if(streetFollow&&length<2.4){
        const side=ax===p.x&&az===p.z?0:Math.sign(offset)*Math.min(Math.abs(offset)/2.4,.32*asp)
        const safe=closeShoulder(this,game,p,sx,cz,focus,pitch,this.camDist<2.4?this.camDist:length,side)
        if(length<this.camDist)length=Math.min(safe,length)
        else length=safe
        ax=p.x+cz*side*length
        az=p.z+sx*side*length
        this.camDist=length
      }
      if(basement&&length<2.1&&!aim&&!look&&!transfer){
        // Keep the eye on the same side of both rails as the player
        // while turning at the foot of the stairs.
        const side=length/2.1
        ax=p.x+(ax-p.x)*side
        az=p.z+(az-p.z)*side
      }
      this.prevLength=length
      const deck=!game.room&&this.world.roadDeck?.(ax-length*sx,az+length*cz,p.ground||0)
      const overpass=!deck&&!game.room&&!car&&this.world.ramp?.(p.x,p.z)
      const floor=deck?deck.height(ax-length*sx,az+length*cz):bank?lowFloor(ax-length*sx,az+length*cz):overpass?this.world.floor(ax-length*sx,az+length*cz,p.ground||0):
        (game.room?.floor?.(ax-length*sx,az+length*cz,localGround)??0)
      if(overpass)headroom=Math.min(headroom,(local||spiral?Math.max(floor,p.ground):floor)+3.26)
      const desired=clamp(focus+length*Math.tan(pitch),(roof?p.ground:floor)+.23,headroom)
      // Avoid popping upwards as the camera clears the far edge of an arch.
      if(this.lastCamPlayer===p&&this.camRoom===game.room&&game.t-this.raisedAt<.25&&desired>this.lastHeight)
        this.lastHeight=Math.min(desired,this.lastHeight+Math.max(0,game.t-this.raisedAt)*9)
      else this.lastHeight=desired
      this.lastCamPlayer=p;this.camRoom=game.room;this.raisedAt=game.t
      const height=roof?Math.max(p.ground+.19,this.lastHeight):bank||deck?Math.max(floor+.19,this.lastHeight):this.lastHeight
      cam.position.set(ax-length*sx,height,az+length*cz)
      const slope=length>.05&&(bank||deck||height<focus+length*Math.tan(pitch))?(height-focus)/length:Math.tan(pitch)
      if(game.raid?.target){
        const n=game.raid.target
        const reach=Math.max(.94,Math.hypot(n.x-p.x,n.z-p.z))
        cam.lookAt(p.x+sx*reach,1.278+(game.pitch-.06)*-reach,p.z-cz*reach)
      }else if(aim&&game.room){
        const distance=sightPerson(game)?.d||3.2
        cam.lookAt(p.x+sx*distance,1.5+(p.ground||0)-distance*Math.tan(pitch),p.z-cz*distance)
      }else cam.lookAt(ax+sx*4,focus-4*slope,az-cz*4)
      cam.fov=transfer?transfer.fov:(car?62+Math.min(10,Math.abs(p.speed)*.32):p.scooter?53+Math.min(14,p.speed*.54):look?game.zoom||51:aim&&game.weapon===8&&!game.room?19:aim?47:game.room?58:44.2)/Math.pow(foreshorten,.34)
    }
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  draw(s,dt){
    portraitLight.value=s.film?1:0
    updateSets(this,s)
    this.lens(s)
    this.reliefActive=!s.room
    if(this.reliefActive)this.relief.update(this.camera,s,this.terrain.range,dt)
    else this.relief.suspend()
    this.boat.update(s)
    this.scooters.visible=!s.room
    if(!s.room){
      this.scooters.update(s.life,s.t,this.sky.night)
      this.terrain.update(s.player,s.t,s.weather.wet,false,s.cameraYaw,s.weather.wind)
      this.ground.update(this.camera.position)
      this.sky.update(this.camera,s.player,s.minutes,s.t,s.weather,this.terrain.range,this.world,s.life.cars)
      this.beams.update(s,dt,this.sky)
      this.fixtures.update(s.fixtures,this.sky.lamps)
      if(s.practice||this.lesson)practiceView(this,s)
      this.trains.update(s.life,s.t,this.sky.night,this.cast,s,dt,this.camera)
      this.landmarks?.update(s.player,s.minutes,s.t,s.day)
    }
    this.steps.update(s)
    this.sync(s,dt)
    if(!s.room){
      vehicleWeather(s.weather.rain,this.sky.night)
      this.trails.update(s,this.cars)
      this.washPlant.update(s,this.cars)
    }
    if(this.cabin){
      const vehicle=this.cars.get(this.cabin)
      cabinOccupants(vehicle,this.cabin,this.cast,s.t,dt,this.camera)
      cabinMirror(this.renderer,this.scene,vehicle,s.t,this.q,this.landmarks,this.terrain.material)
    }
    this.gunfire.update(s,this)
    this.windows.update(this,s)
    if(!s.room)this.rainlight.update(this.renderer,this.camera,s,this.sky,this.q,this.terrain,this.landmarks)
    const scene=s.room?.scene||this.scene
    if(s.drops?.length||s.cashDrops?.length||s.missiles?.length||s.blasts?.length||s.weapon===9&&s.aiming){
      this.items??=new FieldItems()
      this.items.update(s,this.camera)
      scene.add(this.items.root)
    }
    if(!s.room)this.relief.prepare()
    if(!s.room)collect(this.terrain,this.camera,this.box,this.relief.uniforms)
    try{
      this.film.render(this.renderer,scene,this.camera,this.q,this.scale)
      this.wallStats=wallMask
    }finally{wallMask.eye=null}
    // Each interior owns and disposes its children. The pooled props belong
    // to the renderer and must survive the transition back to the street.
    this.items?.root.removeFromParent()
  }
  project(target,height=1.9){
    vec.set(target.x,(target.y??height)+(target.ground||0)+(this.reliefActive?this.relief.offset(target.x,target.z):0),target.z).project(this.camera)
    return {x:(vec.x+1)*innerWidth/2,y:(1-vec.y)*innerHeight/2,visible:vec.z<=1&&vec.z>=-1&&Math.abs(vec.x)<1&&Math.abs(vec.y)<1}
  }
}
