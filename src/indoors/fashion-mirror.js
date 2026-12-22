import {DetachedBindMode,DoubleSide,MeshLambertMaterial,SkinnedMesh,Vector3} from 'three'
import {display} from './retail-fixtures.js'

// The background is deliberately soft. Only the player's skinned body is
// projected in real time, so fitting rooms do not need a second scene pass
// or a full-resolution colour/depth target on a phone.
function silver(c,w,h){
  const fill=c.createLinearGradient(0,0,w,h)
  for(const [at,color] of [[0,'#665f5d'],[.46,'#b3b0aa'],[1,'#858382']])fill.addColorStop(at,color)
  c.fillStyle=fill;c.fillRect(0,0,w,h)
  c.fillStyle='#cecac5';c.fillRect(0,h*.71,w,h*.3)
  c.fillStyle='#d5d4cb';c.fillRect(0,h*.04,w,11)
  for(let i=0;i<17;i++){
    const x=i*w/16
    c.fillStyle=i%3?'#363e4e6f':'#996f698f'
    c.fillRect(x-9,h*.334+i%3*3,21,h*.281+i%2*4)
  }
  c.fillStyle='#8c8a83';c.fillRect(0,h*.302,w,3)
  c.fillStyle='#c9d2d275';c.fillRect(0,0,w,h)
  c.fillStyle='#fefefe22'
  c.beginPath();c.moveTo(0,h*.14);c.lineTo(w*.44,0);c.lineTo(0,h*.64);c.closePath();c.fill()
}

