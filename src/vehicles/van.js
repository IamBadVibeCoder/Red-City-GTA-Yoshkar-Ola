import {footwell} from './footwell.js'
import {bucket} from './upholstery.js'
import {seatFrame,domesticEye} from './seat-frame.js'
import { shade } from '../render/mesh.js'

const rubber=0x141819,steel=0x89949b,chrome=0xc2c5bd,ink=0x242729
const sill=1.177,cap=1.981
const mix=(a,b,t)=>a+(b-a)*t

// Cab-over utility van. The rearmost window is divided by two barn
// doors, with a quarterlight above each front wheel and a pair of sliding
// panes behind the seats. Frames and lenses belong to different meshes.
export function vanCabin(b,glass,color,low,pickup=false){
  const windows=[]
  const corner=(s,u,y,off=0)=>[
    s*(mix(.933,.866,y)+off),mix(sill,cap,y),
    mix(mix(-2.234,-1.881,y),pickup?mix(.533,.458,y):mix(2.33,2.184,y),u)
  ]
  const end=(d,u,y,off=0)=>{
    const [x,h,z]=corner(1,d===1?1:0,y)
    return [x*(2*u-1),h,z+off*d]
  }
  function panel(mat,p,u,v,a,h,off=0){
    b.quad(mat,p(u,a,off),p(v,a,off),p(v,h,off),p(u,h,off))
  }
  function seal(p,u,v,a,h,bit,side=true) {
    const du=side?.009:.021
    const light=bit===4?0x3c505b:0x344953
    const start=glass.pos.length/3
    const corners=[p(u,a),p(v,a),p(v,h),p(u,h)]
    glass.quad(light,...corners)
    windows.push({bit,start,end:glass.pos.length/3,corners})
    for(const [x,z] of [[u,u+du],[v-du,v]])panel(rubber,p,x,z,a,h,.004)
    for(const [x,z] of [[a,a+.05],[h-.044,h]])panel(rubber,p,u+du,v-du,x,z,.004)
    if(low)return
    for (const i of [-1,1]) for(const j of [-1,1]){
      const x=i<0?u+du:v-du, y=j<0?a+.05:h-.044
      const w=side?.015:.033, e=.074
      const q=p(x,y,.005)
      b.quad(rubber,q,p(x-i*w,y,.005),p(x-i*w*.314,y-j*e*.28,.005),p(x,y-j*e,.005))
    }
  }

  for(const s of [-1,1]){
    const p=(u,v,o)=>corner(s,u,v,o)
    const front=s>0?1:0
    const panels=pickup?[[.052,.432,front],[.52,.953,front+2]]:[[.032,.267,front],[.442,.651,front+2],[.674,.889,front+2]]
    let start=0
    panel(color,p,0,1,0,.112)
    panel(color,p,0,1,.902,1)
    for(const [u,v,bit] of panels){
      panel(color,p,start,u,.112,.902)
      seal(p,u,v,.111,.903,bit)
      const mid=mix(u,v,.37)
      panel(ink,p,mid,mid+.007,.12,.89,.009)
      if(!low)panel(steel,p,mid+.007,mid+.009,.135,.882,.011)
      start=v
    }
    panel(color,p,start,1,.112,.902)
    if(!pickup)for(const [left,right] of [[.285,.421],[.904,.977]]){
      const margin=.006
      panel(shade(color,.54),p,left,right,.157,.879,.008)
      panel(shade(color,.92),p,left+margin,right-margin,.176,.853,.012)
    }
    for(const u of pickup?[.455,.963]:[.278,.433,.663,.899])panel(rubber,p,u,u+.004,0,.984,.014)
    panel(ink,p,0,1,.984,1,.005)
    panel(shade(color,1.3),p,0,1,0,.024,.021)
    b.box(ink,s*1.013,1.227,-2.146,.193,.054,.084)
    b.box(ink,s*1.127,1.433,-2.14,.085,.425,.17)
    b.box(steel,s*1.126,1.434,-2.049,.075,.384,.016)
    const windshield=(u,v,o)=>end(s,u,v,o)
    const lower=s<0?.075:.136
    panel(color,windshield,0,1,0,lower)
    panel(color,windshield,0,1,.889,1)
    panel(color,windshield,0,.049,lower,.889)
    panel(color,windshield,.951,1,lower,.889)
    if(s<0){
      seal(windshield,.048,.952,lower,.889,4,false)
      if(low)for(const u of [.091,.501])b.quad(rubber,windshield(u,.15,.014),windshield(u+.349,.244,.014),
        windshield(u+.349,.274,.014),windshield(u,.18,.014))
      if(!low)b.cabinCuts.push([b.idx.length,b.idx.length+36])
      b.box(ink,0,1.817,-1.992,.298,.078,.093)
    }else if(pickup){
      seal(windshield,.058,.942,lower,.889,5,false)
    }else{
      seal(windshield,.048,.472,lower,.889,5,false)
      seal(windshield,.528,.952,lower,.889,5,false)
      panel(color,windshield,.472,.528,lower,.889)
      panel(rubber,windshield,.495,.505,0,1,.008)
    }
  }

  // Rounded crown, rain gutters and longitudinal highlights on the pressed
  // ribs. Both the detailed and the street mesh follow this same profile.
  const hoops=[[-1,0],[-.961,.059],[-.832,.121],[-.642,.146],[0,.164],[.642,.146],[.832,.121],[.961,.059],[1,0]]
  const at=([u,h],v)=>[u*.872,cap+h,mix(-1.888+h*.96,(pickup?.461:2.193)-h*.93,v)]
  for(let i=1;i<hoops.length;i++) {
    const u=hoops[i-1],v=hoops[i]
    b.quad(color,at(u,0),at(u,1),at(v,1),at(v,0))
    for (const j of [0,1])b.quad(color,at([u[0],0],j),at([v[0],0],j),at(v,j),at(u,j))
    if(!low)for(let k=1;k<=6;k++){
      const n=k/7
      const bead=(p,t)=>[p[0]*.887,cap+p[1]+.011,mix(-1.888,pickup?.461:2.193,t)]
      b.quad(shade(color,1.14),bead(u,n-.004),bead(u,n+.004),bead(v,n+.004),bead(v,n-.004))
    }
  }
  for(const s of [-1,1]){
    const center=pickup?-.714:.151, length=pickup?2.36:4.104
    b.box(ink,s*.874,cap,center,.041,.035,length)
    b.box(shade(color,1.14),s*.883,cap+.018,center,.037,.021,length)
    const f=s<0?-2.371:pickup?.548:2.387
    b.quad(color,[-.821,sill-.067,f],[.821,sill-.067,f],end(s,1,0),end(s,0,0))
  }
  if(!low){
    const cut=b.idx.length
    b.box(0x282e2b,0,sill+.02,-1.946,1.719,.087,.367)
    const model=pickup?'pickup':'van'
    const eye=domesticEye(2,model)
    footwell(b,eye,model,.87,sill+.009,-2.19,pickup?.461:2.245,true)
    for(const side of [-1,1]){
      bucket(b,seatFrame(eye,false,side,model,true),0x2d3034,false,true)
      bucket(b,seatFrame(eye,true,side,model,true),0x2d3034,true,true)
      if(!pickup)bucket(b,{x:side*.42,y:.867,z:1.447},0x2d3034,true,true)
    }
    for(let i=0;i<12;i++){
      const q=(a,r)=>[-.421+Math.cos(a)*r,1.372+Math.sin(a)*r,-1.787+Math.sin(a)*.078]
      const a=i*Math.PI/6, d=(i+1)*Math.PI/6
      b.quad(rubber,q(a,.157),q(a,.131),q(d,.131),q(d,.157))
    }
    b.cabinCuts.push([cut,b.idx.length])
  }
  return windows
}

