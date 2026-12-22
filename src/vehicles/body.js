import {cabinFurniture} from './coach.js'
import {commuters,imports} from './chassis.js'
import {importGeometry} from './import-shape.js'
import { archLips, wingMirror, coachwork } from './fittings.js'
import { cargo, vintageTrim, patrolTrim } from './editions.js'
import { finishRoadside } from './roadside.js'
import { vanCabin,vanTrim } from './van.js'
import * as T from 'three'
import { Batch, shade } from '../render/mesh.js'
import { specs, specFor } from './handling.js'
import { vehicleLength, vehicleWidth } from '../life/math.js'

const rubber = 0x171b21, seal = 0x101419, chrome = 0xc3c7c9, steel = 0x818991
const sill = [0.83, 0.815, 1.177, 0.87]
const front = [-1.12, -1.05, -1.59, -1.15], rear = [1.32, 1.55, 2.31, 1.39]
const roofA = [-0.46, -0.29, -1.05, -0.41], roofB = [0.82, 1.23, 2.28, 0.78]
const heights = [1.42, 1.51, 2.16, 1.49]

function panel(b, c, a, d, width, x) {
  const u = d[0] - a[0], v = d[1] - a[1]
  const k = width * 0.5 / (Math.hypot(u, v) || 1)
  b.quad(c, [x, a[0] - v * k, a[1] + u * k], [x, d[0] - v * k, d[1] + u * k],
    [x, d[0] + v * k, d[1] - u * k], [x, a[0] + v * k, a[1] - u * k])
}

// Sweep a shaded cross-section between two wheel arches. The lowest
// longitudinal edge follows the inner lip of each wheel opening.
const sillHeight=(v,style)=>imports[style]?.sill??commuters[style]?.sill??(style==='cross'?1.002:sill[v])
function lower(b, variant, paint, w, l, low, style) {
  const pickup=style==='pickup',cross=style==='cross'
  const model = specFor({variant,model:style}), top = sillHeight(variant,style), r = model.wheel + 0.054
  const samples = [[-l + 0.059, 0.235, w * 0.88], [-l + 0.2, 0.2, w * 0.98]]
  for (const pos of [-model.span / 2, model.span / 2]) {
    if(pickup&&pos>0)break
    const n = low ? 4 : 12
    samples.push([pos - r - 0.045, 0.21, w * 0.997])
    for (let i = 0; i <= n; i++) {
      const t = Math.PI * i / n
      samples.push([pos - Math.cos(t) * r, model.wheel + r * Math.sin(t), w])
    }
    samples.push([pos + r + 0.045, 0.21, w * 0.997])
  }
  if(pickup)samples.push([.464,.23,w*.996],[.539,.262,w*.967])
  else samples.push([l - 0.2, 0.2, 0.98 * w], [l - 0.059, 0.235, w * 0.88])
  const start=variant===2?-2.19:cross?-1.053:front[variant]
  const end=variant===2?(pickup?.461:2.245):cross?1.77:rear[variant]
  const baseHeight = variant === 2 ? 0.21 : 0.18
  // The underside should not fill the footwell. The distant body has
  // opaque windows and keeps its original single, closed silhouette.
  const pan=low?.31:.034
  const baseCut=b.idx.length
  if(pickup) {
    b.box(seal,0,baseHeight+.005+pan*.5,-.941,w*1.45,pan,2.833)
    b.box(paint,0,.715,.515,1.816,.951,.057)
  }else b.box(seal, 0, baseHeight+.005+pan*.5,0,w*1.45,pan, 2 * l - 0.28)
  if(!low)b.cabinCuts.push([baseCut,baseCut+36])
  for (const sign of [-1, 1]) {
    let prev
    for (const [z, bottom, width] of samples) {
      const x = width * sign
      const taper = Math.max(0, Math.abs(z) - l + 0.38)
      const roof = top - taper * 0.17
      const section = [
        [sign * (w - 0.28), bottom, z],
        [x * 0.982, bottom, z],
        [x, bottom + 0.035, z],
        [x, roof - 0.064, z],
        [x * 0.96, roof - 0.01, z],
        [x * 0.89, roof + 0.009, z],
        [0, roof + 0.023, z],
      ]
      if (prev) {
        const colors = [rubber, shade(paint, 0.62), paint, shade(paint, 1.22), paint, paint]
        for (let i = 0; i < section.length - 1; i++){
          if(i===5&&!low&&z>start&&prev[i][2]<end){
            // Preserve the outer sill and both end panels. A cross section
            // may straddle a boundary, so split it at the actual opening.
            const at=(k,d)=>{
              const a=prev[k],b=section[k],t=(d-a[2])/(b[2]-a[2])
              return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,d]
            }
            if(prev[i][2]<start)b.quad(paint,prev[i],at(i,start),at(i+1,start),prev[i+1])
            if(z>end)b.quad(paint,at(i,end),section[i],section[i+1],at(i+1,end))
            continue
          }
          b.quad(colors[i], prev[i], section[i], section[i + 1], prev[i + 1])
        }
      }
      prev = section
    }
    if (!low)archLips(b,sign,w,model,style,paint)
    if (!low && variant!==2) {
      // Continuous rubber trim, door cuts, polished handles, reflectors.
      const centre = model.span - (r + 0.04) * 2
      b.box(seal, sign * (w + 0.002), 0.32, 0, 0.018, 0.064, centre)
      b.box(steel, sign * (w + 0.011), 0.35, 0, 0.009, 0.012, centre)
      b.box(shade(paint, 0.56), sign * w, 0.228, 0, 0.042, 0.068, centre + 0.04)
      for (const z of cross?[-.71,.461]:[-centre / 2 + 0.02, 0.18, centre / 2 - 0.02])
        panel(b, seal, [0.274, z], [top - 0.06, z], 0.009, sign * (w + 0.009))
      for (const z of cross?[.345]:[0.04, centre / 2 - 0.1]) {
        b.box(seal, sign * w, top - 0.15, z, 0.038, 0.058, 0.216)
        b.box(chrome, sign * (w + 0.02), top - 0.134, z, 0.028, 0.025, 0.194)
      }
      b.box(0xd88632, sign * (w + 0.002), top - 0.128, -model.span / 2 + 0.44, 0.02, 0.039, 0.09)
      b.box(0x15191e, sign * w * 0.96, top - 0.022, 0, 0.032, 0.042, 2 * l - 0.53)
      b.box(chrome, sign * w * 0.968, top - 0.011, 0, 0.021, 0.018, 2 * l - 0.55)
    }
  }
  for (const side of [-1, 1]) {
    if(pickup&&side>0)continue
    b.box(paint, 0, top * 0.5 + 0.102, side * (l - 0.12), w * 1.76, top - 0.275, 0.13)
    b.box(rubber, 0, 0.37, side * (l - 0.084), w * 1.89, 0.165, 0.168)
    b.box(variant === 0 ? chrome : shade(paint, 0.85), 0, 0.444, side * (l - 0.077), w * 1.87, 0.045, 0.162)
    if (!low) {
      for (const sign of [-1, 1]) {
        b.box(rubber, sign * w * 0.948, 0.37, side * (l - 0.163), 0.07, 0.165, 0.23)
        b.box(0x343b43, sign * w * 0.59, 0.38, side * (l - 0.03), 0.062, 0.182, 0.085)
      }
    }
  }
}

