import {courtApron} from './court-aprons.js'
import {localFrame,clearanceTools,awning} from './civic-square.js'
import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {installRetail} from './retail47.js'
import {lay} from './walk.js'

const previous={
  547:[-3198.49,-6.94],549:[-3215.215,-176.452],7504:[-3196.120494763601,-151.18502679183464],
  1496:[-3668.626,-361.73],1497:[-3658.103,-340.759]
}
const renamed=[[547,'Пивной дворик','Wildberries','pub','outpost']]
const fish='Mo-Sa 08:00-20:00; Su 08:00-19:00',day='09:00-19:00',work='Mo-Fr 08:00-12:00,13:00-17:00'
const fronts=[
  [1088,'19',[
    [549,'bank',3,5.225,[['Йошкар-Ола','Mo-Fr 08:30-12:00,13:00-17:00']]],
    // The bakery and the bar share the same directory pin but have two
    // separate staircases and two front doors in the street photos.
    [0,'candy',3,16.528,[['Акконд','08:00-20:00','confectionery']]],
    [0,'bar',3,19.644,[['Лидия','07:00-22:00','pub']]],
    [0,'table',3,32.966,[['Посудная лавка',day,'houseware'],['Рыболов',day,'fishing'],['Изготовление ключей',day,'locksmith']]],
    [7504,'ples',3,39.46,[['Плёс','08:00-20:00']]],
    [0,'fish',3,46.268,[['Морская рыба',fish,'seafood'],['Три толстяка',fish,'convenience']]],
    // The amber door below the last tall glazed balcony is Birlin.
    // Akashevo is three transoms to the left, right next to the fish shop.
    [0,'meat',3,50.27,[['Акашево','08:30-13:00,13:30-16:30,17:00-19:30']]],
    [0,'beer',3,56.224,[['Бирлин','11:00-22:00','alcohol']]],
    [0,'vet',1,1.585,[['Миллион друзей','08:00-21:00','veterinary'],['Ветеринарная аптека','08:00-21:00','veterinary_pharmacy']]]
  ]],
  [1078,'48',[
    [547,'pickup',0,11.273,[['Wildberries','10:00-22:00'],['Ozon','10:00-22:00','outpost']]],
    [0,'dent',1,16.392,[['Мега-Дент','Mo-Fr 09:00-19:00','dentist']]],
    [0,'office',1,34.557,[['Домоуправление-15',work,'company'],['Домоуправление № 12',work,'company'],['Заводская',null,'company']]]
  ]],
  [12789,'36Б',[
    [1496,'sauna',3,23.036,[['Аллигатор']]],
    [1497,'assessor',2,7.62,[['МирбезДТП','24/7'],['Медведь','Mo-Fr 09:00-18:00','sports_centre'],
      ['Phone market','12:00-22:00','mobile_phone'],['Сияй','Mo-Fr 10:00-21:00; Sa 12:00-21:00; Su 12:00-23:00','beauty']]],
    [0,'wild',1,22.764,[['Wildberries','09:00-21:00','outpost']]]
  ]]
]

// Ignore the superseded positions only. The new shop row must also clear
// the apartment entrances, heating pipes and corners of adjacent houses.
function frontage(w,b,i,u){
  const e=edge(b.p,i)
  if(u<1.38||u>e.length-1.38)return
  const d={id:w.doors.length,...e.point(u),nx:e.nx,nz:e.nz,b,estimated:true,tenants:[]}
  if(b.doors.some(o=>!previous[o.id]&&Math.hypot(d.x-o.x,d.z-o.z)<2.13))return
  for(const distance of [.924,1.74,2,2.966]){
    const p=e.point(u,distance)
    if(w.blocked(p.x,p.z,.514))return
  }
  if(lay(w,d))return d
}

