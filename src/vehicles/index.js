import {routePanel} from './route-panel.js'
import {seatBrokenLamps} from './lens-surface.js'
import {aidVan,flashAid} from './aid-van.js'
import {vehicleFinish,releaseFinish} from './finish.js'
import {lowerPane,resetPane} from './window.js'
import {makeCollectors,poseCollectors} from './collectors.js'
import {steeringAngle} from './steering.js'
import {indicatorOn,bothIndicators} from './flasher.js'
import {commuters} from './chassis.js'
import {showDoorways,resetDoorways} from './doorways.js'
import {clearCrew} from './passengers.js'
import {disposeBusPeople} from './bus-people.js'
import cityBuses from './bus-catalog.js'
import {busModel,shuttleBody} from '../life/transit-doors.js'
import {heavyFor} from './heavy-spec.js'
import {makeHeavy,poseHeavy,disposeHeavy} from './heavy.js'
import { endCabin, interior } from './cabin.js'
export { cabinEye } from './cabin.js'
export { cabinOccupants } from './passengers.js'
export { cabinMirror } from './mirrors.js'
import { fitWipers, updateWipers } from './wet.js'
import { poseDoors,disposeDoors } from './doors.js'
import { distant, trolleyGeometry, trolleyDoors, slideDoors } from './fleet.js'
import { makePools, paintPools } from './lighting.js'
import { exhaust } from './fire.js'
import * as T from 'three'
import { Batch } from '../render/mesh.js'
import { bodyGeometry, vehicleHeights, driverGeometry } from './body.js'
import { specs, styleOf, specFor } from './handling.js'
import { angle, clamp, vehicleLength, vehicleWidth } from '../life/math.js'

export { hurtCar, repairCar } from './damage.js'
export { driveCar, touchesCar } from './handling.js'

import {paintMat,glassMat,lampMat,rimMat,vehicleWeather} from './materials.js'
const rubberMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
const glassEdges = new T.MeshBasicMaterial({transparent:true,vertexColors:true,
  side:T.DoubleSide,depthWrite:false,toneMapped:true})
glassEdges.forceSinglePass=true
const bodies = new Map(), tyres = new Map(), drivers = new Map()
const mat = new T.Matrix4(), yaw = new T.Matrix4(), roll = new T.Matrix4()
const shade = new T.Color()