function cabin(b, glass, variant, paint, w, low, style) {
  const windows=[]
  const van=variant===2, cab=variant===3
  const cross=style==='cross', antique=style==='retro'
  const z0=cross?-1.053:front[variant], z1=cross?1.77:rear[variant]
  const za=cross?-.552:antique?-.571:roofA[variant], zb=cross?1.306:antique?.887:roofB[variant]
  const y0=sillHeight(variant,style)-.015, y1=(cross?1.672:heights[variant])-.051
  const x0=w*.941, x1=w*(van?.887:.787)
  const mix=(a,d,t)=>a+(d-a)*t
  const corner=(sign,t,side)=>[side*mix(x0,x1,t),mix(y0,y1,t),sign<0?mix(z0,za,t):mix(z1,zb,t)]
  // The roof is lightly crowned in both directions. Keep a slim gutter
  // at the side. All other surfaces stop at the edge of a real opening.
  const hoop=low?[-1,-.865,0,.865,1]:[-1,-.974,-.914,-.73,-.37,0,.37,.73,.914,.974,1]
  function roof(u,v) {
    const lift=.064*(1-Math.abs(u)**10)
    const bevel=(1-(2*v-1)**6)
    return [x1*u, y1+lift+bevel*.017, mix(za,zb,v)]
  }
  for(let i=1;i<hoop.length;i++) {
    const a=hoop[i-1], d=hoop[i]
    for(const [u,v] of [[0,.09],[.09,.5],[.5,.91],[.91,1]])
      b.quad(paint,roof(a,u),roof(a,v),roof(d,v),roof(d,u))
    for(const s of [-1,1]) {
      const t=s<0?0:1
      b.quad(paint,roof(a,t),roof(d,t),corner(s,1,d),corner(s,1,a))
    }
  }
  function panelFace(g,c,fn,u,v,a,d,off=0) {
    const q=[fn(u,a,off),fn(v,a,off),fn(v,d,off),fn(u,d,off)]
    g.quad(c,...q)
    return q
  }
  function frame(fn,c,u,v,a,d,du,dv,dy,offset=0) {
    panelFace(b,c,fn,u,u+du,a,d,offset)
    panelFace(b,c,fn,v-dv,v,a,d,offset)
    panelFace(b,c,fn,u+du,v-dv,a,a+dy,offset)
    panelFace(b,c,fn,u+du,v-dv,d-dy,d,offset)
  }
  function pane(fn,u,v,a,d,bit,trimX,trimY) {
    frame(fn,seal,u,v,a,d,trimX,trimX,trimY,.003)
    const start=glass.pos.length/3
    const c=bit===4?0x3e4b50:bit===5?0x2d3e48:0x344248
    const corners=panelFace(glass,c,fn,u+.002,v-.002,a+.003,d-.003,-.002)
    windows.push({bit,start,end:glass.pos.length/3,corners})
    if(low)return
    for(const su of [-1,1])for(const sv of [-1,1]){
      const x=su<0?u+trimX:v-trimX
      const y=sv<0?a+trimY:d-trimY
      const dx=-su*trimX*1.98,dy=-sv*trimY*1.23
      b.quad(seal,fn(x,y,.006),fn(x+dx,y,.006),fn(x+dx*.29,y+dy*.31,.006),fn(x,y+dy,.006))
    }
  }
  for (const sign of [-1,1]) {
    const wind=(u,t,off=0)=>{
      const p=corner(sign,t,u)
      p[2]+=sign*off
      return p
    }
    const flank=(u,t,off=0)=>{
      const p=corner(-1,t,sign)
      p[0]+=sign*off
      p[2]=mix(p[2],corner(1,t,sign)[2],u)
      return p
    }
    frame(wind,paint,-1,1,0,1,.057,.057,.078)
    pane(wind,-.944,.944,.077,.924,sign<0?4:5,.021,.029)
    if(sign>0) {
      if(van)b.box(steel,0,(y1+y0)/2,z1+.022,.071,y1-y0-.063,.047)
      else {
        const first=b.pos.length/3
        for(let i=0;i<8;i++)panelFace(b,0x263336,wind,-.914,.914,.2+i*.08,.207+i*.08,.003)
        b.heater=[first,b.pos.length/3]
      }
    } else if (low) {
      for(const x of [-.863,.013]){
        b.quad(seal,wind(x,.125,.014),wind(x+.71,.214,.014),wind(x+.71,.237,.014),wind(x,.15,.014))
        b.quad(rubber,wind(x+.252,.065,.016),wind(x+.323,.173,.016),
          wind(x+.38,.18,.016),wind(x+.279,.07,.016))
      }
    }
    const b0=cross?.544:.501, b1=cross?.574:.524, tail=cross?.897:.918
    panelFace(b,paint,flank,0,1,0,.079)
    panelFace(b,paint,flank,0,1,.947,1)
    panelFace(b,paint,flank,0,.032,.079,.947)
    panelFace(b,seal,flank,b0,b1,.079,.947)
    panelFace(b,paint,flank,tail,1,.079,.947)
    panelFace(b,steel,flank,.032,tail,.063,.078,.008)
    pane(flank,.031,b0,.078,.948,sign>0?1:0,.009,.031)
    if(antique||cross){
      // A black quarterlight with a narrow polished upright.
      const m=cross?.139:.123
      b.quad(seal,flank(m,.079,.011),flank(m+.014,.079,.011),flank(.06,.918,.011),flank(.049,.918,.011))
      panelFace(b,steel,flank,.032,tail,.919,.936,.008)
    }
    if (van) {
      panelFace(b,paint,flank,b1,tail,.078,.948)
      panelFace(b,shade(paint,.62),flank,b1+.016,tail-.014,.175,.857,.012)
      panelFace(b,shade(paint,.92),flank,b1+.03,tail-.027,.203,.839,.018)
    } else {
      pane(flank,b1,tail,.078,.948,sign>0?3:2,.011,.029)
      if(!cross)panelFace(b,seal,flank,tail-.104,tail-.094,.081,.945,.006)
    }
    if(low){
      b.box(rubber,sign*(w+.006),y0+.104,z0+.395,.181,.045,.054)
      b.box(paint,sign*(w+.124),y0+.143,z0+.379,.161,.112,.104)
      b.box(steel,sign*(w+.125),y0+.143,z0+.442,.138,.088,.009)
    }else wingMirror(b,sign,w,y0+.145,z0+.379,paint,style)
    b.box(steel,sign*(x1+.005),y1+.01,(za+zb)/2,.022,.021,zb-za+.004)
    if (cab) {
      b.box(0x1856a0,sign*(w+.003),.59,0,.019,.188,1.69)
      b.box(0x1856a0,sign*(w+.005),.625,-1.88,.021,.125,.22)
      b.box(0x1856a0,sign*(w+.005),.625,1.88,.021,.125,.22)
    }
  }
  if(cab) {
    b.box(seal,0,y1+.104,0,1.18,.054,.2)
    b.box(0xe4e9e9,0,y1+.187,0,.38,.102,.189)
  }
  if(low)return windows
  const cut=b.idx.length
  cabinFurniture(b,w,z0,z1,y0,y1,van,za,variant,style)
  b.cabinCuts.push([cut,b.idx.length])
  return windows
}

