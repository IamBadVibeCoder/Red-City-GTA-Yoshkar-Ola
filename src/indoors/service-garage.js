import {DoubleSide,Mesh,MeshLambertMaterial} from 'three'
import {bodyGeometry} from '../vehicles/body.js'
import {heavySpecs} from '../vehicles/heavy-spec.js'
import {displayTruck} from '../vehicles/heavy-mesh.js'
import {shade} from './light.js'
import {sign} from './finish.js'
import {display,desk} from './retail-fixtures.js'
import {tyre,tyreRack} from './service-wheels.js'
import {inspection} from './service-trial.js'
import {diagnosticBay} from './service-diagnostic.js'

const pi=Math.PI,turn=pi/2
const iron=0x384041,black=0x222328,grey=0x73787a,steel=0xa9ada9,red=0xad3021
const yellow=0xeca72f,white=0xf0f0ea,blue=0x195d98

function gate(room,x,width){
  const {kit:k,depth:d,height:h}=room
  const wall=-d/2
  const high=Math.min(h-.592,room.profile.truck?4.085:3.051)
  k.box(iron,x,high/2,wall+.045,width+.18,high,.09)
  for(let i=0;i<7;i++){
    const y=high*(i+.5)/7
    k.box(i%2?0xc1c4c0:0xc9cbc5,x,y,wall+.104,width,high/7-.022,.061)
    for(const s of [-1,1])k.box(steel,x+s*width*.364,y,wall+.149,.063,.133,.029)
  }
  for(const s of [-1,1]){
    k.box(iron,x+s*.241*width,high*.764,wall+.154,.334*width,.32,.045)
    k.lamp(0xa6c0c6,x+s*.241*width,high*.764,wall+.188,.312*width,.269,.032)
    k.box(iron,x+s*width*.464,high+.022,wall+2.189,.048,.067,4.088)
    k.box(iron,x+s*width*.464,(high+h)/2,wall+4.109,.041,h-high,.039)
  }
  k.box(black,x,.699,wall+.168,.383,.056,.06)
}

function compressor(room,x,z){
  const {kit:k}=room
  // Blue upright air tank, regulator, pressure gauge and its coiled hose.
  k.rod(iron,x,.489,z,.421,.923,.421)
  k.rod(blue,x,.604,z,.453,.999,.453)
  k.flare(blue,x,1.161,z,.443,.113,.443)
  k.rod(steel,x,1.278,z,.081,.164,.081)
  k.box(black,x+.094,1.409,z,.352,.141,.201)
  k.rod(black,x,1.451,z+.099,.18,.063,.18,0,0,turn)
  k.rod(white,x,1.451,z+.131,.14,.012,.14,0,0,turn)
  k.box(red,x+.012,1.466,z+.139,.008,.057,.006,0,-.685)
  for(let i=0;i<13;i++)k.rod(0x28272a,x+.21,1.33-i*.064,z+.018,.161,.032,.161)
  room.block(x+.047,z,.598,.506)
}

function bench(room,k,w){
  const face=room.profile.detail?grey:0xa2322a
  k.box(iron,0,.51,0,w,.919,.625)
  k.box(steel,0,.959,0,w+.051,.086,.693)
  k.box(iron,0,1.526,-.264,w,1.032,.084)
  for(let i=0;i<5;i++){
    k.box(face,0,.161+i*.168,.312,w-.067,.153,.025)
    k.box(0xb8c0c3,0,.214+i*.168,.335,w-.116,.021,.028)
  }
  k.box(black,0,1.911,-.13,w-.011,.091,.265)
  k.lamp(0xffefcb,0,1.862,-.127,w-.124,.031,.061)
  for(let i=0;i<7;i++){
    const x=(i-3)*w*.103
    const l=.358-i*.024
    k.box(0x161b1f,x,1.737,-.205,.043,.045,.055)
    if(i<5){
      k.box(0xc8cbca,x,1.69-l/2,-.186,.032,l,.019)
      for(const s of [-1,1]){
        k.box(0xc9c6c1,x+s*.029,1.716,-.186,.022,.069,.021,0,s*.223)
        k.box(steel,x+s*.029,1.67-l,-.186,.022,.083,.021,0,-s*.223)
      }
    }else{
      k.rod(i%2?yellow:red,x,1.624,-.18,.044,.166,.044)
      k.rod(steel,x,1.443,-.18,.018,.213,.018)
    }
  }
  k.box(0x1e2652,w*.263,1.094,.019,w*.368,.183,.212)
  k.box(steel,w*.263,1.113,.036,.098,.017,.089)
  for(let i=0;i<3;i++){
    k.rod(i%2?yellow:grey,-.231+i*.13,1.143,.055,.092,.271,.092)
    k.rod(red,-.231+i*.13,1.303,.055,.086,.048,.086)
  }
  k.block(0,.01,w+.064,.727)
}

