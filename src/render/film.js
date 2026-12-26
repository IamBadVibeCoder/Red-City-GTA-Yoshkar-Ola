import * as T from 'three'

// One forward pass, one full-screen triangle. The colour and depth buffers
// are reused for contact shading, a highlight halo, and edge smoothing.
const material=()=>new T.ShaderMaterial({
  uniforms:{rgb:{value:null},depth:{value:null},inv:{value:new T.Vector2()},lens:{value:new T.Vector3()}},
  depthTest:false,depthWrite:false,
  vertexShader:`
    varying vec2 uv0;
    void main(){ uv0=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader:`
    uniform sampler2D rgb, depth;
    uniform vec2 inv;
    uniform vec3 lens;
    varying vec2 uv0;
    float distAt(vec2 uv){return lens.x/(lens.y-texture2D(depth,uv).r);}
    float luma(vec3 x){return dot(x,vec3(.225,.685,.09));}
    void main(){
      vec2 uv=uv0;
      vec3 center=texture2D(rgb,uv).rgb;
      vec3 n=texture2D(rgb,uv+vec2(0.,inv.y)).rgb;
      vec3 s=texture2D(rgb,uv-vec2(0.,inv.y)).rgb;
      vec3 w=texture2D(rgb,uv-vec2(inv.x,0.)).rgb;
      vec3 e=texture2D(rgb,uv+vec2(inv.x,0.)).rgb;
      vec3 avg=(e+w+n+s)*.25;
      float contrast=abs(luma(n-s))+abs(luma(w-e));
      // Resolve high contrast edges along their tangent. A slight boost
      // on low contrast surfaces keeps brick joints and car trim legible.
      float across=abs(luma(n-s));
      vec3 tangent=mix(n+s,w+e,smoothstep(-.075,.075,2.*across-contrast))*.5;
      vec3 col=max(vec3(0.),mix(center,avg,-.105+.25*smoothstep(.018,.39,contrast)));
      col=mix(col,tangent,.25*smoothstep(.08,.51,contrast));
      float z=distAt(uv);
      if(z<88.){
        // Symmetric pairs cancel the contribution of a single tilted plane.
        float radius=min(20.,lens.z*.39/z);
        float b=.016+.0015*z,range=.82+.028*z;
        float shade=0.;
        vec2 axis=vec2(.707,.707);
        // Expose the five independent pairs to the shader compiler.
        vec2 off;
        float d1,d2,t,ridge;
        #pragma unroll_loop_start
        for(int i=0;i<5;i++){
          off=axis*(1.15+radius*(.12+float(UNROLLED_LOOP_INDEX)*.18))*inv;
          d1=z-distAt(uv+off);d2=z-distAt(uv-off);
          t=max(d1,d2);
          ridge=smoothstep(.011+b,.073+b,(d1+d2)*.5);
          shade+=ridge*smoothstep(b,.085+b,t)*(1.-smoothstep(range*.27,range,t));
          axis=mat2(.362,-.932,.932,.362)*axis;
        }
        #pragma unroll_loop_end
        col*=1.-min(shade*.116,.45)*(1.-smoothstep(41.,88.,z));
      }
      // Fixed disk offsets and reuse of the edge samples for the
      // inner glow. Lighter areas keep their chroma on wet pavement.
      vec3 halo=max(vec3(0.),avg-.46);
      halo+=max(vec3(0.),texture2D(rgb,uv+inv*vec2(3.21,2.38)).rgb-.46);
      halo+=max(vec3(0.),texture2D(rgb,uv+inv*vec2(-3.17,5.87)).rgb-.46);
      halo+=max(vec3(0.),texture2D(rgb,uv+inv*vec2(-6.87,-4.52)).rgb-.46);
      halo+=max(vec3(0.),texture2D(rgb,uv+inv*vec2(5.74,-8.13)).rgb-.46);
      col+=halo*.065;
      col=mix(vec3(luma(col)),col,.931);
      col=col*(1.105+col*.25)/(1.+col*.42);
      vec2 screen=2.*(uv-.5);
      col*=1.-.092*dot(screen,screen);
      col+=vec3(.0018,.0022,.003);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
})
// Keep the canvas stable during dynamic resolution changes. On WebKit a
// resized canvas can be blank for one presentation. CSS transforms also
// land a frame ahead of its WebGL backing store. Filter only the finished
// image, keeping both geometry and depth processing at the lower resolution.
function upsample(geo){
  const triangle=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{rgb:{value:null},sourceSize:{value:new T.Vector2()}},depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 uv0;
      void main(){ uv0=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`
      uniform sampler2D rgb;
      uniform vec2 sourceSize;
      varying vec2 uv0;
      void main(){
        // Tighten the bilinear footprint near texel centres. One fetch,
        // with no overshoot or extra halos on bright lights and wires.
        vec2 p=uv0*sourceSize-.5;
        vec2 f=fract(p);
        vec2 shift=f*(1.-f)*(2.*f-1.);
        gl_FragColor=texture2D(rgb,uv0+.72*shift/sourceSize);
      }`
  }))
  triangle.frustumCulled=false
  return triangle
}