export function driverGeometry(variant, passengers=0,style='',hideDriver=false) {
  if(variant===4){
    const b=new Batch()
    for(let i=0;i<2+Math.min(3,passengers);i++) {
      const compact=style==='vector',short=style==='vega'
      const pilot=compact?-2.916:short?-3.636:style==='nefaz'?-5.227:-5.255
      const shuttle=style==='lineCab'||style==='stepCab'||style==='midCab'
      const [x,y,z,coat]=shuttle?[
        [-.57,1.617,style==='midCab'?-2.708:style==='lineCab'?-1.697:-1.963,0x203445],
        [-.802,1.642,style==='midCab'?-1.89:style==='lineCab'?-.879:-1.145,0x643343],
        [.802,1.637,style==='midCab'?1.122:style==='lineCab'?.627:1.114,0x394252],
        [-.802,1.646,.62,0x733e29],[.802,1.649,1.884,0x394331],
      ][i]:compact||short?[
        [-.581,compact?1.731:1.591,pilot,0x132942],
        [-.899,1.616,compact?.214:.56,0x562b36],
        [.856,1.612,compact?1.611:2.245,0x30414d],
        [-.831,1.606,compact?1.914:2.762,0x945d3a],
        [.857,1.61,compact?.186:3.28,0x374331],
      ][i]:[[-.56,1.55,pilot,0x1b2e44],[-.934,1.526,1.103,0x652638],
        [.927,1.526,2.896,0x283942],[-.938,1.526,-1.92,0x825c48],[-.937,1.526,4.166,0x314d3d]][i]
      b.cylinder(coat,x,y-.291,z,.175,.397,.228,8)
      b.cylinder(0x976956,x,y+.09,z-.022,.061,.17,.1,9)
      b.cylinder(0x251e19,x,y+.208,z-.021,.109,.092,.084,9)
      for(const k of [-1,1])b.box(coat,x+k*.167,y-.059,z-.123,.088,.101,.346)
    }
    return b.geometry()
  }
  const b=new Batch(), van=variant===2, front=van?-1.318:-.12
  const y=sillHeight(variant,style)+(van?.241:.205)
  const seats=[
    [-.369,front,0x292d30,0x91634e,0x29231f],
    [.367,front,0x6a483d,0xbc8e67,0x412c1e],
    [.367,van?.246:.629,0x344459,0xa5825e,0x25231e],
    [-.367,van?.253:.636,0x5b483a,0xc38963,0x834f31],
  ]
  for (let i=hideDriver?1:0;i<=passengers;i++) {
    const [x,z,jacket,skin,hair]=seats[i]
    const height=y-(i===1 || i===3?.036:0)
    b.cylinder(jacket,x,height-.154,z,.192,.252,.165,9)
    b.cylinder(skin,x,height+.066,z-.022,.061,.156,.085,10)
    b.cylinder(hair,x,height+.163,z-.011,.097,.081,.079,10)
    b.cylinder(hair,x,height+.22,z-.011,.087,.043,.046,10)
    if(i===1||i===3)b.box(hair,x,height+.121,z+.059,.155,.195,.062)
    for(const s of [-1,1]){
      b.box(jacket,x+s*.151,height-.039,z-(i?.044:.144),.093,.092,i?.17:.369)
      if(!i)b.box(skin,x+s*.142,height-.049,z-.358,.053,.082,.084)
    }
  }
  return b.geometry()
}