export function vanTrim(b,w,l,color,low,pickup=false) {
  function circle(mat,x,y,z,r,depth=0){
    const p=(i,t)=>[x+Math.cos(i*Math.PI/7)*t,y+Math.sin(i*Math.PI/7)*t,z]
    for(let i=0;i<14;i++)b.quad(mat,p(i,r),p(i+1,r),p(i+1,depth),p(i,depth))
  }
  for(const s of [-1,1]){
    const side=s*(w+.006)
    const rect=(c,y,z,h,d,offset=0)=>{
      const x=side+offset*s
      b.quad(c,[x,y-h*.5,z-d*.5],[x,y-h*.5,z+d*.5],[x,y+h*.5,z+d*.5],[x,y+h*.5,z-d*.5])
    }
    rect(shade(color,.47),1.079,pickup?-.865:0,.024,pickup?2.649:4.383)
    rect(shade(color,1.39),1.1,pickup?-.865:0,.024,pickup?2.649:4.37)
    for(const [z,y,h] of pickup?[[-1,.729,.77],[.451,.742,.745]]:[[-1.011,.747,.759],[-.25,.692,.871],[.758,.692,.871],[1.881,.759,.74]]){
      rect(ink,y,z,h,.016)
    }
    for(const z of [-1.175,pickup?.236:.587]) {
      rect(ink,1.015,z,.063,.272,.006)
      rect(steel,1.033,z,.021,.236,.01)
    }
    for(const z of pickup?[-2.149,-.887]:[-2.149,-.25,2.154])for(const y of [.563,.98])b.box(ink,side,y,z,.025,.071,.112)
    for (let i=0;i<6;i++)rect(shade(color,.41),.892+.027*i,-.674,.011,.142,.006)
    rect(0xea8b31,1.121,-1.06,.067,.067,.011)
    rect(0x282726,.613,-.659,.146,.119,.003)
    b.box(rubber,s*.925,.203,pickup?-.413:.518,.064,.222,.92)
    if(!pickup)b.box(ink,s*.722,.84,l-.029,.195,.38,.045)
    b.box(ink,s*.819,.444,-l+.009,.097,.192,.094)
    if(!pickup)b.box(ink,s*.876,.385,l-.017,.099,.156,.118)
    circle(rubber,.656*s,.821,-l-.018,.157)
    circle(steel,.656*s,.821,-l-.021,.141,.113)
    if(low) {
      circle(0xe6e1d7,.656*s,.821,-l-.026,.113)
      b.box(0xcb6833,.655*s,.589,-l-.023,.139,.064,.042)
      if(!pickup)b.box(0xb72d27,s*.722,.917,l,.14,.164,.045)
    }
    if(!low&&!pickup)for(const y of [.633,.969])b.box(ink,s*.815,y,l-.023,.102,.069,.096)
  }
  b.box(ink,0,.795,-l+.001,.769,.383,.045)
  for(let i=0;i<9;i++)b.box(0x47535a,-.319+i*.08,.807,-l-.021,.022,.346,.016)
  b.box(chrome,0,1.019,-l-.006,.271,.027,.02)
  if(pickup)return
  b.box(ink,0,.831,l-.011,.019,.55,.033)
  b.box(steel,-.073,.899,l,.083,.045,.04)
  b.box(ink,-.02,.593,l-.006,.652,.137,.039)
}
