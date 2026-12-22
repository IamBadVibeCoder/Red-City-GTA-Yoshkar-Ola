import {awning,clearanceTools,entranceFrame} from './civic-square.js'
import {installRetail} from './retail47.js'

const address='улица Машиностроителей, 20А'
const old={799:[-1136.132,-755.354]}

// The wood-framed shop faces the square from its short south end. The
// previous east door is under a different canopy on the same building.
export function cornerKitchen52(w,contains){
  if(!w.sites.sverdlova51||w.sites.kitchen52)return
  const b=w.buildings[3928],p=w.buildings[3956]
  if(b?.addr!==address||b.p[0]!==-1138.2||b.p.length!==8)return
  const q=w.sites.kitchen52={doors:[],earlier:[]}
  const rows=[[799,'simple',3,3.84,[['Простая еда','08:00-21:00']]]]
  installRetail(w,b,rows,contains,[],'kitchen52',old,[])
  const d=q.doors[0]
  if(!d)return
  Object.assign(b,{type:'retail',h:3.458,levels:1,roofShape:'gabled',roof:'#a03829',roofHeight:1.824})
  if(p&&!p.doors.length&&!p.addr&&p.p[0]===-1156.4&&p.p.length===8)
    Object.assign(p,{cornerBooth:true,type:'retail',h:2.954,levels:1,roofShape:'hipped',roof:'#b4382b',roofHeight:1.127})
}

export function kitchenSteps(w,steps){
  const d=w.sites.kitchen52?.doors[0]
  if(!d)return
  // The neighbouring parcel pins point at residential stairwells.
  // Leave them alone and preserve the existing takeaway on the north end.
  const sushi=w.doors[149]
  if(sushi?.b?.id===226&&sushi.b.addr==='улица Машиностроителей, 18'&&
    sushi.tenants[0]?.name==='Суши-муши'&&sushi.nz<-.92&&!sushi.stairs){
    const f=entranceFrame(sushi),{barrier}=clearanceTools(w)
    sushi.tenants[0].branchHours='11:00-23:00'
    sushi.b.sushi52=sushi
    steps(sushi,1.827,2.422,1.684,.283,2,sushi,false)
    awning(w,f,-1.827,1.827,0,2.273,2.718,3.051)
    barrier(f.at(-1.591,.092),f.at(-1.591,1.779),.093,2.812)
    barrier(f.at(1.591,.091),f.at(1.591,1.791),.071,1.153)
    barrier(f.at(1.591,1.799),f.at(1.591,1.821),.074,2.82)
  }
  const at=steps(d,1.497,2.079,1.818,.259,2,d,false)
  for(const s of [-1,1]){
    const {x,z}=at(1.746*s,1.319)
    w.layers.fixed.insert({x,z,r:.122,top:2.882},x,z,x,z,5.08)
  }
}
