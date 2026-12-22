import {lesnayaCarts71} from './paving71.js'
import survey from './waste44.json' with {type:'json'}
import {courtApron} from './court-aprons.js'
import {clearanceTools} from './civic-square.js'

// A stationary shelter and individual movable carts. Local +v faces the
// collection vehicle, u runs from left to right as seen from the apron.
function enclosure(w,box,x,z,angle,width,depth,containers,style='brick',osm){
  const c=Math.cos(angle),s=Math.sin(angle)
  const at=(u,v)=>({x:x+c*u-s*v,z:z+s*u+c*v})
  const a=width*.5,b=depth*.5
  const p=[at(-a,-b),at(a,-b),at(a,b),at(-a,b)].flatMap(q=>[q.x,q.z])
  const metal=style==='cobalt'||style==='steel'||style==='pine'||style==='timber',covered=style==='brick'||metal
  const top=metal?2.29:style==='open'||style==='wire'?1.68:1.425
  const site={...box(p),style,osm,covered,x,z,p,angle,at,width,depth,base:2.28,h:2.42}
  w.layers.wasteSites.insert(site,site.left,site.top,site.right,site.bottom)
  if(covered)w.layers.ceilings.insert(site,site.left,site.top,site.right,site.bottom,5)
  const {post,barrier}=clearanceTools(w)
  if(style!=='bare'){
    barrier(at(-a+.17,-b+.14),at(a-.17,-b+.14),.12,top)
    for(const u of [a-.14,-a+.14]){
      barrier(at(u,-b+.14),at(u,b-.11),.116,top)
      if(covered)for(const v of [-b+.14,b-.14])post(at(u,v),.06,2.34)
    }
  }
  for(const [kind,u,v,turn] of containers){
    const q={...at(u,v),kind,angle:angle+turn}
    w.layers.yardBins.insert(q,q.x,q.z)
  }
  w.sites.waste.push(site)
}

const cartKinds={r:'recycle',d:'domed',m:'rustCart',g:'dumpster',b:'blueCart'}

export function wasteIndex(w,Layer,box){
  w.layers.yardBins=new Layer()
  w.layers.wasteSites=new Layer()
  w.sites.waste=[]
  if(w.buildings[1349]?.addr==='Полевая улица, 3'&&w.buildings[1322]?.left===-5335.1){
    enclosure(w,box,-5235.79,-480.36,-1.642,8.05,2.67,[
      ['dumpster',-3.03,-.138,.046],['domed',-1.42,.235,-.059],
      ['dumpster',.163,.718,.025],['dumpster',1.814,.886,-.184],
      ['recycle',3.159,.305,.078]
    ])
    courtApron(w,{p:[-5237.74,-484.67,-5234.95,-485.41,-5229.94,-487.29,
      -5228.94,-484.09,-5225.86,-483.77,-5221.64,-484.18,-5220.54,-476.26,
      -5226.15,-475.18,-5231.26,-475.82,-5236.94,-475.24]})
  }
  if(w.sourceSha256===survey.source){
    for(const [osm,x,z,angle,style,row,width,apron,kerbs] of survey.sites){
      const containers=[],pitch=(width-.57)/row.length
      for(let j=0;j<row.length;j++){
        const key=row[j]
        if(key==='_')continue
        const kind=cartKinds[key]
        // A small fixed offset per cart must survive distance culling.
        const variation=(osm+19*j)%13
        containers.push([kind,(j-(row.length-1)*.5)*pitch,(variation%6)*.076-.084,(variation-6)*.012])
      }
      enclosure(w,box,x,z,angle,width,2.52,containers,style,osm)
      courtApron(w,{p:apron,kerbs})
    }
    for(const [x,z,angle,kind='bin'] of survey.bins){
      w.layers.yardBins.insert({x,z,kind,angle},x,z)
    }
  }
  lesnayaCarts71(w)
  const bin=w.sites.ruemSchool70?.bin
  if(bin)w.layers.yardBins.insert(bin,bin.x,bin.z)
  for(const [id,u,v] of [[8059,2.03,1.86],[8062,-1.86,.756]]){
    const d=w.doors[id]
    if(d?.b?.id!==23165)continue
    const x=d.x+u*d.nz+v*d.nx,z=d.z-u*d.nx+v*d.nz
    w.layers.yardBins.insert({x,z,kind:'bin',angle:Math.atan2(-d.nx,d.nz)},x,z)
  }
}