function wheelGeometry(variant,style) {
  const key=style||variant
  if (tyres.has(key)) return tyres.get(key)
  const b = new Batch()
  const at = (x, r, a) => [x, r * Math.cos(a), r * Math.sin(a)]
  const ring = (c, x1, r1, x2, r2, n = 16) => {
    for (let i = 0; i < n; i++) {
      const a = i * Math.PI * 2 / n, d = (i + 1) * Math.PI * 2 / n
      b.quad(c, at(x1, r1, a), at(x1, r1, d), at(x2, r2, d), at(x2, r2, a))
    }
  }
  // Rolled bead and a dished steel wheel on the classic cars. The
  // utility van and the bus have a deeper hub and different bolt circles.
  const cross=style==='cross',retro=style==='retro'
  const steel=variant===0&&!['importLux','importExtra','executive'].includes(style)||variant===2||variant===4||cross
  const heavy=variant===4||variant===2
  const metal=variant===2?0x8c908c:variant===4?0x828991:0xb0aeaa
  const edge=variant===0?0xc1beb2:0xbfc4c7
  const n=cross||retro?24:20
  ring(0x191c20,-.311,.94,.278,.94,n)
  ring(0x232629,.278,.94,.326,.894,n)
  ring(0x13181b,.326,.894,.35,.814,n)
  ring(0x22262a,.35,.814,.352,.773,n)
  ring(0x15181c,.352,.773,.332,.631,n)
  ring(0x26282a,-.311,.94,-.311,.001,12)
  ring(0x676863,.332,.631,.353,.592,n)
  ring(edge,.353,.592,.347,.554,n)
  if(steel) {
    ring(metal,.347,.554,.277,.493,n)
    ring(0x43484d,.277,.493,.264,.441,n)
    ring(metal,.264,.441,.329,.306,n)
    ring(0x969da1,.329,.306,.335,.167,14)
    ring(0x383c3f,.335,.167,.364,.128,12)
    ring(heavy?0x464d51:0x555657,.364,.128,.379,.001,12)
    const holes=heavy?8:12
    for(let i=0;i<holes;i++){
      const a=i*2*Math.PI/holes,w=heavy?.199:.129
      b.quad(0x181b1c,at(.289,.487,a-w),at(.289,.487,a+w),at(.318,.36,a+w*.79),at(.318,.36,a-w*.79))
      b.quad(0x525458,at(.317,.36,a-w*.79),at(.317,.36,a+w*.79),at(.318,.349,a+w*.82),at(.318,.349,a-w*.82))
    }
  } else {
    ring(0x515459,.347,.554,.265,.524,14)
    ring(0x24262b,.265,.524,.245,.001,14)
    const spokes=style==='importLux'||style==='executive'?12:style==='importExtra'||style==='city'?7:
      style==='sport'?5:style==='touring'?6:variant===1?10:6
    for(let i=0;i<spokes;i++){
      const a=i*2*Math.PI/spokes, w=spokes>9?.059:style==='sport'?.165:.119
      b.quad(0xb7bdc2,at(.339,.556,a-w),at(.339,.556,a+w),at(.362,.158,a+.28),at(.362,.158,a-.28))
      b.quad(0x707982,at(.339,.556,a-w),at(.362,.158,a-.28),at(.34,.158,a-.373),at(.311,.556,a-w-.08))
    }
    ring(0x777e84,.346,.216,.373,.163,12)
    ring(0x3c4041,.373,.163,.377,.001,12)
  }
  const bolts=variant===4?8:variant===2?5:4
  for(let i=0;i<bolts;i++){
    const a=2*Math.PI*i/bolts
    const radius=steel?.221:.123
    const x=steel?.337:.381
    function lug(c,atX,r){
      const y=radius*Math.cos(a),z=radius*Math.sin(a)
      b.quad(c,[atX,y-r,z],[atX,y,z-r],[atX,y+r,z],[atX,y,z+r])
    }
    lug(0x0d1013,x,.057)
    lug(0x8a8881,x+.011,.033)
  }
  if(retro){
    ring(0x9a9c95,.354,.754,.352,.704,n)
    ring(0xd2cfc0,.363,.338,.389,.286,n)
    ring(0x858d91,.389,.286,.44,.177,n)
    ring(0xc5c7c1,.44,.177,.452,.083,n)
    ring(0x414348,.452,.083,.46,.001,8)
  }
  if(cross||variant===2){
    // Silhouette of the raised shoulders on a coarse tread.
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12
      b.quad(0x292d32,at(.229,.949,a),at(.229,.949,a+.158),at(.353,.826,a+.204),at(.353,.826,a+.02))
    }
    ring(0x4c5051,.369,.202,.484,.172,10)
    ring(0x161b1f,.484,.172,.489,.001,10)
  }
  const geometry = b.geometry()
  tyres.set(key, geometry)
  return geometry
}

