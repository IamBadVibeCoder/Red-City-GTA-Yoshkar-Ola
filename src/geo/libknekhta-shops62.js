import {courtApron} from './court-aprons.js'
import {clearanceTools} from './civic-square.js'
import {edge} from './blocks.js'
import {frontage,listedBranches} from './branches.js'

// At 100 the dairy is on the narrow end. The long wall facing the lane
// carries a different business. At 67В both gables serve the same shop.
export function libknekhtaShops62(w,contains){
  const annex=w.buildings[13989],store=w.buildings[29985]
  if(!w.sites?.coliseum62||w.sites.libknekhtaShops62||
     annex?.doors[0]?.id!==7493||annex.p[0]!==3039.1||
     store?.doors[0]?.id!==2315||store.p[30]!==3066.3)return []
  const i=15,left=2.5,right=10.1,pivot=9.12
  if(!frontage(w,annex,1,pivot)||!frontage(w,store,i,left)||!frontage(w,store,i,right))return []
  const first=w.doors.length
  store.addr='улица Карла Либкнехта, 67В'
  store.doors[0].tenants[0].addr=store.addr
  const list=listedBranches(w,contains,[
    ['Пивтека','alcohol','libknekhta62',[[annex.id,annex.addr,1,pivot]]],
    ['Русалка','alcohol','libknekhta62',[[store.id,store.addr,i,left]]]
  ])
  const [piv,rusalka]=list
  Object.assign(piv,{draft62:'pivteka',branchHours:'Mo-Fr 14:00-22:00; Sa-Su 12:00-22:00'})
  Object.assign(rusalka,{draft62:'rusalka',branchHours:'24/7'})
  const pub=w.doors[first],door=w.doors[first+1]
  annex.annex62=store.rusalka62=true
  pub.shopFront62={i:1,u:pivot}
  const a=edge(store.p,i),{nx,nz}=a,p={...a.point(right),nx,nz,i,u:right,estimated:true}
  Object.assign(door,{shopFront62:{i,u:left},shopExit62:true,exitLabel:'К шаурме'})
  const d={...a.point(right,.82),nx,nz,b:store,id:w.doors.length,tenants:[],label:rusalka.name,
    extra:true,theme:'alcohol',retailEntry:{door,tenant:rusalka,p},alternate:door.id,exitLabel:'К углу магазина',
    shopExit62:true,shopFront62:{i,u:right}}
  store.doors.push(d)
  w.doors.push(d)
  w.layers.doors.insert(d,d.x,d.z)
  const site=w.sites.libknekhtaShops62={first,pub,door,other:d}
  exterior(w,site)
  return list
}

export function libknekhtaSteps62(w,steps){
  const q=w.sites.libknekhtaShops62
  if(!q)return
  const {pub,door,other}=q
  steps(pub,1.411,1.986,1.236,.378,3,pub,false)
  steps(door,.75,1.187,.893,.252,2,door,false)
  steps(other.retailEntry.p,.75,1.187,.893,.252,2,other,false)
}

export const shopRails62=[[-.05,1.12],[3.89,6.25],[6.25,8.69],[11.52,12.76]]
export const shopBlocks62=[[2.77,3.55],[5.98,3.72],[13.17,3.88],[16.35,3.98]]
function exterior(w,site){
  const {post,barrier}=clearanceTools(w)
  const a=edge(site.pub.b.p,1),b=edge(site.door.b.p,15)
  const pave=(e,ring,material='tar')=>courtApron(w,{material,access:false,p:ring.flatMap(([u,d])=>{
    const {x,z}=e.point(u,d)
    return [x,z]
  })})
  site.paving=[
    pave(a,[[-2.8,-5.18],[.04,-5.18],[0,0],[.35,0],[.35,3.07],[7.33,3.07],
      [7.33,0],[10.78,0],[10.78,3.07],[18.26,3.07],[18.26,4.91],[-2.8,4.4]]),
    pave(b,[[-4.34,-1.34],[.08,-1.34],[.08,.04],[12.68,.04],[12.68,6.12],[-4.34,5.88]],'stone')
  ]
  for(const [u,v] of shopRails62)barrier(b.point(u,3.41),b.point(v,3.41),.065,1.178)
  for(const [u,v] of shopBlocks62)barrier(a.point(u-.31,v),a.point(u+.31,v),.205,.412)
  for(const u of [3.38,6.26])post(edge(site.pub.b.p,0).point(u,1.275),.071,2.29)
}