function coating(plane,source,round,front){
  // The head-only camera is close enough to resolve hair, stubble and skin.
  // Reuse the actor's shader inputs and pre-existing detail textures there.
  const detailed=source?.isMeshStandardMaterial
  const mat=detailed?source.clone():new MeshLambertMaterial({vertexColors:true,color:0xe1e7eb})
  const apply=detailed?source.onBeforeCompile:null
  mat.side=DoubleSide
  // Rounded and rectangular panes can be visited in one renderer session.
  // The Three.js default key cannot distinguish values from a closure.
  mat.customProgramCacheKey=()=>`indoor-mirror-${front}-${round}-${detailed?source.customProgramCacheKey():'soft'}`
  mat.onBeforeCompile=(shader,renderer)=>{
    apply?.call(mat,shader,renderer)
    shader.uniforms.uFittingGlass={value:plane}
    shader.vertexShader='uniform vec3 uFittingGlass;\nvarying vec2 vGlass;\n'+shader.vertexShader
      .replace('#include <skinnormal_vertex>','#include <skinnormal_vertex>\nobjectNormal.'+(front?'xy':'yz')+' *= -1.;')
      .replace('#include <project_vertex>',`
        // Detached binding provides world-space vertices from the original
        // skeleton. Reflect each one, intersect the eye ray with the glass,
        // then test the depth at the pane so foreground objects occlude it.
        // Rotate a lobby mirror facing +Z into the same local axes as
        // the fitting glass. This preserves the per-pixel depth test.
        vec3 image = ${front?'vec3(-transformed.z,transformed.y,transformed.x)':'transformed'};
        vec3 eye = ${front?'vec3(-cameraPosition.z,cameraPosition.y,cameraPosition.x)':'cameraPosition'};
        image.x = 2. * uFittingGlass.x - image.x;
        vec3 ray = image - eye;
        float distanceToGlass = uFittingGlass.x - eye.x;
        float portion = distanceToGlass / max(.001, ray.x);
        vec3 pane = eye + ray * portion;
        vGlass = vec2(pane.y - ${round?'1.721':front?'1.699':'1.218'}, pane.z - uFittingGlass.y);
        // Keep the relative depth of the cheeks, hair, folds and limbs.
        // Projecting all triangles onto a single plane causes z-fighting.
        float offset = clamp(.052 - (image.x-uFittingGlass.z)*.088,.004,.101);
        transformed = eye + ray * portion * (1. - min(.4,offset/distanceToGlass));
        ${front?'transformed = vec3(transformed.z,transformed.y,-transformed.x);':''}
        #include <project_vertex>
      `)
    shader.fragmentShader='varying vec2 vGlass;\n'+shader.fragmentShader
      .replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        ${round?'if (dot(vGlass,vGlass) > .302) discard;':
          front?'if (abs(vGlass.x) > .662 || abs(vGlass.y) > .345) discard;':
          'if (abs(vGlass.x) > 1.114 || abs(vGlass.y) > 1.038) discard;'}
      `)
      .replace('#include <opaque_fragment>',`
        outgoingLight = outgoingLight * vec3(.963,.958,.99) + vec3(.011,.013,.017);
        #include <opaque_fragment>
      `)
  }
  return mat
}

export function fitting(room){
  const cut=room.profile?.mode==='hairdresser'
  const x=Math.min(cut?2.176:2.277,room.width/2-.229)
  const z=room.zCounter+1.84
  const f=display(room,x,z,-Math.PI/2)
  f.box(0x282728,0,1.228,-.127,2.218,2.45,.177)
  f.box(0xb18a5f,0,1.227,-.055,2.168,2.309,.065)
  f.label('fitting',286,312,silver,0,1.218,-.016,2.08,2.231,false)
  for(const s of [-1,1]){
    f.lamp(0xffecc9,s*1.078,1.218,.014,.028,2.247,.044)
    f.box(0x292a2b,s*1.039,.042,-.109,.112,.075,.36)
  }
  f.block(0,-.076,2.24,.331)
  const when=1.213/(2*x+1.213)
  const stage={
    x,z,pose:{x:0,z,yaw:Math.PI/2},
    camera:{x:-1.213,y:1.258,z:z+1.362},
    target:{x,y:.916+.171*(1-when),z:z+1.362*x/(2*x+1.213)},
    fov:26,
  }
  if(cut){
    // At head height the camera is just to one side of the player's
    // shoulder. Aim through the glass at the virtual position of the chin.
    const side=1.617
    stage.pose.x=.322
    stage.camera={x:-.514,y:1.635,z:z+side}
    const reach=(x-stage.pose.x)/(2*x-stage.pose.x-stage.camera.x)
    stage.target={x,y:1.668,z:z+side*reach}
    stage.fov=6.9
  }
  attachMirror(room,stage,cut,false)
}

export function vanity(room,x,z){
  const stage={
    x,z,pose:{x:x-1.228,z,yaw:Math.PI*.5},
    camera:{x:x-1.981,y:1.689,z:z+.861},
    target:{x,y:1.653,z:z+.33},
    fov:29
  }
  attachMirror(room,stage,false,true)
}

// Only the central glass in a practice room follows the player. Adjacent
// panes use one soft background in the print atlas.
export function studioMirror(room,x,z){
  attachMirror(room,{x,z,pose:{x:x-1.42,z,yaw:Math.PI*.5},
    camera:{x:x-2.95,y:1.381,z:z+1.79},target:{x,y:1.09,z:z+.593},fov:36},false,false)
}

// The short vestibule mirror faces the entrance (+Z).
export function vestibuleMirror(room,x,z){
  attachMirror(room,{x,z,front:true,pose:{x:x+.221,z:z+1.226,yaw:0},
    camera:{x:x-.767,y:1.591,z:z+2.613},target:{x,y:1.452,z},fov:36},false,false)
}

function attachMirror(room,stage,cut,round){
  const {x,z,front=false}=stage
  const direction=new Vector3()
  const plane=front?new Vector3(-z,x,0):new Vector3(x,z,0)
  let mesh
  stage.reflect=(group,camera)=>{
    const body=group?.userData.rig
    if(mesh)mesh.visible=false
    if(!body||!group.visible)return
    const reach=front?camera.position.z-z:x-camera.position.x
    const u=front?group.position.z-z:x-group.position.x
    const v=front?x-group.position.x:z-group.position.z
    if(reach<=.014||u<=.018)return
    if(u*u+v*v>(round?8.68:31.5))return
    // The projected centre must be near this particular pane.
    const t=reach/(u+reach)
    const offset=(1-t)*(front?camera.position.x-x:camera.position.z-z)-t*v
    if(Math.abs(offset)>(round?.51:front?.35:1.042)+t*.89)return
    direction.set(x,1.218,z).applyMatrix4(camera.matrixWorldInverse)
    if(direction.z>1.622)return
    if(!mesh){
      mesh=new SkinnedMesh(body.geometry,coating(plane,cut?body.material:null,round,front))
      mesh.name=front?'Отражение в тамбуре':round?'Отражение над тестерами':'Отражение в примерочной'
      mesh.bindMode=DetachedBindMode
      mesh.frustumCulled=false
      room.scene.add(mesh)
    }
    if(mesh.skeleton!==body.skeleton)mesh.bind(body.skeleton,body.bindMatrix)
    plane.z=plane.x+u
    mesh.geometry=body.geometry
    mesh.visible=true
  }
  stage.dispose=()=>{
    if(!mesh)return
    // The actor owns the geometry, bone texture and skeleton.
    mesh.removeFromParent()
    mesh.material.dispose()
    mesh=null
  }
  room.mirror=stage
}
