import * as T from 'three'
import {DistrictBatch} from './district-batch.js'
import {Wall,lathe,oval,tube,gold,turn} from './masonry.js'
import {gallery,shutters,offsets,clockPhase,trackLength,march,clockPoint,doorMotion} from '../geo/clock.js'

const bronze=0x594336,iron=0x251d1b,cream=0xf5dfb6,ivory=0xffeed9,trim=0xe6b140
const colors=[
  [0x9b273a,0x2995bf],[0x5e7939,0xa44c2d],[0x255ea2,0xec8b26],
  [0x257aac,0x8e3233],[0xd09728,0x544d34],[0x20435c,0x4c8489],
  [0xa54233,0xea9d2f],[0xd0792d,0x8b2a25],[0x477727,0x7d3b26],
  [0x8a2c31,0xb7af81],[0xd6ac38,0x467796],[0xad2835,0x809750],[0x44413b,0x645033]
]

// Each rigid clock part has one parent bone and unit weight. The four doors
// cost one draw call. All thirteen pedestals, limbs and metal leaves share
// another call which is only submitted during a visible cycle.
function mechanism(group,name){
  const batch=new DistrictBatch(),bones=[],ends=[]
  const f=new Wall(batch,0,0,0)
  function part(subject,draw,parent=null){
    const bone=new T.Bone()
    bone.name=subject
    if(parent)parent.add(bone)
    bones.push(bone)
    draw(f)
    ends.push(batch.count)
    return bone
  }
  function finish(){
    const geometry=batch.geometry()
    const joints=new Uint8Array(batch.count*4),weights=new Uint8Array(joints.length)
    let id=0
    for(let i=0;i<batch.count;i++){
      while(i>=ends[id])id++
      joints[4*i]=id;weights[4*i]=255
    }
    geometry.setAttribute('skinIndex',new T.BufferAttribute(joints,4))
    geometry.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
    const material=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,
      specular:0x684d29,emissive:0x190f08,shininess:16})
    const body=new T.SkinnedMesh(geometry,material)
    for(const bone of bones)if(!bone.parent)body.add(bone)
    body.bind(new T.Skeleton(bones))
    body.position.set(gallery.x,gallery.floor,gallery.z)
    body.rotation.y=-gallery.angle
    body.boundingSphere=new T.Sphere(new T.Vector3(1,.82,0),14.7)
    body.name=name
    body.userData.ownMaterial=true
    geometry.addEventListener('dispose',()=>body.skeleton.dispose())
    group.add(body)
    return body
  }
  return {part,finish}
}

function leaf(w,k,r){
  const h=1.437,top=u=>h+Math.sqrt(Math.max(0,r*r-(r-u)**2))
  const p=(u,y,v)=>w.point(-k*u,y,v)
  const n=9
  for(let j=0;j<n;j++){
    const a=j*r/n,b=(j+1)*r/n
    w.batch.quad(0x51331f,p(a,.014,0),p(b,.014,0),p(b,top(b),0),p(a,top(a),0),undefined,.64)
    w.batch.quad(0x8b6535,p(a,top(a),-.051),p(b,top(b),-.051),p(b,top(b),0),p(a,top(a),0))
  }
  for(const a of [0,r]){
    w.box(bronze,-k*a,top(a)*.5,-.029,.032,top(a),.067)
  }
  // The brass crosses stand proud of the dark timber grid.
  for(let i=0;i<3;i++)for(let j=0;j<7;j++){
    const x=(i+.5)*r/3,y=.232+.337*j
    if(y+.135>top(x-.131))continue
    for(const s of [-1,1]){
      const color=s===1?0xe8b755:0x9c722d
      const d=s*.016
      w.rect(color,-k*x,y,d,.298,.14)
      w.rect(color,-k*x,y,d+s*.002,.161,.283)
      if(s===1)w.rect(0xffe491,-k*x,y+.129,d+.004,.16,.026)
    }
  }
  for(const y of [.22,1.235])w.cylinder(iron,0,y,0,.053,.213,.053,6)
}