export class Film{
  constructor(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
    this.quad=new T.Mesh(geo,material())
    this.quad.frustumCulled=false
    this.cam=new T.Camera()
    this.dims=new T.Vector2()
  }
  render(r,scene,cam,q,scale=1){
    const {x,y}=r.getDrawingBufferSize(this.dims)
    const w=Math.max(1,Math.round(x*scale)),h=Math.max(1,Math.round(y*scale))
    const reduced=w<x||h<y
    // Copy the already display-encoded pixels. Switching the scene to
    // an offscreen colour space would compile a second set of shaders at
    // the precise moment the device is struggling to maintain its rate.
    if(this.small&&(!reduced||this.small.image.width!==w||this.small.image.height!==h)){
      this.small.dispose();this.small=null
      this.copy.material.uniforms.rgb.value=null
    }
    const ratio=r.getPixelRatio()
    if(reduced){
      this.copy??=upsample(this.quad.geometry)
      if(!this.small){
        this.small=new T.FramebufferTexture(w,h)
        this.small.magFilter=this.small.minFilter=T.LinearFilter
        this.copy.material.uniforms.rgb.value=this.small
        this.copy.material.uniforms.sourceSize.value.set(w,h)
      }
      // Three rounds in setViewport but floors when a render target is
      // unbound. Cover both paths at non-integral device pixel ratios.
      r.setViewport(0,0,(w+.001)/ratio,(h+.001)/ratio)
    }
    if(q===0){
      if(this.buffer){
        this.buffer.dispose();this.buffer=null
        const u=this.quad.material.uniforms
        u.rgb.value=u.depth.value=null
      }
      r.render(scene,cam)
      this.stats={...r.info.render}
    }else this.grade(r,scene,cam,w,h)
    if(reduced){
      r.copyFramebufferToTexture(this.small)
      r.setViewport(0,0,(x+.001)/ratio,(y+.001)/ratio)
      r.render(this.copy,this.cam)
    }
  }
  grade(r,scene,cam,w,h){
    if(!this.buffer)this.buffer=new T.WebGLRenderTarget(w,h,{
      colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),
    })
    const target=this.buffer
    if(target.width!==w||target.height!==h)target.setSize(w,h)
    r.setRenderTarget(target)
    r.render(scene,cam)
    this.stats={...r.info.render}
    r.setRenderTarget(null)
    const u=this.quad.material.uniforms
    u.rgb.value=target.texture
    u.depth.value=target.depthTexture
    u.inv.value.set(1/w,1/h)
    u.lens.value.set(cam.near*cam.far/(cam.far-cam.near),cam.far/(cam.far-cam.near),h/(2*Math.tan(cam.fov*Math.PI/360)))
    r.render(this.quad,this.cam)
  }
}
