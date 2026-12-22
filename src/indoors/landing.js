import {PointLight,Mesh,MeshLambertMaterial,BufferGeometry,Float32BufferAttribute,Color} from 'three'
import {lamps,shade} from './light.js'
import {tenants} from './graphics.js'
import {sign,shadows} from './finish.js'
import {stairwell} from './stair.js'
import {lift} from './lift.js'

const iron=0x32383b,white=0xe6e1d7,steel=0x8e9697,rail=0x394449
const width=11.32,lane=1.752
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi))

export function residence(d,t={}){
  const b=d.b
  const mirny=b.addr==='бульвар Ураева, 4',marble=!!b.kirov
  const floors=clamp(Math.round(b.levels||b.h/3.15)||1,1,32)
  // The ten-level OSM outline includes the plant level at Uraeva 4.
  const levels=mirny||marble?9:d.lobbyFloors??t.levels??floors
  const floor=clamp(t.floor||1,1,levels)
  const hasLift=t.hasLift??(levels>=6)
  return {...t,levels,floor,hasLift,marble,mirny}
}

export function homePlan(door,tenant){
  const t=residence(door,tenant)
  const shared=t.floor===1&&door.opposite?.opposite===door
  const depth=shared?Math.hypot(door.porch.x-door.opposite.porch.x,door.porch.z-door.opposite.porch.z):9.967
  return {width,depth,height:t.marble?3.088:t.mirny?3.037:3.069}
}

function tiles(room,home){
  const {depth:d}=room,half=d*.5
  const positions=[],colors=[],tint=new Color()
  function quad(x,X,z,Z,a,b){
    positions.push(x,0,z, x,0,Z, X,0,Z, x,0,z, X,0,Z, X,0,z)
    for(const c of [a,b]){
      const {r,g,b:B}=tint.set(c)
      for(let i=0;i<3;i++)colors.push(r,g,B)
    }
  }
  const pitch=home.marble?.439:.402
  const n=Math.round(2*lane/pitch),m=Math.ceil(d/pitch)
  const classic=[0xb2a796,0xbeb39d,0xc0ad9a,0xcdc0ae],modern=[0xafa599,0xe3d7c2,0xdacbba,0x64584d]
  const tones=home.marble?modern:classic
  room.kit.box(0x736d69,0,-.061,0,2*lane,.116,d)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const n0=(j%2)*2+(i%2)
    const a=tones[n0],b=home.marble?tones[(n0+1)%4]:a
    const x=-lane+i*lane*2/n,z=j*d/m-half
    quad(x,x+2*lane/n-.006,z,z+d/m-.006,a,b)
  }
  // The stair slot on the left has no floor or ceiling across it. The
  // elevator vestibule to the right uses the same tile and elevation.
  if(home.hasLift){
    const W=(3.257-lane)/4,H=(.962+1.687)/6
    room.kit.box(0x736d69,2.5,-.061,-.35,1.6,.116,2.674)
    for(let i=0;i<4;i++)for(let j=0;j<6;j++){
      const n=(j%2)*2+i%2,x=lane+i*W,z=-1.687+j*H
      quad(x,x+W-.006,z,z+H-.006,tones[n],home.marble?tones[(n+1)%4]:tones[n])
    }
  }
  const p=new BufferGeometry()
  p.setAttribute('position',new Float32BufferAttribute(positions,3))
  p.setAttribute('color',new Float32BufferAttribute(colors,3))
  p.computeVertexNormals()
  const mesh=new Mesh(p,shade(new MeshLambertMaterial({vertexColors:true}),room.lighting))
  mesh.name='Плитка подъезда'
  room.scene.add(mesh)
  room.extra.push(mesh)
}