// Shared pickup point in the angle of two blocks. The actual glass and
// metal front faces east, diagonally to the walls of both apartment blocks.
function annex(w,box,site){
  const d=w.doors[547],home=d.b
  if(!d.stroiteley70||home.id!==1078)return
  const side=edge(home.p,0),p=side.point(11.349,3.077)
  const frame=localFrame(p.x,p.z,-1.47384)
  const a=frame.at(-2.95,0),b=frame.at(2.95,0)
  const outline=[a,b,side.point(13.319,.072),side.point(9.361,.072)].flatMap(q=>[q.x,q.z])
  const h={id:w.buildings.length,type:'retail',h:3.063,levels:1,doors:[d],porches:[],
    estimated:true,addr:home.addr,p:outline,...box(outline),pickup70:true}
  home.doors.splice(home.doors.indexOf(d),1)
  w.buildings.push(h)
  w.layers.buildings.insert(h,h.left,h.top,h.right,h.bottom,5)
  site.kiosk=h
  movePoint(w.layers.doors,d,{...edge(outline,0).point(2.95),b:h,nx:-frame.s,nz:frame.c,estimated:true})
  d.stroiteley70={key:'pickup',i:0,u:2.95}
  for(const t of d.tenants)movePoint(w.layers.pois,t,{...frame.at(0,-1.47),building:h.id})
}

// Both sides of the covered side passage remain open. The utility pipes
// step down in front of the brick wall, outside the adjacent basement path.
function forecourt(w){
  const office=w.buildings[12789],{barrier,post,reserve}=clearanceTools(w)
  function paved(side,path,material='tar'){
    courtApron(w,{p:path.flatMap(([u,d])=>{
      const v=side.point(u,d)
      return [v.x,v.z]
    }),material,access:false})
  }
  if(office.stroiteley70){
    const e=edge(office.p,2),f=localFrame(e.x,e.z,e.angle)
    const b=office
    b.h=10.711
    b.roofShape='gabled'
    b.roofHeight=1.293
    for(const sign of [-1,1]){
      post(f.at(7.62+sign*1.557,1.297),.044,3.588)
      post(edge(b.p,1).point(22.764+sign*1.136,1.003),.044,2.595)
    }
    awning(w,f,5.868,9.372,0,1.501,3.552,4.386)
    const side=edge(b.p,1)
    awning(w,localFrame(side.x,side.z,side.angle),21.433,24.095,0,1.214,2.56,3.171)
    for(const u of [9.476,12.331])
      barrier(f.at(u,-3.926),f.at(u,1.414),.152,4.883)
    awning(w,f,9.331,12.482,-4.078,1.561,3.047,4.938)
    for(const [j,u]of [1.71,2.139,2.568].entries())post(f.at(u,1.106+j*.456),.151,3.234)
    for(const u of [-19.67,-13.801,-6.49,-.306])post(f.at(u,1.562),.077,3.175)
    awning(w,f,-22.437,-21.186,-3.113,2.098,2.992,3.339)
    awning(w,f,-22.437,2.667,1.032,2.098,2.992,3.339)
    reserve(f.at(-22.437,1.562),f.at(2.667,1.562),1.37)
    paved(e,[[9.643,-4.11],[12.156,-4.11],[12.156,.042],[9.643,.042]])
    paved(e,[[-1.62,-.064],[17.71,-.064],[17.71,10.994],[3.254,10.994],
      [3.254,4.942],[-1.62,4.942]])
    paved(edge(office.p,1),[[11.571,0],[11.571,2.508],[26.144,2.508],[26.144,0]],'stone')
  }
  if(w.buildings[1088].stroiteley70){
    const s=edge(w.buildings[1088].p,3)
    const frame=localFrame(s.x,s.z,s.angle)
    // Canopy posts sit outside each flight. The paired candy shop and bar
    // have adjacent roof panels, each above its own landing.
    for(const d of w.buildings[1088].doors){
      if(!d.stroiteley70||d.stroiteley70.i!==3)continue
      const {key,u}=d.stroiteley70
      const params=shopAwning70[key]
      if(!params)continue
      const [shift,y,width,reach,posts]=params,x=u+shift
      if(posts)for(const sign of [-1,1])post(s.point(x+sign*(width*.5-.096),reach-.094),.043,y)
      awning(w,frame,x-width*.5,x+width*.5,0,reach,y-.066,y+.066)
    }
    paved(s,[[-.064,.016],[71.399,.016],[71.399,4.481],[40.875,4.672],
      [31.828,4.661],[.103,4.958]])
    // The clinic entrance is in the yard. A roof and handrail protect
    // its basement, with a second, raised service door on the end wall.
    const e=edge(w.buildings[1088].p,1),f=localFrame(e.x,e.z,e.angle)
    barrier(f.at(2.78,1.687),f.at(5.124,1.687),.072,2.658)
    barrier(f.at(5.124,1.687),f.at(5.124,.068),.072,2.58)
    post(f.at(.167,1.687),.041,2.659)
    awning(w,f,.041,5.251,0,1.865,2.526,2.926)
    paved(e,[[0,0],[5.41,0],[5.41,3.713],[-3.861,3.713],[-3.861,0]])
    paved(edge(w.buildings[1088].p,0),[[0,0],[13.46,0],[13.46,4.016],[0,4.472]])
  }
  if(w.sites.stroiteley70.kiosk){
    const side=edge(w.buildings[1078].p,0)
    paved(side,[[9.324,5.29],[13.21,1.018],[18.611,1.291],[18.611,8.52],[9.324,8.415]],'stone')
  }
}

