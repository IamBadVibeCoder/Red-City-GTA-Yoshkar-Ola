import { specs, specFor } from './handling.js'
import { vehicleWidth, vehicleLength } from '../life/math.js'

// The roadside level uses one opaque, reflective surface. Encode material
// differences in the spare U coordinate. There is no separate wheel draw,
// transparent pass or lit material per car at this distance.
export function roadsideWheels(b,variant,s,style) {
  const {wheel:r,span}=specFor({variant,model:style})
  const w=vehicleWidth({variant,model:style})*.5,chrome=0xb6b8b8,rim=0x89929a
    for(const direction of [-1,1]){
      const z=direction*span*.5, n=12
      const pt=(i,R,d)=>[s*(w+d),r-.004+r*R*Math.cos(i*2*Math.PI/n),z+r*R*Math.sin(i*2*Math.PI/n)]
      const ring=(color,a,b1,u,v)=>{
        for(let i=0;i<n;i++)b.quad(color,pt(i,a,u),pt(i+1,a,u),pt(i+1,b1,v),pt(i,b1,v))
      }
      ring(0x171a1f,.96,.96,-.201,-.024)
      ring(0x1d1e21,.96,.636,-.024,-.002)
      ring(chrome,.636,.52,-.002,-.006)
      const steel=variant===0&&style!=='executive'||variant===2||variant===4
      ring(steel?rim:0x373f45,.52,.001,-.006,-.028)
      for(let i=0;i<n;i+=2){
        if(steel)b.quad(0x24282d,pt(i-.35,.481,.002),pt(i+.35,.481,.002),pt(i+.38,.344,.002),pt(i-.38,.344,.002))
        else b.quad(rim,pt(i-.3,.565,-.001),pt(i+.3,.565,-.001),pt(i+.79,.193,.007),pt(i-.79,.193,.007))
      }
      b.quad(steel?0x373a3d:chrome,pt(0,.234,.005),pt(3,.234,.005),pt(6,.234,.005),pt(9,.234,.005))
    }
}

export function finishRoadside(batch,glass,variant,style) {
  const b=batch
  const w=vehicleWidth({variant,model:style})*.5, l=vehicleLength({variant,model:style})*.5
  const {wheel:r,span,sill}=specFor({variant,model:style})
  const van=variant===2, patrol=variant===3
  const cross=style==='cross', vintage=cross||style==='retro'
  const y=sill?sill:van?1.01:cross?1.002:.83
  const seal=0x141719, chrome=0xb6b8b8, rim=0x89929a
  const tag=(role,fn)=>{
    const start=b.tex.length
    fn()
    for(let i=start;i<b.tex.length;i+=2)b.tex[i]=role
  }
  for(const s of [-1,1]){
    roadsideWheels(b,variant,s,style)
    if(van)continue
    const x=s*(w+.014)
    const plane=(u,h,z)=>[x+u*s,h,z]
    const strip=(c,bottom,top,left,right,u=0)=>b.quad(c,
      plane(u,bottom,left),plane(u,bottom,right),plane(u,top,right),plane(u,top,left))
    const edge=span*.5-r-.094
    strip(seal,.247,.346,-edge,edge)
    strip(chrome,.319,.342,-edge,edge,.001)
    strip(seal,y-.083,y-.038,-l+.21,l-.21)
    strip(chrome,y-.058,y-.032,-l+.21,l-.21,.001)
    for (const z of [-edge,van?-.21:.167,edge])strip(seal,.271,y-.046,z,z+.016,.002)
    for (const z of [van?-.41:-.037,edge-.16]) {
      strip(seal,y-.208,y-.129,z-.097,z+.122)
      strip(chrome,y-.17,y-.133,z-.064,z+.091,.004)
    }
    strip(0xe59a43,y-.224,y-.172,-span*.5+.43,-span*.5+.532,.008)
    if(vintage)continue
    const sign=(c,cx,h,z,u,v)=>b.quad(c,[cx-u,h-v,z],[cx+u,h-v,z],[cx+u,h+v,z],[cx-u,h+v,z])
    const frontY=van?.695:.622
    tag(3,()=>sign(0xf6edd8,s*.543,frontY,-l-.023,.153,.079))
    tag(4,()=>sign(0xe12c22,s*.542,frontY+.031,l+.023,.171,.071))
    sign(0xfa9b38,s*.72,frontY,-l-.026,.034,.079)
    sign(chrome,s*.425,frontY-.049,l+.023,.045,.027)
    sign(0xe7e5d8,0,s===1?frontY:.365,s*(l+.024),.267,.055)
    sign(0x465059,0,s===1?frontY:.365,s*(l+.026),.216,.026)
    if(patrol)b.box(s>0?0x1d4182:0xb12b2b,s*.38,1.601,0,.4,.104,.196)
  }
  if(!van&&!vintage)for(const z of [.561,.614,.666])b.quad(0x797e86,[-.365,z,-l-.022],[.365,z,-l-.022],[.365,z+.018,-l-.022],[-.365,z+.018,-l-.022])
  const base=b.pos.length/3
  b.pos.push(...glass.pos)
  b.rgb.push(...glass.rgb)
  for(const i of glass.idx)b.idx.push(base+i)
  // V is a continuous local height from sill to top of glass.
  for(let i=0;i<glass.tex.length;i+=2)b.tex.push(2,glass.tex[i+1])
  return b.geometry()
}