function hinged(room,side,home){
  const {kit:k}=room
  const f=room.depth*.5*side
  const exterior=home.level===1&&(side===1||!!room.door.opposite)
  const facing=side>0?Math.PI:0
  if(!exterior){
    k.box(0x4c362c,0,1.128,f-side*.081,1.136,2.25,.134)
    k.box(0x735147,0,1.1,f-side*.169,1.041,2.099,.054)
    k.box(0xbea36c,-.33,1.013,f-side*.213,.187,.041,.067)
    k.box(0x201e1c,0,1.54,f-side*.204,.039,.037,.023)
    return
  }
  k.box(iron,0,1.145,f-side*.066,1.596,2.294,.099)
  const metal=home.marble?0x302829:home.mirny?0x4e3b35:0x5f5c50
  k.box(metal,.24,1.129,f-side*.144,.974,2.195,.078)
  k.box(metal,-.486,1.129,f-side*.144,.452,2.195,.078)
  if(!home.mirny){
    k.box(iron,.246,1.247,f-side*.197,.626,1.504,.039)
    k.lamp(0xd0d5c9,.249,1.253,f-side*.222,.531,1.401,.02)
    k.box(steel,.242,1.162,f-side*.233,.582,.062,.015)
  }
  k.box(steel,-.14,1.078,f-side*.249,.042,.317,.113)
  k.box(0xaea49a,.51,2.078,f-side*.208,.264,.063,.071)
  k.box(iron,0,.022,f-side*.689,1.608,.042,.961)
  for(let i=0;i<11;i++)k.box(0x585956,0,.046,f-side*(.298+.078*i),1.517,.009,.033)
  const name=side<0?'На улицу':home.pair?'Во двор':'Выход'
  sign(room,0,2.489,f-side*.053,1.491,.29,facing,0x245d44,name)
}
function mail(room,z,home){
  const {kit:k}=room
  const cells=room.door.b.polevaya?3:home.marble?7:home.mirny?6:5,rows=home.marble?6:5
  const box=home.marble?0xdddbd0:0x929e9f
  const w=cells*.38
  k.box(iron,lane-.087,1.453,z,.176,rows*.193+.037,w+.027)
  for(let j=0;j<rows;j++)for(let i=0;i<cells;i++){
    const x=lane-.189,y=1.453+.193*(j-(rows-1)/2),u=z+(i-(cells-1)/2)*.38
    k.box(box,x,y,u,.043,.183,.372)
    k.box(iron,x-.033,y+.041,u,.023,.024,.274)
    k.box(white,x-.028,y-.041,u+.065,.023,.043,.132)
    k.box(iron,x-.037,y-.035,u-.121,.023,.037,.04)
    if((i*3+j+room.door.id)%11===0)k.box(white,x-.084,y+.048,u,.123,.014,.206,0,0,-.274)
  }
  room.block(lane-.11,z,.252,w+.05)
}
function bicycle(room,side,z){
  const k=room.kit,x=side*(lane-.342)
  const paint=side>0?0x963c2b:0x384e67
  function tube(c,y,u,Y,U,r){
    k.rod(c,x,(y+Y)/2,z+(u+U)/2,r*2,Math.hypot(Y-y,U-u),r*2,0,0,Math.atan2(U-u,Y-y))
  }
  for(const s of [-1,1]){
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,b=(i+1)*Math.PI/8
      const y=.341+.313*Math.cos(a),u=.547*s+.313*Math.sin(a)
      tube(0x292a2b,y,u,.341+.313*Math.cos(b),.547*s+.313*Math.sin(b),.021)
      if(i%2===0)tube(steel,.341,.547*s,y,u,.005)
    }
  }
  for(const [a,b,c,d] of [[.34,-.547,.336,-.128],[.336,-.128,.746,.353],[.746,.353,.337,.547],
    [.34,-.547,.799,-.246],[.799,-.246,.336,-.128],[.799,-.246,.746,.353]])tube(paint,a,b,c,d,.018)
  tube(iron,.349,.544,.998,.272,.017)
  tube(steel,.352,-.133,.923,-.284,.016)
  k.rod(iron,x,1.01,z+.271,.032,.464,.032,0,Math.PI/2)
  k.box(iron,x,.929,z-.267,.18,.057,.231)
  room.block(x,z,.515,1.773)
}

