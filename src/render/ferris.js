import * as T from 'three'
import {wheel,wheelAngle,wheelTicket,wheelLamps} from '../geo/wheel.js'
import {Wall,turn,tube} from './masonry.js'
import {DistrictBatch as Batch} from './district-batch.js'
import {canvasTexture,clamp} from './mesh.js'

const blue=0x4888b3,sky=0x92bed4,frame=0x214760,metal=0xa3a8a5
const lemon=0xf9cd3a,gold=0xd4a225,white=0xf4eee1,dark=0x343b3c
const {radius,axle,count,drop}=wheel
const floor=axle-radius-drop
const lit=()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const point=(a,r,d)=>[Math.sin(a)*r,-Math.cos(a)*r,d]
function own(mesh){
  mesh.userData.ownMaterial=true
  return mesh
}
function stationSigns(group,w){
  if(typeof document==='undefined')return
  const texture=canvasTexture(512,512,g=>{
    g.fillStyle='#ffcb22';g.fillRect(0,0,512,256)
    g.textAlign='center'
    g.fillStyle='#263441'
    g.font='900 83px "Roboto Condensed Variable",sans-serif'
    g.fillText('КАССА',256,93,460)
    g.fillRect(19,113,474,4)
    g.font='900 43px "Roboto Condensed Variable",sans-serif'
    g.fillText('КОЛЕСО ОБОЗРЕНИЯ',256,174,462)
    g.font='800 44px "Roboto Condensed Variable",sans-serif'
    g.fillText('БИЛЕТ   '+wheelTicket.price+' ₽',256,234,450)
    g.fillStyle='#ffefd6'
    g.fillRect(0,256,512,256)
    g.fillStyle='#214766'
    g.fillRect(8,264,496,62)
    g.fillStyle='#fef5da'
    g.font='900 43px "Roboto Condensed Variable",sans-serif'
    g.fillText('ЙОШКАР-ОЛА',256,311,434)
    g.fillStyle='#773426'
    g.fillText('С ВЫСОТЫ 40 МЕТРОВ',256,389,456)
    g.fillStyle='#263441'
    g.font='800 34px "Roboto Condensed Variable",sans-serif'
    g.fillText('18 КАБИН  •  ОДИН КРУГ',256,471,465)
  },false)
  const b=new Batch()
  function label(x,y,z,width,height,v,V){
    const l=x-width/2,r=x+width/2
    b.quad(0xffffff,w.point(l,y,z),w.point(r,y,z),w.point(r,y+height,z),w.point(l,y+height,z),[0,v,1,v,1,V,0,V])
  }
  label(4.8,2.38,9.78,2.62,.65,.774,.999)
  label(0,2.82,11.38,3.15,.84,.502,.774)
  label(5.68,1.571,9.757,.742,.417,.001,.498)
  own(b.build(new T.MeshLambertMaterial({map:texture,side:T.DoubleSide,emissive:0x261905}),group))
}
function arrival(w,group){
  // The head house is almost four metres above the bottom of the steps.
  const n=22
  for(let i=0;i<n;i++){
    const d=11.41-5.67*(i+.5)/n,y=floor*(i+1)/n
    w.box(0xabab9f,0,y-.094,d,3.18,.184,.266)
    w.rect(0x55544d,0,y-.018,d+.139,3.16,.037)
  }
  for(const sign of [-1,1]){
    const x=sign*1.57
    w.bar(blue,[x,.04,11.42],[x,floor-.137,5.74],.146)
    for(let i=0;i<=7;i++){
      const d=11.41-5.67*i/7,y=floor*i/7
      w.box(frame,x,y+.51,d,.063,1.139,.067)
    }
    for(const y of [.27,.58,1.08])w.bar(metal,[x,y,11.41],[x,floor+y,5.74],.031)
    w.box(blue,x,1.86,11.33,.102,3.72,.1)
    w.box(blue,x,4.78,5.88,.085,3.46,.096)
    w.bar(sky,[x,3.7,11.33],[x,6.42,5.88],.073)
    const outer=sign*1.62
    w.batch.quad(0xa06230,w.point(0,4.14,11.39),w.point(outer,3.71,11.39),
      w.point(outer,6.4,5.84),w.point(0,6.83,5.84))
  }
  // Old yellow ticket sign and glass-sided kiosk to the right of the steps.
  w.box(0x2d4556,0,3.235,11.337,3.32,.929,.067)
  w.box(blue,4.8,1.58,7.648,2.88,3.16,.181)
  w.box(0x405669,4.8,2.73,8.63,2.88,.741,2.081)
  for(const sign of [-1,1])w.box(blue,4.8+1.35*sign,1.59,8.6,.184,3.18,2.081)
  w.box(0xc5c5b7,4.8,.59,8.61,2.914,1.18,2.117)
  w.box(frame,4.8,3.13,8.6,3.245,.181,2.4)
  w.box(lemon,4.8,3.23,8.6,3.266,.088,2.41)
  w.rect(0x697f82,4.8,1.78,7.751,2.6,1.14)
  for(const y of [1.476,1.849,2.189]){
    w.box(0x675349,5.26,y,7.92,1.49,.052,.341)
    for(let i=0;i<8;i++){
      w.box([0xe7d8b8,0x596878,0x726150][i%3],4.72+i*.123,y+.138,7.98,.116,.21,.172)
    }
  }
  w.box(dark,4.243,1.468,9.028,.476,.35,.102)
  w.box(0x48433e,4.244,1.276,9.008,.118,.218,.16)
  w.box(0xcfc5ad,4.963,1.277,9.093,.326,.192,.268)
  w.box(dark,4.964,1.347,9.229,.234,.035,.021)
  w.box(0xe4d3b3,4.964,1.34,9.259,.167,.022,.126)
  for(let j=0;j<7;j++)w.rect(0x939789,4.8,2.33-j*.042,9.619,2.6,.026)
  const windows=new Batch()
  windows.quad(0x7697ac,w.point(3.49,1.219,9.67),w.point(6.11,1.219,9.67),
    w.point(6.11,2.375,9.67),w.point(3.49,2.375,9.67))
  own(windows.build(new T.MeshPhongMaterial({transparent:true,opacity:.34,
    vertexColors:true,side:T.DoubleSide,shininess:71,depthWrite:false}),group))
  w.box(0xd2cbb8,4.8,1.18,9.793,2.63,.092,.412)
  for(const u of [3.51,4.08,5.23,6.09])w.box(white,u,1.774,9.7,.06,1.17,.085)
  for(let x=3.63;x<6.12;x+=.288)w.rect(0xaaa18d,x,.53,9.672,.025,1.038)
  w.rect(0x25363b,4.76,1.313,9.706,.51,.221)
  w.box(0xafa694,4.76,1.29,9.72,.417,.093,.162)
  stationSigns(group,w)
}
export function wheelApron(g){
  const b=g.use('plaza'),w=new Wall(b,wheel.x,wheel.z,wheel.angle)
  const rect=(l,r,bottom,top,y,color)=>{
    const u=(r-l)/5.38,v=(top-bottom)/5.38
    b.quad(color,w.point(l,y,bottom),w.point(r,y,bottom),w.point(r,y,top),w.point(l,y,top),
      [0,0,u,0,u,v,0,v])
  }
  rect(-12.2,12.2,-6.8,14.95,-.023,0xd7c9b0)
  rect(-3.23,1.713,14.95,27.28,-.022,0xd7c9b0)
  for(const k of [-1,1])rect(k*2.7-.12,k*2.7+.12,5.79,14.88,-.018,0xa67b66)
}
function lampPair(w,group){
  const glass=new Batch()
  for(const [x,d] of wheelLamps){
    w.cylinder(frame,x,0,d,.173,.316,.13,6)
    w.cylinder(0x343839,x,.3,d,.076,2.92,.051,7)
    w.cylinder(frame,x,3.14,d,.118,.156,.208,7)
    glass.cylinder(0xffedcd,...w.point(x,3.296,d),.184,.462,.232,6)
    w.cylinder(frame,x,3.741,d,.308,.181,.019,7)
    for(const k of [-1,1])w.bar(dark,[x+k*.184,3.257,d],[x+k*.228,3.752,d],.027,3)
  }
  const bulb=own(glass.build(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),group,false,false))
  bulb.name='Фонари на площадке'
}
function structure(b,group,detail){
  const w=new Wall(b,wheel.x,wheel.z,wheel.angle)
  w.box(0xc4bcac,0,floor-.18,0,12.86,.267,11.67)
  w.box(0x416782,0,(floor-.32)*.5,0,12.68,floor-.32,11.54)
  w.box(frame,0,axle,.0,2.42,1.012,5.498)
  for(const side of [-1,1]){
    for(const sign of [-1,1]){
      const foot=sign*10.31,d=side*5.3
      w.box(0x948c80,foot,.398,d,1.718,.81,1.747)
      w.bar(blue,[foot,.62,d],[0,axle,side*2.41],.333,detail?7:4)
      if(!detail)continue
      w.box(frame,foot,.858,d,1.294,.126,1.414)
      w.bar(sky,[foot-.117,.76,d+side*.266],[-.117,axle,side*2.676],.054,4)
      for(const y of [2.28,7.23,14.4,20.78]){
        const t=y/axle
        w.bar(0x446084,[foot*(1-t),y,d-side*2.89*t],
          [foot*(1-t)-sign*.066,y+.144,d-side*2.89*t],.353)
      }
    }
    if(!detail)continue
    for(const y of [6.8,8.9]){
      const t=y/axle,d=side*(5.3-t*2.89),u=10.31*(1-t)
      w.bar(blue,[-u,y,d],[u,y,d],.084)
    }
    for(const sign of [-1,1]){
      w.bar(frame,[sign*7.26,6.8,side*4.44],[sign*4.63,8.9,side*4.16],.065)
      w.bar(frame,[sign*4.63,6.8,side*4.44],[sign*6.23,8.9,side*4.16],.065)
    }
    for(let i=0;i<=12;i++){
      const x=(i-6)*1.055
      w.box(0x617b88,x,(floor-.29)*.5,side*5.809,.098,floor-.32,.145)
      if(Math.abs(x)>1.55||side<0)w.box(blue,x,floor+.512,side*5.724,.05,1.057,.05)
    }
    for(let j=0;j<4;j++)for(const sign of [-1,1])
      w.box(sky,sign*3.976,floor+.131+j*.305,side*5.732,4.821,.036,.046)
    for(const sign of [-1,1])w.box(0xb9c9cc,sign*5.36,floor+.577,side*1.824,.074,1.17,3.7)
  }
  if(detail){
    arrival(w,group)
    lampPair(w,group)
    for(const sign of [-1,1]){
      for(let i=0;i<10;i++)w.rect(0x385972,sign*(1.9+i*.45),1.812,5.838,.046,3.457)
      w.rect(0x344452,sign*4.05,.26,5.86,4.52,.524)
      w.rect(0x7495a1,sign*4.05,3.222,5.87,4.52,.101)
    }
  }
}
function rotor(g,detail){
  const b=new Batch(),tubeAt=(a,b1,r,col=lemon,n=4)=>tube(b,col,a,b1,r,r,n)
  for(let i=0;i<count;i++){
    const a=turn*i/count,A=turn*(i+1)/count
    for(const sign of detail?[-1,1]:[1]){
      const d=sign*1.645
      tubeAt(point(a,radius,d),point(A,radius,d),detail?.079:.118)
      tubeAt(point(a,.51,d),point(a,radius,d),detail?.066:.091)
      if(detail){
        tubeAt(point(a,radius,d),point(A,radius*.817,d),.043,white)
        tubeAt(point(A,radius,d),point(a,radius*.817,d),.043,white)
        tubeAt(point(a,8.1,d),point(A,8.1,d),.05,gold)
        tubeAt(point(a,12.89,d),point(A,12.89,d),.048)
      }
    }
    if(detail){
      tubeAt(point(a,radius,-1.685),point(a,radius,1.685),.143,gold,6)
      tubeAt(point(a,radius*.882,-1.645),point(A,radius*.882,1.645),.045)
      tubeAt(point(a,radius*.882,1.645),point(A,radius*.882,-1.645),.045)
    }
  }
  const mesh=own(b.build(lit(),g,false,detail))
  mesh.name='Обод и спицы'
  return mesh
}

