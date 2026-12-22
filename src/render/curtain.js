import * as T from 'three'

// Continuous reflection for the curved glass of the ice rink and Plaza.
// Use the eye ray and the actual mullion bay normal without another render
// target. The horizon is a stylised skyline, not a reflected copy of traffic.
export function curtainGlass(display=false){
  const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    shininess:56,specular:0x62768b})
  if(display){
    m.transparent=true
    m.opacity=.268
    m.depthWrite=false
    m.forceSinglePass=true
  }
  m.customProgramCacheKey=()=>display?'rc-display-v1':'rc-curtain-v1'
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      float facadeGrain(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float facadeCloud(vec2 p){
        vec2 i=floor(p),a=fract(p);
        a=a*a*(3.-2.*a);
        return mix(mix(facadeGrain(i),facadeGrain(i+vec2(1.,0.)),a.x),
          mix(facadeGrain(i+vec2(0.,1.)),facadeGrain(i+vec2(1.,1.)),a.x),a.y);
      }`).replace('#include <opaque_fragment>',`
      #if NUM_HEMI_LIGHTS > 0
        vec3 eyeRay=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-eyeRay,normal),viewMatrix);
        float glancing=pow(1.-clamp(abs(dot(eyeRay,normal)),0.,1.),3.);
        vec3 skylight=hemisphereLights[0].skyColor;
        float day=smoothstep(.023,.87,skylight.r);
        vec2 sky=ray.xz/(.43+max(-.31,ray.y));
        float a=facadeCloud(sky*2.35);
        float cloud=smoothstep(.43,.88,a*.71+facadeCloud(sky*8.+a*.34)*.29);
        vec3 tint=diffuseColor.rgb;
        vec3 light=mix(tint*.78,tint*1.13+vec3(.145,.162,.148),cloud);
        light*=.123+.83*day;
        float tower=(ray.x+.52*ray.z)*22.;
        float height=mix(.019,.092,facadeGrain(vec2(floor(tower),83.)));
        float base=smoothstep(height-.026,height+.015,ray.y);
        vec3 low=tint*.129+vec3(.028,.031,.034);
        light=mix(low,light,base);
        float shine=dot(reflectedLight.directSpecular,vec3(.299,.587,.114));
        outgoingLight=mix(outgoingLight*.34,light,.705)+skylight*glancing*.16+shine*.32;
        ${display?`
        // Thin continuous glass over the actual recessed demonstration
        // bays. At glancing angles more of the sky obscures the showroom.
        diffuseColor.a=.114+(.099+.218*base)*day+.514*glancing;
        `:''}
      #endif
      #include <opaque_fragment>`)
  }
  return m
}
