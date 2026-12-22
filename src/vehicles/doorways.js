import {coachOpening,slopeShader} from './coach-doors.js'
import {Vector4,MeshStandardMaterial,DoubleSide} from 'three'
import {cutAway,cabinMount} from './cabin.js'
import {boardingCabin} from './dashboard.js'

const cloth=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.74})

// Pick the first opening of a split quarter window. The upper frame and
// sill follow the nearest intact panel, even when the glass is gone.
export function opening(data,key){
  const window=data.detailed.userData.windows.find(p=>p.bit===key)
  if(!window)return null
  const corners=window.corners
  const min=j=>Math.min(...corners.map(p=>p[j]))
  const max=j=>Math.max(...corners.map(p=>p[j]))
  const front=key<2,van=data.variant===2
  const h=data.detailed.userData.sill+.022,top=max(1)+.01
  const hinge=front?min(2)+.052:min(2)+.012
  const end=front?max(2)-.018:Math.min(max(2)-.017,hinge+(van?1.103:.807))
  const low=data.heavy?data.spec.eye[1]-1.092:van?.438:.292
  const edge=Math.max(...corners.map(p=>Math.abs(p[0])))
  return coachOpening(data,key,corners,{hinge,end,w:end-hinge,h,top,low,edge,side:key&1?1:-1})
}

// Clip only the local car and its glass while a door is swinging.
// Each entry owns its uniforms. The programme is shared across all cars.
const cut=`
    float doorX=abs(rcDoorPos.x);
    vec4 frontDoor=rcDoorPos.x>0.?rcDoors[1]:rcDoors[0];
    vec4 rearDoor=rcDoorPos.x>0.?rcDoors[3]:rcDoors[2];
    bool entry=rcDoorPos.z>frontDoor.x&&rcDoorPos.z<frontDoor.y&&rcDoorPos.y>frontDoor.z&&rcDoorPos.y<frontDoor.w;
    bool back=rcDoorPos.z>rearDoor.x&&rcDoorPos.z<rearDoor.y&&rcDoorPos.y>rearDoor.z&&rcDoorPos.y<rearDoor.w;
    if((entry||back)&&doorX>rcDoorSide)discard;
`
function portal(source,doors,side,profile){
  const material=source.clone()
  if(source.isShaderMaterial)material.uniforms=source.uniforms
  material.customProgramCacheKey=()=>source.customProgramCacheKey()+(profile?'-doorway-arc':'-doorway')
  material.onBeforeCompile=(shader,renderer)=>{
    source.onBeforeCompile.call(source,shader,renderer)
    shader.uniforms.rcDoors={value:doors}
    shader.uniforms.rcDoorSide={value:side}
    let mask=cut,extra=''
    if(profile){
      shader.uniforms.rcEdges={value:profile.edges}
      shader.uniforms.rcDoorWheel={value:profile.wheel}
      shader.uniforms.rcDoorBelt={value:profile.belt}
      extra='uniform vec4 rcEdges[4]; uniform float rcDoorWheel; uniform float rcDoorBelt;\n'
      mask=mask.replace('bool entry',slopeShader+'bool entry')
    }
    const main=/void\s+main\s*\(\s*\)\s*\{/
    shader.vertexShader='varying vec3 rcDoorPos;\n'+shader.vertexShader.replace(main,'$&\nrcDoorPos=position;\n')
    shader.fragmentShader=extra+'varying vec3 rcDoorPos; uniform vec4 rcDoors[4]; uniform float rcDoorSide;\n'+shader.fragmentShader.replace(main,'$&\n'+mask)
  }
  return material
}

export function resetDoorways(data,free=false){
  if(data.lounge){
    const l=data.lounge
    if(l.masked&&data.body.geometry===l.masked)data.body.geometry=l.source
    if(data.trim&&!data.cabin)data.trim.visible=true
    l.panels.visible=false
    if(free){
      l.panels.removeFromParent()
      l.panels.geometry.dispose()
      l.masked?.dispose()
      data.lounge=null
    }
  }
  if(!data.portals)return
  for(const [mesh,item] of data.portals){
    if(mesh.material===item.mask)mesh.material=item.source
    if(free){item.mask.dispose();data.portals.delete(mesh)}
  }
}
export function showDoorways(data,car){
  const open=data.swing?.some(u=>u?.mesh.visible)
  if(!open&&!(car.driven&&car.speaker&&!car.transit&&data.driver))return
  if(!data.cabin){
    const l=data.lounge??={panels:boardingCabin(data,car,data.spec.eye||cabinMount(car),cloth)}
    l.panels.visible=true
    if(data.trim)data.trim.visible=false
    const source=data.body.geometry
    if(source.userData.cabinCuts?.length){
      if(l.source!==source||data.damage!==l.damage){
        l.masked?.dispose()
        l.source=source
        l.damage=data.damage
        l.masked=cutAway(source,source.userData.cabinCuts)
      }
      data.body.geometry=l.masked
    }
  }
  if(!open)return
  const doors=data.apertures??=Array.from({length:4},()=>new Vector4(0,0,0,0))
  const doorsMat=data.portals??=new Map()
  for(let i=0;i<4;i++){
    const u=data.swing[i],box=doors[i]
    if(!u?.mesh.visible){box.set(0,0,0,0);continue}
    const {hinge,end,top,low,edgeCurve}=u.portal
    if(edgeCurve){
      const shape=data.doorCurve??={wheel:u.portal.wheel,belt:u.portal.h,
        edges:Array.from({length:4},()=>new Vector4(0,0,0,0))}
      shape.edges[i].copy(edgeCurve)
      box.set(hinge+.002,end-.002,low+.002,top-.002)
    }else box.set(hinge+.019,end-.018,low+.014,top-.012)
  }
  // Old cockpit material has a distinct texture and is disposed when
  // switching to chase view. Never keep a reference to a removed panel.
  const surfaces=[data.body,data.glass,data.cabin?.panels||data.lounge?.panels,data.trim].filter(Boolean)
  for(const [mesh,item] of doorsMat)if(!surfaces.includes(mesh)||item.source!==mesh.material){
    item.mask.dispose()
    doorsMat.delete(mesh)
  }
  for(const mesh of surfaces){
    if(!doorsMat.has(mesh)){
      const source=mesh.material
      doorsMat.set(mesh,{source,mask:portal(source,doors,data.width-(data.doorCurve?.241:.283),data.doorCurve)})
    }
    mesh.material=doorsMat.get(mesh).mask
  }
}
