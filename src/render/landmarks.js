import {seasonalFountains} from './fountains.js'
import {clipStatic} from './frustum.js'
import {market,distantMarket} from './market-flank.js'
import {campusClock} from './academy.js'
import {installPaving} from './patriarch-paving.js'
import {prepareCity} from './prefetch.js'
import {resurrectionChurch,trinityChurch,farResurrection,farTrinity} from './shore-churches.js'
import {bridgeGate,farBridgeGate} from './bridge-gate.js'
import {civicSculpture,farSculpture} from './nogotkov.js'
import {artGallery,farGallery} from './gallery.js'
import {castleYard,fair,parkStands} from './fair.js'
import {facadeChunks} from './shadow-range.js'
import {treeOfLifeSculpture} from './musicians.js'
import {soldier,distantSoldier,memorial} from './memorial.js'
import {kittens} from '../dispatch/kittens.js'
import {ferris,distantFerris} from './ferris.js'
import {station,stationDistance,hall,hallDistance} from './civic.js'
import {uraeva,distantUraeva} from './housing.js'
import * as T from 'three'
import {bruges} from './bruges.js'
import {waterfront} from './quay.js'
import {coverage,approach,distantQuay,distantBank,distantBells,distantClock,distantTheatre,distantDomes,distantChapel,distantSquare} from './landmark-distance.js'
import {wallMaterial,projectSurface} from './town-materials.js'
import {DistrictBatch as Batch} from './district-batch.js'
import {canvasTexture,disposeGroup} from './mesh.js'
import {apostles,theatre,chapel,bells,cathedral} from './heritage.js'
import {square,bridges,lovers,patriarch,cat,annunciation} from './embankment.js'

// Each clock uses one small dial texture for all visible faces. The hands
// follow game time, so loading a checkpoint and sleeping set the time too.
function dials(group,walls,black=false){
  if(typeof document==='undefined')return
  const size=384
  const tx=canvasTexture(size,size,()=>{},false)
  const c=tx.image.getContext('2d')
  const blue=black==='blue'
  const face=blue?'#122758':black?'#181c24':'#d6d6d8',ink=blue?'#fff5cd':black?'#f7d284':'#232427'
  const batch=new Batch()
  for(const [w,u,y,out,r] of walls){
    batch.quad(0xffffff,w.point(u-r,y-r,out),w.point(u+r,y-r,out),w.point(u+r,y+r,out),w.point(u-r,y+r,out))
  }
  const mesh=batch.build(new T.MeshLambertMaterial({map:tx,alphaTest:.5,emissive:blue?0x04092a:black?0x271907:0x15120c}),group,false,false)
  mesh.userData.ownMaterial=true
  let previous=-1
  const circle=(r,color)=>{
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }
  const hand=(angle,r,w)=>{
    c.save();c.rotate(angle*Math.PI*2);c.fillStyle=ink
    c.beginPath();c.moveTo(0,-r);c.lineTo(w,-r*.84);c.lineTo(w*.44,28);c.lineTo(-w*.44,28);c.lineTo(-w,-r*.84);c.fill()
    c.restore()
  }
  return minutes=>{
    const minute=Math.floor(minutes)
    if(previous===minute)return
    previous=minute
    c.setTransform(1,0,0,1,size/2,size/2)
    circle(191,blue?'#fff3db':black?'#e7b359':'#fbfaf2')
    circle(184,face);circle(173,ink);circle(170,face)
    if(blue){
      circle(78,'#ddcc99');circle(75,face)
      for(let j=0;j<12;j++){
        c.save();c.rotate(j*Math.PI/6);c.fillStyle='#ffecc2';c.fillRect(-2,-95,4,36);c.restore()
      }
    }
    if(!black){
      circle(106,'#fffdf5');circle(99,'#c7c7c8')
      for(let j=0;j<12;j++){
        c.save();c.rotate((j+.5)*Math.PI/6);c.fillStyle='#fffcf2';c.fillRect(-2,-169,4,65);c.restore()
      }
    }
    c.font=black?'bold 34px serif':'bold 45px serif';c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=ink
    for(let i=0;i<60;i++){
      const angle=Math.PI*i/30
      c.save();c.rotate(angle);c.fillRect(i%5?-1:-2.6,-168,i%5?2:5.2,i%5?5:10);c.restore()
      if(!(i%5)){
        const labels=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
        const label=labels[i/5]
        if(black)c.fillText(label,134*Math.sin(angle),-134*Math.cos(angle)+2)
        else{
          c.save()
          c.rotate(angle);c.fillText(label,0,-134,55)
          c.restore()
        }
      }
    }
    hand(minute/720,103,10);hand(minute/60,157,7)
    circle(12,ink);circle(5,black?'#ddd7b8':'#d99c36')
    tx.needsUpdate=true
  }
}

