import * as T from 'three'
import {vehicleSpatter} from './materials.js'
import {canvasTexture,random} from '../render/mesh.js'
import {clamp} from '../life/math.js'

let drops
function droplets(){
  if(!globalThis.document)return null
  return drops??=canvasTexture(1024,512,(c,w,h)=>{
    const rng=random(0xdac1012)
    for(let i=0;i<3894;i++){
      const x=rng()*w,y=rng()*h,r=.46+rng()**4*2.35
      const length=1.11+.63*rng()+(rng()<.043?3.7*rng():0)
      c.save();c.translate(x,y);c.rotate((rng()-.5)*.24);c.scale(r,r*length)
      const g=c.createLinearGradient(0,-1,0,1)
      g.addColorStop(0,'rgba(200,218,221,.5)')
      g.addColorStop(.31,'rgba(5,15,20,.6)')
      g.addColorStop(.55,'rgba(33,39,43,.12)')
      g.addColorStop(.93,'rgba(195,215,221,.87)')
      c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill()
      c.fillStyle='rgba(233,237,254,.91)'
      c.beginPath();c.arc(-.28,-.48,.21,0,Math.PI*2);c.fill()
      c.restore()
    }
  })
}

// The same pivots, arm length and sweep as the visible blades in wet.js.
// Rain stays on the unswept corners. Each blade clears a moving wedge.
export function windshield(shape){
  const [a,b,,d]=shape.userData.windows.find(p=>p.bit===4).corners
  const w=b[0]-a[0],h=Math.hypot(d[1]-a[1],d[2]-a[2])
  const material=new T.ShaderMaterial({
    uniforms:{
      suds:{value:new T.Vector4(0,-30,30,0)},seconds:{value:0},spots:{value:vehicleSpatter},
      wet:{value:0},night:{value:0},droplets:{value:droplets()},fall:{value:0},
      size:{value:new T.Vector3(w,h,Math.min(w*.432,h*.879))},
      blade:{value:new T.Vector3(1,0,1)},
    },
    vertexShader:`
      varying vec2 uv0;
      varying float front;
      varying float longitudinal;
      void main(){
        front=abs(normal.z)>.43&&position.z<0.?1.:0.;
        uv0=uv;longitudinal=position.z;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D droplets;
      uniform float wet;
      uniform vec4 suds;
      uniform float seconds;
      uniform sampler2D spots;
      uniform float night;
      uniform float fall;
      uniform vec3 size;
      uniform vec3 blade;
      varying vec2 uv0;
      varying float front;
      varying float longitudinal;
      float wipe(float pivot){
        vec2 p=(uv0-vec2(pivot,.069))*size.xy;
        float r=length(p)/size.z;
        if(r>.997||r<.287||p.y<.14*p.x||p.x<.104*p.y)return 1.;
        float diff=(blade.x*p.y-blade.y*p.x)*blade.z/size.z;
        return (.096+smoothstep(.0,.32,abs(diff))*(diff<0.?.16:.57))
          +.15*smoothstep(.943,1.,r);
      }
      void main(){
        float edge=max(abs(uv0.x-.5),abs(uv0.y-.5))*2.;
        float alpha=.026+.069*smoothstep(.825,.99,edge)+.036*uv0.y;
        vec3 hue=vec3(.18,.315,.36)*(1.-.85*night);
        if(wet>.013){
          float flow=front>.5?min(wipe(.075),wipe(.544)):.92;
          vec4 drop=texture2D(droplets,uv0+vec2(.0,fall));
          float amount=wet*flow*drop.a;
          hue=mix(hue,drop.rgb*(1.-.46*night),smoothstep(.0,.25,amount));
          alpha+=amount*.82;
        }
        if(suds.w>.001){
          vec4 slow=texture2D(spots,uv0*vec2(1.11,.37)+vec2(0.,seconds*.048));
          vec4 quick=texture2D(spots,uv0*vec2(1.77,.62)+vec2(0.,seconds*.19));
          float edge=longitudinal+.147*(slow.g-.42)+quick.b*.113;
          float coat=1.-smoothstep(-.16,.205,edge-suds.y);
          float rinse=smoothstep(-.145,.106,edge-suds.z);
          float foam=coat*(1.-rinse);
          float water=.5*suds.w*rinse;
          float film=clamp(.65+.32*slow.g+.297*slow.b+.24*quick.g-.196*quick.r,.12,.98);
          vec3 shine=vec3(.69,.789,.92)*(1.-.44*night);
          hue=mix(hue,shine*(.36+.56*film),foam);
          hue=mix(hue,shine*(.28+quick.g),water);
          alpha=min(.992,alpha+film*foam+water*(.14+.68*quick.b+.197*slow.b));
        }
        gl_FragColor=vec4(hue,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent:true,depthWrite:false,side:T.DoubleSide,
  })
  material.forceSinglePass=true
  return material
}
export function streaks(screen,wipers,time,wet,night){
  const u=screen.uniforms
  u.wet.value=clamp(wet||0,0,1)
  u.night.value=night
  u.fall.value=(time*.0083)%1
  const theta=.144+1.317*(wipers?.value||0)
  u.blade.value.set(Math.cos(theta),Math.sin(theta),wipers?.phase>.5?-1:1)
}
