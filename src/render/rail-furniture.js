import {sidorovoShelter77} from './nolka-walls77.js'
import {parkShelters59} from './park-stops59.js'
import {sovietShelter75} from './soviet-yard75.js'
import {blueShelter} from './dom-byta58.js'
import {streetCanopies} from './public-shelters57.js'
import {Wall} from './masonry.js'
const silver=0x9ea4a3,ash=0x626568,red=0xb92823,white=0xe6e1d7
function sign(g,w,q,detail){
  const high=q.type==='island',y=high?2.894:2.071,width=q.index===2?3.718:q.name.length<=6?2.258:2.824
  if(high){
    w.cylinder(silver,0,.071,0,.066,3.551,.048,6)
    w.box(ash,0,3.667,0,1.127,.122,.233)
    w.box(white,0,3.587,0,1.017,.055,.217)
  }else{
    for(const k of [-.84,.84]){
      w.box(silver,k,1.265,0,.067,2.589,.067)
      w.box(0x736c5c,k,.128,0,.226,.255,.229)
    }
  }
  w.box(0x4d565f,0,y,0,width+.05,.769,.131)
  w.box(red,0,y-.345,0,width,.067,.141)
  w.box(white,0,y+.371,0,width+.04,.031,.159)
  if(detail)for(const d of high?[1,-1]:[1]){
    const [x,h,z]=w.point(0,y+.024,d*.082)
    g.sign(q.name,x,h,z,-w.sin*d,w.cos*d,width,.654,q.index===0?'#344783':'#535c62','#f2f1e8')
  }
}
function lamp(w,sun,detail){
  w.cylinder(0x777e81,0,.019,0,.083,4.81,.057,7)
  w.box(silver,0,4.711,.946,.062,.067,1.911)
  w.bar(ash,[0,4.361,0],[0,4.711,.921],.032,4)
  w.box(ash,0,4.661,1.763,.209,.081,.701)
  w.box(0xf3e7c2,0,4.593,1.771,.181,.045,.617)
  if(!sun||!detail)return
  w.box(silver,0,4.82,0,.167,.658,.171)
  w.box(0x8c9496,0,3.987,-.184,.331,.511,.172)
  const panel=(k,y)=>w.point(k,y,.31-(y-4.922))
  w.batch.quad(0x34445e,panel(-.623,4.922),panel(.623,4.922),panel(.623,5.661),panel(-.623,5.661))
  for(let i=0;i<5;i++)w.bar(i===0||i===4?white:silver,[-.631+i*.316,4.922,.304],[-.631+i*.316,5.661,-.425],i%4?.009:.019,4)
  for(const y of [4.922,5.661])w.box(silver,0,y,.31-(y-4.922),1.277,.047,.048)
}
function stop(g,w,detail){
  w.box(0x89857c,0,.011,0,4.02,.101,2.26)
  w.box(0x8c8a83,0,2.641,-.077,3.964,.105,2.097)
  w.box(white,0,2.714,-.139,4.029,.056,2.144)
  for(const k of [-1,1]){
    for(const d of [-.553,1.037])w.box(silver,k*1.835,1.339,d,.079,2.592,.071)
    w.box(ash,k*1.839,2.361,.237,.057,.063,1.589)
    w.box(0x868f93,k*1.835,1.158,.24,.048,2.024,1.586)
    w.box(red,k*1.835,.667,.24,.069,.094,1.59)
    if(detail)for(let i=0;i<15;i++)w.box(0xa6abad,k*1.835,1.186,-.429+i*.093,.056,1.913,.04)
  }
  w.box(0x8b9396,0,1.311,-.553,3.674,2.384,.054)
  w.box(red,0,.672,-.553,3.68,.112,.076)
  if(detail){
    for(let i=0;i<3;i++)w.box(silver,(i-1)*.92,1.339,-.554,.05,2.596,.09)
    w.box(0xe4ddca,1.216,1.519,-.487,.552,.772,.023)
    for(let i=0;i<12;i++)w.box(i===0?red:ash,1.216,1.82-.053*i,-.467,.427,i?.011:.029,.01)
    w.box(0x685f51,-1.621,1.457,-.508,.19,.28,.039)
  }
}
function fence(w,len){
  const n=Math.ceil(len/2.661)
  w.box(0xc8cdcd,0,1.021,0,len+.035,.043,.039)
  w.box(red,0,.535,0,len+.035,.044,.036)
  for(let i=0;i<=n;i++)w.box(silver,len*(i/n-.5),.501,0,.043,1.053,.042)
}
export function platformFurniture(g,x,z,within,detail){
  streetCanopies(g,x,z,within,detail)
  blueShelter(g,x,z,within,detail)
  parkShelters59(g,x,z,within,detail)
  sovietShelter75(g,x,z,within,detail)
  sidorovoShelter77(g,x,z,within,detail)
  for(const q of g.world.sites.railFixtures||[]){
    if(Math.abs(x-q.x)>92||Math.abs(z-q.z)>92||!within(q.x,q.z))continue
    const w=new Wall(g.use('details'),q.x,q.z,q.angle)
    if(q.type==='fence')fence(w,q.length)
    else if(q.type==='shelter')stop(g,w,detail)
    else if(q.type==='name'||q.type==='island')sign(g,w,q,detail)
    else lamp(w,q.type==='solar',detail)
  }
}
