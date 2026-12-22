import {installRetail} from './retail47.js'
import {movePoint} from './branches.js'
import {edge} from './blocks.js'

const earlier={
  150:[-1238.603,-773.702],2395:[-1163.614,-766.167],2396:[-1197.934,-753.449],
  2397:[-1180.797,-746.865],2398:[-1206.567,-756.765],2399:[-1172.639,-774.128]
}
const renamed=[[2396,'Рыбачок','Tasty Town','hardware','tobacco']]
const blocks=[
  [30188,'улица Свердлова, 32',[
    [2395,'april',0,23.29,[['Апрель','08:00-20:00']]],
    // The old two markers correspond to adjacent leaves at one landing.
    // Measured positions follow the photograph, not the card pins near the corner.
    [2398,'passage',5,9.43,[
      ['Максавит','08:00-21:00'],['Звениговский','08:00-20:00'],
      ['Ателье','Mo-Fr 10:00-18:00; Sa 10:00-15:00','tailor'],
      ['Ветеринарная аптека','09:00-19:00','veterinary_pharmacy']]],
    [2396,'tasty',5,11.85,[['Tasty Town','Mo-Th,Su 10:00-22:00; Fr-Sa 10:00-23:00']]],
    [2397,'dodo',5,27,[['Додо Пицца','09:00-23:00']]],
    [2399,'mend',1,18.37,[['Ремонт обуви','Mo-Fr 07:00-18:00; Sa 08:00-13:00']]]
  ]],
  [228,'улица Свердлова, 34',[
    [150,'ozon',3,22.94,[['Ozon','09:00-21:00']]],
    [0,'coop',3,26.67,[['ГозПоддержка','Mo-Fr 09:30-18:30; Sa 10:00-15:00','office']]],
    [0,'english',3,59.1,[['Студия иностранных языков','Mo-Fr 09:00-11:30,13:30-19:00','language_school']]]
  ]]
]

export function sverdlova51(w,contains){
  if(!w.sites.nagorny50||w.sites.sverdlova51)return []
  const out=[],record=w.sites.sverdlova51={first:w.doors.length,doors:[],earlier:[]}
  for(const [id,address,rows] of blocks){
    const b=w.buildings[id]
    if(b?.addr!==address)continue
    installRetail(w,b,rows,contains,out,'sverdlova51',earlier,renamed)
    if(!b.sverdlova51)continue
    for(const v of b.volumes||[])v.sverdlova51=true
    for(const d of b.doors){
      const q=d.sverdlova51
      if(!q||!earlier[d.id])continue
      // The short shift here keeps the side stairs aligned with the actual
      // window bays. Larger changes were already recorded by installRetail.
      if(q.key==='april'){
        const t=d.tenants[0]
        record.earlier.push({old:{id:d.id,name:t.name,type:t.type,x:d.x,z:d.z},d,t})
        movePoint(w.layers.doors,d,edge(b.p,q.i).point(q.u))
      }
      for(const [j,t] of d.tenants.entries()){
        if(Math.hypot(t.x-d.x,t.z-d.z)<4||t.source==='sverdlova51')continue
        const point=edge(b.p,q.i).point(q.u+j*.728,-1.984)
        if(contains(point.x,point.z,b))movePoint(w.layers.pois,t,
          {...point,savedTill:t.savedTill??[t.x,t.z,t.name].join('|'),estimated:true})
      }
    }
  }
  return out
}

function bar(w,p,a,b,r=.036){
  const u=b.x-a.x,v=b.z-a.z,len=Math.hypot(u,v)
  const s={a,b,dx:u/len,dz:v/len,len}
  w.layers.fixed.insert({s,r,thinRail:p},a.x,a.z,b.x,b.z,5.08)
}
function side(w,steps,d){
  const {nx,nz,x,z}=d,april=d.sverdlova51.key==='april'
  const shift=april?1.208:1.034
  // The slot next to the apartment porch must remain empty. Extend
  // the workshop flight away from the porch, parallel to the façade.
  const forward={x:x+nx*shift,z:z+nz*shift,nx:nz,nz:-nx}
  const n=april?7:8,rise=n*.143,start=april?1.12:.841
  steps(forward,start,start+n*.267,.804,rise,n,d,false)
  const p=d.stairs
  Object.assign(p,{side:true,entryDepth:0,shift})
  bar(w,p,p.at(p.half,0),p.at(p.half,p.depth))
  if(april){
    const back={...forward,nx:-nz,nz:nx}
    steps(back,start,p.depth,p.half,rise,n,back,false)
    d.reverse51=back.stairs
    bar(w,back.stairs,back.stairs.at(-p.half,0),back.stairs.at(-p.half,p.depth))
  }else{
    // Flat half of the shoe repair landing, including its rear guard.
    const back={...forward,nx:-nz,nz:nx}
    steps(back,start,start,p.half,rise,0,null,false)
    bar(w,p,p.at(-p.half,-start),p.at(p.half,-start))
    bar(w,p,p.at(p.half,-start),p.at(p.half,0))
  }
}
function incline(w,steps,d,span){
  const {nx,nz}=d,p=d.stairs
  const side={...p.at(-p.half,.728),nx:-nz,nz:nx}
  steps(side,0,span,.594,p.height,0,side,false)
  const r=d.ramp51=side.stairs
  for(const sign of [-1,1])bar(w,r,r.at(sign*r.half,.011),r.at(sign*r.half,r.depth))
}

export function sverdlovaSteps(w,steps){
  for(const d of w.sites.sverdlova51?.doors||[]){
    const key=d.sverdlova51.key
    if(key==='april'||key==='mend')side(w,steps,d)
    else if(key==='dodo'||key==='passage'||key==='tasty'){
      const dodo=key==='dodo'
      steps(d,1.375,2.685,dodo?1.566:1.21,.746,5,d,false)
      const p=d.stairs
      if(key!=='passage')bar(w,p,p.at(p.half,.127),p.at(p.half,p.depth))
      if(key!=='tasty'){
        bar(w,p,p.at(-p.half,p.start),p.at(-p.half,p.depth))
        incline(w,steps,d,dodo?8.163:7.426)
      }
      if(dodo){
        // Four individual hoops leave the central footway clear.
        for(let i=0;i<4;i++){
          const u=4.26+1.436*i
          bar(w,{...p,height:0},p.at(u-.345,.697),p.at(u+.345,.697),.074)
        }
      }
    }else{
      const n=key==='english'?5:6
      steps(d,1.197,1.197+n*.279,.858,n*.149,n,d)
    }
  }
}
