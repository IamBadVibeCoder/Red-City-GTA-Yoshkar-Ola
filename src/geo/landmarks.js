import {stage,stageAt,quayPosts} from './landing-stage.js'
import {sections} from './foreshore.js'
import {coupleBasin,gabriel,raisedBasin} from './basin.js'
import { railSpans, arcRail } from './quay.js'

// Fixed objects in the centre are independent of destructible street props.
// Source footprints come from the OSM square and POIs. Offsets and small
// furniture are reconstructions and stay separate from the source export.
export function citySites(areas,pois){
  const square=areas.find(a=>a.name==='Патриаршая площадь'&&a.type==='square')
  const result={square,lamps:[],benches:[],fences:[],planters:[],obstacles:[]}
  if(areas.some(raisedBasin)){
    const {x,z,r,top,tier,tierTop}=gabriel
    result.obstacles.push({x,z,r,top},{x,z,r:tier,top:tierTop},
      {x,z,r:.97,top:2.1},{x,z,r:.59,top:5.19})
  }
  if(!square)return result
  const post=(x,z,r)=>result.obstacles.push({x,z,r})
  const light=(x,z,angle)=>{
    result.lamps.push({x,z,angle});post(x,z,.19)
  }
  for(const p of pois){
    if(p.name==='Петру и Февронии'&&p.type==='memorial'){
      post(p.x,p.z,.98)
      const {angle,offset,r,top}=coupleBasin
      const u=-Math.sin(angle),v=Math.cos(angle)
      result.obstacles.push({x:p.x+u*offset,z:p.z+v*offset,r,top})
      // The boat rises above the pool, but the outer lip is only knee-high.
      result.obstacles.push({x:p.x+u*offset,z:p.z+v*offset,r:1.18,top:1.45})
    }
    if(p.name==='Алексию II'&&p.type==='memorial')post(p.x,p.z,1.31)
    if(p.type==='artwork'&&/(Ириска|Бусинка|Василий|Барсик|Мурзик|Дымка|Сберик)$/.test(p.name)){
      // The opera house outline clips the plinth at the surveyed point.
      post(p.x+(p.name.endsWith('Бусинка')?.65:0),p.z,.21)
    }
    if(p.type==='artwork'&&p.name==='Йошкин кот'&&p.x<0){
      post(p.x-.41,p.z,.33);post(p.x+.41,p.z,.33)
    }
  }
  const cut=square.p.findIndex((x,i)=>x===998.8&&square.p[i+1]===-267.4)
  const water=areas[2392]
  const pier=water?.p[0]===392.6&&water.p[1]===1146.4
  const xy=p=>[p.x,p.z]
  let points=[...square.p.slice(0,cut),...arcRail.flatMap(xy)]
  if(pier){
    const profile=sections(water,2392)[0]
    const rim=[943.7,956.9,964.8].flatMap(x=>{
      const a=profile.find(t=>t.x===x&&t.z< -312&&t.z>=-330)
      return [a.u,a.v]
    })
    points=[...rim,...[stage.left,-stage.half,stage.half].flatMap(u=>xy(stageAt(u,stage.high))),
      ...arcRail.flatMap(xy)]
    quayPosts(result)
  }
  let travelled=0,nextLamp=11,nextBench=25
  for(let i=2;i<points.length;i+=2){
    const x=points[i-2],z=points[i-1],u=points[i]-x,v=points[i+1]-z
    if(pier){
      if(i===10)continue // central stairs remain open
    }else if(x<943||x>1175||z<-330||(i<cut&&points[i]<x))continue
    const length=Math.hypot(u,v)
    if(length<.1)continue
    const dx=u/length,dz=v/length,angle=Math.atan2(v,u)
    const at=(d,k)=>[x+dx*d+dz*k,z+dz*d-dx*k]
    // At the pier corner the diagonal begins at the *upper* rail, not
    // the foot of the wall. Trim its .35 m offset to that rail's axis.
    const trim=pier&&i===14 ? .35*(dx*stage.s-dz*stage.c)/(1+dx*stage.c+dz*stage.s) : 0
    const [a,b]=at(trim,.35),[c,d]=at(length,.35)
    const len=length-trim
    result.fences.push({a,b,c,d,angle,length:len})
    // Rails at the river's edge. Their narrow collision strip leaves room
    // for the pedestrian bridges and uses the same endpoints as rendering.
    result.obstacles.push({x:a,z:b,r:.115,s:{a:{x:a,z:b},b:{x:c,z:d},dx,dz,len},
      embankment:{id:'square_'+(result.fences.length-1),half:.23,height:1.08+.051/2}})
    while(nextLamp<=travelled+length){
      light(...at(nextLamp-travelled,1.46),angle)
      nextLamp+=18
    }
    while(nextBench<=travelled+length){
      const [x,z]=at(nextBench-travelled,2.36)
      if(x>1001&&x<1190)result.benches.push({x,z,angle})
      nextBench+=12
    }
    travelled+=length
  }
  if(pier){
    // The side wall already has a collider in quayPosts. A rail on the
    // outside edge marks the drop without fencing off the slab twice.
    const a=stageAt(stage.right,5.69),b=stageAt(stage.right,stage.high+.35)
    result.fences.push({a:a.x,b:a.z,c:b.x,d:b.z,angle:stage.angle-Math.PI/2,length:stage.high+.35-5.69})
  }
  for(const [x,z] of [[968,-338],[978,-326],[985,-314],[1001,-324],[1039,-321],[1062,-311],[1096,-304.3]])light(x,z,.36)
  for(const [x,z] of [[970,-333],[994,-339],[997,-335],[1032,-330],[1036,-329],[1050,-325],[1066,-318],[1088,-306],[1095,-297],[1129,-287],[1135,-285],[1141,-282],[1190,-304],[1200,-300],[1218,-294],[1239,-286],[1258,-279]])
    result.benches.push({x,z,angle:.36+Math.PI})
  for(const [x,z] of [[972,-335],[996,-337],[1034,-329.5],[1048,-325],[1068,-317],[1095,-300],[1132,-286],[1138,-284],[1188,-305],[1202,-299],[1216,-295],[1237,-287],[1260,-278]]){
    result.planters.push({x,z});post(x,z,.73)
  }
  for(const [i,{a,b,dx,dz,length,start}] of railSpans.entries()){
    result.obstacles.push({x:a.x,z:a.z,r:.17,s:{a,b,dx,dz,len:length},
      embankment:{id:'bruges_'+i,half:.245,height:1.154+.071/2,start}})
  }
  return result
}
