// Re-run actual NPC manoeuvres for both passenger cars and vans, then
// sweep both lanes against a fully occupied parking area. Node 22.
import {w,fixtures,stream,cause,dist,along,store,driveable,laneAt} from '../city41/access-core.mjs'
import {replay} from '../city41/access-sim.mjs'

import {collision} from '../../src/life/road-space.js'
const reports={}
function inspect(name,roads){
  const tests=[],contacts=[],redirected=[]
  let visits=0
  for(const id of roads){
    const s=w.segments[id],mid=along(s,s.len/2)
    const lot=w.near(mid.x,mid.z,s.len*.5+14,'parking')
      .map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
    for(const dir of s.r.oneway?[1]:[-1,1]){
      const node=dir===1?s.b:s.a
      const rows=s.len>26?[[s.id,dir,0,mid.x,mid.z,'main']]:[]
      for(const other of node.links){
        if(other===s||!driveable(other)||other.len<=4||other.r.oneway&&other.b===node)continue
        const forward=other.a===node?1:-1
        if((s.dx*other.dx+s.dz*other.dz)*dir*forward<-.82)continue
        rows.push([s.id,dir,other.id,node.x,node.z,'junction'])
      }
      for(const c of rows)for(const lead of ['sedan','van'])for(const convoy of [false,true]){
        try{
          tests.push({...replay(c,lead,convoy,true,true),lead,convoy})
        }catch(e){
          if(!e.message.includes('Left the prescribed route'))throw e
          redirected.push({row:c,lead,convoy})
        }
      }
      const seen=new Set()
      for(let t=0;t<=s.len;t+=.085){
        const p=along(s,t,laneAt({world:w},s,dir))
        p.yaw=Math.atan2(dir*s.dx,-dir*s.dz)
        stream(p)
        visits++
        const car=lot.find(c=>dist(c,p)<9&&collision({variant:2},p,p.yaw,c,.22))
        const f=fixtures.at(p.x,p.z,1.055)
        if(!w.blocked(p.x,p.z,1.055,0,true)&&(!f||f.kind==='barrier')&&!car)continue
        const hit=car?{kind:'parked',x:car.x,z:car.z}:cause(p,1.055,true)
        if(seen.has(hit.kind))continue
        seen.add(hit.kind)
        contacts.push({id,t,dir,...p,hit})
      }
    }
  }
  const stopped=tests.filter(t=>!t.ok||!t.initialFit||t.stall>4)
  const summary={roads:roads.length,tests:tests.length,bad:stopped.length,visits,hits:contacts.length,redirected:redirected.length}
  console.log(name,summary)
  reports[name]={summary,stopped,contacts,redirected,tests}
}
inspect("blocks",[335, 336, 337, 338, 339, 340, 341, 953, 954, 955, 956, 957, 958, 959, 6285, 6286, 6287, 6288, 6290, 6291, 6292, 6297, 6389, 6390, 6391, 6407, 6408, 6409, 6410, 6411, 6412, 8817, 8818, 11882, 11883, 11884, 11885, 11886, 11887, 11888, 11889, 12195, 12196, 12197, 12198, 12199, 12201, 12202, 12203, 12204, 12205, 12206, 12207, 12208, 12209, 12210, 12211, 12212, 12213, 12214, 12215, 12216, 12217, 12218, 12224, 12225, 12226, 12227, 12228, 12229, 12230, 12231, 12232, 12233, 12234, 12235, 12236, 12237, 12238, 12239, 12687, 12688, 12689, 12690, 12691, 12708, 12709, 12722, 12723, 12724, 12725, 12726, 12728, 12729, 12730, 12731, 12732, 12733, 15160, 15161, 15162, 15163, 15164, 15165, 15166, 15176, 15177, 15178, 15179, 15180, 15181, 15182, 15189, 15190, 15191, 15192, 15193, 15194, 15195, 15196, 15197, 15212, 15213, 15227, 15228, 15229, 15230, 15231, 15232, 15233, 15234, 15659, 15660, 15661, 15662, 19690, 20548, 20549, 24464, 24748, 24749, 24750, 25305, 25313, 25314, 25315, 25373, 25377, 25378, 25379, 25380, 25381, 25448, 25449, 25453, 25454, 25455, 25456, 25457, 25458, 25459, 25460, 25461, 25462, 25463, 25464, 25941, 25942, 26794, 26795, 26796, 26797, 28378, 31111, 41498, 41499, 47997, 47998, 47999, 48000, 48001, 48801, 48802, 48803, 48804, 49415, 49416, 49417, 49418, 49419, 49420, 52979, 52980, 52981, 52982, 52983, 52984, 52985, 52986, 52987, 52988, 52992, 60702, 60704, 64356, 64357, 64358, 64359, 64362, 64363, 72024, 72025, 72721, 73087, 73088, 73089, 74849, 74850, 74851, 74874, 74875, 79304, 79305, 79306, 79307, 79308, 79309, 80520, 80521, 80522, 82132, 82138, 82153, 82866, 82922, 83104, 83105, 83109, 83110, 83111, 83147, 83152, 83154, 83155, 83157, 83158, 83185, 83186, 83187, 83188, 83189, 83190, 83191, 83716, 83717, 83718, 83719, 83720, 83721, 83722, 83723, 83724, 83725, 83726, 83729, 83730, 83731, 83732, 83734, 83736])