function face(f,x,y,z,id){
  const skin=id===12?0x9d6949:id%3===0?0xf0bc8d:0xcb8652
  const hair=[0x654130,0x492c1b,0xb9a382,0x713925,0x35291f][id%5]
  const low=id===12
  const q=(a,b,c)=>[x+a,y+(low?-.057:0)+b,z+c]
  f.cylinder(skin,x,y-.176,z,.067,.123,.069,5)
  oval(f,skin,...q(0,0,0),.109,.145,.105,7)
  oval(f,hair,...q(-.048,.017,-.022),.111,.141,.113,7)
  oval(f,hair,...q(.009,.108,0),.092,.056,.097,6)
  if(id!==3&&id!==4){
    lathe(f,hair,...q(.034,-.121,.031),[[0,.047,.061],[-.084,.017,.024,.027,.009],
      [.021,.089,.073],[.059,.087,.081]],6)
  }
  const p=q(.096,low?-.056:-.011,.052)
  f.box(skin,...p,.044,.052,.041)
  for(const k of [-1,1]){
    const v=q(.084-k*.029,low?-.027:.022,.048+k*.032)
    f.box(0x453123,...v,.016,.018,.02)
  }
}
function cloth(f,x,y,z,r,h,id){
  const [dress,cape]=colors[id]
  const wide=id===0
  lathe(f,dress,x,y,z,[[0,r*1.16,r*.961],[.037,r*1.05,r*.971],[h*.47,r*.749,r*.718,-.03,.024],
    [h*.674,r*.688,r*.718],[h*.903,r*.792,r*.758],[h,.112,.094]],10)
  const point=(a,t,d)=>f.point(x+Math.cos(a)*r*d,y+t*h,z+Math.sin(a)*r*d)
  for(let j=0;j<9;j++){
    const a=turn*j/9+.31
    f.batch.quad(dress,point(a-.138,.02,1.057),point(a,.028,1.17),
      point(a+.121,.622,.71),point(a+.023,.566,.758),undefined,.53)
  }
  // A separate cast mantle lies over the robe with a contrasting hem.
  for(let i=0;i<6;i++){
    const a=i/6*Math.PI+.53,b=(i+1)/6*Math.PI+.53
    const end=v=>wide?.046:.126+.107*Math.cos(v)
    f.batch.quad(cape,point(a,end(a),1.21),point(b,end(b),1.21),point(b,.504,.88),point(a,.504,.88),undefined,.71)
    f.batch.quad(cape,point(a,.504,.88),point(b,.504,.88),point(b,.965,.857),point(a,.965,.857))
    f.batch.quad(trim,point(a,end(a),1.231),point(b,end(b),1.231),point(b,end(b)+.021,1.235),point(a,end(a)+.021,1.235))
  }
  f.cylinder(trim,x,y+h*.626,z,r*.821,.032,r*.829,9)
}
function rod(f,c,a,b,r,t,n=5){
  tube(f.batch,c,f.point(...a),f.point(...b),r,t,n)
}
function palm(f,x,y,z){
  const root=[x,y,z]
  const tips=[-.27,-.11,.066,.204]
  for(const d of tips){
    const len=.521-Math.abs(d)*.62
    const tip=[x+d,y+len,z]
    f.bar(0xa78836,root,tip,.01,4)
    for(let i=1;i<5;i++){
      const u=x+d*i/5,v=y+len*i/5
      const a=[u,v,z],b=[u+d*.25,v+len*.25,z]
      const tint=i<3?0x799545:0xccbf62
      f.batch.quad(tint,a,[u+.074,v+.09,z+.02],b,[u-.079,v+.094,z-.025])
    }
  }
}
function movingArm(f,id){
  const tint=colors[id][1]
  const high=id===4||id===6||id===8||id===10
  const bent=id===0||id===1||id===7
  const x=high?.048:bent?.18:.074
  const y=high?.024:bent?-.19:-.239
  const end=high?[.149,.287,.019]:bent?[.417,-.096,-.024]:[.228,-.258,.015]
  rod(f,tint,[0,0,0],[x,y,.013],.076,.086)
  rod(f,tint,[x,y,.013],end,.087,.056)
  oval(f,0xd89865,...end,.068,.071,.061,5)
  if(high)palm(f,...end)
  if(id===1)rod(f,0xe9a76e,end,[.549,-.054,-.031],.031,.02)
  if(id===2)for(let k=-1;k<=1;k++){
    const a=.227+.043*k
    f.ring(gold,a,-.345,.055,.039,.025,7)
    f.bar(gold,[a,-.345,.049],[a-.043,-.489,.049],.012,4)
    f.rect(gold,a-.023,-.479,.048,.048,.042)
  }
  if(id===3)rod(f,cream,[.101,-.446,.023],[.376,-.153,.038],.045,.045,7)
  if(id===12){
    rod(f,0x835630,[.216,-.287,.014],[.247,-.429,.019],.024,.071,7)
    oval(f,0x9e713c,.25,-.437,.027,.093,.092,.084,7)
  }
}
function mount(f){
  const grey=0xd6d2c8,shadow=0x937d6d
  oval(f,grey,0,.741,0,.559,.207,.185,10)
  rod(f,grey,[.36,.669,0],[.568,1.087,0],.193,.086,8)
  oval(f,grey,.66,1.057,0,.164,.143,.092,8)
  oval(f,shadow,.778,.987,0,.101,.076,.084,6)
  for(const side of [-1,1]){
    const d=side*.098
    rod(f,grey,[.592,1.148,d*.34],[.512,1.357,d],.046,.009,5)
    oval(f,iron,.697,1.097,d*.83,.017,.014,.014,5)
    for(const x of [-.346,.345]){
      const a=[x,.693,d],c=[x+d*.5,.405,d],b=[x+Math.sign(x)*d,.139,d]
      rod(f,grey,a,c,.078,.051,5)
      rod(f,grey,c,b,.048,.036,5)
      f.cylinder(bronze,b[0],.092,b[2],.067,.096,.043,5)
    }
    f.bar(0x7f4921,[.711,1.057,d],[.278,.927,d*1.68],.013,4)
    f.bar(0x8d5721,[.712,1.047,d],[.587,1.159,d*.58],.014,4)
  }
  rod(f,shadow,[-.464,.788,0],[-.731,.352,-.01],.041,.014)
  oval(f,bronze,-.738,.323,-.012,.037,.082,.043,6)
  cloth(f,-.039,.589,0,.243,.914,0)
  face(f,.027,1.589,0,0)
  rod(f,0x2d8199,[-.179,.855,.174],[.097,.664,.218],.112,.099)
  rod(f,0xa42b30,[.108,.663,.222],[.093,.361,.226],.076,.041)
  oval(f,0xe7b485,.126,.343,.231,.063,.037,.042,6)
}
function figure(f,id){
  const rider=id===0
  const dark=id===12
  const r=rider?.799:.359
  lathe(f,0x938a83,0,0,0,[[0,r,.272],[.081,r*.929,.259],[.121,.018,.017]],8)
  if(rider)return mount(f)
  for(const k of [-1,1])oval(f,bronze,k*.144,.144,k*.096,.119,.052,.063,5)
  cloth(f,0,.159,0,.198,dark?1.006:1.101,id)
  face(f,dark?.119:.044,dark?1.322:1.378,.019,id)
  const elbow=[.003,.867,-.178]
  rod(f,colors[id][0],[0,1.164,-.127],elbow,.084,.093)
  rod(f,colors[id][0],elbow,[.206,.947,.044],.093,.045)
  oval(f,0xd19364,.209,.946,.044,.051,.056,.057,5)
}