function roofLight(b) {
  b.box(seal,0,1.471,.103,.621,.043,.252)
  for(const sign of [-1,1]) {
    const x=.317*sign
    b.quad(0xd67b0a,[x,1.483,-.019],[x,1.483,.219],[x*.86,1.633,.186],[x*.86,1.633,.018])
    const z=sign*.122+.1
    // Black checkers sit just outside the amber illuminated surfaces.
    for(let i=0;i<9;i++) {
      const u=(i-4)*.06
      b.box(0x13161a,u,1.558+(i%2?.029:-.029),z,.059,.059,.009)
    }
  }
  b.box(0xffbb39,0,1.634,.1,.572,.016,.23)
}

function trim(b, v, w, l, paint, low) {
  const y = v === 2 ? 0.688 : 0.623
  b.box(seal, 0, y, -l + 0.045, w * 1.738, 0.239, 0.068)
  b.box(rubber, 0, y, l - 0.043, w * 1.73, 0.223, 0.057)
  b.box(steel, 0, y + 0.118, -l + 0.036, w * 1.712, 0.017, 0.062)
  if (v === 0) {
    b.box(0x13181e, 0, 0.836, l - 0.177, 1.55, 0.024, 0.125)
    for(const side of [-1,1]) {
      b.box(0x1d1b1b,side*.682,.854,1.608,.009,.006,.764)
      b.box(0x292426,side*.659,.853,-1.499,.009,.007,.812)
      b.box(steel,side*.607,.728,2.184,.285,.022,.021)
    }
    b.box(steel,0,.763,2.177,.073,.064,.023)
    b.box(0x38231d,0,.762,2.192,.042,.044,.009)
    b.box(paint, 0, 0.856, l - 0.158, 1.559, 0.021, 0.129)
  }
  if (low) {
    for (const s of [-1, 1]) {
      b.box(0xb72d27, s * w * 0.612, y, l - 0.017, 0.409, 0.169, 0.04)
      b.box(0xd4e1e3, s * w * 0.621, y, -l + 0.017, 0.34, 0.17, 0.038)
    }
    return
  }
  for (let i = 0; i < 5; i++) {
    b.box(i % 2 ? steel : 0x4a5056, 0, y - 0.086 + i * 0.042, -l + 0.008, 0.716, 0.019, 0.018)
  }
  b.box(0xd4d8da, 0, y, -l - 0.012, 0.086, 0.099, 0.017)
  b.box(paint, 0, y, -l - 0.024, 0.069, 0.084, 0.011)
  b.box(chrome, 0, y + 0.095, l - 0.01, 0.71, 0.022, 0.025)
  b.box(0x353c40, -0.61, 0.187, l - 0.109, 0.097, 0.068, 0.226)
  b.box(seal, -0.61, 0.187, l + 0.01, 0.073, 0.052, 0.014)
  for (const s of [-1, 1]) {
    b.box(chrome, s * w * 0.619, y, -l + 0.018, 0.372, 0.225, 0.044)
    b.box(0x404c57, s * w * 0.62, y, -l + 0.009, 0.344, 0.196, 0.04)
    b.box(0x7f1913, s * w * 0.61, y, l - 0.02, 0.408, 0.191, 0.038)
    b.box(0x11161a, 0, s < 0 ? 0.365 : y - 0.017, s * (l + 0.009), 0.552, 0.127, 0.021)
  }
}