function lobby(room,home){
  const {kit:k,block,height:h,depth:d}=room
  const rear=-d*.5,front=d*.5,ground=home.level===1
  tiles(room,home)
  const upper=home.marble?0xf0dfbb:0xe9e0d1
  const wall=(side,a,b)=>{
    const x=side*lane,z=(a+b)*.5
    k.box(upper,x,h*.5,z,.138,h,b-a)
    k.box(home.lining,x-side*.038,.819,z,.091,1.64,b-a)
    k.box(0x645b55,x-side*.061,.094,z,.089,.188,b-a)
    block(x,z,.146,b-a)
  }
  for(const side of [-1,1]){
    k.box(upper,0,h*.5,side*(front+.043),lane*2+.127,h,.169)
    k.box(home.lining,0,.808,side*(front+.018),lane*2+.114,1.618,.139)
    if(side===-1&&home.levels>1){
      wall(side,rear,.278)
      wall(side,2.345,front)
    }else if(side===1&&home.hasLift){
      wall(side,rear,-1.653)
      wall(side,.897,front)
    }else wall(side,rear,front)
    hinged(room,side,home)
  }
  k.box(0xe9e7dc,.653,h+.065,0,lane*2+1.362,.121,d)
  const n=home.pair?5:3
  for(let j=0;j<n;j++){
    const z=(j-(n-1)*.5)*(d-2)/n
    k.rod(0xaba9a4,0,h-.05,z,.32,.099,.32)
    k.rod(0xffefd8,0,h-.114,z,.265,.051,.265,0,0,0,false)
    if(j%2===0){
      const lamp=new PointLight(0xffedd5,5.62,7.88,1.88)
      lamp.position.set(0,h-.18,z)
      room.scene.add(lamp);room.lights.push(lamp)
    }
  }
  if(ground){
    const point=home.pair?Math.max(3,front-4.064):front-2.441
    mail(room,point,home)
    k.box(0x37534a,-lane+.092,1.548,front-1.339,.084,1.186,1.36)
    tenants(room,-lane+.149,1.555,front-1.381,.898,.751,Math.PI*.5)
    for(let j=0;j<9;j++){
      k.box(0xbab7a5,lane-.123,.387,point-.414+j*.109,.151,.426,.091)
      k.box(0x87887a,lane-.211,.392,point-.414+j*.109,.039,.366,.038)
    }
    if(home.pair){
      // A short through lobby has no spare wall between the stair
      // entrance and notice board. Park both bikes past the vestibule.
      bicycle(room,-1,front-5.111>=3.4?front-5.111:rear+3.17)
      bicycle(room,1,rear+3.17)
      const pot=Math.max(1.405,point-2.041)
      k.flare(white,lane-.244,.204,pot,.349,.416,.35,0,0,Math.PI)
      k.rod(0x776a5d,lane-.244,.412,pot,.342,.019,.342)
      block(lane-.244,pot,.346,.347)
      for(const s of [-1,1]){
        const dz=rear+1.884
        k.box(0x353639,s*1.333,1.22,dz,.653,2.44,.084)
        block(s*1.333,dz,.65,.104)
      }
      k.box(iron,0,2.513,rear+1.884,2.129,.316,.137)
      sign(room,0,2.541,rear+1.968,1.44,.235,0,0x2a6242,'Выход')
    }
  }else{
    for(const [side,z] of [[-1,-1.777],[1,2.891],[1,-3.228]]){
      const x=side*(lane-.086)
      k.box(0x372926,x,1.115,z,.105,2.226,1.155)
      k.box(home.marble?0x52443b:0x775043,x-side*.068,1.076,z,.041,2.1,1.013)
      k.box(0xc69b53,x-side*.119,.994,z+.31,.061,.041,.184)
      k.box(0x25231e,x-side*.107,1.58,z,.043,.039,.043)
      block(x,z,.248,1.133)
    }
  }
  const signZ=-.481
  sign(room,-lane+.114,1.951,signZ,1.116,.561,Math.PI*.5,0x364952,'Этаж '+home.level,'← Лестница')
  if(home.hasLift)sign(room,lane-.113,1.849,1.494,1.028,.393,-Math.PI*.5,0x2c5466,'Лифт ←')
  if(!home.hasLift){
    const x=lane-.126
    k.box(0x77796f,x,1.245,-.329,.143,1.361,.997)
    k.box(0x9ca49a,x-.077,1.243,-.329,.033,1.297,.913)
    k.box(0x343b3c,x-.094,1.296,-.72,.037,.132,.029)
    sign(room,x-.105,1.478,-.313,.481,.141,-Math.PI/2,0x473e2d,'Щитовая')
    block(x,-.329,.219,1.012)
  }
  shadows({...room,width:3.453})
}

