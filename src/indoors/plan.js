import {homePlan} from './landing.js'
import {identify} from './profiles.js'
import { venue } from './venues.js'
import {cornerPlan} from './food-supermarket.js'
import {mallPlan} from './mall-plan.js'
import {drinkLayout} from './food-drinks.js'
import {sweetsPlan} from './food-sweets.js'

const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

function area(ring) {
  let sum = 0
  for (let i=0, j=ring.length-2; i<ring.length; j=i,i+=2)
    sum += ring[j] * ring[i+1] - ring[j+1] * ring[i]
  return Math.abs(sum) / 2
}

// Estimate a public room, not all storeys. Project the outline onto the
// entrance's wall, subtract courtyards, then apportion the shop floor among
// businesses by activity. A kiosk needs space for a moving camera too.
export function plan(door, tenant = door.tenants?.[0]) {
  const b = door.b, shop = venue(tenant), nx = door.nx ?? 0, nz = door.nz ?? 1
  const p = b.p
  let a = Infinity, b1 = -Infinity, c = Infinity, d = -Infinity
  for (let i=0; i<p.length; i+=2) {
    const u = p[i]*nz - p[i+1]*nx
    const v = p[i]*nx + p[i+1]*nz
    a = Math.min(a,u)
    b1 = Math.max(b1,u)
    c = Math.min(c,v)
    d = Math.max(d,v)
  }
  const span = Math.max(1,b1-a), deep = Math.max(1,d-c)
  const footprint = Math.max(1, area(p) - (b.holes || []).reduce((n,h) => n + area(h), 0))
  if(shop.category==='residential')return {...homePlan(door,tenant),shop,footprint}
  const profile=identify(door,tenant)
  if(profile){
    const scale=Math.min(1,Math.sqrt(footprint/(profile.w*profile.d)))
    // Shumelyova 22A has one chair along the wider face of a small pavilion.
    if(profile.mode==='hairdresser'&&tenant.source==='salon73')
      return {width:6.374,depth:6.4,height:profile.h,shop,footprint,profile:{...profile,compact:true}}
    const minWidth=profile.sideEntry?3.5:5.2
    return {width:Math.max(minWidth,profile.w*scale),depth:Math.max(6.4,profile.d*scale),
      height:profile.h,shop,footprint,profile}
  }
  const tenants = new Set((b.doors || [door]).flatMap(d => d.tenants || []))
  let weight = 0
  // A floor of its own for each tenant group in Smena. Shops and offices
  // on other levels should not squeeze the tea tables against the till.
  for(const t of tenants){
    if(t.streetAccessOnly&&t!==tenant)continue
    if((b.service55||b.medCentres57||b.torg58||b.market59||b.pushkin60||b.century61||b.coliseum62||b.kyrliHall)&&(tenant.level||1)!==(t.level||1))continue
    weight+=venue(t).weight
  }
  const use = /apartments|residential|house/.test(b.type) ? .48 : .82
  const fraction = shop.category === 'mall' ? .58 : use * Math.min(1, shop.weight / (weight || 1))
  // A small street shop occupies only part of a large apartment block.
  // Named rooms above keep their own dimensions. See docs/retail.md.
  const shopLimit = tenant?.type === 'florist' ? 94 : tenant?.type === 'stationery' ? 140 :
      tenant?.type === 'books' ? 182 : 240 * shop.weight + 120
  const areaTarget = Math.min(footprint * fraction, shopLimit)
  const aspect = clamp(span/deep, .56, 1.78)
  const width = clamp(Math.sqrt(areaTarget * aspect), 5.2, Math.max(5.2, Math.min(48,span)))
  const depth = clamp(areaTarget/width, 6.4, Math.max(6.4, Math.min(46,deep)))
  const height = clamp(shop.category === 'mall' ? 5.9 : 3.05 + (width+depth)*.022, 3.2, b.h > 0 ? clamp(b.h,3.2,6) : 6)
  const layout={width,depth,height,shop,footprint}
  const sweets=sweetsPlan(tenant,layout)
  if(sweets)return sweets
  if(shop.category==='drinks')return drinkLayout(door,tenant,layout)
  if(tenant?.name==='Fix Price'&&footprint>102){
    // Variety stores need more floor space than small counters in the
    // same building. Both ceiling types are documented in the chain.
    const dark=door.id%3!==0
    const area=Math.min(footprint*.71,Math.max(165,Math.min(295,areaTarget)))
    const x=Math.min(span,clamp(Math.sqrt(area*clamp(aspect,.674,1.255)),9,21))
    const z=Math.min(deep,area/x,22.9)
    if(x>=8.17&&z>9.752)return {...layout,width:x,depth:z,
      profile:{family:'value',code:'fix',evidence:'chain',dark,linear:true,grid:dark?.227:.77,
        rib:dark?0x5d6163:0xc9cbc5,color:0xe9ebe8,ceiling:dark?0x2b2d2e:0xeaeae8,
        tiles:0xe1d6c6,accent:0x304495}}
  }
  return shop.category==='mall'?mallPlan(door,tenant,layout):cornerPlan(door,tenant,layout)
}
