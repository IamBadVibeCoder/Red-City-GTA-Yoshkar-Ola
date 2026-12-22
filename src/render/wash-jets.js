import * as T from 'three'
import {random} from './mesh.js'

// Fixed emitter positions match tools/wash.py. The main spray has an
// initial downward velocity, the mist rebounding from a roller or from
// the floor follows a shorter, upward arc under the same gravity.
export function jets(){
  const geometry=new T.BufferGeometry(),rng=random(9128)
  const pos=[],uv=[],seed=[],idx=[]
  for(let n=-4;n<=4;n++)for(const side of [-1,1])for(let i=0;i<38;i++){
    const base=pos.length/3,one=rng(),two=rng(),three=rng()
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      pos.push(n*.413,side*.169,i<21?0:1)
      seed.push(one,two,three)
      uv.push(u,v)
    }
    idx.push(base,base+1,base+2,base,base+2,base+3)
  }
  geometry.setIndex(idx)
  for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['seed',seed,3]])
    geometry.setAttribute(name,new T.Float32BufferAttribute(data,size))
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{age:{value:0},bridge:{value:new T.Vector4()},limits:{value:new T.Vector2()}},
    vertexShader:`
    attribute vec3 seed;
    uniform float age;
    uniform vec4 bridge;
    uniform vec2 limits;
    varying vec2 corner;
    varying float alpha;
    void main(){
      corner=uv;
      float bounce=position.z;
      float y0=3.526;
      float hit=abs(position.x-bridge.x)<bridge.z ? bridge.y+.32:.014;
      if(abs(position.x-limits.x)<.363||abs(position.x-limits.y)<.363)
        hit=max(hit,2.411);
      hit=min(hit,y0-.118);
      float speed=7.65+seed.x*1.72;
      float duration=(sqrt(speed*speed+19.62*(y0-hit))-speed)/9.81;
      float t=fract(age/(duration+.051)+seed.y);
      float seconds=t*duration;
      vec2 jet=position.xy;
      vec2 offset=vec2(seed.x-.5,(seed.z-.5)*.8+sign(position.y)*.45);
      vec3 p=vec3(jet.x,y0,jet.y);
      vec2 width=vec2(.004+.008*seed.y,.039+.073*seed.z);
      float opacity=.53*(1.-t*.32);
      if(bounce<.5){
        p.y-=seconds*(speed+4.905*seconds);
        p.xz+=offset*seconds*2.;
      }else{
        float life=.141+seed.z*.243;
        float dt=t*life;
        p.y=hit+4.905*dt*(life-dt);
        p.xz+=offset*(duration*2.+dt*2.);
        width=vec2(.014+seed.y*seed.y*.086)*(1.+t);
        opacity=(1.-t)*(.11+.26*(1.-seed.y));
      }
      alpha=opacity*bridge.w;
      vec4 view=modelViewMatrix*vec4(p,1.);
      view.xy+=uv*width;
      gl_Position=projectionMatrix*view;
    }`,
    fragmentShader:`
    varying vec2 corner;
    varying float alpha;
    void main(){
      float f=1.-smoothstep(.032,1.,dot(corner,corner));
      gl_FragColor=vec4(.71,.84,.964,f*alpha);
      #include <colorspace_fragment>
    }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  mesh.renderOrder=2
  function pose(m,state){
    mesh.visible=!!(m&&state.time>.44&&state.time<7.46)
    if(!mesh.visible)return
    const u=material.uniforms
    u.age.value=state.time
    u.bridge.value.set(m.x,m.y,m.length*.5,m.wet*Math.min(1,(state.time-.44)*4,(7.46-state.time)*5))
    u.limits.value.set(m.arms[0].x,m.arms[1].x)
  }
  return {mesh,pose}
}
