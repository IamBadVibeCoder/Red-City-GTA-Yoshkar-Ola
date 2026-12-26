import {transmission} from './wash.js'
import { fitSpray, updateSpray } from './wet.js'
import * as T from 'three'
import { Batch } from '../render/mesh.js'

function softSpot(){
  const n=96, pixels=new Uint8Array(n*n*4)
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const dx=(i+.5)/n-.5, dy=(j+.5)/n-.5
    const a=4*(i+n*j)
    pixels[a]=pixels[a+1]=pixels[a+2]=255
    pixels[a+3]=255*Math.max(0,1-4*(dx*dx+dy*dy))**2.15
  }
  const map=new T.DataTexture(pixels,n,n)
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}
const lensCenters={
  sport:[.557,.59,.68],city:[.519,.546,.633],touring:[.53,.712,.802],
  liftback:[.557,.622,.71],executive:[.57,.639,.665],wagon:[.472,.617,.71],
  importSedan:[.536,.619,.723],importLux:[.631,.694,.727],
  importSuv:[.573,.801,.777],importExtra:[.59,.685,.743],
}
const lightMaterial=new T.MeshBasicMaterial({
  transparent:true,depthWrite:false,vertexColors:true,
  side:T.DoubleSide,map:softSpot(),toneMapped:false,
})
lightMaterial.forceSinglePass=true

// Bake the tyre contact, pool of light on the road and lens glow into one
// small mesh. A moving car therefore does not add dynamic scene lights.
export function makePools(variant,w,l,span,taxi,special=false,style) {
  const b=new Batch(), alpha=[], lights=[]
  function spot(color,x,y,z,width,height,opacity,mode,vertical=false) {
    const start=alpha.length
    const dx=width*.5,h=height*.5
    const pt=(a,d)=>vertical?[x+a*dx,y+d*h,z]:[x+a*dx,y,z+d*h]
    b.quad(color,pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1))
    for(let i=0;i<4;i++)alpha.push(opacity)
    if(mode)lights.push({start,mode,bit:(z>0?2:0)+(x>0?1:0)})
  }
  const ground=.052
  spot(0x100e0d,0,ground,0,w*3.47,l*2.99,.80)
  for(const s of [-1,1]){
    for (const k of [-1,1]){
      const x=s*(w-.12),z=k*span*.5
      spot(0x070606,x,ground,z,.76,1.35,.76)
      spot(0x080708,x,ground+.002,z,.42,.71,.99)
    }
    const lens=lensCenters[style]
    const cx=s*(lens?lens[0]:variant===2?.656:style==='cross'||style==='retro'?.626:w*(variant===4?.687:.62))
    const h=lens?lens[1]:variant===4?.759:variant===2?.821:style==='cross'?.692:.623
    spot(0xffefd0,cx*1.82,ground+.003,-l-5.22,4.62,12.38,0,'beam')
    spot(0xffe6c6,cx,ground+.004,-l-1.42,1.52,4.06,0,'front')
    spot(0xff2914,cx,ground+.003,l+.56,1.39,3.8,0,'tail')
    spot(0xff2111,cx,ground+.002,l+.64,.32,3.24,0,'red')
    spot(0xfff0cc,cx,h,-l-.061,lens?.81:1.06,lens?.47:.57,0,'bulb',true)
    spot(0xff220f,cx,lens?lens[2]:style==='pickup'?.57:h+.01,l+.042,.77,.436,0,'stop',true)
    if(variant===3||special){
      const hue=s<0?0xff3021:0x2374ff,h=special?2.301:1.622
      for(const face of [-1,1])spot(hue,s*.36,h,(special?-.71:0)+face*.137,1.36,.71,0,'flash',true)
      spot(hue,s*1.72,ground+.006,0,2.8,5.9,0,'wash')
    }
    if(taxi)spot(0xffb837,0,1.57,.1+s*.149,.86,.411,0,'taxi',true)
  }
  const spray=fitSpray(b,alpha,w,span)
  const geometry=b.geometry()
  const color=geometry.attributes.color
  const attr=new T.Float32BufferAttribute(new Float32Array(alpha.length*4),4)
  for(let i=0;i<alpha.length;i++)attr.setXYZW(i,color.getX(i),color.getY(i),color.getZ(i),alpha[i])
  geometry.setAttribute('color',attr)
  const mesh=new T.Mesh(geometry,lightMaterial)
  mesh.renderOrder=1
  return {mesh,lights,attr,spray,imported:!!lensCenters[style]}
}

export function paintPools(pools,c,time,night) {
  const {attr,lights}=pools
  updateSpray(pools,c,time,night)
  const active=c.hp>0 && !c.parked
  const brake=c.hp>0 && c.brake
  const rain=c.rain || 0
  const power=.13+.87*night+.11*rain
  const flash=Math.floor(time*10)%4,clear=transmission(c)
  const values={
    beam:active?(.247+.114*night)*power*clear:0,
    front:active?(.189+.073*night)*power*clear:0,
    bulb:active?(pools.imported?.052:.139)+.29*night:0,
    stop:brake?(pools.imported?.16:.41):active?(pools.imported?.074:.16)+.16*night:0,
    red:brake?.26*power:active?.12*power:0,
    tail:brake?.37*power:active?.177*power:0,
    taxi:c.hp>0&&(c.driven||night>.2)?.097+.13*night:0,
  }
  for(const light of lights) {
    const {mode,bit,start}=light
    const broken=mode!=='taxi' && mode!=='flash' && mode!=='wash' && (c.lightsOut & (1<<bit))
    const firing=c.hp>0&&c.siren&&flash===(bit%2?2:0)
    const strength=mode==='flash'?(firing?.69:0):mode==='wash'?(firing?.33*power:0):broken?0:values[mode]
    if(light.last===strength)continue
    light.last=strength
    for(let j=start;j<start+4;j++)attr.setW(j,strength)
    attr.needsUpdate=true
  }
}
