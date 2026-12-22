import {retirePorch} from './retire-porch69.js'
import {edge} from './blocks.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {courtApron} from './court-aprons.js'

// u values in the original street wall, before trimming the south end.
// Each pair of markers agrees in position to within a metre of one line.
export const lesnayaWalls=[
  {id:23208,number:18,year:2020,depth:4.15,cut:0,entrances:[[16.63,6731],[43.85,6732]],alias:6733,target:6732},
  {id:29918,number:23,year:2022,depth:1.76,cut:15.23,entrances:[[39.08,7149],[66.63,7150]],alias:7148,target:7149}
]
export function lesnaya69(w,box){
  if(!w.sites.molodyozhnaya68||w.sites.lesnaya69)return
  for(const {id,number,entrances,alias} of lesnayaWalls){
    const b=w.buildings[id]
    if(b?.addr!=='Лесная улица, '+number||b.levels!==9||b.parts||b.p.length!==8||b.porches.length!==3)return
    for(const key of [alias,...entrances.map(a=>a[1])]){
      const d=w.doors[key]
      if(d?.b!==b||!d.porch?.estimated||d.porch.i!==1||!d.extra||d.theme!=='residential')return
    }
  }
  const site=w.sites.lesnaya69={entries:[],aliases:[],pads:[]}
  for(const {id,number,year,depth,cut,entrances,alias,target} of lesnayaWalls){
    const b=w.buildings[id]
    const front=edge(b.p,1),back=edge(b.p,3)
    const a=back.point(back.length-cut),c=front.point(cut,-depth),f=front.point(front.length,-depth)
    // The correction shrinks the old quadrilateral. Its existing
    // building-index cells continue to cover the complete new shell.
    const p=[a.x,a.z,c.x,c.z,f.x,f.z,b.p[6],b.p[7]]
    Object.assign(b,{p,...box(p),structure:'brick',year,roofShape:'flat',lesnaya69:number})
    for(const [j,[u,key]]of entrances.entries()){
      placeNumberedPorch(w,b,1,u-cut,j+1,key,number===18?6:4,'lesnaya69')
      site.entries.push(w.doors[key])
    }
    retirePorch(w,w.doors[alias],w.doors[target])
    site.aliases.push(w.doors[alias])
    const wall=edge(b.p,1),s=w.segments[number===18?76013:76030]
    const at=(u,d)=>wall.point(u,d)
    const toLane=u=>{
      const q=at(u,0)
      const t=(q.x-s.a.x)*s.dx+(q.z-s.a.z)*s.dz
      return {x:s.a.x+t*s.dx-s.dz*2.06,z:s.a.z+t*s.dz+s.dx*2.06}
    }
    function pad(material,points,access){
      site.pads.push(courtApron(w,{p:points.flatMap(({x,z})=>[x,z]),material,access}))
    }
    const l=wall.length
    pad('stone',[at(.25,2.77),at(l-.25,2.77),at(l-.25,4.14),at(.25,4.14)],false)
    for(const [u]of entrances){
      const a=u-cut-1.674,c=u-cut+1.674
      pad('stone',[at(a,0),at(c,0),at(c,2.77),at(a,2.77)],false)
      pad('tar',[at(a,4.14),at(c,4.14),toLane(c),toLane(a)],true)
    }
  }
}

// The west rows at no. 18 face two separate kerb cuts. Beside no. 23 the
// parking narrows as the service road draws nearer the diagonal footway.
export function lesnayaParking69(w){
  if(!w.sites.lesnayaBays67||w.sites.lesnayaParking69)return []
  const site=w.sites.lesnayaParking69={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  for(const [house,id,t,d,n]of [[23208,76013,28.96,-7.16,6],[23208,76013,53.42,-7.12,6],
    [29918,76030,24.45,-7.11,10],[29918,76030,51.72,-6.43,3]]){
    const s=w.segments[id],angle=Math.atan2(s.dz,s.dx)+Math.PI
    out.push([-house,s.a.x+t*s.dx-d*s.dz,s.a.z+t*s.dz+d*s.dx,angle,n,true,'concrete',.63])
    site.groups.push({house,id,t,d,n})
    site.count+=n
  }
  function apron(id,points,kerbs){
    const s=w.segments[id]
    site.pads.push(courtApron(w,{p:points.flatMap(([t,d])=>[s.a.x+t*s.dx-d*s.dz,s.a.z+t*s.dz+d*s.dx]),material:'tar',kerbs}))
  }
  apron(76013,[[17,-2.14],[19.65,-10.65],[38.3,-10.65],[40.6,-2.14]],[0,1,2])
  apron(76013,[[41.28,-2.14],[44,-10.48],[62.85,-10.48],[65.1,-2.14]],[0,1,2])
  apron(76030,[[5.65,-2.14],[7.89,-11.83],[39.96,-11.83],[45.7,-9.43],[56.91,-9.43],[60.1,-2.14]],[0,1,2,3,4])
  return out
}
