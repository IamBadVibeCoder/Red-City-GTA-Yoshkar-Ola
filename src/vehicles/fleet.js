import { cityBusGeometry, cityBusDoors } from './city-bus.js'
import {commuters,imports} from './chassis.js'
import {importGeometry} from './import-shape.js'
import * as T from 'three'
import { Batch } from '../render/mesh.js'
import { roadsideWheels } from './roadside.js'
import { print } from './body.js'
import fleet from './fleet.json' with { type: 'json' }

// Blender exports metric vertices in the game frame. Faces use flat
// colours to avoid decoding another texture atlas on a phone.
function append(b, source, paint) {
  const { p, f } = source
  const swatch = new T.Color()
  for (let i = 0; i < f.length; i += 4) {
    // Each face of the original Blender pole, shoe and tether has at
    // least one end above the roof. Replace them by moving collectors.
    if(source===fleet.trolley&&Math.max(p[3*f[i+1]+1],p[3*f[i+2]+1],p[3*f[i+3]+1])>3.64)continue
    const n = b.pos.length / 3
    let color = f[i]
    if (paint) {
      // The public-domain meshes use a tiny atlas. A single UV sample
      // can land on a tyre or window that covers only part of a triangle.
      // Repaint the shell and put wheels and glazing on separate faces.
      const y = Math.max(p[3*f[i+1]+1], p[3*f[i+2]+1], p[3*f[i+3]+1])
      color = y < .39 ? 0x15191e : paint
    }
    swatch.setHex(color)
    for (let j = 1; j <= 3; j++) {
      const k = f[i + j] * 3
      let z = p[k+2]
      if (source===fleet.sedan && p[k+1]<.35 && Math.abs(z)<2.13)
        z+=z<0?.316:.168
      b.vertex(p[k], p[k + 1], z, swatch)
    }
    b.idx.push(n, n+1, n+2)
  }
}

export function distant(variant, color, taxi=false,style='',special=false) {
  if(imports[style]||commuters[style])return importGeometry(style,color,'far')
  const b = new Batch()
  if (taxi) b.box(0xffaf2d,0,1.524,.1,.572,.171,.23)
  const van = variant === 2, cab = variant === 3, hatch = variant === 1
  const pickup=style==='pickup',cross=style==='cross'
  const l = van ? 2.466 : hatch ? 1.921 : 2.211
  if(pickup){
    b.box(color,0,.692,-.931,1.94,.994,2.978)
    b.box(color,0,1.689,-.852,1.708,.866,2.583)
    b.box(0x17181c,0,.609,1.447,1.575,.264,1.756)
    b.box(color,0,1.057,1.535,1.945,.492,1.832)
    if(color%3===2)b.box(0x937859,0,1.479,1.452,1.605,.417,1.287)
    b.quad(0x223447,[-.799,1.226,-2.445],[.799,1.226,-2.445],[.768,1.884,-2.168],[-.768,1.884,-2.168])
    b.quad(0x223447,[-.799,1.32,.447],[.799,1.32,.447],[.768,1.884,.447],[-.768,1.884,.447])
    for(const s of [-1,1]){
      const x=.869*s
      b.quad(0x223447,[x,1.261,-2.085],[x,1.261,.357],[x,1.884,.327],[x,1.884,-1.89])
    }
  }else if (hatch) {
    b.box(color,0,.53,0,1.81,.61,3.8)
    const glass = 0x243b4c
    for (const sign of [-1,1]) {
      const x = .857*sign
      b.box(0x171b21,0,.31,1.17*sign,1.77,.57,.56)
      b.quad(glass,[x,.83,-1.03],[x,.83,1.53],[x*.86,1.46,1.19],[x*.86,1.46,-.29])
    }
    b.quad(color,[-.74,1.46,-.29],[.74,1.46,-.29],[.74,1.46,1.19],[-.74,1.46,1.19])
    b.quad(glass,[-.857,.83,-1.03],[.857,.83,-1.03],[.74,1.46,-.29],[-.74,1.46,-.29])
    b.quad(glass,[-.857,.83,1.53],[.857,.83,1.53],[.74,1.46,1.19],[-.74,1.46,1.19])
    if(cross){
      for(let i=1;i<b.pos.length;i+=3)b.pos[i]*=1.135
      for(const z of [-.169,.91])b.box(0x222629,0,1.721,z,1.436,.083,.086)
    }
  } else append(b, van ? fleet.van : fleet.sedan, color)
  for (const sign of [-1, 1]) {
    const x=sign * .609
    for (const side of [-1,1]) {
      const z=side*l
      b.quad(side>0?0xce1d15:0xefdfbc,[x-.17,.52,z],[x+.17,.52,z],[x+.17,.694,z],[x-.17,.694,z])
    }
    if (!hatch&&!pickup) {
      const side = sign * (van ? .984 : .922), top = sign * (van ? .95 : .809)
      const u=van?-2.17:-1.021, v=van?-1.125:1.262, y=van?1.17:.92, h=van?1.79:1.32
      b.quad(0x243b4c,[side,y,u],[side,y,v],[top,h,u+.89*(v-u)],[top,h,u+.13*(v-u)])
      if (van) {
        const a=sign*2.48, d=sign*(sign<0?2.395:2.144)
        b.quad(0x243b4c,[-.851,1.249,a],[.851,1.249,a],[.762,1.947,d],[-.762,1.947,d])
      } else {
        const a=sign<0?-1.136:1.496, d=sign<0?-.759:1.088
        b.quad(0x243b4c,[-.801,.937,a],[.801,.937,a],[.69,1.363,d],[-.69,1.363,d])
      }
    }
    for (const axle of [-1,1]) {
      const z=axle*(van?1.38:hatch?1.17:1.29), r=van?.389:hatch?.302:.324
      const x=sign*(van?.984:.922)
      const point=i=>[x,r+.004+r*Math.sin(i*Math.PI/4),z+r*Math.cos(i*Math.PI/4)]
      b.quad(0x14161a,point(0),point(1),point(2),point(3))
      b.quad(0x14161a,point(3),point(4),point(5),point(6))
      b.quad(0x14161a,point(6),point(7),point(0),point(3))
    }
    if(special){
      const x=sign*1.01
      b.quad(0x1b4f96,[x,.787,-2.041],[x,.787,2.041],[x,1.046,2.041],[x,1.046,-2.041])
      b.box(sign<0?0xb8312a:0x225ecc,sign*.285,2.239,-.71,.51,.137,.24)
    }
    if (cab) {
      const side=.92*sign
      b.quad(0x1856a0,[side,.46,-.91],[side,.46,.91],[side,.71,.91],[side,.71,-.91])
      b.box(sign<0?0xb8312a:0x225ecc,sign*.285,1.467,0,.51,.137,.24)
    }
  }
  return b.geometry()
}

