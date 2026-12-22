import {bucket} from './upholstery.js'
import {commuters} from './chassis.js'
import {layout} from './seat-layout.js'
import {importInterior} from './import-shape.js'
import {armature} from './driver-hands.js'
import * as T from 'three'
import {Batch,shade} from '../render/mesh.js'
import {clamp} from '../life/math.js'
import {instruments} from './instruments.js'

const rubber=0x141619,ink=0x101215,black=0x08090a,metal=0xa9a89f,edge=0x72787c
const PI=Math.PI
const point=(x,y,r,a,z)=>[x+r*Math.cos(a),y+r*Math.sin(a),z]
function dial(b,x,y,z,sections,n=18){
  for(let i=0;i<n;i++){
    const a=2*PI*i/n,to=2*PI*(i+1)/n
    for(let j=1;j<sections.length;j++){
      const [r,d]=sections[j-1],[v,t,c]=sections[j]
      b.quad(c,point(x,y,r,a,z+d),point(x,y,r,to,z+d),point(x,y,v,to,z+t),point(x,y,v,a,z+t))
    }
  }
}
function bevel(b,col,x,y,z,w,h,d,r=.007){
  const u=w*.5,v=h*.5
  const p=[[-u+r,-v],[u-r,-v],[u,-v+r],[u,v-r],[u-r,v],[-u+r,v],[-u,v-r],[-u,-v+r]]
  const low=z-d*.5,high=z+d*.5
  for(let i=0;i<8;i++){
    const [a,t]=p[i],[e,f]=p[(i+1)%8]
    b.quad(i===4?shade(col,1.18):col,[x+a,y+t,low],[x+e,y+f,low],[x+e,y+f,high],[x+a,y+t,high])
  }
  for(const z1 of [low,high]){
    const q=i=>[p[i][0]+x,p[i][1]+y,z1]
    b.quad(col,q(0),q(1),q(4),q(5))
    b.quad(col,q(1),q(2),q(3),q(4))
    b.quad(col,q(5),q(6),q(7),q(0))
  }
}

function handle(b,x,y,z,w,h){
  bevel(b,rubber,x,y,z,w,h,.018,.006)
  bevel(b,0x353639,x,y,z+.01,w-.008,h-.007,.013,.004)
  b.box(edge,x,y+.002,z+.019,w*.64,.003,.004)
}

