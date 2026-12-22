import {Vector3} from 'three'

// Reuse one shader per existing level of surface detail. A driver and
// passenger share their skeleton geometry with people standing outside.
// Bind the daylight profile to the material, never to the shared vertices.
const dusk={value:0}
export function cabinDusk(value){dusk.value=value}
const sources=new WeakMap()
const lookup=new WeakMap()
export function registerCloth(...materials){
  for(const mat of materials){
    sources.set(mat,{compile:mat.onBeforeCompile,key:mat.customProgramCacheKey()})
  }
}
function seatCloth(mat,profile,side){
  const base=lookup.get(mat)||mat
  const info=sources.get(base)
  if(!info)return mat
  const index=profile*3+side+1
  if(info[index])return info[index]
  const coat=base.clone()
  const bus=profile>=2
  const sky=new Vector3(side,profile===0||profile===3?1:0,bus?(profile===3?.65:1):0)
  coat.customProgramCacheKey=()=>info.key+'.glass'
  coat.onBeforeCompile=function(shader,renderer){
    info.compile.call(this,shader,renderer)
    shader.uniforms.windowSeat={value:sky}
    shader.uniforms.rcCabinDusk=dusk
    shader.fragmentShader='varying vec3 vPool;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
      outgoingLight += diffuseColor.rgb * vPool;
      #include <opaque_fragment>
      `)
    shader.vertexShader='uniform vec3 windowSeat; uniform float rcCabinDusk; varying vec3 vPool;\n'+shader.vertexShader.replace(
      '#include <skinning_vertex>',`
      #include <skinning_vertex>
      // Chassis coordinates after the eyes, head, torso and arms turn.
      vec3 nSeat = normalize(objectNormal);
      float sideSeat = windowSeat.x;
      float busSeat = windowSeat.z;
      float seatHeight = max(position.y,transformed.y+.28);
      float glassSide = smoothstep(-.29,.19,sideSeat*transformed.x);
      float lightEdge = smoothstep(-.37,.91,nSeat.x*sideSeat+.14*nSeat.y);
      float frontGlass = smoothstep(-.16,.94,-nSeat.z);
      float cushion = smoothstep(.83,1.44,seatHeight);
      float roof = smoothstep(1.63,1.84,seatHeight)*(1.-.52*busSeat);
      float cabin = .23+.216*cushion+.066*busSeat;
      float skylight = (.245+.38*glassSide)*lightEdge;
      skylight += frontGlass*(.091+.229*windowSeat.y);
      skylight *= (.18+.82*cushion)*(1.-.435*roof);
      vec3 glazing = vec3(.973,1.,1.053)*skylight;
      vec3 upholstery = vec3(1.04,.992,.962)*cabin;
      vColor.rgb *= glazing+upholstery;
      // Light above the aisle, with a much smaller bounce from instruments
      // towards a driver's chin, forearms and the front passenger.
      float panel = smoothstep(-.40,1.,dot(nSeat,vec3(-.32*sideSeat,-.47,-.82)));
      float down = smoothstep(-.72,.87,dot(nSeat,vec3(-.48*sideSeat,.86,.06)));
      float instrument = (.021+.24*panel)*windowSeat.y*(.18+.82*cushion);
      float strip = busSeat*(.166+.563*down)*(.44+.56*cushion);
      vPool = rcCabinDusk*(vec3(.77,.94,1.)*instrument+vec3(1.,.943,.812)*strip);
      `)
  }
  lookup.set(coat,base)
  info[index]=coat
  return coat
}
export function shadePassenger(actor,x,back,bus=false){
  const rig=actor.userData.rig
  if(!rig?.material)return
  const side=Math.abs(x)<.14?0:x<0?-1:1
  rig.material=seatCloth(rig.material,bus?(back?2:3):back?1:0,side)
}
