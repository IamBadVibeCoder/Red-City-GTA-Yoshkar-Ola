import {seatBrokenLamps} from './lens-surface.js'
import {panes} from './heavy-mesh.js'

// Each truck starts with an immutable fleet mesh. Only the damaged body
// is cloned. Recompute from the original once per change, never per frame.
export function heavyDamage(data,car){
  const mask=car.glassOut||0
  if(mask!==data.glassMask){
    if(data.glassMask)data.glass.geometry.dispose()
    data.glassMask=mask
    data.glass.geometry=mask?panes(data.asset.windows,mask):data.cache.panes
  }
  const hp=car.hp??100,revision=car.damageRevision||0
  // Burning vehicles lose a fraction of a hit point per tick. The mesh
  // changes only on impact, destruction or repair.
  const state=hp<=0?0:car.dents?.length?1:hp
  if(data.damage===revision&&data.health===state)return
  data.damage=revision
  data.health=state
  const {body,lamps,detailed,asset}=data
  if(hp>=100&&!car.dents?.length){
    if(data.deformed){
      body.geometry.dispose()
      body.geometry=detailed
      lamps.geometry.attributes.position.copy(data.lightPos)
      lamps.geometry.attributes.position.needsUpdate=true
      data.deformed=false
    }
    return
  }
  if(!data.deformed){
    body.geometry=detailed.clone()
    data.lightPos??=lamps.geometry.attributes.position.clone()
    data.deformed=true
  }
  const dents=car.dents?.length?car.dents:[{x:0,y:.73,z:-data.spec.length/2,amount:(100-hp)*.01}]
  function deform(original,pos,colors,from){
    for(let i=0;i<original.count;i++){
      const a=original.getX(i),b=original.getY(i),c=original.getZ(i)
      let bend=0,dx=0,dz=0
      // Retain the rigid window seal and shape of the cab-over roof.
      if(b<asset.sill-.051||c>-.62)for(const d of dents){
        const x=d.x-a,y=(d.y-b)*.826,z=d.z-c
        const reach=d.bullet?.622:1.398
        const d2=x*x+y*y+z*z
        if(d2>=reach*reach)continue
        const pressure=(1-Math.sqrt(d2)/reach)*d.amount*(d.bullet?.469:1)
        bend+=pressure
        dx+=pressure*d.x*.246
        dz+=pressure*d.z*.097
      }
      const k=1/Math.max(1,bend)
      pos.setXYZ(i,a-k*dx,b+k*bend*Math.sin(a*23+c*13)*.076,c-k*dz)
      if(colors){
        const fade=1-Math.min(.902,bend*.795+(hp?0:.743))
        colors.setXYZ(i,from.getX(i)*fade,from.getY(i)*fade,from.getZ(i)*fade)
      }
    }
    pos.needsUpdate=true
    if(colors)colors.needsUpdate=true
  }
  const p=body.geometry.attributes,src=detailed.attributes
  deform(src.position,p.position,p.color,src.color)
  deform(data.lightPos,lamps.geometry.attributes.position)
  seatBrokenLamps(data,car)
  body.geometry.computeVertexNormals()
}
