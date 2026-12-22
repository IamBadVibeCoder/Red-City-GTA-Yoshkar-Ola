import {druzhbaIndex} from './druzhba-gate44.js'
function frame(x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  return {x,z,angle,c,s,at:(u,d)=>({x:x+c*u-s*d,z:z+s*u+c*d})}
}

// Local coordinates are measured from a doorway or a point on the south
// return. The same frames define the approach paving, columns and lighting.
export const ice=frame(-1066.5,-773.9,.353)
export const registry=frame(-5154.2,67.458,Math.atan2(.98657,.163339))
export const cinema=frame(114.8,-517.8,Math.atan2(-6.9,-19))
export const plaza=frame(107.4,-544.3,Math.atan2(-8.2,-22.7))
export const art=frame(-162,259,.3435)
export const artDial={...art.at(1.047,1.914),y:15.4,start:480,stop:1320,duration:2.5}
export const artWings=[
  [-47.358,-22.82,5,false],[-22.82,-3.711,4,true],
  [5.82,25.61,4,true],[25.61,55.66,6,false]
]
export const artLamps=[[-39.062,9.608],[-23.413,9.608],[-8.75,9.608],[11.253,9.608],[25.666,9.608],[39.723,9.608]]
export function galleryPier(i,j){
  const [left,right,n]=artWings[i]
  return left+(right-left)*j/n+(i===1&&j===1?.311:0)
}
// The roadway surveyed through the gallery is a little off the tower axis.
// Only the first bay opens into a broader, centred arch facing the square.
export function artTunnel(d){
  const k=Math.max(0,Math.min(1,(1.406-d)/20.06))
  const left=-.026+.257*k-2.534*Math.max(0,1-k*4)
  const right=4.651+.262*k
  return {left,right,u:(left+right)*.5,r:(right-left)*.5}
}
export function artCeiling(x,z,margin){
  const a=x-art.x,b=z-art.z
  const {u,r}=artTunnel(b*art.c-a*art.s)
  const v=Math.abs(a*art.c+b*art.s-u)+margin
  return 3.8+.913*Math.sqrt(Math.max(0,r*r-v*v))
}
export function donkeyPhase(minutes){
  const t=(minutes%1440+1440)%1440,hour=Math.floor(t/60)*60
  return hour>=artDial.start&&hour<=artDial.stop&&t-hour<artDial.duration?(t-hour)/artDial.duration:-1
}
export const icePosts=[-15.472,-8.647,-6.087,6.087,12.964,17.332]
export const plazaBays=[[10.469,-1.52,3.274,16.343],[3.083,-1.979,3.584,15.312]]
export function venueIndex(world,box){
  const sites=world.sites.venues={}
  const post=(p,r,top)=>world.layers.fixed.insert({...p,r,top},p.x,p.z,p.x,p.z,r+5)
  function reserve(f,left,right,start,end){
    const a=f.at(left,(start+end)/2),b=f.at(right,(start+end)/2)
    const s={a,b,depth:end-start,dx:f.c,dz:f.s,len:right-left}
    world.layers.frontage.insert(s,a.x,a.z,b.x,b.z,s.depth*.5+3)
  }
  function moveDoor(id,f,u){
    const d=world.doors[id]
    const layer=world.layers.doors,bin=layer.at(d.x,d.z),i=bin.indexOf(d)
    if(i>=0)bin.splice(i,1)
    Object.assign(d,f.at(u,0),{nx:-f.s,nz:f.c,estimated:true})
    layer.insert(d,d.x,d.z)
    return d
  }
  function platform(f,u,half,start,depth,height,count,d){
    const {x,z}=f.at(u,0),nx=-f.s,nz=f.c
    const at=(a,v)=>f.at(u+a,v)
    const s={x,z,nx,nz,at,half,depth,start,height,count,porch:d}
    world.sites.courtyardSteps.push(s)
    for(const k of [-1,1]){
      const a=at(k*half,0),b=at(k*half,depth)
      world.layers.fixed.insert({s:{a,b,dx:nx,dz:nz,len:depth},r:.039,thinRail:s},a.x,a.z,b.x,b.z,5.08)
    }
    return d.landing=s
  }
  const main=world.doors[899]
  if(main?.b.id===5812&&main.tenants[0]?.name==='Ледовый дворец'){
    const b=sites.ice=main.b
    b.venue='ice'
    b.h=11.12
    main.estimated=true
    // OSM 1634896824 is the main entrance to Druzhba's smaller rink.
    const d={id:world.doors.length,x:ice.x,z:ice.z,nx:-ice.s,nz:ice.c,b,
      tenants:[main.tenants[0]],alternate:main.id,osm:1634896824,exitLabel:'На площадку стадиона'}
    main.exitLabel='К боковой дорожке'
    b.doors.push(d)
    world.doors.push(d)
    world.layers.doors.insert(d,d.x,d.z)
    if(world.coverage)world.coverage.entrances++
    const {x,z,nx,nz}=d
    d.landing={x,z,nx,nz,at:ice.at,offset:0,half:5.976,depth:3.707,start:2.238,height:.495,count:4,porch:d}
    world.sites.courtyardSteps.push(d.landing)
    for(const u of icePosts)post(ice.at(u,2.117),.232,3.862)
    reserve(ice,-18.845,19.624,-2.074,8.253)
    reserve(ice,-21.407,-18.144,-58,6.944)
    reserve(ice,-23.766,-18.344,-54.339,-46.671)
  }
  druzhbaIndex(world,box,ice,{post,platform,moveDoor,reserve})
  const med=world.doors[1462]
  if(med?.b.id===12637&&med.tenants[0]?.name==='ЗАГС'){
    const b=sites.registry=med.b
    // OSM 1065806170 is an elevated rotunda with four pairs of columns.
    // Keep the full bounds for area queries but use the actual walls at grade.
    if(b.parts?.length===10&&b.parts[0].roofShape==='dome'&&b.parts[0].base===3.1){
      b.venue='registry'
      const cup=b.parts[0],body=b.parts.at(-1)
      b.p=body.p
      b.h=body.h
      const span={...cup,...box(cup.p),h:cup.h+cup.roofHeight}
      b.spans=[span]
      world.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
      b.columns=b.parts.slice(1,-1).map(o=>{
        const {x,z}=box(o.p)
        const center={x,z}
        post(center,.461,o.h)
        return center
      })
      reserve(registry,7.83,15.419,-14.262,-2.87)
    }
    reserve(registry,-8.573,6.739,-.177,10.445)
    reserve(registry,6.739,15.419,-3,10.445)
  }
  const october=world.doors[64]
  if(october?.b.id===95&&october.tenants[0]?.name==='Октябрь'){
    sites.cinema=october.b
    const b=october.b
    b.venue='cinema'
    b.h=8.67
    b.otherAddress=october.tenants[0].addr='Кремлёвская улица, 21'
    const cafe=world.doors[65]
    if(cafe?.b===b&&cafe.tenants[0]?.name==='Coffee Like'){
      const d=moveDoor(64,cinema,10.4)
      moveDoor(65,cinema,5.39)
      cafe.landing=platform(cinema,7.912,4.676,1.497,2.613,.438,3,d)
    }
    const mall=world.doors[1748]
    if(mall?.b.id===19281&&mall.b.name==='Плаза'){
      sites.plaza=mall.b
      mall.b.venue='plaza'
      for(const [x,z,r,h] of plazaBays)post(plaza.at(x,z),r,h)
      for(const u of [12.72,19.94,23.608])post(plaza.at(u,1.486),.249,4.14)
      const d=moveDoor(1748,plaza,16.333)
      platform(plaza,16.333,3.148,2.46,4.343,.717,5,d)
      reserve(plaza,-1.43,24.138,-1.36,13.787)
      reserve(plaza,-4.23,1.717,-21.116,1.54)
    }
    reserve(cinema,-1.997,14.89,-.16,4.778)
    reserve(cinema,6.072,10.661,3.119,36.69)
    reserve(cinema,-4.277,.194,-47.47,2.12)
  }
  const gallery=world.doors[1134]
  if(gallery?.b.id===8029&&gallery.tenants[0]?.type==='arts_centre'){
    const label='Национальная художественная галерея'
    gallery.tenants[0].name=label
    for(const i of [8029,8030,8031]){
      const b=world.buildings[i]
      if(b?.name?.startsWith('Национальная худож'))b.name=label
    }
    const b=sites.gallery=gallery.b
    const tunnel=b.spans?.[1],right=world.buildings[8030],annex=world.buildings[8028]
    if(tunnel?.p[6]===-162.5&&b.p[8]===-162.5&&b.parts?.[2]?.base===6.2&&right?.parts?.[0]?.h===12.4&&annex?.addr==='Ленинский проспект, 24В'){
      b.venue=right.venue=annex.venue='gallery'
      const l=art.at(artTunnel(1.406).left,1.406),r=art.at(artTunnel(-3.609).left,-3.609)
      b.p.splice(8,2,l.x,l.z,r.x,r.z)
      tunnel.p.splice(6,2,r.x,r.z,l.x,l.z)
      Object.assign(tunnel,box(tunnel.p),{art:true,h:29.44})
      b.h=annex.h=14.686
      right.h=18.778
      // building:levels refers to gallery halls, not apartment storeys.
      for(const [part,h] of [[b.parts[1],18.778],[b.parts[2],29.44]]){
        const span={...part,...box(part.p),base:b.h,h}
        world.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
      }
      for(let i=0;i<artWings.length;i++){
        const [left,right,n]=artWings[i]
        reserve(art,left,right,-2.14,4.145)
        for(let j=0;j<=n;j++){
          if(!j&&(i===1||i===3))continue
          post(art.at(galleryPier(i,j),-.127),.391,5.28)
        }
      }
      for(const [u,d] of artLamps){
        post(art.at(u,d),.162,5.814)
        for(const k of [-1,0,1])world.sites.civicLamps.push({...art.at(u+k*.981,d),y:k?4.296:5.309,artLamp:true})
      }
    }
  }
}