function lampGeometry(variant, w, l, taxi, detailed, special, style,plate) {
  const cross=style==='cross',pickup=style==='pickup'
  const b = new Batch(), groups = []
  function light(key, color, x, y, z, width, height, depth = 0.021) {
    const start = b.rgb.length / 3
    b.box(color, x, y, z, width, height, depth)
    const index = (z > 0 ? 2 : 0) + (x > 0 ? 1 : 0)
    groups.push({ start, end: b.rgb.length / 3, key, color, index })
  }
  function roundHead(cx,cy,z,r) {
    const start=b.pos.length/3
    const lens=a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z]
    const uv=a=>[.5+.47*Math.cos(a),.5+.47*Math.sin(a)]
    for(let j=0;j<18;j++){
      const a=j*Math.PI/9,d=(j+1)*Math.PI/9,centre=[cx,cy,z-.008]
      b.quad(0xd0cec6,lens(a),lens(d),centre,centre,[...uv(a),...uv(d),.5,.5,.5,.5])
    }
    groups.push({start,end:b.pos.length/3,key:'head',color:0xbfc6c9,index:cx>0?1:0})
  }
  const h = variant === 4 ? 0.759 : variant === 2 ? 0.688 : 0.623
  if(detailed.userData.importLenses){
    for(const [key,index,color,...corners] of detailed.userData.importLenses){
      const start=b.pos.length/3
      b.quad(color,...corners)
      // Consecutive facets of a lens share one lamp state.
      const last=groups.at(-1)
      if(last&&last.color===color&&last.key===key&&last.index===index)last.end+=4
      else groups.push({start,end:start+4,key,color,index})
    }
  }else for (const sign of [-1, 1]) {
    const indicator = sign < 0 ? 'left' : 'right'
    if(variant===4&&shuttleBody(style)){
      const tailX=style==='midCab'?.974:.936
      light('head',0xc3c6c3,sign*.714,.844,-l-.003,.161,.076,.027)
      light(indicator,0xd99029,sign*(style==='midCab'?.877:.869),.773,-l+.051,.073,.046,.023)
      light('tail',0xbf1616,sign*tailX,1.11,l+.038,.102,.091)
      light(indicator,0xef9127,sign*tailX,1.228,l+.038,.102,.084)
      light('reverse',0xb7bdbe,sign*tailX,.994,l+.038,.102,.074)
      light('stop',0x92371e,sign*tailX,.767,l+.038,.102,.103)
      continue
    }
    if(variant===4){
      light('head',0xb7c2d1,sign*.84,.769,-l-.003,.279,.133)
      light(indicator,0xdf8731,sign*1.033,.771,-l-.003,.071,.139)
      light('tail',0xc32111,sign*1.014,1.123,l+.015,.116,.119)
      light(indicator,0xef9127,sign*1.014,.958,l+.015,.116,.119)
      light('reverse',0xa8bec4,sign*1.014,.792,l+.015,.116,.119)
      light('stop',0x96281c,sign*1.014,.627,l+.015,.116,.119)
      continue
    }
    if(variant===2){
      if(special){
        const id=sign===-1?'red':'blue'
        const hue=sign===-1?0x971d17:0x213d86
        light(id,hue,sign*.399,2.293,-.71,.472,.112,.214)
        light(id,hue,sign*.372,.857,-l-.151,.096,.061,.036)
      }
      const cx=.656*sign
      roundHead(cx,.821,-l-.029,.112)
      if(pickup){
        light(indicator,0xd78c33,cx,.582,-l-.026,.145,.076)
        light('tail',0xb01d14,sign*.679,.591,l+.017,.154,.059)
        light('stop',0x7d0910,sign*.679,.529,l+.017,.154,.049)
        light('reverse',0xbcbeba,sign*.567,.561,l+.017,.064,.109)
        light(indicator,0xdc8e34,sign*.809,.564,l+.017,.093,.122)
        continue
      }
      light(indicator,0xd78c33,cx,.582,-l-.026,.145,.076)
      const x=sign*.722
      light('tail',0xb01d14,x,.948,l+.006,.134,.093)
      light(indicator,0xde8e37,x,.857,l+.006,.134,.071)
      light('reverse',0x9ca9b0,x,.786,l+.006,.134,.057)
      light('stop',0x7d0910,x,.717,l+.006,.134,.061)
      continue
    }
    if(style==='retro'||cross){
      roundHead(sign*.626,cross?.692:.617,-l-.058,.105)
      light(indicator,0xe68c27,sign*.7,cross?.874:.446,-l-.053,.14,.059)
      if(cross){
        light(indicator,0xdd8c33,.719*sign,.879,l+.043,.151,.078)
        light('tail',0xc92017,.719*sign,.797,l+.043,.151,.066)
        light('reverse',0xc1c5bd,.719*sign,.715,l+.043,.151,.058)
        light('stop',0x941416,.719*sign,.614,l+.043,.151,.106)
      }else{
        light(indicator,0xdd8c33,.724*sign,.634,l+.044,.078,.115)
        light('tail',0xcf2119,.591*sign,.666,l+.044,.178,.057)
        light('stop',0x9c1310,.591*sign,.603,l+.044,.178,.053)
        light('reverse',0xb9c0bf,.477*sign,.634,l+.044,.046,.115)
      }
      continue
    }
    const cx = sign * w * (variant === 4 ? 0.687 : 0.62)
    light('head', 0x97acbf, cx - 0.034 * sign, h, -l - 0.013, 0.247, 0.161)
    light(indicator, 0xd38635, cx + 0.127 * sign, h, -l - 0.011, 0.05, 0.161)
    light('tail', 0xa6101d, cx - sign * 0.046, h + 0.04, l + 0.009, 0.25, 0.078)
    light('stop', 0x7d1114, cx + sign * 0.044, h - 0.042, l + 0.009, 0.267, 0.047)
    light('reverse', 0xb7bfc1, cx - sign * 0.137, h - 0.042, l + 0.009, 0.075, 0.045)
    light(indicator, 0xcf6926, cx + 0.136 * sign, h + 0.04, l + 0.009, 0.074, 0.077)
    if (variant === 3) light(sign < 0 ? 'red' : 'blue', sign < 0 ? 0x8c1d17 : 0x243b89,
      sign * 0.39, vehicleHeights[variant] + 0.113, 0, 0.41, 0.114, 0.207)
  }
  // One strip per overhead duct section. Only the underside is luminous.
  if(variant===4){
    const ceiling=cityBuses[style]
    const count=ceiling?Math.floor((2*l-.574)/1.331):6
    const y=ceiling?ceiling.top-.156:2.543
    const dx=ceiling?.078:.053, dz=ceiling?.572:.77
    const start=b.pos.length/3, color=0x9ca49f
    for(const sign of [-1,1])for(let n=0;n<count;n++){
      const x=sign*(ceiling?.644:.566)
      const z=ceiling?-l+1.126+(2*l-1.139)*n/count:-4.665+n*1.83
      b.quad(color,[x-dx,y,z-dz],[x+dx,y,z-dz],[x+dx,y,z+dz],[x-dx,y,z+dz])
    }
    groups.push({start,end:b.pos.length/3,key:'ceiling',color,index:-1})
  }
  if (taxi) for (const sign of [-1,1]) {
    light('taxi',0xe8a431,0,1.56,.10+sign*.111,.577,.145,.012)
  }
  const wipers=fitWipers(b,detailed)
  for (let i=1;i<b.tex.length;i+=2) b.tex[i]=(772+b.tex[i]*248)/1024
  if (variant<4) for (const sign of [-1,1]) {
    const z=sign*(l+(style==='retro'||cross?.047:commuters[style]?.044:.024)),x=sign*.26
    const y=sign<0?.365:pickup?.561:cross?.662:variant===2?.591:h-.017
    const u=plate<2?0:(plate%2)*.5,edge=plate<2?1:u+.5
    const v=plate<2?(640-plate*128)/1024:(448-Math.floor((plate-2)/2)*64)/1024
    const top=v+(plate<2?128:64)/1024
    b.quad(0xd7d5cd,[-x,y-.056,z],[x,y-.056,z],[x,y+.056,z],[-x,y+.056,z],
      [u,v,edge,v,edge,top,u,top])
  }
  return { geometry: b.geometry(), groups, wipers, tailPlate:variant<4?b.pos.length/3-4:null }
}