function vent(b,x,y,z,w,h){
  bevel(b,ink,x,y,z,w,h,.025,.008)
  bevel(b,black,x,y,z+.011,w-.011,h-.011,.009,.006)
  for(let j=-2;j<=2;j++){
    const yy=y+j*h*.146
    b.box(0x484749,x,yy,z+.016,w-.018,.004,.014)
    b.box(0x787777,x,yy+.0014,z+.022,w-.018,.0011,.003)
  }
  b.box(edge,x,y,z+.026,.024,.007,.012)
}
function consoleTrim(b,skin,x,y,z,w){
  const {upper,lower,accent,old}=skin
  // The deep horizontal scuttle meets the lower windscreen seal.
  bevel(b,lower,0,y-.206,z-.104,w*2,.43,.13,.016)
  bevel(b,upper,0,y-.008,z-.178,w*2,.064,.271,.022)
  b.box(0x080c0f,0,y+.024,z-.143,w*1.41,.006,.04)
  for(let i=0;i<33;i++)b.box(upper,(i-16)*.035,y+.027,z-.143,.007,.004,.041)
  bevel(b,upper,0,y-.035,z-.063,w*2,.083,.06,.009)
  b.box(accent,0,y-.073,z-.024,w*1.94,.008,.005)
  for(const s of [-1,1]) {
    const unit=s*.066
    vent(b,unit,y-.093,z+.045,.118,.053)
    vent(b,s*(w-.084),y-.003,z+.051,.122,.066)
  }
  // Instrument pod and visor following the slight slope of the dash.
  const k=.443
  bevel(b,rubber,x,y,z-.076,k+.046,.214,.132,.029)
  bevel(b,0x343338,x,y+.098,z-.058,k+.052,.03,.175,.013)
  bevel(b,ink,x,y,z-.018,k+.016,.188,.034,.014)
  b.box(edge,x,y-.088,z+.005,k-.003,.003,.004)
  const frame=skin.imported?skin.accent:old?0x504b3f:0x333d48
  for(const s of [-1,1])
    bevel(b,frame,x+s*.231,y,z+.006,.009,.161,.014,.003)
  bevel(b,0x25272a,0,y+.003,z-.019,.305,.123,.119,.022)
  bevel(b,skin.cab?0x694024:ink,0,y+.004,z+.031,.263,.083,.016,.009)
  b.box(accent,0,y+.045,z+.041,.245,.002,.003)
  if(skin.imported){
    // Integrated climate control, seat heating and narrow ambient lighting.
    // The top strip is split at the hazard switch.
    const executive=skin.imported==='importLux'
    const light=executive?0xb7d2e7:skin.accent
    for(const s of [-1,1]){
      bevel(b,skin.lower,s*.169,y-.014,z+.036,.031,.123,.023,.009)
      b.box(light,s*.169,y+.024,z+.051,.016,.005,.006)
      for(let j=0;j<3;j++){
        const py=y-.006-j*.024
        b.box(ink,s*.168,py,z+.05,.024,.021,.005)
        b.box(j===1?light:edge,s*.168,py+.001,z+.054,.013,.002,.003)
      }
      b.box(light,s*.081,y+.056,z+.037,.131,.003,.008)
    }
    b.quad(0xd2352b,[-.011,y+.053,z+.042],[.011,y+.053,z+.042],[0,y+.069,z+.042],[0,y+.069,z+.042])
    if(executive){
      b.box(0x926651,.419,y-.004,z+.053,.412,.043,.005)
      for(let i=0;i<6;i++)b.box(i%2?0x614335:0x83533a,.419,y-.019+i*.006,z+.057,.409,.0015,.004)
      b.box(light,.419,y+.021,z+.057,.415,.003,.005)
    }
  }
  // Receiver and climate controls.
  bevel(b,0x13181c,0,y-.184,z+.024,.314,.118,.031,.011)
  b.box(0x242729,0,y-.145,z+.041,.204,.014,.004)
  b.box(black,0,y-.144,z+.044,.193,.008,.003)
  b.box(metal,0,y-.139,z+.045,.191,.0017,.002)
  for(const s of [-1,1]){
    dial(b,s*.124,y-.166,z+.04,[[.025,0],[.022,.014,edge],[.019,.016,black],[0,.018,0x373c41]])
    b.box(metal,s*.124,y-.154,z+.059,.0024,.008,.002)
    handle(b,s*.109,y-.201,z+.046,.051,.019)
    b.box(rubber,s*.046,y-.221,z+.049,.014,.018,.014)
    b.box(edge,s*.046,y-.219,z+.057,.01,.004,.003)
  }
  // Glove compartment, above-knee pad, handle and a small key barrel.
  bevel(b,skin.old?accent:lower,.386,y-.039,z+.021,.42,.12,.046,.017)
  bevel(b,0x171b1e,.393,y-.051,z+.046,.143,.024,.009,.007)
  b.box(edge,.385,y-.048,z+.051,.094,.009,.008)
  dial(b,.441,y-.052,z+.053,[[.008,0],[.007,.003,metal],[0,.004,0x3e4544]],10)
  b.box(chromium(skin),.39,y+.011,z+.047,.367,.002,.004)
  for(const s of [-1,1]){
    const cx=x+.2*s
    b.box(0x202426,cx,y-.122,z+.046,.153,.022,.029)
    b.box(ink,cx+.056*s,y-.122,z+.048,.052,.034,.044)
    for(let i=0;i<3;i++)b.box(metal,cx+s*(.047+.007*i),y-.122,z+.071,.002,.021,.002)
  }
}
const chromium=skin=>skin.old?0xb3a38e:0x858b90