function windowsForBus(batch,windows,middle) {
  function pane(bit,...corners) {
    const start=batch.pos.length/3
    batch.quad(0x263e50,...corners,middle?[2,0,2,0,2,1,2,1]:undefined)
    windows.push({bit,start,end:start+4,corners})
  }
  pane(4,[-1.001,1.083,-5.976],[1.001,1.083,-5.976],[1.001,2.565,-5.976],[-1.001,2.565,-5.976])
  pane(5,[-1.014,1.712,5.975],[1.014,1.712,5.975],[1.014,2.56,5.975],[-1.014,2.56,5.975])
  for(const s of [-1,1]) {
    const spans=s<0?[[-5.677,-3.97],[-3.91,-2.2],[-2.14,-.44],[-.38,1.32],[1.38,3.08],[3.14,4.84],[4.9,5.64]]:
      [[-5.675,-5.36],[-3.926,-2.125],[-2.06,-.655],[.817,2.55],[2.616,3.877],[5.304,5.64]]
    let first=-5.692
    for (const [a,b] of spans){
      const x=s*1.263
      if(a-first>=1)first=a
      const bit=(s>0?1:0)+(b>0?2:0)
      pane(bit,[x,1.163,first],[x,1.163,b],[x,2.632,b],[x,2.632,first])
      first=b
    }
  }
}

function trimBus(b){
  for(const side of [-1,1]) {
    b.box(0x141d2a,side*1.278,2.433,-3.206,.028,.366,1.08)
    b.box(0xe4e5e3,side*1.271,.776,1.58,.018,.222,.407)
    print(b,'376',.024,side*1.287,.779,1.58,0x0d2755,side)
    for(let i=0;i<5;i++){
      const l=-1.396-i*.116
      b.box(0x1e3545,side*1.263,.72,l,.019,.338,.046)
    }
    const a=side*1.021
    b.box(0x1e2429,a,.894,5.991,.174,.724,.025)
    b.box(0x2a3a47,side*.811,.768,-5.973,.628,.341,.036)
  }
  b.box(0xe4e5e3,-.767,1.547,6.003,.343,.137,.016)
  print(b,'376',.017,-.762,1.547,6.016,0x0f2234)
  print(b,'376',.023,.135,.773,-5.971,0xe9ebee)
  // Diagonal slots in the rear grille.
  for(let i=0;i<5;i++){
    const x=-.82+i*.307
    b.quad(0x333f48,[x,.581,6.022],[x+.043,.581,6.022],[x+.35,1.062,6.022],[x+.307,1.062,6.022])
  }
}