function updateLamps(data, c, time, night) {
  const blink=indicatorOn(c,time)
  const strobe = Math.floor(time * 10) % 4
  const lit = c.hp > 0 && !c.parked
  const state = {
    ceiling: lit && night>.09 ? 0xffefd7 : 0,
    taxi: (c.driven || night>.2) ? 0xffaa24 : 0,
    head: lit ? 0xfff6d5 : 0, tail: lit ? 0xf21809 : 0, reverse: c.speed < -0.21 ? 0xffffff : 0,
    stop: c.brake ? 0xff5941 : 0, red: c.siren && strobe === 0 ? 0xff3921 : 0,
    blue: c.siren && strobe === 2 ? 0x4288ff : 0,
    left: blink && (c.turn < 0 || bothIndicators(c)) ? 0xffbc2c : 0,
    right: blink && (c.turn > 0 || bothIndicators(c)) ? 0xffbc2c : 0,
  }
  const { groups, geometry } = data.lamps
  const color = geometry.getAttribute('color')
  for (const g of groups) {
    const broken = g.index>=0 && (c.lightsOut & (1 << g.index)) && g.key !== 'red' && g.key !== 'blue' && g.key !== 'taxi'
    const on = c.hp <= 0 || broken ? 0x17181a : state[g.key]
    if (g.on === on) continue
    g.on = on
    shade.setHex(on || g.color)
    if (on) shade.multiplyScalar(g.key==='head'?1.31:g.key==='taxi'?1.91:1.33)
    for (let i = g.start; i < g.end; i++) color.setXYZ(i, shade.r, shade.g, shade.b)
    color.needsUpdate = true
  }
}