// A compact alphabet for route displays and patrol lettering.
const glyphs = {
  'М':'101111111101101', '3':'111001111001111','5':'111100111001111','9':'111101111001111',
  '1':'010110010010111','2':'111001111100111','4':'101101111001001','7':'111001010010010',
  '0':'111101101101111','8':'111101111101111','6':'111100111101111',
  'Р':'111101111100100','К':'101101110101101','С':'111100100100111','Т':'111010010010010',
  'П':'111101101101101','О':'111101101101111','Л':'011101101101101','И':'101101111101101',
  'Ц':'101101101111001','Я':'111101111011101',
  'А':'010101111101101','З':'110001010001110','-':'000000111000000',
}
export function print(b, text, step, x, y, z, color, side = 0) {
  for (let i = 0; i < text.length; i++) {
    const rows = glyphs[text[i]]
    if (!rows) continue
    for (let row = 0; row < 5; row++) {
      let col = 0
      while (col < 3) {
        if (rows[3 * row + col] !== '1') { col++; continue }
        const start = col++
        while (col < 3 && rows[3 * row + col] === '1') col++
        const a = step * (i * 4 + start - text.length * 2)
        const d = step * (i * 4 + col - text.length * 2)
        const h = y + step * 1.35 * (2.5 - row), k = h - step * 1.35
        const at = (u, v) => side ? [x, v, z - side * u] : [x + Math.sign(z) * u, v, z]
        b.quad(color, at(a, h), at(d, h), at(d, k), at(a, k))
      }
    }
  }
}