// A closed gondola hangs vertically from a horizontal pin. All 18 share the
// same geometry and upright local axes irrespective of the rotating support.
function cabins(root,detail){
  const solid=new Batch(),glass=new Batch()
  const corners=[[-.86,-1.22],[.86,-1.22],[1.09,-.914],[1.09,.914],
    [.86,1.22],[-.86,1.22],[-1.09,.914],[-1.09,-.914]]
  const panel=(m,c,a,b,low,high,x=1,X=1)=>{
    const at=(p,y,s)=>[p[0]*s,y,p[1]*s]
    m.quad(c,at(a,low,x),at(b,low,x),at(b,high,X),at(a,high,X),undefined,.83)
  }
  for(let i=0;i<8;i++){
    const a=corners[i],p=corners[(i+1)%8]
    panel(solid,lemon,a,p,-drop,-1.732,.83,1)
    panel(solid,white,a,p,-.349,-.191,1,.84)
    panel(detail?glass:solid,detail?0x79a5b2:0x354854,a,p,-1.732,-.349)
    if(detail){
      const offset=[a[0]+(p[0]-a[0])*.073,a[1]+(p[1]-a[1])*.073]
      panel(solid,white,a,offset,-1.735,-.33,1.005,1.005)
      panel(solid,white,a,p,-1.771,-1.69,1.008,1.008)
      panel(solid,0x293d43,a,p,-.445,-.358,1.006,1.006)
    }
  }
  solid.box(gold,0,-drop-.054,0,1.772,.108,1.969)
  if(detail){
    solid.box(gold,0,-.175,0,1.76,.107,1.914)
    solid.box(0x694926,0,-drop+.016,0,1.711,.033,1.928)
    solid.box(frame,0,-.096,0,.526,.19,1.36)
    for(const sign of [-1,1]){
      solid.box(white,sign*1.091,-1.063,0,.068,1.363,.048)
      solid.box(0x434748,sign*.67,-1.99,0,.392,.574,1.535)
      solid.box(0x8e6945,sign*.67,-1.694,0,.43,.037,1.555)
      solid.box(0x553826,sign*.886,-1.47,0,.066,.551,1.574)
    }
  }
  const instance=(batch,mat,name)=>{
    const m=own(new T.InstancedMesh(batch.geometry(),mat,count))
    m.name=name
    m.boundingSphere=new T.Sphere(new T.Vector3(),radius+3.56)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(m)
    return m
  }
  const bodies=instance(solid,lit(),'Кабины')
  const panes=detail&&instance(glass,new T.MeshPhongMaterial({side:T.DoubleSide,
    vertexColors:true,transparent:true,opacity:.43,depthWrite:false,shininess:71,
    specular:0x80969b}),'Стёкла кабин')
  const m=new T.Matrix4()
  return (time,pass)=>{
    let n=0
    for(let i=0;i<count;i++){
      const a=wheelAngle(time,i)
      m.makeTranslation(Math.sin(a)*radius,-Math.cos(a)*radius,0)
      bodies.setMatrixAt(i,m)
      if(panes&&(!pass||i!==pass.index))panes.setMatrixAt(n++,m)
    }
    bodies.instanceMatrix.needsUpdate=true
    if(panes){panes.count=n;panes.instanceMatrix.needsUpdate=true}
  }
}