function mesh(geometry, material) {
  const m = new T.Mesh(geometry, material)
  m.userData.shared = true
  m.castShadow = m.receiveShadow = true
  return m
}

export function makeCar(car) {
  if(heavyFor(car))return makeHeavy(car)
  const group = new T.Group(), lod = new T.LOD(), close = new T.Group()
  const v = car.variant || 0, color = car.color ?? specs[v].color
  const width = vehicleWidth(car) / 2, length = vehicleLength(car) / 2
  const routeNumber = car.routeNumber || 'М11'
  const taxi = v === 0 && !!car.cab
  const special=v===2&&!!car.police
  const style=busModel(car)||styleOf(car)
  const spec=specFor(car)
  const seed=Math.abs(Math.imul(color|0,1331)^0x763041)
  const civilian=seed%14
  const plate=taxi?0:car.police?(special?style?4:17:1):(civilian>1?3:2)+civilian
  const key = style+'/'+v + '/' + (v === 4 ? routeNumber : color) + (taxi ? '/taxi' : special?'/special':'')
  if (!bodies.has(key)) bodies.set(key, {
    detailed: v === 4 ? trolleyGeometry(routeNumber,false,false,car) : bodyGeometry(v, color, false, taxi, special,style),
    middle: v === 4 ? trolleyGeometry(routeNumber,false,true,car) : bodyGeometry(v, color, true, taxi, special,style),
    distance: v === 4 ? trolleyGeometry(routeNumber,true,false,car) : distant(v, color, taxi,style,special),
  })
  const { detailed, middle, distance } = bodies.get(key)
  const roadside = mesh(middle, paintMat)
  const body = mesh(detailed, paintMat), far = mesh(distance, rubberMat)
  const lamps = lampGeometry(v, width, length, taxi, detailed, special,style,plate)
  let glass, driver
  if (detailed.glass) {
    glass = new T.Mesh(detailed.glass, glassMat)
    glass.userData.shared = true
    const person=style||v
    if (!drivers.has(person)) drivers.set(person,driverGeometry(v,0,style))
    driver = mesh(drivers.get(person),rubberMat)
    driver.castShadow = false
    body.add(driver,glass)
  }
  const doors = v === 4 ? trolleyDoors(false,car) : null
  if (doors) {
    body.add(doors.mesh=new T.Mesh(doors.geometry, paintMat))
    if(doors.panes)doors.mesh.add(new T.Mesh(doors.panes,glassMat))
  }
  body.add(new T.Mesh(lamps.geometry, lampMat))
  const wheels = new T.InstancedMesh(wheelGeometry(v,style), rimMat, 4)
  wheels.userData.shared = true
  wheels.castShadow = wheels.receiveShadow = true
  wheels.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const pools=makePools(v,width,length,spec.span,taxi,special,style)
  close.add(body, wheels, pools.mesh)
  lod.addLevel(close, 0)
  lod.addLevel(roadside, 38, .085)
  lod.addLevel(far, 121, .095)
  group.add(lod)
  group.userData.vehicle = {
    collectors:v===4&&!car.bus?makeCollectors(close,roadside):null,
    body, glass, driver, pools, lamps, wheels, style, spec, detailed, roadside, far, lod, variant: v, width, doors,
    time: null, oldSpeed: car.speed || 0, oldYaw: car.yaw, spin: 0, rearSpin: 0, pitch: 0, lean: 0,
  }
  if(v===4)group.userData.vehicle.routePanel=routePanel(group.userData.vehicle,car)
  if(v===2&&(car.emergency||color===0xe6eade))group.userData.vehicle.aid=aidVan(group)
  poseCar(group, car, 0, 0)
  return group
}