// Build only once on first approach. Each district usually costs a single
// opaque draw call. A small hysteresis avoids churn at the streaming boundary.
export function landmarks(scene,world){
  const matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const cast=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x736047,shininess:16})
  const walls=wallMaterial('brick')
  const parts=[
    ...(world.doors?.[7530]?.b.academy==='lyceum'?[['Часы над входом лицея',887,449,196,campusClock]]:[]),
    ...(world.sites.resurrection?[['Собор Воскресения Христова',793,-341,437,resurrectionChurch,farResurrection]]:[]),
    ...(world.sites.trinity?[['Свято-Троицкая церковь',762,-172,421,trinityChurch,farTrinity]]:[]),
    ...(world.sites.eastGate?[['Спасская башня',1164.5,167.75,466,bridgeGate,farBridgeGate]]:[]),
    ...(world.sites.publicSquare?[['Оболенский-Ноготков · памятники',-181,274,196,civicSculpture,farSculpture]]:[]),
    ...(world.sites.venues?.gallery?.venue==='gallery'?[['Национальная художественная галерея',-162,259,386,artGallery,farGallery]]:[]),
    ['Йошкар-Ола · вокзал',-602,1358,336,station,stationDistance],
    ['Администрация Медведевского района',-5243,91,291,hall,hallDistance],
    ['Бульвар Ураева',2443,-480,435,uraeva,distantUraeva],
    ['Часы «12 апостолов»',1006,-371,438,apostles,distantClock],
    ['Театр кукол',1134,-332,425,theatre,distantTheatre],
    ['Торговый корпус на Патриаршей',1067,-355,331,market,distantMarket],
    ['Часовня',1085,-291,419,chapel,distantChapel],
    ['Мостовая и фонари',1069,-282,239,square,distantSquare],
    ['Пётр и Феврония',1117,-280,182,lovers],
    ['Патриарх',1016,-315,182,patriarch],
    ['Благовещенская башня',783,22,510,bells,distantBells],
    ['Собор',884,117,512,cathedral,distantDomes],
    ['Архангел Гавриил',830,41,316,annunciation],
    ['Набережная Брюгге',1244,-56,452,bruges,distantQuay],
    ['Ограда Брюгге',1244,-56,466,waterfront,distantBank],
    ['Йошкин кот',-85,306,94,cat],
    ...(world.sites.wheel?[['Колесо обозрения',27.4,-187.75,336,ferris,distantFerris]]:[]),
    ...(world.sites.centralPark?[
      ['Монумент Воинской Славы',-166.3,-342.8,266,soldier,distantSoldier],
      ['Аллея Героев',-67.7,-307.2,294,memorial],
      ['Древо жизни',69.1,-256,146,treeOfLifeSculpture],
      ['Карусели',111,-402,214,fair],
      ['Детский городок',32,-165,159,castleYard],
      ['Схема ЦПКиО',82,-313,179,parkStands]
    ]:[]),
    ...seasonalFountains(world),
    ...kittens(world),
    ...bridges(world)
  ].map(([name,x,z,r,build,coarse])=>({name,x,z,r,build,coarse,
    mainFade:{value:1},farFade:{value:1}}))
  const ready=prepareCity(parts,world)
  const solidMaterials=[]
  function construct(p){
    const group=p.group=new T.Group()
    group.name=p.name
    if(p.paving){
      const mat=matte.clone()
      solidMaterials.push(mat)
      p.update=installPaving(group,mat,p.paving)
      p.paving=null
      ready.metrics.pavingUsed=true
      group.traverse(o=>{if(o.material)coverage(o.material,p.mainFade)})
      return
    }
    if(p.payload){
      const mat=walls.clone()
      solidMaterials.push(mat)
      p.update=ready.attach(p,mat,(faces,style)=>dials(group,faces,style))
      if(p.build.lights)p.update=p.build.lights(group)
      group.traverse(o=>{if(o.material)coverage(o.material,p.mainFade)})
      return
    }
    const solid=new Batch()
    p.update=p.build(solid,world,group,(faces,black)=>dials(group,faces,black),p.quay)
    if(p.build.lights)p.update=p.build.lights(group)
    p.quay=null
    const sculpt=p.build.bronze||p.build===cat||p.build===patriarch||p.build===lovers||p.build===annunciation
    const textured=p.coarse&&!sculpt&&p.build!==uraeva&&p.build!==waterfront&&p.build!==bruges&&p.build!==square&&p.build!==ferris
    if(solid.pos.length){
      const mat=(sculpt?cast:textured?walls:matte).clone()
      solidMaterials.push(mat)
      const mesh=solid.build(mat,group,true)
      if(textured)projectSurface(mesh,4.05,p.build===apostles?'clock':true)
    }
    if(p.build===uraeva)facadeChunks(group)
    if(p.build===station||p.build===artGallery||p.build===hall||p.build===square||p.build===apostles||p.build===bells||p.build.lights)facadeChunks(group,Infinity)
    group.traverse(o=>{if(o.material)coverage(o.material,p.mainFade)})
  }
  function preview(p){
    p.preview=new T.Group()
    p.preview.name=p.name+' · вдали'
    const batch=new Batch()
    p.animateFar=p.coarse(batch,world,p.preview)
    if(p.animateFar)p.preview.traverse(o=>{if(o.material)coverage(o.material,p.farFade,true)})
    const mat=coverage(matte.clone(),p.farFade,true)
    solidMaterials.push(mat)
    p.reflection=batch.build(mat,p.preview,false,false)?.geometry
  }
  return {
    prepared:ready.metrics,
    update(player,minutes,seconds,day=0){
      for(const p of parts){
        const distance=Math.hypot(player.x-p.x,player.z-p.z)
        const mix=approach(distance,p.r-(p.coarse?85:37),p.r)
        p.mainFade.value=1-mix
        p.farFade.value=mix*(1-approach(distance,1080,1320))
        if(p.coarse&&p.farFade.value>0){
          if(!p.preview)preview(p)
          p.animateFar?.(minutes,seconds,player)
          if(!p.preview.parent)scene.add(p.preview)
        }else if(p.preview?.parent)p.preview.removeFromParent()
        if(p.mainFade.value>0){
          if(!p.group){
            construct(p)
            for(const mesh of p.group.children)if(!mesh.userData.shared)clipStatic(mesh)
          }
          if(!p.group.parent)scene.add(p.group)
          p.update?.(minutes,seconds,player,p.mainFade.value,day)
        }else if(p.group?.parent)p.group.removeFromParent()
      }
    },
    reflect(eye,use){
      for(const p of parts){
        if(!p.coarse||p.build===waterfront||(p.x-eye.x)**2+(p.z-eye.z)**2>526**2)continue
        if(!p.preview)preview(p)
        if(p.reflection)use(p.reflection)
      }
    },
    forMirror(){
      // Reuse the distant silhouettes for the small rear-view camera.
      // Keep any running transition in the main view intact.
      const active=parts.filter(p=>p.group?.parent&&p.group.visible&&p.coarse)
      for(const p of active)if(!p.preview)preview(p)
      const previous=active.map(p=>[p,p.farFade.value,p.preview.parent])
      for(const p of active){
        p.group.visible=false
        p.farFade.value=1
        if(!p.preview.parent)scene.add(p.preview)
      }
      return ()=>{
        for(const [p,fade,parent] of previous){
          p.group.visible=true
          p.farFade.value=fade
          if(!parent)p.preview.removeFromParent()
        }
      }
    },
    dispose(){
      ready.stop()
      for(const p of parts){
        p.payload=null
        if(p.group){
          p.group.traverse(o=>{if(o.isPoints)o.geometry.dispose()})
          disposeGroup(p.group)
        }
        if(p.preview)disposeGroup(p.preview)
      }
      for(const mat of solidMaterials)mat.dispose()
      walls.map?.dispose();walls.dispose();cast.dispose();matte.dispose()
    }
  }
}