function figures(group){
  const rig=mechanism(group,'Часы · процессия')
  const wheels=offsets.map((lag,id)=>{
    const base=rig.part('Платформа '+id,f=>figure(f,id))
    const arm=rig.part('Рычаг '+id,f=>movingArm(f,id),base)
    return {base,arm,id,lag}
  })
  const body=rig.finish()
  for(const {arm,id} of wheels)arm.position.set(id===0?.092:0,id===0?1.435:id===12?1.106:1.184,id===0?.146:.154)
  return function roll(distance){
    body.visible=distance!=null
    if(!body.visible)return
    for(const {base,arm,lag,id} of wheels){
      const s=distance-lag
      const pose=clockPoint(Math.max(-1.783,Math.min(trackLength+1.94,s)))
      base.position.set(pose.u,0,pose.d)
      base.rotation.y=-pose.yaw
      const visible=s>(id?-.94:-1.783)&&s<trackLength+(id?.91:1.94)
      base.scale.setScalar(visible?1:0)
      arm.rotation.z=Math.sin(s*3.54+id*.147)*(id===12?.017:id===4||id===8?.271:.109)
    }
  }
}

export function procession(group){
  const doors=mechanism(group,'Часы · створки')
  const leaves=[]
  for(const [i,p] of shutters.entries())for(const k of [-1,1]){
    const q=doors.part('Створка '+i+' '+k,w=>leaf(w,k,p.r-.018))
    leaves.push({q,k,p,i})
  }
  doors.finish()
  for(const {q,p,k} of leaves){
    q.position.set(p.u+k*(p.r-.023)*Math.cos(p.angle)-Math.sin(p.angle)*.037,.003,
      p.d+k*(p.r-.023)*Math.sin(p.angle)+Math.cos(p.angle)*.037)
  }
  let roll=null
  return (minutes,player)=>{
    const near=player&&Math.hypot(player.x-gallery.x,player.z-gallery.z)<174
    const phase=near?clockPhase(minutes):-1
    for(const {p,q,i,k} of leaves)q.rotation.y=-p.angle+k*2.311*doorMotion(phase,i)
    if(!roll&&phase>=0)roll=figures(group)
    roll?.(march(phase))
  }
}
