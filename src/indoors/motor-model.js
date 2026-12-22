import {Color,DoubleSide,Group,Mesh,MeshLambertMaterial,ShaderMaterial,Vector3} from 'three'
import {Batch} from '../render/mesh.js'
import {vehicleLength,vehicleWidth} from '../life/math.js'
import {bodyGeometry} from '../vehicles/body.js'
import {displayTruck} from '../vehicles/heavy-mesh.js'
import {driverSeat} from '../vehicles/dashboard.js'
import {cabinMount} from '../vehicles/cabin.js'

const pi=Math.PI,both=[-1,1]
const black=0x1c1e22,tire=0x23252a,silver=0xd6d5d4

// The showroom lamps and windows are reflected analytically. No cube cameras,
// per-car lights, floor reflection targets or additional texture downloads.
function polished(glass=false){
  return new ShaderMaterial({
    vertexColors:true,side:DoubleSide,transparent:glass,depthWrite:!glass,
    uniforms:{pane:{value:glass?1:0}},
    vertexShader:`
      varying vec3 base, direction, outNormal;
      varying vec2 finish;
      void main() {
        vec4 at = modelMatrix * vec4(position,1.);
        base = color;
        finish = uv;
        direction = at.xyz - cameraPosition;
        outNormal = mat3(modelMatrix)*normal;
        gl_Position = projectionMatrix*viewMatrix*at;
      }`,
    fragmentShader:`
      uniform float pane;
      varying vec3 base,direction,outNormal;
      varying vec2 finish;
      void main() {
        vec3 v = normalize(direction);
        vec3 n = normalize(outNormal);
        if(dot(n,v)>0.) n=-n;
        vec3 dir = reflect(v,n);
        float edge = 1.-clamp(-dot(v,n),0.,1.);
        float fresnel = edge*edge*edge;
        float window = max(smoothstep(.72,.79,abs(dir.x)),smoothstep(.76,.83,dir.z));
        window *= smoothstep(-.21,-.12,dir.y)*(1.-smoothstep(.27,.38,dir.y));
        float bars = abs(fract((dir.z+dir.x*.84)*8.)-.5);
        window *= .33+.67*smoothstep(.017,.102,bars);
        vec2 cel = abs(fract(dir.xz/max(.27,dir.y)*1.74+.13)-.5);
        float lamps = smoothstep(.49,.74,dir.y)*
          (1.-smoothstep(.211,.312,cel.x))*(1.-smoothstep(.026,.092,cel.y));
        float enamel=1.-step(-.01,finish.y);
        float shine = pane>0.?1.:(finish.x>1.5?.96:enamel>.5?.77:.12);
        vec3 cool = vec3(.79,.894,1.);
        vec3 warm = vec3(1.,.927,.813);
        vec3 sky = mix(vec3(.116,.101,.092),cool*.531,smoothstep(-.23,.32,dir.y));
        float rail = max(0.,1.-abs(dir.y-.267)/.062);
        vec3 reflected = sky*.47 + cool*window*.64 + warm*(lamps*3.1+rail*1.52);
        float a = .84+.42*n.y+.24*dot(n,normalize(vec3(.74,.7,.21)));
        vec3 tint = base*a + reflected*shine*(.124+.59*fresnel);
        float key=clamp(dot(dir,vec3(-.69,.548,.469)),0.,1.);
        float rim=clamp(dot(dir,vec3(.62,.324,-.715)),0.,1.);
        float spec=pow(key,72.)+.746*pow(rim,104.);
        tint+=.96*base*(.4+smoothstep(-.19,.88,n.y))*(.089+spec)*enamel;
        tint+=warm*spec*(.043+shine*1.21);
        float alpha = 1.;
        if(pane>0.) {
          tint=vec3(.069,.103,.119)+reflected*(.251+.48*fresnel);
          alpha=.26+.38*edge;
        }
        gl_FragColor=vec4(tint,alpha);
        #include <colorspace_fragment>
      }`
  })
}

