import * as T from 'three'

// A rough water surface breaks distant lamps into long glints. The strips
// lie on the water plane: embankment, railings, trees, and dry land occlude
// them with the main depth buffer. One draw call for both banks.
export function riverLamps(scene,uniforms,world){
  const accents=(world?.sites.riverBridges||[]).flatMap(b=>b.underlights.map(l=>({...l,tint:new T.Color(l.color)})))
  let x=Infinity,z=Infinity,water=false
  const overWater=p=>{
    if((p.x-x)**2+(p.z-z)**2>37*37){
      x=p.x;z=p.z
      water=!!world.near(x,z,375,'water').length
    }
    return water
  }
  const lights=new T.InstancedBufferGeometry()
  const corners=[-1,0,0,1,0,0,-1,0,1,1,0,1]
  lights.setAttribute('position',new T.Float32BufferAttribute(corners,3))
  lights.setIndex([0,2,1,1,2,3])
  const centres=new T.InstancedBufferAttribute(new Float32Array(4*256),4)
  centres.setUsage(T.DynamicDrawUsage)
  lights.setAttribute('bulb',centres)
  const tints=new T.InstancedBufferAttribute(new Float32Array(3*centres.count),3)
  tints.setUsage(T.DynamicDrawUsage)
  lights.setAttribute('tint',tints)
  const material=new T.ShaderMaterial({
    uniforms:{rcWaves:uniforms.rcWaves,rcClock:uniforms.rcClock,rcDark:uniforms.rcDark,rcLamps:uniforms.rcLamps},
    blending:T.AdditiveBlending,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    vertexShader:`
      attribute vec4 bulb;
      attribute vec3 tint;
      varying vec2 uvWorld;
      varying vec3 lobe;
      varying vec3 rgb;
      void main(){
        rgb=tint;
        vec2 delta=bulb.xz-cameraPosition.xz;
        float range=max(1.,length(delta));
        vec2 along=delta/range;
        vec2 across=vec2(-along.y,along.x);
        float ideal=max(.01,cameraPosition.y+3.2)/max(.01,bulb.y+6.4+cameraPosition.y);
        float spread=clamp(.042+range*.00138,.09,.37);
        float start=max(.022,ideal-spread), end=min(.991,ideal+spread*1.35);
        float t=mix(start,end,position.z);
        float width=clamp(t*range*.038,.17,4.1);
        uvWorld=cameraPosition.xz+delta*t+across*width*position.x;
        lobe=vec3(position.x,(t-ideal)/spread,bulb.w*(1.-smoothstep(311.,370.,range))/(1.+range*range*.000057));
        gl_Position=projectionMatrix*viewMatrix*vec4(uvWorld.x,-3.165,uvWorld.y,1.);
      }`,
    fragmentShader:`
      varying vec2 uvWorld;
      varying vec3 lobe;
      varying vec3 rgb;
      uniform sampler2D rcWaves;
      uniform float rcClock,rcDark,rcLamps;
      void main(){
        vec2 flow=vec2(rcClock*.017,rcClock*.033);
        vec3 fine=texture2D(rcWaves,uvWorld*.079-flow).rgb;
        vec3 rough=texture2D(rcWaves,uvWorld.yx*vec2(.036,-.039)+flow.yx*.37).rgb;
        float surge=(fine.g-.5)*1.48+(rough.r-.5)*.81;
        float x=lobe.x+(fine.r+rough.g-1.)*.67;
        float y=lobe.y+surge;
        float falloff=1.-smoothstep(.41,1.,max(abs(lobe.x),abs(lobe.y)));
        float glint=exp(-19.*x*x-5.3*y*y)*(.13+.87*smoothstep(.35,.68,rough.b+.6*surge));
        float scatter=.038*exp(-3.3*x*x-1.6*y*y);
        float intensity=lobe.z*falloff*rcLamps*(.22+.78*rcDark);
        gl_FragColor=vec4(rgb,min(1.,(glint+scatter)*intensity));
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(lights,material)
  mesh.visible=false
  mesh.frustumCulled=false;mesh.renderOrder=5
  scene.add(mesh)
  return (list,camera,active)=>{
    let count=0
    const p=camera.position
    if(active&&p.y>-3.12&&overWater(p)){
      for(const b of accents){
        const d=(p.x-b.x)**2+(p.z-b.z)**2
        if(d>370*370||d<5*5)continue
        const c=b.tint
        tints.setXYZ(count,c.r,c.g,c.b)
        centres.setXYZW(count++,b.x,b.y,b.z,1.58)
        if(count>=centres.count)break
      }
      for(const b of list){
        if(b.range>370*370||count>=centres.count)break
        if(!Number.isFinite(b.y)||b.range<12*12)continue
        tints.setXYZ(count,1,.51,.167)
        centres.setXYZW(count++,b.x,b.y,b.z,b.twin?1.38:b.rail?.58:.97)
      }
    }
    mesh.visible=count>0
    lights.instanceCount=count
    if(mesh.visible)tints.needsUpdate=centres.needsUpdate=true
  }
}
