// Measure world-space hand contacts in the actual Cast rigs and garage models.
// Arbitrary map coordinate and heading ensure no local/world shortcut works.
import {pathToFileURL} from 'node:url'
import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {catalogue} from '../src/garage.js'
import {inspectionLook} from '../src/life/inspection.js'
import {vehicleWidth} from '../src/life/math.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {cabinMount} from '../src/vehicles/cabin.js'
import {commuters} from '../src/vehicles/chassis.js'
import {seatPose,streetOccupants} from '../src/vehicles/passengers.js'
import {inspectionPose} from '../src/vehicles/inspection-pose.js'
import library from '../public/actors-v6.json' with {type:'json'}

const cast=new Cast(library)
const origin=new T.Vector3(),v=new T.Vector3(),previous=new T.Vector3()
const distance=(a,b)=>a.distanceTo(b)

const weighted=new WeakMap(),armWeights=new WeakMap()
const toBody=new T.Matrix4(),point=new T.Vector3()
function handVertices(model,driver,cab,sample,arm=false){
  const rig=cab?.hands?.[arm?'sleeve':'glove']||driver.userData.rig
  const mesh=rig.geometry
  const pos=mesh.attributes.position
  model.updateMatrixWorld(true)
  if(rig.skeleton)rig.skeleton.update()
  const map=arm?armWeights:weighted
  let selected=map.get(mesh)
  if(!selected){
    selected=[]
    const {skinIndex:ids,skinWeight:w}=mesh.attributes
    for(let i=0;i<pos.count;i++){
      if(ids){
        let byHand=false
        for(let j=0;j<4;j++)if(w.getComponent(i,j)>.2){
          const name=rig.skeleton.bones[ids.getComponent(i,j)].name
          if(arm?name==='armL'||name==='foreL':name==='handL')byHand=true
        }
        if(!byHand)continue
      }
      selected.push(i)
    }
    map.set(mesh,selected)
  }
  toBody.copy(model.userData.vehicle.body.matrixWorld).invert().multiply(rig.matrixWorld)
  for(const i of selected){
    point.fromBufferAttribute(pos,i)
    if(rig.skeleton)rig.applyBoneTransform(i,point)
    sample(point.applyMatrix4(toBody))
  }
}

