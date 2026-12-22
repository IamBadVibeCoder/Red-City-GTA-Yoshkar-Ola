// Grassy terrace below the west end of 47А. Both dimensions are metres
// in the courtyard wall frame, which runs east to west. The sloping edge
// dies out before the bordering sidewalk and the corner of entrance 4.
// Heights approximate the photographs, relative to the 32 m district DEM.
function ramp(t){
  if(t<=0)return 0
  if(t>=1)return 1
  return t*t*(3-2*t)
}

export function vergeHeight(u,v){
  if(u<=52||u>=67.5||v<=-22||v>=2)return 0
  const ridge=ramp((u-52)/5.8)*ramp((67.5-u)/8.8)
  const across=ramp((2-v)/6.7)*ramp((22+v)/11.1)
  return ridge*across*1.294
}

export function vergeAt(w,x,z){
  if(x<3255||x>3277||z<1217||z>1247)return 0
  const edge=w.sites?.hillBank
  if(!edge)return 0
  const dx=x-edge.x,dz=z-edge.z
  return vergeHeight(dx*edge.nz-dz*edge.nx,dx*edge.nx+dz*edge.nz)
}

export function vergeMesh(g,detail){
  const edge=g.world.sites.hillBank
  if(!edge)return
  const a=g.use('lawn')
  const point=(u,v)=>{
    const {x,z}=edge.point(u,v)
    return [x,vergeHeight(u,v)-.019,z]
  }
  const pitch=detail?.5:1
  for(let u=52;u<67.5;u+=pitch){
    const U=Math.min(u+pitch,67.5)
    for(let v=-22;v<2;v+=pitch){
      if(U<57.9&&v>=-11&&v+pitch<0)continue
      const V=v+pitch
      a.quad(0xb7c494,point(u,v),point(u,V),point(U,V),point(U,v),
        [u/4,v/4,u/4,V/4,U/4,V/4,U/4,v/4])
    }
  }
}