// Keep triangular fragments in the rubber seal. Pane bounds come from
// the body builder, so custom paint colours cannot be mistaken for glass.
function brokenGlass(data, mask) {
  if (mask === data.shattered) return
  data.shattered = mask
  if (data.fragments) {
    data.fragments.removeFromParent()
    data.fragments.geometry.dispose()
    data.fragments = null
  }
  if (!data.glass) return
  if (data.glass.geometry !== data.detailed.glass) {
    data.glass.geometry.dispose()
    data.glass.geometry = data.detailed.glass
  }
  if (!mask) return
  const gl = data.glass.geometry = data.detailed.glass.clone()
  for (let k=0;k<gl.index.count;k+=3) {
    const index=gl.index.getX(k)
    const panel=data.detailed.userData.windows.find(p=>index>=p.start && index<p.end)
    if (panel && (mask & 1 << panel.bit)) {
      gl.index.setX(k+1,index)
      gl.index.setX(k+2,index)
    }
  }
  const b = new Batch(),alpha=[]
  const fragment=(color,opacity,a,d,e,f)=>{
    b.quad(color,a,d,e,f)
    alpha.push(opacity,opacity,opacity,opacity)
  }
  for (const pane of data.detailed.userData.windows) {
    if (!(mask & 1 << pane.bit)) continue
    const points = pane.corners
    const middle = points[0].map((_, j) => points.reduce((v,p) => v + p[j] * .25, 0))
    let state = 17 + pane.bit * 815
    function random() {
      state = state * 48271 % 2147483647
      return state / 2147483647
    }
    for (let k = 0; k < 4; k++) {
      const first = points[k], last = points[(k + 1) % 4]
      const count = Math.ceil(19 * Math.hypot(...last.map((x,j)=>x-first[j])))
      const at = (u, depth) => first.map((x, j) => (x + (last[j] - x) * u) * (1 - depth) + middle[j] * depth)
      for (let i = 0; i < count; ++i) {
        const d=.023+random()**3*(k===0?.261:.142)
        const a=i/count,h=(i+1)/count,q=(i+random()*.92)/count
        const base=at(a,.006),tip=at(q,d),end=at(h,.016)
        fragment(random()>.42?0x729ba7:0x394f59,.26+random()*.12,base,at(h,.001),end,tip)
        fragment(0xbdd5da,.73,base,at(a+.045/count,.006),at(q+.034/count,d),tip)
        fragment(0x9ababf,.54,tip,at(q,d-.004),at(h,.012),end)
      }
    }
  }
  if (!b.pos.length) return
  const edges=b.geometry(),colors=edges.attributes.color
  const rgba=new T.Float32BufferAttribute(new Float32Array(alpha.length*4),4)
  for(let i=0;i<alpha.length;i++)rgba.setXYZW(i,colors.getX(i),colors.getY(i),colors.getZ(i),alpha[i])
  edges.setAttribute('color',rgba)
  data.fragments = new T.Mesh(edges,glassEdges)
  data.body.add(data.fragments)
}

