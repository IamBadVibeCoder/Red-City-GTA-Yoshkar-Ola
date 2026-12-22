import {Vector3} from 'three'

// Keep dampness with a person, even while their mesh is hidden by a vehicle.
// X is rain, Y is spray around the feet, Z is full immersion in the river.
const exposure=new WeakMap()
const dry={value:new Vector3()}
const saturate=x=>Math.min(1,Math.max(0,x))
function absorb(now,to,dt,dryTime,soakTime){
  return to+(now-to)*Math.exp(-dt/(now>to?dryTime:soakTime))
}
export function moisture(n,t,rain,wet,shelter){
  const umbrella=saturate(n.umbrella||0)
  const shower=shelter?0:saturate(rain)*(1-.927*umbrella)
  const walking=shelter?0:saturate(Math.abs(n.speed||0)/4.21)
  const splatter=saturate(wet)*walking
  let row=exposure.get(n)
  if(!row){
    row={t,water:new Vector3(shower*.67,splatter*.54,0)}
    exposure.set(n,row)
  }
  const dt=Math.max(0,t-row.t)
  row.t=t
  const w=row.water
  if(n.swimming)return w.set(1,1,1)
  w.x=absorb(w.x,shower,dt,shelter?19:31,4.35)
  w.y=absorb(w.y,splatter,dt,27,5.7)
  w.z=absorb(w.z,0,dt,42,1)
  return w
}

// Each near rig may have its own set of coefficients. Its source material
// and cache key are shared with dry clothing, including the distance fade.
export function fabricWeather(base){
  const compile=base.onBeforeCompile
  function apply(shader,renderer){
    compile.call(this,shader,renderer)
    shader.uniforms.uDamp=this.wetUniform||dry
    shader.fragmentShader='uniform vec3 uDamp;\n'+shader.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        float shoulder=smoothstep(1.25,1.52,p.y+.066*(suit.g-.5));
        float hem=1.-smoothstep(.095,.32,p.y+.085*(suit.r-.5));
        float textileWet=clamp(weights.x+weights.y+weights.z,0.,1.);
        float leatherWet=weights.x;
        float fibreWet=(.3+.7*shoulder)*(.75+.5*suit.r);
        float rainCover=clamp(max(uDamp.z,max(uDamp.x*fibreWet,uDamp.y*hem)),0.,1.);
        float soaked=rainCover*clamp(textileWet+hair+.21*skin,0.,1.);
        float beading=smoothstep(.525,.758,suit.a)*leatherWet*contrast;
        float glaze=soaked*(.055+.42*leatherWet+.167*hair+.21*beading);
        diffuseColor.rgb*=1.-soaked*(.305*textileWet-.102*leatherWet+.303*hair+.125*beading);
        roughnessFactor=max(.28,roughnessFactor-soaked*(.105+.116*leatherWet+.059*hair+.057*beading));
        #include <normal_fragment_maps>
      `)
      .replace('#include <opaque_fragment>',`
        outgoingLight+=daylight*vec3(.864,.937,1.)*glaze*
                       (.076*sky+.136*scatter+.021*beading);
        #include <opaque_fragment>
      `)
  }
  base.onBeforeCompile=apply
  return (data,n,t,rain,wet,inside,world)=>{
    if(data.lod!==0)return
    const rainshade=inside||n.seated>0||n.car||n.passenger||n.ride?.progress>.57||
      (rain>.02&&world?.solid(n.x,(n.ground||0)+4.06,n.z))
    if(!data.damp&&!exposure.has(n)&&!n.swimming&&(rainshade||!rain&&!wet))return
    const water=moisture(n,t,rain,wet,rainshade)
    if(!data.damp&&water.lengthSq()<.0001)return
    if(!data.damp){
      data.damp=base.clone()
      data.damp.onBeforeCompile=apply
      data.damp.wetUniform={value:water}
    }
    data.rig.material=data.damp
  }
}
