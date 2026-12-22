import {ShaderMaterial,DoubleSide} from 'three'
import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {print} from './press.js'
import {deck} from './museum-stairs.js'

export const pi=Math.PI,sides=[-1,1]
export const ivory=0xeedbc0,ebony=0x252326,brass=0xc18a46,oak=0x874329,coal=0x37333a,
  burgundy=0x8a2822,cream=0xe5d6b8,linen=0xe4d6bd,red=0x9c2025
const tau=2*pi
// A single pass for clear glass. Only a few ceiling light strips are
// reflected and no second scene or render target is necessary.
const vertexShader=`
varying vec3 eye;
varying vec3 windowNormal;
varying vec3 worldPos;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  worldPos=p.xyz;
  windowNormal=mat3(modelMatrix)*normal;
  eye=p.xyz-cameraPosition;
  gl_Position=projectionMatrix*viewMatrix*p;
}
`
const fragmentShader=`
varying vec3 eye;
varying vec3 windowNormal;
varying vec3 worldPos;
void main(){
  vec3 ray=normalize(eye);
  vec3 n=normalize(windowNormal);
  float edge=1.-abs(dot(ray,n));
  vec3 sun=reflect(ray,n);
  float rise=3.30;
  float t=rise-fract(worldPos.y/rise)*rise-.35;
  vec2 hit=worldPos.xz+sun.xz*t/max(.02,sun.y);
  vec2 cell=abs(fract(hit/vec2(4.78,5.12)+.5)-.5);
  vec2 window=max(vec2(0.),cell-vec2(.115,.031));
  float halo=1./(1.+700.*dot(window,window));
  float sky=halo*smoothstep(.04,.31,sun.y);
  float alpha=.039+.203*sky+.218*edge*edge;
  gl_FragColor=vec4(mix(vec3(.6,.81,.86),vec3(1.,.945,.84),sky),alpha);
  #include <colorspace_fragment>
}
`
export function museumMaterials(room){
  const cloth=surface(room,'Экспонаты · Ткань и металл')
  const glass=surface(room,'Стекло выставочных витрин')
  function finish(){
    cloth.finish()
    glass.finish()
    const cover=room.extra.at(-1)
    cover.material.dispose()
    cover.material=new ShaderMaterial({vertexShader,fragmentShader,transparent:true,side:DoubleSide,depthWrite:false})
    cover.material.forceSinglePass=true
  }
  room.museum={cloth,glass,finish}
}
export function local(room,index,x,z,yaw=0){
  const floor=deck(room,index)
  const k=display(floor,x,z,yaw),{cloth,glass}=room.museum
  const point=k.point
  k.point=(a,b,c)=>point(a,b+floor.dy,c)
  k.label=(id,pw,ph,draw,u,y,v,w,h,lit=true,lean=0)=>
    print(room,id,pw,ph,draw,...k.point(u,y,v),w,h,yaw,lit,lean)
  k.p=(col,...xyz)=>cloth.point(col,...k.point(...xyz))
  k.shard=(...corners)=>glass.quad(...corners.map(a=>glass.point(0xffffff,...k.point(...a))))
  k.quad=(col,...corners)=>cloth.quad(...corners.map(a=>k.p(col,...a)))
  k.tri=(col,...corners)=>cloth.tri(...corners.map(a=>k.p(col,...a)))
  k.object=(u,v,prompt,pages,primary=false)=>{
    let page=0
    const [x,ground,z]=k.point(u,0,v)
    room.objects.push({x,z,ground,prompt,primary,get caption(){
      const text=pages[page]
      page=(page+1)%pages.length
      return text
    }})
  }
  // Lightly gathered fabric and turned metal share the same ring loft.
  // Profile entries are height, radii, colour, offset and fold depth.
  k.loft=(x,y,z,profile,color,n=18)=>{
    let prev=null
    for(const [h,a,b=a,tone=color,dx=0,dz=0,drape=0] of profile){
      const row=[]
      for(let j=0;j<n;j++){
        const angle=tau*j/n,c=Math.cos(angle),s=Math.sin(angle)
        const f=drape*Math.sin(7*angle+.262)*.78+drape*Math.cos(4*angle)*.22
        row.push(k.p(tone,x+dx+(a+f)*s,y+h,z+dz+(b+f)*c))
      }
      if(prev)cloth.strip(prev,row)
      prev=row
    }
  }
  return k
}

export function cabinet(k,w,d,title,{base=0xaa997b,trim=0x655444,back=0xd4cbbc,top=0xebe6d9}={}){
  const half=w*.5,h=2.574
  k.box(0x28272a,0,.097,d*.5,w-.069,.187,d-.054)
  k.box(base,0,.223,d*.5,w,.144,d)
  k.box(back,0,1.396,.065,w,2.38,.093)
  for(const s of sides){
    k.box(trim,s*(half-.019),1.424,d*.5,.038,2.444,d)
    k.box(0x828175,s*(half-.032),1.424,d,.035,2.444,.043)
  }
  k.box(trim,0,h,d*.5,w,.185,d+.035)
  k.lamp(top,0,h-.101,d*.5,w-.118,.017,d-.134)
  const panes=Math.max(2,Math.ceil(w/1.53))
  for(let i=1;i<panes;i++)k.box(0x65706b,-half+w*i/panes,1.396,d,.014,2.247,.018)
  k.shard([-half,.298,d],[half,.298,d],[half,h-.087,d],[-half,h-.087,d])
  k.box(0x5b3331,0,.185,d+.011,Math.min(w-.191,2.816),.19,.023)
  k.label('case-'+title,406,38,(ctx,W,H)=>{
    ctx.fillStyle='#653f34';ctx.fillRect(0,0,W,H)
    ctx.font='bold 22px Georgia';ctx.textAlign='center';ctx.fillStyle='#fff7e2'
    ctx.fillText(title,W/2,27,W-29)
  },0,.186,d+.027,Math.min(w-.199,2.796),.182,false)
  k.block(0,d*.5,w+.042,d+.059)
}
export function island(k,title,h=1.023){
  k.box(0x542a21,0,h/2,.006,1.865,h,.855)
  k.box(0xc89155,0,.221,.006,1.871,.045,.883)
  k.box(0x13181e,0,h+.016,0,1.944,.038,.941)
  for(const s of sides)for(const t of sides){
    k.box(0x84613f,s*.891,h+.249,t*.414,.017,.452,.024)
  }
  k.shard([-.9,h,.418],[.9,h,.418],[.9,h+.457,.418],[-.9,h+.457,.418])
  k.shard([.9,h,-.418],[-.9,h,-.418],[-.9,h+.457,-.418],[.9,h+.457,-.418])
  k.shard([-.9,h+.457,-.418],[-.9,h+.457,.418],[.9,h+.457,.418],[.9,h+.457,-.418])
  for(const s of sides)k.shard([s*.896,h,.415],[s*.896,h,-.415],[s*.896,h+.454,-.415],[s*.896,h+.454,.415])
  k.label('island'+title,266,48,(c,w,q)=>{
    c.fillStyle='#e3c696';c.fillRect(0,0,w,q);c.fillStyle='#291e1a'
    c.textAlign='center';c.font='bold 24px Georgia';c.fillText(title,w/2,32,w-23)
  },0,h-.133,.438,1.114,.176)
  k.block(0,0,1.996,.975)
}