let foot=0
const hits=[]
for(const id of [7556, 7557, 7558, 7559, 12891, 12892, 12893, 12894, 17764, 17765, 17766, 17779, 17780, 19515, 19516, 19674, 19675, 19676, 19677, 19678, 19679, 19680, 19681, 19682, 19683, 20318, 20320, 21136, 21137, 21138, 21139, 21140, 21141, 21142, 21927, 21928, 22478, 22479, 22480, 22481, 22483, 22484, 22485, 22486, 22487, 24467, 25477, 25589, 25590, 25893, 25894, 25895, 25896, 25897, 25898, 25899, 25900, 25912, 25913, 25919, 25920, 25921, 25932, 25933, 25934, 26044, 26046, 26047, 26051, 26053, 26057, 26059, 26068, 26070, 26099, 26100, 26101, 26566, 26567, 29318, 30141, 30142, 30143, 30144, 44436, 44437, 49395, 49399, 49400, 49403, 52955, 52956, 52957, 52958, 52959, 52976, 52977, 52978, 66125, 66126, 66127, 66488, 66489, 66490, 66491, 72019, 72020, 72438, 73526, 73527, 73528, 73534, 73535, 73536, 73537, 73548, 73549, 73550, 74888, 79270, 79271, 79272, 79273, 79289, 79290, 79310, 79311, 79312, 79345, 79346, 79347, 79348, 79349, 79350, 81852, 81853, 81862, 82188, 82189, 82190, 82191, 82895, 82898, 82899, 82900, 82905, 82906, 82907, 82908, 82926, 83106, 83107, 83108, 83156, 83162, 83163, 83164, 83165, 83166, 83170, 83171, 83217, 83712, 83713, 83714, 83715, 83727, 83740, 83741, 83745, 83746, 83747, 83748, 84579, 84580, 88737, 88738]){
  const s=w.segments[id]
  if(!s.a.links.includes(s)||!s.b.links.includes(s))continue
  const seen=new Set()
  for(let t=0;t<s.len;t+=.081){
    const p=along(s,t)
    if(id===49403&&t<.48)continue
    stream(p)
    foot++
    const f=fixtures.at(p.x,p.z,.379)
    if(!f&&!w.blocked(p.x,p.z,.379))continue
    const c=cause(p,.379,false)
    if(seen.has(c.kind))continue
    seen.add(c.kind)
    hits.push({id,t,...p,c,f:f?.id})
  }
}
console.log('foot',foot,hits.length)
reports.foot={foot,hits}
store('stadium45',reports)