export function paperFit(entry,inside=false,options={}){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(88,2,.04,26)
  const {yaw=.96,side=-1,roll=0,grade=0,turn=0,late=false,advance=0,offset=0,seed=.46}=options
  const p={role:'Даня',x:218.174,z:-821.45,yaw,speed:0,hp:100}
  const n={police:true,hp:100,speed:0,unit:'dps'}
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const cars=new Map(),playerModels=new Map()
  const graphics={cars,playerModels,scene,camera}
  const q={phase:'offer',officer:n,offered:1}
  const game={life:{inspection:q},player:p}
  const stand=(x,z)=>({x:p.x+x*c-z*s,z:p.z+x*s+z*c})
  const actor=(person)=>{
    const a=cast.create(person)
    a.userData.seed=.46
    scene.add(a)
    playerModels.set(person,a)
    return a
  }
  let car,model,data,foot,edge,sill,pose
  if(entry){
    car=p.car={...entry.shape,x:p.x,z:p.z,yaw,speed:0,hp:100,driven:true,owned:true,quality:2,ground:.27,inspectorSide:side,
      grade,crossfall:roll,wheelAngle:turn}
    model=makeCar(car)
    scene.add(model)
    data=model.userData.vehicle
    cars.set(car,model)
    pose=seatPose(data,car,0)
    const panel=data.detailed.userData.windows.find(w=>w.bit===(side<0?0:1))
    edge=Math.abs(panel.corners[0][0])
    sill=Math.max(panel.corners[0][1],panel.corners[1][1])
    Object.assign(n,stand(side*(vehicleWidth(car)*.5+(car.model==='lorry'?.44:car.model==='tipper'?1.046:.525)+offset),pose.z-.16+advance),{ground:car.ground})
  }else{
    foot=actor(p)
    Object.assign(n,stand(0,-1.153))
  }
  const face=car?stand(side*.37,pose.z):p
  n.yaw=Math.atan2(face.x-n.x,n.z-face.z)
  const officer=actor(n)
  const cam=stand(-1.26,-5.7)
  camera.position.set(cam.x,1.82,cam.z)
  camera.lookAt(p.x,1.23,p.z)
  camera.updateMatrixWorld()
  const state={name:entry?.key||'foot',inside,delivery:0,receipt:0,sill:Infinity,pane:Infinity,clear:Infinity,
    dash:Infinity,step:0,badge:0,closed:0,trim:Infinity,glass:Infinity,roof:Infinity,vertices:0,
    officerGlass:Infinity,officerGap:Infinity,face:Infinity,column:false,
    elbowGap:Infinity,elbowTrim:Infinity,elbowRoof:Infinity,elbowDash:Infinity,elbowNear:0,elbowFar:0}
  state.visor=Infinity
  state.knee=0
  const begin=late?0:-27
  for(let i=begin;i<=74;i++){
    const t=i/30
    game.life.time=1+(late?0:.9)+t
    if(i===0)q.phase='check'
    q.left=i<0?25-(game.life.time-1):2.4-t
    if(i>72)game.life.inspection=null
    inspectionLook(n,car,q,game.life.time)
    cast.pose(officer,n,game.life.time,1/30)
    if(car){
      poseCar(model,car,game.life.time,.52,inside,750)
      model.position.y+=car.ground
      model.rotation.set(grade,-yaw,roll,'YXZ')
      data.steer=turn
      streetOccupants(model,car,cast,game.life.time,1/30,camera,2,p)
      if(data.crew?.[0])data.crew[0].actor.userData.seed=seed
      state.column||=!!data.viewWheel?.visible
    }else cast.pose(foot,p,game.life.time,1/30)
    inspectionPose(graphics,game)
    const docs=graphics.papers
    if(docs?.wallet.visible)state.badge++
    if(car&&!inside&&data.pane&&side===-1){
      officer.updateMatrixWorld(true)
      v.copy(officer.userData.bones.head.getWorldPosition(origin))
      data.body.worldToLocal(v)
      state.face=Math.min(state.face,-edge-v.x)
      if([19,-7,36,56].includes(i)){
        // Intersect a ray from the cockpit to each pupil with the line
        // of the sloped upper window seal, in the vehicle's local plane.
        const b=officer.userData.bones
        const pane=data.pane
        const foot=b.footL.getWorldPosition(new T.Vector3())
        const knee=b.shinL.getWorldPosition(new T.Vector3())
        const hip=b.thighL.getWorldPosition(new T.Vector3())
        state.knee=Math.max(state.knee,foot.sub(knee).angleTo(knee.sub(hip)))
        const [cx,cy,cz]=data.spec.eye||cabinMount(car)
        const [,,A,B]=pane.corners,dx=B[0]-A[0],dz=B[2]-A[2]
        for(const eye of [b.gazeL,b.gazeR]){
          const at=data.body.worldToLocal(eye.getWorldPosition(new T.Vector3()))
          const ux=at.x-cx,uz=at.z-cz,det=ux*dz-uz*dx
          const frac=((A[0]-cx)*dz-(A[2]-cz)*dx)/det
          const alpha=((A[0]-cx)*uz-(A[2]-cz)*ux)/det
          if(!(alpha>=0&&alpha<=1&&frac>=0&&frac<=1)){
            state.visor=-Infinity
            continue
          }
          const top=A[1]+(B[1]-A[1])*alpha
          const view=cy+.015+(at.y-cy-.015)*frac
          state.visor=Math.min(state.visor,top-view)
        }
      }
      const plane=data.pane.copy.attributes.position
      const top=Math.max(...data.pane.indices.map(k=>plane.getY(k)))
      handVertices(model,officer,null,u=>{
        state.officerGap=Math.min(state.officerGap,-edge-u.x)
        state.officerGlass=Math.min(state.officerGlass,Math.max(-edge-u.x,u.y-top))
      })
    }
    if(!docs?.card.visible)continue
    if(i<=0||i>72)state.closed++
    if(i>8)state.step=Math.max(state.step,distance(docs.card.position,previous))
    previous.copy(docs.card.position)
    if(i===19)state.delivery=distance(docs.giver,docs.receiver)
    if(i===56)state.receipt=distance(docs.giver,docs.receiver)
    if(!car)continue
    const toLocal=origin.copy(docs.giver)
    data.body.worldToLocal(toLocal)
    if(toLocal.x< -edge+.061){
      const y=toLocal.y
      state.sill=Math.min(state.sill,y-sill)
      const pane=data.pane
      const top=Math.max(...pane.indices.map(k=>pane.copy.attributes.position.getY(k)))
      state.pane=Math.min(state.pane,y-top)
    }
    v.copy(docs.card.position)
    data.body.worldToLocal(v)
    if(v.x< -edge+.05&&v.x> -edge-.19)state.clear=Math.min(state.clear,v.y-sill)
    if(inside||data.crew?.[0]?.actor){
      const pane=data.pane
      const glassTop=Math.max(...pane.indices.map(k=>pane.copy.attributes.position.getY(k)))
      const roof=Math.min(pane.corners[2][1],pane.corners[3][1])
      // Conservative rectangular envelope including the outer vent
      // tabs and instrument pod in dashboard.js and the short scuttle.
      const [,h,d]=data.cabin?.mount||data.spec.eye||cabinMount(car)
      const local=!inside&&commuters[data.style]
      const dashZ=(local?Math.max(d-.765,local.z0+.329):d-.765)+.11
      const dashY=(local?Math.min(h-.332,local.sill-.018):h-.332)+.126
      handVertices(model,data.crew?.[0]?.actor,data.cabin,u=>{
        state.vertices++
        state.dash=Math.min(state.dash,Math.max(u.y-dashY,u.z-dashZ))
        if(u.x> -edge+.053||u.x< -edge-.096)return
        state.trim=Math.min(state.trim,u.y-sill)
        state.glass=Math.min(state.glass,u.y-glassTop)
        state.roof=Math.min(state.roof,roof-u.y)
      })
      handVertices(model,data.crew?.[0]?.actor,data.cabin,u=>{
        // Distance to the lower door shell at the open window. Monitor
        // both sides so a sleeve poking out from below cannot go unseen.
        const shell=u.x+edge
        const rise=u.y-glassTop
        const gap=Math.max(shell-.025,rise)
        const trim=Math.max(shell-.093,rise)
        const under=Math.max(shell-.08,roof-u.y)
        state.elbowDash=Math.min(state.elbowDash,Math.max(u.y-dashY,u.z-dashZ))
        if(gap<state.elbowGap){state.elbowGap=gap;state.elbowNear=i}
        if(trim<state.elbowTrim){state.elbowTrim=trim;state.elbowFar=i}
        state.elbowRoof=Math.min(state.elbowRoof,under)
      },true)
    }
  }
  if(model)disposeCar(model)
  for(const a of playerModels.values())cast.dispose(a)
  return state
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const take=process.argv.slice(2)
  for(const item of [null,...catalogue]){
    if(take.length&&!take.includes(item?.key||'foot'))continue
    for(const inside of item?[false,true]:[false]){
      const state=paperFit(item,inside)
      console.log(state.name,inside?'cab':'out',...['delivery','receipt','sill','pane','clear','dash','step','trim','glass','roof','officerGlass','officerGap','face','visor','elbowGap','elbowTrim','elbowRoof','elbowDash'].map(k=>Number.isFinite(state[k])?Math.round(state[k]*1000):'-'))
    }
  }
}
