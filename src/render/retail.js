import {parcelBrand} from '../geo/parcels.js'
import {streetTexture} from './textures.js'
import * as T from 'three'
import {Wall} from './masonry.js'

const regions=new Map()
export function retailTile(i,w=1){
  const k=i+w*64
  if(!regions.has(k)){
    const a=i%8*.125+.0015,b=1-(Math.floor(i/8)+1)*.125+.0015
    const l=a+w*.125-.003,r=b+.122
    regions.set(k,[a,b,l,b,l,r,a,r])
  }
  return regions.get(k)
}

export function retailMaterial(){
  const map=typeof document==='undefined'?null:streetTexture('town-retail')
  if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=4}
  const material=new T.MeshPhongMaterial({map,side:T.DoubleSide,vertexColors:true,specular:0x202020,shininess:27})
  material.customProgramCacheKey=()=> 'rc-retail-v1'
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      #if NUM_HEMI_LIGHTS > 0 && defined(USE_MAP)
        float row=floor((1.-vMapUv.y)*8.);
        float dark=1.-smoothstep(.2,.82,hemisphereLights[0].skyColor.r);
        if(row>1.5 && row<3.5){
          totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.82,.647)*(.147+dark*.869);
        }else if(row>4.5){
          totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.96,.89)*(.236+dark*1.022);
        }else if(row==1.){
          float fresnel=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
          totalEmissiveRadiance+=vec3(.084,.134,.213)*fresnel*(1.-.83*dark);
        }
      #endif`)
  }
  return material
}

const cache=new WeakMap()
const categories=[
  /^(supermarket|convenience|food|greengrocer|butcher|deli|alcohol|bakery|beverages|confectionery|department_store|mall)$/,
  /^(clothes|shoes|cosmetics|jewelry|fashion|hairdresser|beauty|outdoor|sports)$/,
  /^(pharmacy|optician|dentist)$/,
  /^(bank|pawnbroker|insurance|money_transfer)$/,
  /^(mobile_phone|electronics|computer|appliance|houseware|repair|books)$/,
  /^(cafe|restaurant|fast_food|ice_cream|bar|pub)$/,
  /^(outpost|post_office|parcel_pickup)$/,
  /^(hardware|doityourself|furniture|car_parts|gift|florist|shop|doors|garden_centre)$/
]
const pickupColors={local:0x1f7152,lamoda:0x2d2332,avito:0x126b99,neutral:0x455662,wb:0xae228e,ozon:0x155fce,cdek:0x148258,yandex:0xdc9f13,magnit:0xb72822,trade:0x326ea7}
const accents=[0x8e3724,0x522e3a,0x178357,0x286880,0x275895,0x683625,0x26508d,0x715031]
const names=[
  [/Экспресс Ломбард/i,0x346766],[/Ломбард Рифор/i,0x68334d],
  [/^Ozon/i,0x155fce],[/Wildberries/i,0xad248c],[/^(Йола|Звениговский)/i,0xa52b26],
  [/Пятёрочка|Магнит|МТС/i,0xb72822],[/Сбер|СДЭК/i,0x148258],[/ВТБ/i,0x175394],
  [/Билайн/i,0x2d2927],[/Перекрёсток/i,0x398c47]
]
export function tenantProfile(d){
  if(cache.has(d))return cache.get(d)
  const p=d.tenants?.[0]
  if(!p)return
  const brand=parcelBrand(p)
  const i=brand?6:categories.findIndex(re=>re.test(p.type))
  const value=p.beautyBranch?{i:1,accent:0xb92969}:i<0?null:{i,accent:pickupColors[brand]??names.find(([re])=>re.test(p.name))?.[1]??accents[i]}
  cache.set(d,value)
  return value
}
export function storefronts(g,b,e) {
  if(b.remzavod65)return
  if(b.id===30099&&b.doors.some(d=>d.cherry64))return
  if(b.prokhorova46||b.retail47||b.trade48||b.university49)return
  const fronts=[]
  for(const d of b.doors){
    if(d.extra||d.ch32||d.petrovaShop||d.poleShop||d.semShop||d.semUnit==='parcel3'||e.nx*d.nx+e.nz*d.nz<.96)continue
    const dx=d.x-e.x,dz=d.z-e.z,u=dx*e.nz-dz*e.nx
    if(Math.abs(dx*e.nx+dz*e.nz)>.22||u<-.24||u>e.length+.24)continue
    const p=tenantProfile(d)
    if(p)fronts.push({p,u,id:d.id,custom:!!d.baumana||d.id===213&&b.id===372,shop:d.shop41===d.tenants[0]?d.shop41:null})
  }
  if(!fronts.length)return
  const w=new Wall(g.use('retail'),e.x,e.z,e.angle)
  return (s,u,width,top)=>{
    let chosen=null,distance=11.46
    for(const f of fronts){
      const d=Math.abs(f.u-u)
      if(d<distance){chosen=f;distance=d}
    }
    if(!chosen||distance<width*.53+1.116||width<1.416)return false
    const {p,id}=chosen
    if(chosen.custom)return true
    if(p.i===6&&(distance>6.48||id===109&&b.id===141))return false
    const j=id*19+Math.round(u*3.539)
    const ww=width*.923,low=.294,H=Math.min(3.147,top-.367),h=H-low
    if(h<1.465)return false
    s.rect(0x3e4543,u,(H+low)*.5,.088,ww+.084,h+.078)
    const a=u-ww*.5,right=u+ww*.5
    if(chosen.shop){
      // The other atlas slots in this category show dresses and tools.
      // Use reflective glass, mullions and blinds at the surveyed shops.
      const {beautyBranch:k}=chosen.shop
      const tint=k===10?0x74a9cc:k===4?0x8db6bc:0xc2cbcb
      w.batch.quad(tint,w.point(a,low,.114),w.point(right,low,.114),w.point(right,H,.114),w.point(a,H,.114),
        retailTile(8+(j%6)),.871)
      const frame=k===10?0x753935:0xe6e1d7
      for(const q of [-1,0,1])s.rect(frame,u+q*ww*.497,(H+low)/2,.139,.058,h)
      s.rect(frame,u,H-h*.25,.142,ww,.056)
      s.rect(k?p.accent:0x835337,u,H+.097,.121,width,.162)
      if(k===4)for(let q=0;q<14;q++)s.rect(0x779799,u,low+h*(.081+.055*q),.131,ww,.058)
      s.box(frame,u,low-.053,.079,ww+.086,.108,.223)
      return true
    }
    w.batch.quad(0xffffff,w.point(a,low,.114),w.point(right,low,.114),w.point(right,H,.114),w.point(a,H,.114),
      retailTile(16+p.i+((p.i===6?Math.floor(distance*.31):j&1)<<3)),.802)
    s.rect(p.accent,u,H+.127,.106,width,.206)
    s.rect(0xd0cec1,u,H-h*.286,.128,ww,.056)
    const cut=u+ww*(j%3===0?.194:-.196)
    s.rect(0x566162,cut,(H+low)*.5,.133,.067,h)
    s.box(0x8a8882,u,low-.065,.094,ww+.156,.095,.259)
    if(j%3===0&&p.i!==6||p.i===2){
      const center=u+(cut>u?.327:-.327)*ww,T=H-h*.576
      const extent=Math.min(.519,ww*.132)
      w.batch.quad(0xfff8ee,w.point(center-extent,T-.573,.149),w.point(center+extent,T-.573,.149),
        w.point(center+extent,T+.573,.149),w.point(center-extent,T+.573,.149),retailTile(56+p.i))
    }
    return true
  }
}