function spokes(b,v,side,z){
  const r=v.spec.wheel,w=vehicleWidth(v.shape)/2
  const p=(a,rad,depth)=>[side*(w+depth),r*(1+rad*Math.cos(a)),z+r*rad*Math.sin(a)]
  const ring=(color,a,border,u,v,n=24)=>{
    for(let i=0;i<n;i++){
      const lo=2*pi*i/n,hi=2*pi*(i+1)/n
      b.quad(color,p(lo,a,u),p(hi,a,u),p(hi,border,v),p(lo,border,v))
    }
  }
  ring(black,1,.041,-.192,-.191,18)
  ring(tire,1,1,-.192,-.057)
  ring(black,1,.935,-.057,-.019)
  ring(tire,.935,.842,-.019,-.008)
  ring(black,.842,.806,-.008,-.011)
  ring(tire,.806,.699,-.011,-.014)
  ring(silver,.699,.647,-.014,-.006)
  ring(0x515356,.647,.601,-.006,-.025)
  ring(0x292c30,.601,.001,-.025,-.042)
  ring(0x727377,.472,.19,-.026,-.031,18)
  const n=v.spec.rear?9:v.shape.variant?7:9
  for(let i=0;i<n;i++){
    const a=pi*2*i/n
    for(const dir of both){
      b.quad(0x959494,p(a-.174,.177,.006),p(a+.163*dir-.052,.659,-.006),p(a+.163*dir+.062,.659,-.006),p(a+.225,.177,.006))
      b.quad(silver,p(a-.139,.177,.012),p(a+.163*dir-.05,.65,-.004),p(a+.163*dir+.023,.65,-.004),p(a+.035,.177,.012))
    }
  }
  ring(silver,.213,.137,.007,.013,16)
  ring(0x393e42,.137,.001,.013,.013,16)
  for(let i=0;i<5;i++){
    const a=pi*i*.4
    b.quad(0x22262a,p(a-.164,.156,.016),p(a+.164,.156,.016),p(a+.164,.199,.016),p(a-.164,.199,.016))
  }
}

// Concentric rings share the body batch. The lighter outside edge follows
// the turntable. A rounded contact patch under the chassis turns with it.
function plate(b,v,accent){
  b.cylinder(0x282e34,0,-.136,0,2.758,.039,2.751,64)
  b.cylinder(0xdff4ff,0,-.098,0,2.729,.028,2.729,64)
  b.cylinder(0x50545c,0,-.071,0,2.775,.045,2.775,64)
  b.cylinder(accent,0,-.027,0,2.72,.005,2.72,64)
  b.cylinder(silver,0,-.023,0,2.673,.014,2.644,64)
  b.cylinder(0x858688,0,-.008,0,2.629,.006,2.629,64)
  const l=vehicleLength(v.shape)/2,w=vehicleWidth(v.shape)/2
  for(const [color,r,d,i] of [[0x787777,1.19,.992,0],[0x5c5b5a,1.06,.912,1],[0x383839,.96,.85,2]]){
    const h=-.00138+i*.00042
    for(let n=0;n<40;n++){
      const p=a=>{
        const x=Math.cos(a),z=Math.sin(a)
        return [r*w*Math.sign(x)*Math.sqrt(Math.abs(x)),h,d*l*Math.sign(z)*Math.sqrt(Math.abs(z))]
      }
      const j=b.pos.length/3,shade=new Color(color)
      b.vertex(0,h,0,shade)
      b.vertex(...p((n+1)*pi/20),shade)
      b.vertex(...p(n*pi/20),shade)
      b.idx.push(j,j+1,j+2)
    }
  }
}

function badges(b,v,raw){
  const l=vehicleLength(v.shape)/2
  for(const s of both){
    const y=s<0?.362:.599
    b.box(black,0,y,s*(l+.024),.55,.14,.026)
    b.box(0xdacdbb,0,y,s*(l+.042),.508,.106,.019)
    for(let i=-2;i<=2;i++)b.box(black,.079*i,y,s*(l+.054),.042,.059,.009)
  }
  const lens=raw.userData.importLenses
  if(lens){
    for(const [role,,color,...corners] of lens)
      b.quad(role==='head'?0xe2f3ff:role==='tail'?0xec2c22:color,...corners)
  }else for(const s of both){
    const y=v.spec.sill||.911
    b.box(0xfaf0d2,s*.57,y-.252,-l-.03,.27,.12,.028)
    b.box(0xcb3423,s*.612,y-.229,l+.03,.225,.093,.027)
  }
}

function add(r,geometry,name,glass=false){
  const m=new Mesh(geometry,polished(glass))
  m.name=name
  m.material.forceSinglePass=true
  r.scene.add(m)
  r.extra.push(m)
  return m
}

function merge(b,geo,x=0,y=0,z=0,theta=0){
  const offset=b.pos.length/3,co=Math.cos(theta),si=Math.sin(theta)
  const {position:p,color:c,uv}=geo.attributes,paint=new Color()
  for(let i=0;i<p.count;i++){
    const X=p.getX(i),Z=p.getZ(i)
    b.vertex(x+X*co+Z*si,y+p.getY(i),z-X*si+Z*co,paint.fromBufferAttribute(c,i),uv.getX(i),uv.getY(i))
  }
  for(const n of geo.index.array)b.idx.push(n+offset)
}