export function stroiteley70(w,contains,box){
  const out=[]
  if(!w.sites.stroiteley69||w.sites.stroiteley70)return out
  const site=w.sites.stroiteley70={first:w.doors.length,doors:[],earlier:[]}
  for(const [id,number,rows]of fronts){
    const b=w.buildings[id]
    if(b?.addr!=='улица Строителей, '+number)continue
    installRetail(w,b,rows,contains,out,'stroiteley70',previous,renamed,frontage)
  }
  annex(w,box,site)
  forecourt(w)
  for(const {d,t}of site.earlier){
    const {i,u}=d.stroiteley70,p=edge(d.b.p,i).point(u,-2.14)
    if(!contains(p.x,p.z,d.b))continue
    const savedTill=t.savedTill??[t.x,t.z,t.tillName??t.name].join('|')
    movePoint(w.layers.pois,t,{...p,addr:d.b.addr,estimated:true,savedTill})
  }
  for(const t of out)if(t.stroiteley70==='beer')t.draft62='tap'
  return out
}

export const shopAwning70={
  bank:[-1.228,2.882,5.092,1.934,true],candy:[0,2.885,3.532,1.763,true],bar:[0,2.885,2.45,1.763,true],
  table:[0,2.905,3.56,1.93,true],ples:[0,2.845,6.821,1.886,false],fish:[0,2.845,6.821,1.886,false],
  meat:[0,2.778,2.897,1.663,true],beer:[0,2.778,2.897,1.663,true]
}
const stairs={
  bank:[3,2.17,false],candy:[3,1.619,false],bar:[3,1.123,true],table:[3,1.726,true],
  ples:[3,1.594,true],fish:[3,1.737,true],meat:[3,1.27,true],beer:[3,1.295,true],
  pickup:[2,2.723,false],dent:[3,1.194,true],office:[1,1.028,false],
  assessor:[6,1.19,true]
}
export function stroiteleySteps70(w,steps){
  if(w.buildings[1088]?.stroiteley70){
    const e=edge(w.buildings[1088].p,0)
    steps({...e.point(6.738),nx:e.nx,nz:e.nz},1.04,1.913,1.422,.453,3,null,false)
  }
  for(const d of w.sites.stroiteley70?.doors||[]){
    const q=stairs[d.stroiteley70.key]
    if(!q)continue
    const [n,h,rails]=q,start=n===6?1.12:1.04
    steps(d,start,start+.291*n,h,.151*n,n,d,rails)
    d.stairs.hasRails=rails
  }
}