function balancer(room,m,x,z){
  const {kit:k}=room
  k.box(iron,x,.063,z,.984,.115,.611)
  k.box(blue,x,.386,z,.843,.66,.54)
  k.box(black,x,.742,z,.919,.084,.631)
  for(let i=0;i<5;i++)k.box(steel,x-.256+i*.104,.831,z+.167,.072,.118,.074)
  k.box(iron,x+.241,1.051,z-.184,.082,.566,.074)
  inspection(room,x,z)
  const f=display(room,x-.58,z)
  f.rod(iron,0,.609,0,.107,.752,.107,0,turn)
  f.rod(steel,0,.609,0,.338,.106,.338,0,turn)
  tyre(m,f,0,.609,0,.689,'x',22)
  for(let i=0;i<12;i++){
    const a=pi*(i+.5)/12
    f.box(black,0,.612+.406*Math.sin(a),.406*Math.cos(a),.37,.059,.118,0,0,a-turn)
  }
  room.block(x-.158,z+.021,1.354,.977)
}

function safety(room,x,z){
  const {kit:k}=room
  k.box(0xc2b064,x,.024,z,.131,.013,4.951)
  for(let i=0;i<16;i++)k.box(0x4a4741,x,.031,z-2.329+i*.306,.132,.007,.155)
}

function car(room,g,x,y,z,name,turn=0){
  const parked=new Mesh(g,shade(new MeshLambertMaterial({vertexColors:true,side:DoubleSide}),room.lighting))
  parked.name=name
  parked.position.set(x,y,z)
  parked.rotation.y=turn
  room.extra.push(parked)
  room.scene.add(parked)
}

function truckBay(room,x){
  const k=room.kit
  const spec=room.seed%2?heavySpecs.tipper:heavySpecs.lorry
  car(room,displayTruck(spec),x,.146,0,'Грузовик на эстакаде',pi)
  const span=spec.length+.407
  const half=spec.width*.37
  for(const s of [-1,1]){
    const side=x+s*half
    k.box(iron,side,.069,0,.817,.139,span)
    k.box(steel,side,.137,0,.804,.024,span)
    for(let i=0;i<4;i++)k.box(black,side+.371*s,.151,(i-1.5)*span/4,.049,.063,span/4-.143)
    k.box(steel,side,.083,span/2+.319,.805,.036,.683,0,0,.199)
    k.box(yellow,side+s*.393,.09,0,.062,.054,span)
    safety(room,x+s*1.67,-1.592)
    k.box(iron,x+s*1.653,1.083,2.39,.109,2.164,.106)
    k.box(black,x+s*1.653,.095,2.39,.341,.174,.503)
    k.box(iron,x+s*1.653,2.145,2.39,.241,.453,.083)
    k.lamp(0xd0e7f2,x+s*1.653,2.145,2.445,.187,.386,.033)
  }
  room.block(x,.342,3.72,span+.725)
}

function lift(room,x,z){
  const {kit:k,profile:p,height:h}=room
  const top=Math.min(h-.417,3.381)
  const color=p.lift
  const quick=p.code==='check',wash=p.detail
  const level=wash?.044:p.diagnosis?.17:quick?.267:Math.min(1.044,h-2.261)
  const body=p.code==='pro37'?1:room.seed%2
  const length=body?3.84:4.42
  const paint=p.code==='pro37'?0x2674b7:[0xbbced1,0x964132,0x7d8f8e,0x363b3e][room.seed%4]
  // Use the city's existing vehicle with integral glass and wheels. It
  // is a single static mesh, separate from the traffic and physics pools.
  const g=bodyGeometry(body,paint,true)
  car(room,g,x,level,z,wash?'Автомобиль в боксе':'Автомобиль на подъёмнике')
  if(p.diagnosis){
    room.block(x,z,3.159,5.595)
    diagnosticBay(room,x)
    return
  }
  for(const s of [-1,1]){
    safety(room,x+s*1.534,z)
    if(wash){
      k.box(iron,x+s*1.278,1.263,z,.096,2.483,.096)
      k.lamp(0xfafdfb,x+s*1.224,1.353,z,.03,2.041,.079)
      k.box(iron,x+s*1.278,.036,z,.299,.069,.578)
      continue
    }
    const a=x+s*1.294
    k.box(black,a,.08,z,.401,.15,.677)
    k.box(color,a,top/2,z,.24,top,.294)
    k.box(steel,a,top-.045,z,.286,.138,.331)
    k.box(0x122431,a-s*.128,top*.522,z,.023,top-.223,.113)
    k.box(steel,a-s*.141,top*.51,z,.017,top*.86,.029)
    k.box(iron,a,level+.243,z,.262,.376,.348)
    k.box(color,a,level+.121,z,.311,.087,.401)
    for(const q of [-1,1]){
      k.box(steel,x+s*.934,level+.079,z+q*.478,.152,.093,1.263,-q*s*.638)
      k.rod(iron,x+s*.612,level+.141,z+q*.956,.131,.091,.131)
      k.box(steel,x+s*.621,level,z+q*.942,.073,.082,.189)
    }
    k.box(yellow,a,1.916,z+.158,.127,.234,.019)
    for(let i=0;i<3;i++)k.box(black,a,1.862+.058*i,z+.174,.103,.015,.022)
    k.box(0x253139,a,1.561,z+.18,.153,.241,.146)
    for(let j=0;j<2;j++)k.rod(j?0x43894f:red,a,1.503+j*.105,z+.262,.056,.044,.056,0,0,turn)
  }
  if(!wash){
    k.box(color,x,top-.068,z,2.608,.155,.132)
    k.box(iron,x,top-.164,z+.021,2.179,.053,.077)
  }
  k.box(0x211f20,x,level+.196,z,1.279,.104,length*.713)
  k.rod(grey,x-.346,level+.113,z,.067,length*.814,.067,0,0,turn)
  room.block(x,z,3.159,Math.max(4.27,length+.147))
}

