import {Vector4} from 'three'

// Reproject the outside view along the eye ray. The assumed distance to
// the opposite street gives lateral parallax without a depth texture.
const view=`
uniform sampler2D uOutside;
uniform vec4 uGlass;
uniform vec4 uDaylight;
uniform float uPerspective;
uniform float uParallax;
varying vec3 paneAt;
varying float vPane;
vec3 windowView(){
  bool side=vPane>1.5;
  float endWall=(uGlass.z==2.&&!side)?1.:0.;
  vec3 ray=paneAt-cameraPosition;
  float facing=paneAt.x<0.?-1.:1.;
  float lengthToPane=side?ray.x*facing:ray.z;
  vec2 slope=vec2(side?ray.z*facing:-ray.x,ray.y)/max(.091,lengthToPane);
  vec2 pos=vec2(side?paneAt.z*facing:-paneAt.x,paneAt.y-1.56);
  vec2 shiftEye=pos*uParallax;
  vec2 delta=(slope+shiftEye)*vec2(.5625,1.)*uPerspective;
  // A soft edge and stronger room-light reflections at grazing angles.
  float edge=smoothstep(.29,.92,max(abs(delta.x),abs(delta.y)));
  vec2 rim=max(vec2(0.),abs(delta)-.26);
  vec2 uv=.5+sign(delta)*(min(abs(delta),vec2(.26))+.234*rim/(.234+rim));
  uv.x=(uv.x+endWall)/uGlass.z;
  vec3 street=texture2D(uOutside,uv).rgb;
  float overhang=smoothstep(.45,2.4,paneAt.y);
  vec3 mist=vec3(.143,.171,.19)*(.65+.35*overhang);
  float night=1.-uDaylight.w;
  float shift=1.+.88*(uDaylight.w-uGlass.w);
  vec3 glass=street*vec3(.875,.941,1.)*shift+vec3(.021,.028,.034);
  float fresnel=pow(1.-max(0.,dot(normalize(ray),side?vec3(facing,0.,0.):vec3(0.,0.,1.))),3.);
  vec3 light=mix(mist,vec3(.109,.094,.081),.72*night);
  float glimmer=1.-smoothstep(.0,.09,abs(fract(pos.x*.81+slope.x*1.47)-.5));
  light+=vec3(.039,.032,.023)*glimmer*(.26+overhang);
  glass=mix(glass,light,.056+.57*edge+.21*fresnel+.13*night);
  float weather=uGlass.y;
  if(weather>.045){
    vec2 grid=pos*vec2(57.,3.8);
    float code=fract(sin(floor(grid.x)*38.129)*740.791);
    grid.y+=code*9.+uGlass.x*(.14+.43*code);
    vec2 cell=fract(grid);
    float bead=1.-smoothstep(.01,.12,abs(cell.x-.5));
    float trail=smoothstep(.1,.63,cell.y)*(1.-smoothstep(.68,.77,cell.y));
    glass+=vec3(.088,.098,.101)*bead*trail*step(.49,code)*weather;
  }
  return glass;
}
`

export function glassShader(room,surface){
  const uniforms=room.glass={
    uOutside:{value:null},uGlass:{value:new Vector4(0,0,0,0)},uPerspective:{value:.43464},
    uParallax:{value:room.profile?.corner?.0075:1/22},uDaylight:{value:room.lighting.cells}
  }
  surface.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='attribute float pane; varying float vPane; varying vec3 paneAt;\n'+shader.vertexShader
      .replace('#include <project_vertex>','vPane=pane; paneAt=position;\n#include <project_vertex>')
    shader.fragmentShader=view+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        if(vPane>.5){
          if(uGlass.z>.5)outgoingLight=windowView();
          else outgoingLight*=mix(vec3(.079,.111,.193),vec3(1.),uDaylight.w);
        }
        #include <opaque_fragment>
      `)
  }
}