export function landing(room){
  const {tenant:t,door:d}=room
  const {floor:level,levels,mirny,marble,hasLift}=residence(d,t)
  const tone=Math.abs(d.b.id??d.id??0)%5
  const lining=marble?0xf0dfbb:mirny?0xc0ad94:[0x638d87,0x95a879,0x85a4ba,0x709487,0xab8063][tone]
  const pair=level===1&&d.opposite?.opposite===d
  const rise=room.height
  const home=room.home={door:d,levels,level,hasLift,marble,mirny,rise,pair,lining}
  lamps(room)
  room.lighting.color.set(marble?0xfff0d7:mirny?0xffead3:0xffe6c6)
  room.lighting.cells.y=room.depth/(pair?5:3)
  if(hasLift){
    const lamp=new PointLight(0xfffaf5,3.98,5.218,1.836)
    lamp.position.set(4.199,2.4,-.381)
    room.scene.add(lamp);room.lights.push(lamp)
  }
  lobby(room,home)
  const stairs=home.stairs=levels>1?stairwell(room,home):null
  const elevator=home.lift=hasLift?lift(room,home):null
  // A hall is always laid out from the courtyard. Entering the other end
  // reverses the player and camera without moving any of the fixtures.
  const side=pair&&d.porch.side==='street'?-1:1
  const start=home.entry={x:0,z:side*(room.depth*.5-2.224),yaw:side>0?0:Math.PI}
  const out=room.depth*.5-.622
  home.exit={x:0,z:side*out,yaw:side>0?Math.PI:0,door:d}
  home.opposite=pair?{x:0,z:-side*out,yaw:start.yaw,door:d.opposite}:null
  home.floor=(x,z,last=0)=>stairs?.height(x,z,last)??0
  home.headroom=(x,z,last=0)=>stairs?.inside(x,z)?home.floor(x,z,last)+rise-.252:
    elevator?.inside(x,z)&&x>elevator.x-.292?2.459:rise-.204
  home.blocked=(x,z,r,previous=0)=>!!(stairs?.obstacle(x,z,r,previous)||elevator?.blocked(x,z,r))
  const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
  const stairPoint=stairs&&{x:-1.791,z:1.291}
  const callPoint=elevator&&{x:elevator.x-.589,z:elevator.z}
  const carPoint=elevator&&{x:elevator.center,z:elevator.z}
  const labelExit=q=>q.door.porch?.side==='court'?'Во двор':'На улицу'
  home.guide=(p,exiting=false)=>{
    if(elevator?.target)return {label:'Лифт → '+elevator.target}
    if(elevator?.cab(p))return {label:elevator.phase==='open'?'Выбрать этаж':'Двери открываются'}
    const q=pair&&distance(p,home.opposite)<distance(p,home.exit)?home.opposite:home.exit
    if(stairs?.inside(p.x,p.z)){
      if(Math.abs(p.ground)>.081){
        const up=p.ground>0,side=up?stairs.right:stairs.left
        const turning=up?p.x<stairs.center:p.x>stairs.center
        const x=turning&&p.z>stairs.top?p.x:side
        const z=turning?stairs.top-.772:stairs.bottom+.677
        return {label:'Лестница → '+(level+(up?1:-1)),point:{x,z,ground:home.floor(x,z,p.ground)}}
      }
      if(exiting&&level===1)return {label:labelExit(q),point:stairPoint}
      return {label:'Лестница',point:{x:level>1?stairs.right:stairs.left,z:stairs.bottom}}
    }
    if(level===1&&(exiting||distance(p,q)<1.645||levels===1))return {label:labelExit(q),point:q}
    if(elevator?.phase==='open')return {label:'В кабину',point:carPoint}
    if(!elevator||distance(p,stairPoint)<distance(p,callPoint)-.724)return {label:'Лестница',point:stairPoint}
    return {label:'Лифт',point:callPoint}
  }
  home.action=p=>{
    if(elevator?.target)return null
    if(level===1){
      for(const q of [home.exit,home.opposite]){
        if(!q||Math.hypot(p.x-q.x,p.z-q.z)>1.307)continue
        return [labelExit(q),'exit',q.door]
      }
    }
    if(elevator?.cab(p)&&elevator.phase==='open')return ['Выбрать этаж','counter']
    if(elevator?.phase==='closed'&&elevator.near(p))return ['Вызвать лифт','lift']
    return null
  }
  return home
}