// Static vehicle displays share a single draw. The distant chassis already
// includes rims and closed glazing, so visitors see no phantom occupants.
export function parkedCars(r,rows,name='Зал выдачи'){
  if(!rows.length)return
  const b=new Batch()
  for(const {v,x,z,theta=pi,y=.023,paint=v.shape.color} of rows){
    const s=v.shape
    const raw=v.spec.axles?displayTruck(v.spec):bodyGeometry(s.variant,paint,true,false,false,s.model)
    merge(b,raw,x,y,z,theta)
    raw.dispose()
  }
  return add(r,b.geometry(),name)
}

// A single model rotates on the disc. Use the same Blender panels as on the
// street but own the combined buffers so an exhibit never paints a real car.
export function displayCar(r,v,x,z,y,theta,paint){
  const s=v.shape,raw=bodyGeometry(s.variant,0xffffff,false,false,false,s.model)
  const unpainted=bodyGeometry(s.variant,0,false,false,false,s.model)
  const b=new Batch(),masked=[],mask=[]
  plate(b,v,r.accent)
  for(const side of both)for(const d of both)spokes(b,v,side,v.spec.span*d*.5)
  badges(b,v,raw)
  const base=b.idx.length,offset=b.rgb.length
  merge(b,raw)
  const cuts=raw.userData.cabinCuts||[]
  let last=0
  b.idx.length=base
  for(const [a,end] of cuts){
    for(let i=last;i<a;i++)b.idx.push(raw.index.getX(i)+offset/3)
    for(let i=a;i<end;i++)masked.push(raw.index.getX(i)+offset/3)
    last=end
  }
  for(let i=last;i<raw.index.count;i++)b.idx.push(raw.index.getX(i)+offset/3)
  const shellCount=b.idx.length
  b.idx.push(...masked)
  const under=unpainted.attributes.color.array
  for(let j=0;j<under.length;j+=3){
    const k=j+offset,strength=b.rgb[k]-under[j]
    if(strength<.004)continue
    mask.push(k,strength)
    b.tex[k/3*2+1]=-1
  }
  const shell=add(r,b.geometry(),'Автомобиль · '+v.name)
  // Imported paint variants share their source glazing with the street fleet.
  const glass=add(r,raw.glass.clone(),'Стёкла · '+v.name,true)
  const metadata=raw.userData,total=b.idx.length
  const tint=new Color(),rgb=shell.geometry.attributes.color
  function colour(color){
    tint.setHex(color)
    const a=rgb.array
    for(let i=0;i<mask.length;i+=2){
      const k=mask[i],s=mask[i+1]
      a[k]=tint.r*s
      a[k+1]=tint.g*s
      a[k+2]=tint.b*s
    }
    shell.userData.paint=color
    rgb.needsUpdate=true
  }
  colour(paint)
  raw.dispose()
  unpainted.dispose()
  const dummy={...s,speed:0,hp:100,x:0,z:0,yaw:0}
  const mount=cabinMount(dummy)
  const pivot=new Vector3(x,y,z),eye=new Vector3(...mount)
  shell.position.copy(pivot)
  glass.position.copy(pivot)
  let cab,controls
  function turn(a){shell.rotation.y=glass.rotation.y=a}
  turn(theta)
  function drive(on){
    if(on&&!cab){
      cab=new Group()
      cab.name='Место водителя'
      const data={style:s.model,variant:s.variant,spec:v.spec,width:vehicleWidth(s)/2,detailed:{userData:metadata}}
      const mat=new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
      controls=driverSeat(cab,data,dummy,mount,mat)
      shell.add(cab)
    }
    if(!cab)return
    cab.visible=on
    shell.geometry.setDrawRange(0,on?shellCount:total)
    glass.visible=!on
  }
  function steer(t,dt,minutes){
    dummy.wheelAngle=.318*Math.sin(t*1.939)
    controls?.update(dummy,t,.16,minutes,dt)
  }
  function fromSeat(c,t){
    const a=shell.rotation.y,si=Math.sin(a),co=Math.cos(a)
    c.position.set(x+co*eye.x+si*eye.z,y+eye.y,z-si*eye.x+co*eye.z)
    const aim=a-.149-.11*Math.sin(t*.741)
    c.lookAt(c.position.x-Math.sin(aim),c.position.y-.241+.04*Math.cos(t*1.315),c.position.z-Math.cos(aim))
    c.fov=83
  }
  function stop(){
    if(!cab)return
    cab.removeFromParent()
    const mats=new Set()
    cab.traverse(o=>{if(o.isMesh){o.geometry.dispose();mats.add(o.material)}})
    for(const m of mats){m.map?.dispose();m.dispose()}
    controls=cab=null
  }
  return {colour,turn,drive,steer,fromSeat,stop,shell}
}