function rackSide(room,m,x,z,size){
  const side=x>0?-turn:turn
  const f=display(room,x,z,side)
  tyreRack(m,f,size,2)
  f.box(0x2d3539,0,1.769,0,size,.282,.065)
  sign(room,...f.point(0,1.768,.038),size-.078,.251,side,0x2d3539,'Сезонное хранение')
}

export function workshop(room,m){
  const {kit:k,profile:p,width:w,depth:d,height:h,zCounter:c}=room
  const a=-d/2
  const stripe=p.detail?0x344550:p.accent
  for(const s of [-1,1]){
    k.box(stripe,s*(w/2-.022),1.518,0,.042,.742,d-.195)
    k.box(0x7c8688,s*(w/2-.018),.416,0,.034,.541,d-.196)
    k.box(0x69757c,s*(w/2-.029),h-.37,0,.057,.071,d-.151)
    const n=Math.max(2,Math.floor(d/2.471))
    for(let i=0;i<n;i++){
      const z=(i-(n-1)/2)*2.179
      k.box(steel,s*(w/2-.082),h-.847,z,.119,.57,1.811)
      k.lamp(0xb5c9cc,s*(w/2-.149),h-.847,z,.016,.478,1.694)
      k.box(iron,s*(w/2-.162),h-.847,z,.021,.52,.039)
    }
  }
  k.box(stripe,0,1.518,a+.024,w-.074,.742,.051)
  const wide=w>=9.36&&d>=7.36
  const front=wide?2.846:2.273
  const heading=p.tyres?'Шины  •  Балансировка':p.detail?'Полировка и уход':p.truck?'Грузовой сервис':'Приёмка  •  Сервис'
  sign(room,0,Math.min(2.567,h-.589),a+.061,Math.min(w*.683,4.263),.768,0,0x283740,room.scene.name,heading)
  desk(room,0x444d52,0xc0c1bf,front)
  sign(room,0,.507,c+.383,front-.069,.339,0,p.accent,'Приём заказов')
  k.box(black,.667,1.027,c+.138,.461,.037,.264)
  k.box(white,.667,1.049,c+.132,.392,.014,.246)
  const lx=-(w/2-(p.truck?2.301:2.009))
  if(wide){
    gate(room,lx,p.truck?3.985:3.186)
    if(p.truck&&d>10.75)truckBay(room,lx)
    else lift(room,lx,.017)
    if(w>10.9&&d>8.6&&!p.truck&&!p.diagnosis){
      const f=display(room,lx+1.528,d/2-1.534)
      tyre(m,f,0,.397,0,.761,'z',17)
      f.block(0,0,.799,.352)
    }
  }else{
    rackSide(room,m,-w/2+.563,.194,Math.min(2.878,d-4.159))
  }
  if(w>=8.56&&d>=7.54){
    const x=w/2-2.02
    tyreRack(m,display(room,x,a+.574),2.72,2,1)
    compressor(room,w/2-.59,a+1.533)
    balancer(room,m,x+.147,a+3.038)
    bench(room,display(room,w/2-.427,.42,-turn),1.98)
    rackSide(room,m,w/2-.556,d/2-1.674,1.861)
    if(d>8.85){
      const f=display(room,x,d/2-1.746)
      for(let j=0;j<4;j++)tyre(m,f,0,.151+j*.266,0,.829,'y',16)
      f.block(0,0,.891,.891)
    }
  }else{
    inspection(room,.259-w/2,d/2-1.189,true)
    bench(room,display(room,w/2-.442,-.314,-turn),1.804)
    if(d>6.75)compressor(room,w/2-.568,1.422)
    const f=display(room,w/2-.65,d/2-.84)
    for(let j=0;j<3;j++)tyre(m,f,0,.142+j*.25,0,.716,'y',16)
    f.block(0,0,.739,.739)
  }
}
