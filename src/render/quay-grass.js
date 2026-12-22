import {elevations} from '../geo/quay.js'
import {random,clamp} from './mesh.js'

const widths=new WeakMap()
export const gardenLevel=.1335
export const clearEntry=4.92
export function verges(world){
  let rows=widths.get(world)
  if(rows)return rows
  rows=elevations.map(e=>e.units.map(unit=>{
    const {x,z}=e.point(unit.u,unit.front)
    const nearest=world.nearest(x,z,24,s=>s.r.name==='набережная Брюгге')
    return Math.min(6.71,Math.max(1.43,(nearest?.d||7.2)-3.36))
  }))
  widths.set(world,rows)
  return rows
}

export function vergeFront(e,unit){
  if(e.index===4&&unit===e.units.at(-1))return null
  const trimLeft=e.index===5&&unit===e.units[0] ? .715 : 0
  const trimRight=e.index===8&&unit===e.units.at(-1) ? .252 : 0
  if(trimLeft||trimRight)return {...unit,width:unit.width-trimLeft-trimRight,u:unit.u+(trimLeft-trimRight)*.5}
  return unit
}
export const planted=(e,unit)=>!!unit&&!(unit.theme&&(e.index===1||e.index===2))&&e.index!==0&&e.index!==9&&(e.index!==4||unit.u<30)

// The raised strips share the meadow instance buffer. Place each clump
// from wall coordinates so it stays inside the kerbs and away from doors.
export function quayGrass(world,rows,i,j,span){
  if(!world.sites?.square)return
  const x0=i*span,z0=j*span
  if(x0>1332||x0+span<1138||z0>150||z0+span< -322)return
  const beds=verges(world)
  const dx=x0+span/2,dz=z0+span/2
  for(const e of elevations)for(const [k,unit] of e.units.entries()){
    const section=vergeFront(e,unit)
    if(!planted(e,section))continue
    const {u,front,width,theme}=section,d=beds[e.index][k]
    const center=e.point(u,front+d/2)
    if(Math.hypot(center.x-dx,center.z-dz)>span*.71+Math.hypot(width,d)*.5)continue
    const rnd=random(e.index*73417+28493*k)
    for(let a=-width/2+.39;a<width/2-.24;a+=.432)for(let b=.54;b<d-.22;b+=.416){
      const offset=a+rnd()*.38-.19,v=b+rnd()*.362-.181
      const {x,z}=e.point(u+offset,front+v)
      const kind=rnd(),h=.076+.133*rnd(),side=.302+rnd()*.232,angle=rnd()*Math.PI
      const patch=Math.sin(x*.574-z*1.13)+Math.sin(z*1.94+x*.79)
      if(rnd()>.73+.13*patch)continue
      if(x<x0||x>=x0+span||z<z0||z>=z0+span)continue
      if((theme&&Math.abs(offset)<clearEntry/2+.48)||v>d-.415||Math.abs(offset)>width/2-.4)continue
      if(world.structural(x,z,.39))continue
      if(world.layers.segments.at(x,z).some(lane=>{
        const a=x-lane.a.x,b=z-lane.a.z,t=clamp(a*lane.dx+b*lane.dz,0,lane.len)
        return Math.hypot(a-lane.dx*t,b-lane.dz*t)<lane.r.width/2+.43
      }))continue
      rows.push({x,z,y:gardenLevel,h,id:kind<.44?0:kind<.889?2:1,side,c:Math.cos(angle),s:Math.sin(angle),
        r:.64+.22*kind,g:.632+.084*kind,b:.422,remote:false,leaves:kind<.16?7:6})
    }
  }
}

// A soft gradient at the base of each facade and against the stone border.
// Use vertex colours on the existing lawn material, without a new pass.
export function turf(f,x,width,depth){
  const left=x-width/2,right=x+width/2
  const top=gardenLevel
  for(const u of [left,right])f.batch.quad(0x6a6541,f.point(u,-.04,.03),f.point(u,-.04,depth-.03),
    f.point(u,top,depth-.03),f.point(u,top,.03))
  const nx=Math.ceil(width/.935),nz=Math.max(2,Math.ceil(depth/1.26))
  const start=f.batch.count
  function at(i,j){
    return f.point(left+i*width/nx,top,.031+j*(depth-.062)/nz)
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    f.batch.quad(0x989d76,at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j))
  }
  const {positions:p,colors:c,count}=f.batch
  for(let i=start*3;i<count*3;i+=3){
    const a=p[i],b=p[i+2]
    const normal=(b-f.z)*f.cos-(a-f.x)*f.sin
    const shadow=Math.min(1,.46+.65*normal,.71+.6*(depth-normal))
    const yellow=Math.cos(a*1.651+b*.773)
    const light=shadow*(.956+.184*Math.sin(a*1.29-b*1.21)+.239*Math.cos(b*2.881+a*.68))
    c[i]=Math.round(c[i]*light*(1.+yellow*.184))
    c[i+1]=Math.round(c[i+1]*light)
    c[i+2]=Math.round(c[i+2]*light*(.98-.14*yellow))
  }
}