function wheel(skin,mat){
  const b=new Batch(),rim=skin.old?.0145:.018
  const r=.181
  const ring=[]
  for(let i=0;i<=10;i++)ring.push([r+rim*Math.cos(i*PI*.2),rim*Math.sin(i*PI*.2),i===2?0x3a3938:0x212123])
  dial(b,0,0,0,ring,48)
  for(let i=0;i<72;i++){
    const a=i*PI/36
    const base=skin.old?0x73665b:0x616163
    b.quad(base,point(0,0,.172,a,.0117),point(0,0,.175,a,.014),
      point(0,0,.175,a+.029,.014),point(0,0,.172,a+.029,.0117))
  }
  for(const s of [-1,1]){
    const q=(u,v,d)=>[s*u,v-.015,d]
    const profile=(c,y,h,d)=>b.quad(c,q(.039,y,d),q(.169,y+.024,d-.006),q(.176,y+.024+h*.61,d-.006),q(.041,y+h,d))
    profile(rubber,-.035,.069,.004)
    profile(chromium(skin),-.026,.044,.006)
    profile(0x34373a,-.017,.03,.008)
    if(!skin.old){
      bevel(b,0x34383b,s*.102,.004,.012,.046,.032,.013)
      b.box(edge,s*.102,.004,.02,.025,.004,.002)
    }
  }
  if(!skin.old)b.quad(0x52565c,[-.042,-.028,.002],[-.016,-.174,.001],[.016,-.174,.001],[.042,-.028,.002])
  dial(b,0,0,-.116,[[.039,0],[.044,.092,0x27272c],[.042,.119,black],[.013,.126,edge]],24)
  bevel(b,skin.old?0x222326:0x303238,0,-.009,.019,.157,.093,.04,.021)
  bevel(b,0x181b1e,0,-.008,.041,.14,.071,.016,.017)
  dial(b,0,0,.052,[[.023,0],[.021,.001,chromium(skin)],[.018,.002,black],[0,.004,skin.old?0x73161a:0x184463]])
  if(skin.imported){
    const flipped=skin.imported==='importSuv'||skin.imported==='importSedan'
    const u=flipped?-1:1
    for(const s of [-1,1]){
      b.quad(metal,[0,u*.011,.057],[s*.016,u*-.005,.057],[s*.009,u*-.005,.057],[0,u*.004,.057])
      b.quad(skin.accent,[s*.059,-.023,.022],[s*.139,-.004,.012],[s*.139,-.001,.012],[s*.059,-.016,.022])
      for(let i=0;i<3;i++)b.box(0x969da5,s*(.092+i*.01),.014,.024,.006,.003,.003)
    }
  }else for(const s of [-1,1])b.quad(0xceccc4,[0,.012,.057],[s*.011,0,.057],[s*.009,-.005,.057],[0,.005,.057])
  const rotor=new T.Mesh(b.geometry(),mat)
  rotor.userData.gripRadius=r
  const base=new T.Group()
  base.rotation.x=-.324
  base.add(rotor)
  return {base,rotor}
}

function cabinWalls(b,skin,x,y,z,w,shape,seats){
  const {upper,lower,accent,van}=skin
  const floor=seats[0].floor, length=seats[1]?seats[1].z+1.236-seats[0].z:1.47
  b.box(0x17191b,0,floor-.023,seats[0].z-.899+length*.5,w*2,.046,length)
  b.box(lower,0,(floor+y)/2,seats[0].z-.869,2*w,y-floor,.066)
  b.box(lower,0,(floor+y)/2,seats[0].z-.93+length,2*w,y-floor,.066)
  b.box(0x25282c,0,y-.416,z+.471,.271,.247,1.103)
  // Tunnel, shifter gaiter and handbrake lever.
  bevel(b,rubber,0,y-.316,z+.362,.244,.068,.258,.019)
  for(let i=0;i<5;i++)bevel(b,i%2?0x363739:0x26282a,0,y-.267+i*.01,z+.37,
    .153-i*.023,.011,.179-i*.024,.004)
  b.cylinder(edge,0,y-.177,z+.37,.009,.121,.008,12)
  b.cylinder(0x171719,0,y-.119,z+.37,.022,.042,.034,14)
  b.cylinder(0x3e3b39,0,y-.092,z+.37,.034,.013,.027,14)
  b.box(metal,0,y-.085,z+.37,.035,.002,.003)
  for(let j=-1;j<2;j++)b.box(metal,j*.015,y-.085,z+.37,.002,.002,.019)
  b.box(ink,-.052,y-.261,z+.672,.038,.047,.246)
  b.box(edge,-.052,y-.263,z+.547,.019,.02,.018)
  for(const s of [-1,1]){
    const side=s*(w-.011)
    b.box(lower,side,y-.263,z+.669,.085,.399,1.592)
    b.box(ink,side,y-.075,z+.669,.093,.043,1.55)
    b.box(accent,side-s*.049,y-.148,z+.669,.017,.087,1.34)
    b.box(upper,side-s*.074,y-.23,z+.629,.076,.064,.527)
    b.box(rubber,side-s*.062,y-.139,z+.431,.025,.054,.184)
    b.box(metal,side-s*.078,y-.132,z+.429,.017,.018,.135)
    b.box(lower,side,(floor+y-.18)*.5,seats[0].z-.899+length*.5,.087,y-.18-floor,length)
    for(const p of seats){
      const rear=p!==seats[0],lift=skin.cab&&s<0&&!rear?.034:0
      bucket(b,{...p,x:s*Math.abs(p.x),lift},skin.seat,rear,skin.large,true,skin.piping)
    }
  }
  // Interior A-pillar lining follows each model's actual opening.
  const wind=shape.userData.windows.find(p=>p.bit===4).corners
  for(const s of [-1,1]){
    const [lo,hi]=s<0?[wind[0],wind[3]]:[wind[1],wind[2]]
    const d=van?.085:.065
    const pt=(a,k,h=0)=>[a[0]+s*k,a[1]+h,a[2]+.025+(k>0?.052:0)]
    b.quad(0x353536,pt(lo,-.006,-.066),pt(hi,-.006,.033),pt(hi,d,.033),pt(lo,d,-.077))
    b.quad(rubber,pt(lo,-.016,-.061),pt(hi,-.016,.031),pt(hi,-.006,.031),pt(lo,-.006,-.062))
    const y=hi[1]+.029
    b.box(0x333334,s*.337,y,hi[2]+.074,.674,.046,.162)
    bevel(b,0x494647,s*.358,y-.016,hi[2]+.097,.476,.066,.059,.014)
    b.box(0x242425,s*.364,y-.043,hi[2]+.133,.383,.005,.007)
    b.box(metal,s*.504,y-.018,hi[2]+.133,.047,.018,.009)
  }
}

