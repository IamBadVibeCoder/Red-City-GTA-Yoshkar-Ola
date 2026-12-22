import {BufferGeometry,Float32BufferAttribute,Mesh,ShaderMaterial} from 'three'

// One translucent surface for all shop windows, two triangles per storefront.
// Estimate the reflected banks of ceiling lights in the pane's local frame.
// No environment probes, second scene render or texture readback.
const vertexShader=`
varying vec3 vPoint;
varying vec2 vFace;
varying vec2 vMeter;
void main(){
  vPoint=position;
  vFace=normal.xz;
  vMeter=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader=`
varying vec3 vPoint;
varying vec2 vFace;
varying vec2 vMeter;
void main(){
  vec3 ray=normalize(vPoint-cameraPosition);
  float steep=abs(dot(ray.xz,vFace));
  float glancing=1.0-steep;
  float sheen=glancing*glancing;
  float lift=3.52-vMeter.y;
  vec2 hit=vPoint.xz+reflect(ray.xz,vFace)*lift/max(.012,ray.y);
  vec2 grid=abs(fract(hit*vec2(.3125,.342))-.5);
  float glow=1.-smoothstep(.069,.17,max(grid.x,grid.y));
  glow*=smoothstep(.24,.58,ray.y);
  float strip=1.-smoothstep(.008,.04,abs(fract(vMeter.x*1.152+.5)-.5));
  strip*=smoothstep(.834,1.56,abs(vMeter.x));
  float base=.059+.153*sheen+.09*strip;
  vec3 colour=mix(vec3(.39,.545,.636),vec3(1.,.98,.83),glow);
  gl_FragColor=vec4(colour,base+.24*glow);
  #include <colorspace_fragment>
}`
export function shoppingGlass(r){
  const points=[],uv=[],faces=[],normals=[]
  for(const [x,z,bottom,span,yaw] of r.windows){
    const dx=yaw==null?-Math.sign(x):Math.sin(yaw),dz=yaw==null?0:Math.cos(yaw),i=points.length/3
    for(const [u,v] of [[-.5,.082],[.5,.082],[.5,2.426],[-.5,2.426]]){
      points.push(x+dx*.028+dz*span*u,bottom+v,z+dz*.028-dx*span*u)
      normals.push(dx,0,dz)
      uv.push(span*u,v)
    }
    faces.push(i,i+1,i+2,i,i+2,i+3)
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setAttribute('normal',new Float32BufferAttribute(normals,3))
  geo.setIndex(faces)
  const panes=new Mesh(geo,new ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthWrite:false}))
  panes.name='Стекло торговой галереи'
  r.scene.add(panes)
  r.extra.push(panes)
}
