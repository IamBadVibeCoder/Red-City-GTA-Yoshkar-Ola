import {awning,entranceFrame} from './civic-square.js'

// Karl Marx street. The two public entrances face each other across
// the quarter. Existing doors sit on the OSM lines 8 and 15.
export function poolStairs(x,z){
  return x>327&&x<358&&z>861&&z<884||x>186&&x<206&&z>1136&&z<1148
}
export function poolWalkway(data,junction){
  if(data.buildings?.[7962]?.p[30]!==198)return
  // The mapped cross path originally went through the raised landing.
  // Both ways still use one junction at the foot of the stairs.
  junction(data,[17076,17078],195.9,1142.2,196.35,1138.8)
}
const masts103=[
  [-46.767,10.17],[-31.202,10.312],[-16.601,10.355],[15.948,10.468],[33.201,10.611],[47.756,10.669],
  [-45.145,22.591],[-30.022,22.619],[-14.241,22.677],[15.372,22.784],[32.917,22.873],[48.634,22.951]
]
const masts107=[[-30.781,-1.784],[-19.443,-.187],[-10.159,7.618],[11.672,8.118],[20.453,.319],[30.863,1.321]]
export function poolBuildings(world,tools){
  for(const [id,bid] of [[1110,7953],[1116,7962]]){
    const d=world.doors[id],b=world.buildings[bid]
    if(!b||d?.b!==b)continue
    const a=entranceFrame(d),first=id===1110
    const model=b.sportsClubs={id,lamps:first?masts103:masts107}
    b.h=first?10.476:13.153
    b.roofHeight=first?1.812:2.156
    if(first){
      tools.steps(d,8.212,1.178,8,1.873,4.671)
      tools.reserve(a.at(-50.14,10.338),a.at(49.83,10.73),31.636)
      tools.reserve(a.at(-53.912,25.331),a.at(53.979,25.449),4.944)
      awning(world,a,-12.743,12.284,-.15,1.455,4.655,10.498)
      for(const u of [-12.117,11.624])tools.post(a.at(u,.422),.191,5.059)
    }else{
      tools.steps(d,5.678,.809,5,1.716,3.546)
      tools.reserve(a.at(-37.45,-6.733),a.at(36.833,-4.014),21.431)
      tools.reserve(a.at(-11.581,8.822),a.at(12.28,8.813),13.989)
      awning(world,a,-10.51,11.33,-.148,1.184,4.656,5.487)
      for(const u of [-7.812,8.314])tools.post(a.at(u,.196),.253,4.803)
    }
    for(const [u,v] of model.lamps){
      const p=a.at(u,v)
      tools.post(p,.092,4.324)
      for(const k of [-1,1])world.sites.civicLamps.push({...a.at(u+k*.673,v),y:3.734,poolLamp:true})
    }
  }
}