function dashboard(root,data,car,mount,mat,open){
  const skin={cab:!!car.cab,van:data.variant===2,old:data.variant===0||data.style==='cross'||data.variant===2}
  Object.assign(skin,skin.old?{upper:0x393435,lower:0x252528,accent:0x583929}:
    {upper:0x30363c,lower:0x1b1f26,accent:0x646a71})
  const imported=importInterior[data.style]
  if(imported)Object.assign(skin,imported,{old:false,imported:data.style})
  skin.large=data.variant===2||data.heavy
  if(data.style==='retro')skin.seat=0x58433a
  if(data.style==='executive')skin.seat=0x393332
  if(data.variant===3)skin.seat=0x283045
  if(data.style==='sport'||data.style==='importLux'||data.style==='importSuv')skin.piping=skin.accent
  if(data.variant===2)skin.accent=0x454947
  const [x,h,d]=mount
  const local=commuters[data.style]
  // Seat and eye coordinates remain fixed. On the compact cars use a
  // narrower door card and keep the open-door scuttle behind the glass.
  const y=open&&local?Math.min(h-.332,local.sill-.018):h-.332
  const z=open&&local?Math.max(d-.765,local.z0+.329):d-.765
  const w=local?Math.min(data.width-.137,.801):imported?data.width-.069:data.variant===2?.879:.801
  const b=new Batch()
  const seats=[layout(data,car,1,mount)]
  if(!data.heavy)seats.push(layout(data,car,2,mount))
  cabinWalls(b,skin,x,y,z,w,data.detailed,seats)
  consoleTrim(b,skin,x,y,z,w)
  if(open){
    const [x,y,z]=layout(data,car,0,mount).wheel
    b.box(ink,x,y-.045,z-.118,.065,.09,.241)
  }
  return {skin,y,z,x,h,d,panels:b.build(mat,root,false,true)}
}
export function boardingCabin(data,car,mount,mat){
  return dashboard(data.body,data,car,mount,mat,true).panels
}
export function driverSeat(root,data,car,mount,mat){
  const {skin,y,z,x,h,d,panels}=dashboard(root,data,car,mount,mat,false)
  const {base,rotor}=wheel(skin,mat)
  base.position.set(x,h-.355,d-.557)
  root.add(base)
  const hands=car.hired?null:armature(base,mat)
  const gauge=instruments(root,skin,x,y,z+.002,.408)
  function update(car,t,night,minutes,dt){
    rotor.rotation.z=car.hired?-clamp((data.steer||0)*2,-.63,.63):-clamp((car.wheelAngle||0)*4.7,-2.61,2.61)
    hands?.(rotor.rotation.z)
    gauge.update(car,t,night,minutes,dt)
  }
  return {wheel:rotor,gauge,hands,update,panels}
}