function dent(data, car) {
  const hp = car.hp ?? 100
  if (hp >= 100 && !data.deformed) return
  const key = (car.damageRevision || 0) + ':' + Math.ceil(hp)
  if (data.damage === key) return
  data.damage = key
  const body = data.body
  brokenGlass(data, car.glassOut || 0)
  if (hp >= 100) {
    body.geometry.dispose()
    body.geometry = data.detailed
    const lightPos = data.lamps.geometry.getAttribute('position')
    if (data.lightPos) {
      lightPos.copy(data.lightPos)
      lightPos.needsUpdate = true
    }
    for(const door of data.swing||[])if(door?.intact){
      const shape=door.mesh.children[0].geometry
      for(const field of ['position','color','normal']){
        shape.attributes[field].copy(door.intact[field])
        shape.attributes[field].needsUpdate=true
      }
      door.intact=null
    }
    data.deformed = false
    return
  }
  if (!data.deformed) {
    body.geometry = data.detailed.clone()
    data.lightPos ??= data.lamps.geometry.getAttribute('position').clone()
    data.deformed = true
  }
  const original = data.detailed.getAttribute('position')
  const pos = body.geometry.getAttribute('position')
  const colors = body.geometry.getAttribute('color')
  const from = data.detailed.getAttribute('color')
  const dents = car.dents || [{ x: 0, y: 0.6, z: -vehicleLength(car) / 2, amount: (100 - hp) / 100 }]
  function deform(original, pos, i, pivotX=0, pivotZ=0) {
    const a = original.getX(i)+pivotX, b = original.getY(i), d = original.getZ(i)+pivotZ
    // Keep the glass, seals and roof pillars aligned under each impact.
    if (b >= data.detailed.userData.sill) return hp > 0 ? 1 : .24
    let deformation = 0, dx = 0, dz = 0
    for (const hit of dents) {
      const radius = Math.hypot(a - hit.x, (b - hit.y) * 0.72, d - hit.z)
      const bend = Math.max(0, 1 - radius * (hit.bullet ? 1.74 : 0.67)) * hit.amount * (hit.bullet ? 0.35 : 1)
      deformation += bend
      dx += hit.x * bend * 0.31
      dz += hit.z * bend * 0.19
    }
    const factor = Math.min(1, 1 / Math.max(1, deformation))
    const scale = 1 - Math.min(0.89, deformation * 0.65 + (hp ? 0 : 0.76))
    pos.setXYZ(i, a - dx * factor - pivotX, b + factor * deformation * Math.sin(a * 19 + d * 17) * 0.088, d - dz * factor - pivotZ)
    return scale
  }
  for (let i = 0; i < original.count; i++) {
    const scale = deform(original, pos, i)
    colors.setXYZ(i, from.getX(i) * scale, from.getY(i) * scale, from.getZ(i) * scale)
  }
  // The thin heater lines belong to the rear pane, not the aperture.
  if((car.glassOut&32)&&data.detailed.userData.heater){
    const [first,end]=data.detailed.userData.heater
    for(let i=first+1;i<end;i++)pos.copyAt(i,pos,first)
  }
  // The door mesh is in hinge coordinates. Use the same local damage
  // field as the closed car so a dent stays put when a door swings.
  for(const leaf of data.swing||[])if(leaf?.portal.edgeCurve){
    const geometry=leaf.mesh.children[0].geometry
    const {position,color,normal}=geometry.attributes
    const base=leaf.intact??={position:position.clone(),color:color.clone(),normal:normal.clone()}
    const {x,z}=leaf.mesh.position
    for(let i=0;i<position.count;i++){
      const k=deform(base.position,position,i,x,z)
      color.setXYZ(i,base.color.getX(i)*k,base.color.getY(i)*k,base.color.getZ(i)*k)
    }
    position.needsUpdate=color.needsUpdate=true
    geometry.computeVertexNormals()
  }
  const lampPos = data.lamps.geometry.getAttribute('position')
  for (let i = 0; i < lampPos.count; i++) deform(data.lightPos, lampPos, i)
  seatBrokenLamps(data,car)
  lampPos.needsUpdate = true
  pos.needsUpdate = colors.needsUpdate = true
  body.geometry.computeVertexNormals()
}