// Thin strips form the programmable mesh shown on the wheel face.
// Stabilise the luminous motif in world space while the truss turns.
function wheelLights(parent,detail){
  const n=detail?54:36,rings=detail?12:6
  const mesh=new Batch(),samples=[]
  const width=detail?.102:.158
  const add=(a,r)=>samples.push([a,r/radius])
  for(let i=0;i<n;i++){
    const a=turn*i/n,A=turn*(i+1)/n
    const d=1.793
    for(let j=0;j<rings;j++){
      const lo=.89+(radius-1.42)*j/rings,hi=lo+(radius-1.42)/rings
      const x=Math.cos(a)*width*.5,y=Math.sin(a)*width*.5
      const shifted=(r,k)=>{
        const p=point(a,r,d)
        p[0]+=k*x;p[1]+=k*y
        return p
      }
      mesh.quad(white,shifted(lo,-1),shifted(hi,-1),shifted(hi,1),shifted(lo,1))
      add(a,(lo+hi)*.5)
      mesh.quad(white,point(a,hi-width,d),point(A,hi-width,d),point(A,hi,d),point(a,hi,d))
      add((a+A)*.5,hi)
    }
  }
  for(let i=0;i<count;i++){
    const a=turn*i/count,A=turn*(i+2)/count
    mesh.quad(white,point(a,radius-width,1.805),point(A,radius-width,1.805),
      point(A,radius,1.805),point(a,radius,1.805))
    add((a+A)*.5,radius)
  }
  const lamp=own(mesh.build(new T.MeshBasicMaterial({vertexColors:true,
    side:T.DoubleSide,toneMapped:false}),parent,false,false))
  lamp.name='Световое панно'
  const color=lamp.geometry.getAttribute('color')
  color.setUsage(T.DynamicDrawUsage)
  const rgb=color.array
  let previous=-Infinity
  return (minutes,time,spin)=>{
    const hr=minutes/60
    const amount=Math.max(clamp((hr-16.5)*.81,0,1),clamp((7.74-hr)*1.37,0,1))
    lamp.visible=amount>0
    if(!lamp.visible||Math.abs(time-previous)<(detail?.084:.226))return
    previous=time
    for(let i=0;i<samples.length;i++){
      const [a,r]=samples[i]
      const angle=a+spin
      const petal=Math.pow(Math.abs(Math.cos(angle*4)),1.5)
      const wave=Math.sin(time*.784+r*4.6)
      const rim=r>.926
      const rose=r<.174||Math.abs(r-(.438+.222*petal+wave*.048))<.055
      const red=rose?255:rim?211:64+40*wave
      const green=rose?18:rim?241:138+71*wave
      const blue=rose?34:255
      for(let j=0;j<4;j++){
        const at=i*12+j*3
        rgb[at]=red*amount;rgb[at+1]=green*amount;rgb[at+2]=blue*amount
      }
    }
    color.needsUpdate=true
  }
}
function build(batch,group,detail){
  structure(batch,group,detail)
  const parts=new T.Group()
  parts.position.set(wheel.x,axle,wheel.z)
  parts.rotation.y=-wheel.angle
  group.add(parts)
  const rim=rotor(parts,detail)
  const updateCabins=cabins(parts,detail),lights=wheelLights(rim,detail)
  const update=(minutes,seconds,player)=>{
    rim.rotation.z=wheelAngle(seconds)
    const pass=player?.wheelPass
    updateCabins(seconds,pass&&seconds>=pass.start&&seconds<pass.end?pass:null)
    lights(minutes,seconds,rim.rotation.z)
  }
  update(720,0,null)
  return update
}
export function ferris(batch,world,group){return build(batch,group,true)}
export function distantFerris(batch,world,group){return build(batch,group,false)}