export function trolleyGeometry(route, low, middle=false, car) {
  if(car?.bus)return cityBusGeometry(car,route,low,middle,append,print)
  const b = new Batch()
  const glass=new Batch(), windows=[]
  if (low) {
    b.box(0x226eb3,0,1.56,0,2.52,2.7,11.86)
    b.box(0x203445,0,1.91,0,2.55,1.56,11.96)
    b.box(0x134d8e,0,3.015,0,2.42,0.22,11.72)
    for (const k of [-1,1]) {
      b.box(0x151b21,0,0.51,3.04*k,2.54,0.901,0.883)
      for(const sign of [-1,1]) {
        const x=sign*1.278
        const z=3.04*k
        b.quad(0x929698,[x,.18,z],[x,.5,z-.32],[x,.82,z],[x,.5,z+.32])
      }
      for(let i=-5.7;i<5.7;i+=1.625){
        const x=k*1.282
        b.quad(0x0c1419,[x,1.08,i],[x,1.08,i+.103],[x,2.68,i+.103],[x,2.68,i])
      }
      const x = k*0.33
      b.quad(0x313848,[x,3.1,-.58],[x,5.3,5.82],[x,5.37,5.82],[x,3.17,-.58])
    }
  } else {
    append(b, fleet.trolley)
    windowsForBus(middle?b:glass,windows,middle)
    trimBus(b)
    if (middle) {
      const door=trolleyDoors().geometry
      const k=b.pos.length/3
      for(const [a,src] of [['pos','position'],['rgb','color'],['tex','uv']])b[a].push(...door.attributes[src].array)
      for(const i of door.index.array)b.idx.push(i+k)
      door.dispose()
      for(const side of [-1,1]){
        roadsideWheels(b,4,side)
        const x=side*.87
        b.box(0xffe6bc,x,.754,-6,.337,.183,.022)
        b.box(0xdb3429,x,.792,6,.138,.452,.024)
      }
    }
  }
  const geometry=b.geometry()
  if(!low&&!middle){
    geometry.glass=glass.geometry()
    geometry.userData.windows=windows
    geometry.userData.sill=1.166
  }
  return geometry
}

export function trolleyDoors(inside=false,car) {
  if(car?.bus)return cityBusDoors(car,inside)
  const b = new Batch(), pages = []
  for (const z of [-4.65,.075,4.59]) {
    for (const side of [-1,1]) {
      const start = b.pos.length / 3
      const at=z+side*.331, x=1.323
      if(inside){
        for(const s of [-1,1])b.box(0x171f29,1.294,1.482,at+s*.301,.042,2.232,.06)
        b.box(0x171f29,1.294,.554,at,.042,.376,.662)
        b.box(0x171f29,1.294,2.52,at,.042,.156,.662)
        b.box(0x171f29,1.294,1.143,at,.042,.073,.662)
        b.box(0xe4c25c,1.238,1.368,at-side*.203,.068,.427,.039)
      }else{
        b.box(0x171f29,1.294,1.482,at,.042,2.232,.662)
        b.quad(0x233d4c,[x,.606,at-.274],[x,.606,at+.274],[x,2.457,at+.274],[x,2.457,at-.274],[2,0,2,0,2,1,2,1])
      }
      b.box(0x184f90,1.337,1.146,at,.021,.063,.616)
      b.box(0x627889,1.334,2.226,at,.017,.024,.551)
      b.box(0x162226,1.334,1.279,at-side*.199,.039,.159,.112)
      b.box(0x68d992,1.363,1.279,at-side*.199,.019,.11,.08)
      b.box(0xd6e0e5,1.376,1.278,at-side*.199,.006,.062,.032)
      pages.push({ start, end: b.pos.length / 3, side })
    }
  }
  return { geometry: b.geometry(), pages }
}

export function slideDoors(doors, open, dt, progress) {
  const { geometry, pages } = doors
  const before = doors.value || 0
  const next = progress ?? T.MathUtils.clamp(before + dt * (open ? 1.62 : -1.99), 0, 1)
  if (before === next) return
  const pos = geometry.getAttribute('position')
  const panes=doors.panes?.getAttribute('position')
  let vertex=0
  for (const page of pages) {
    const dz=(next-before)*page.side*(page.travel??.627)
    for (let i = page.start; i < page.end; ++i) pos.setZ(i,pos.getZ(i)+dz)
    if(panes)for(let i=0;i<4;i++,vertex++)panes.setZ(vertex,panes.getZ(vertex)+dz)
  }
  if(panes)panes.needsUpdate=true
  doors.value = next
  pos.needsUpdate = true
}