export function poseCar(group, car, time, night = 0, inside=false, minutes=0,wash=null) {
  const data = group.userData.vehicle
  // The axle mesh rests on the road while the passenger deck pitches and
  // rolls. Cull only this vehicle's tyres from its own cabin, including
  // dual wheels on trucks. Keep updating the steering and spin below.
  data.wheels.visible=!inside
  if(data.pane)resetPane(data)
  if(data.heavy){
    const dt=data.time==null?0:clamp(time-data.time,0,.13)
    poseHeavy(group,car,time,night,inside,minutes)
    if(data.pane||car.inspectorSide)lowerPane(data,car,dt)
    return
  }
  if(data.portals||data.lounge)resetDoorways(data)
  if(data.cabin)endCabin(data,!inside||data.cabin.hired!==!!car.hired)
  vehicleFinish(data,car,wash)
  const spec = data.spec, r = spec.wheel
  const yawAngle = car.yaw || 0
  group.position.set(car.x, 0.015, car.z)
  group.rotation.y = -yawAngle
  const dt = data.time == null ? 0 : clamp(time - data.time, 0, 0.13)
  const speed = car.speed || 0
  const accel = dt ? (speed - data.oldSpeed) / dt : 0
  const turn = dt ? angle(yawAngle - data.oldYaw) / dt : 0
  data.pitch += (clamp(-accel * 0.0026, -0.046, 0.046) - data.pitch) * Math.min(1, dt * 7.5)
  data.lean += (clamp(turn * speed * .0038 * (spec.roll||1), -.082, .082) - data.lean) * Math.min(1, dt * 6.9)
  data.spin = (data.spin - speed * dt / r) % (2 * Math.PI)
  if(!car.handbrake)data.rearSpin=(data.rearSpin-speed*dt/r)%(2*Math.PI)
  data.oldSpeed = speed
  data.oldYaw = yawAngle
  data.time = time
  data.lod.levels[1].distance = (car.quality === 0 ? 28 : car.quality === 2 ? 58 : 42) + (car.transit ? 33 : 0)
  data.lod.levels[2].distance = (car.quality === 0 ? 90 : car.quality === 2 ? 156 : 122) + (car.transit ? 31 : 0)
  vehicleWeather(car.rain || 0,night)
  data.routePanel?.refresh(car)
  if (data.lod.getCurrentLevel() > 0 && !car.driven && !inside){
    if(data.aid)flashAid(data,car,time)
    if(data.collectors&&data.lod.getCurrentLevel()===1)poseCollectors(data,car,false,dt)
    return
  }
  if (data.driver) {
    data.driver.visible = car.hp>0 && !car.parked && !car.uncrewed && !car.heroAtDoor
    const riders = clamp(Math.floor(car.transit ? car.riders?.length||0 : (car.passengers||0)-(car.waitingPassengers||0)),0,3)
    const hidden=inside&&data.variant!==4
    if(hidden&&!riders)data.driver.visible=false
    if (riders !== data.riders||data.hidden!==hidden) {
      const key=hidden&&riders?'passengers/'+data.style+'/'+data.variant+'/'+riders:data.style?(riders?data.style+riders:data.style):data.variant+10*riders
      if (!drivers.has(key)) drivers.set(key,driverGeometry(data.variant,riders,data.style,hidden))
      data.driver.geometry=drivers.get(key)
      data.riders=riders
      data.hidden=hidden
    }
  }
  const flat = car.punctures || 0
  const tilt = ((flat & 10 ? 1 : 0) - (flat & 5 ? 1 : 0)) * 0.057
  data.body.position.y = flat ? -0.047 : 0
  data.body.rotation.set(data.pitch, 0, data.lean - tilt)
  if(data.aid)flashAid(data,car,time)
  if(data.collectors)poseCollectors(data,car,true,dt)
  if (data.doors) slideDoors(data.doors, car.doorsOpen, dt)
  else poseDoors(data,car,dt)
  updateLamps(data, car, time, night)
  paintPools(data.pools,car,time,night)
  dent(data, car)
  updateWipers(data.lamps,car,dt)
  exhaust(data, car, time)
  const steering = data.steer = steeringAngle(data,car,turn,dt)
  const tyres = data.wheels
  for (let i = 0; i < 4; i++) {
    const side = i % 2 ? 1 : -1
    yaw.makeRotationY((i < 2 ? -steering : 0) + (side < 0 ? Math.PI : 0))
    roll.makeRotationX((i<2?data.spin:data.rearSpin)*side)
    mat.multiplyMatrices(yaw, roll)
    mat.scale(scale.setScalar(r))
    const punctured = flat & 1 << i
    if (punctured) {
      const e = mat.elements
      e[1] *= 0.66; e[5] *= 0.66; e[9] *= 0.66
    }
    mat.setPosition(side * (data.width - 0.343 * r), r * (punctured ? 0.66 : 1) - 0.003, (i < 2 ? -1 : 1) * spec.span * 0.5)
    tyres.setMatrixAt(i, mat)
  }
  tyres.instanceMatrix.needsUpdate = true
  if(data.pane||car.inspectorSide)lowerPane(data,car,dt)
  if(inside)interior(data,car,time,night,minutes,dt)
  showDoorways(data,car)
}
const scale = new T.Vector3()

export function disposeCar(group) {
  if (!group) return
  group.removeFromParent()
  const data = group.userData.vehicle
  if (!data) return
  if(data.pane)resetPane(data,true)
  if(data.crew)clearCrew(data)
  releaseFinish(data)
  if(data.heavy)return disposeHeavy(group)
  resetDoorways(data,true)
  if(data.busPeople)disposeBusPeople(group)
  data.routePanel?.dispose()
  if(data.cabin)endCabin(data,true)
  data.collectors?.shape.dispose()
  data.doors?.geometry.dispose()
  data.doors?.panes?.dispose()
  disposeDoors(data)
  data.cloud?.dispose()
  data.fragments?.geometry.dispose()
  if (data.glass && data.glass.geometry!==data.detailed.glass) data.glass.geometry.dispose()
  data.pools.mesh.geometry.dispose()
  data.wheels.dispose()
  data.lamps.geometry.dispose()
  if (data.deformed) data.body.geometry.dispose()
  delete group.userData.vehicle
}