function specialVan(b,w,l,low){
  const rail=0x1f292f,steel=0x57616a,blue=0x244a81,white=0xe7ebed
  b.box(rail,0,2.218,-.71,1.245,.074,.266)
  b.box(steel,0,2.271,-.71,.324,.085,.181)
  b.box(rail,0,.386,-l-.074,1.85,.158,.146)
  b.box(rail,0,.352,l+.069,1.736,.082,.177)
  for(const s of [-1,1]){
    const x=s*(w+.025)
    b.box(blue,x,.907,0,.021,.192,4.213)
    b.box(white,x,.801,0,.019,.018,4.219)
    if(low){
      b.box(s===-1?0x9d1c1c:0x2257a1,s*.399,2.293,-.71,.472,.112,.214)
      continue
    }
    print(b,'ПОЛИЦИЯ',.022,s*(w+.039),.912,.43,white,s)
    print(b,'12',.018,s*(w+.039),.912,-1.536,white,s)
    // Steel window screens follow the slight inward rake of the sides.
    for(const z of [.245,1.36]){
      for(let j=0;j<=4;j++){
        const d=z-.456+j*.228
        const pane=(y,t)=>[s*(w+.018-(y-1.17)*.121),y,d+t]
        b.quad(rail,pane(1.19,-.014),pane(1.19,.014),pane(1.95,.014),pane(1.95,-.014))
      }
      for(const y of [1.223,1.425,1.631,1.825,1.932]){
        b.box(rail,s*(w+.012-(y-1.17)*.121),y,z,.022,.024,.968)
      }
    }
    b.box(rail,s*.443,.668,-l-.122,.052,.654,.084)
    b.box(steel,s*.443,.983,-l-.122,.063,.022,.09)
    b.box(rail,s*.537,.488,l+.086,.218,.14,.128)
    b.box(steel,s*.858,2.162,.64,.043,.053,2.041)
  }
  for(const height of [.553,.719,.949])
    b.box(rail,0,height,-l-.125,.88,.04,.05)
  for(const z of [.04,.718,1.36])b.box(steel,0,2.195,z,1.775,.047,.046)
}

export function bodyGeometry(variant, color, low, taxi=false, special=false, style='') {
  if(imports[style]||commuters[style])return importGeometry(style,color,low?'middle':'near')
  const pickup=style==='pickup',vintage=style==='retro'||style==='cross'
  const b = new Batch()
  const w = vehicleWidth({ variant,model:style }) * 0.5, l = vehicleLength({variant,model:style}) * 0.5
  b.cabinCuts=[]
  lower(b, variant, color, w, l, low, style)
  const glass=new Batch()
  const windows = variant===2 ? vanCabin(b,glass,color,low,pickup) : cabin(b, glass, variant, color, w, low,style)
  if (taxi) roofLight(b)
  if(variant===2)vanTrim(b,w,l,color,low,pickup)
  else if(vintage)vintageTrim(b,style,l,color,low)
  else trim(b, variant, w, l, color, low)
  if(!low&&variant!==2)coachwork(b,w,l,specFor({variant,model:style}),variant,color,style)
  if(pickup)cargo(b,color,low)
  if(style==='patrolVan')patrolTrim(b,w,l,low,print)
  else if(special)specialVan(b,w,l,low)
  if(low)return finishRoadside(b,glass,variant,style)
  if (variant === 3) for (const side of [-1,1])
    print(b,'ПОЛИЦИЯ',.0182,side*(w+.016),.59,-.34,0xffffff,side)
  const geometry = b.geometry()
  geometry.glass = glass.geometry()
  geometry.userData.cabinCuts=b.cabinCuts
  geometry.userData.windows = windows
  if(b.heater)geometry.userData.heater=b.heater
  geometry.userData.sill = sillHeight(variant,style) - .026
  return geometry
}

export const vehicleHeights = heights
